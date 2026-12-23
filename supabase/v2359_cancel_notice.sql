-- v2359 (Tyler 12/23): canceling an event, one of its golf days, or a trip tells every player with the app. Turning it back on tells the same people.
-- Runs on the server, so it works whatever build the organizer has. Honors the player's own event switch (notif_prefs.event_pushes).
-- Not told: the person who did it, players who withdrew or left the trip, days already past. A trip and its tourney canceled together = one message.
-- APPLIED LIVE 2026-12-23, self-test passed.
-- event_notif_log kind 'off': who was told (tournament or trip id; ref 'ev' or 'd<day>'). Rows go when it is back on, so a second cancel tells them again.
create or replace function public._bg_off_why(p_why text) returns text language sql immutable set search_path to 'public' as $f$
  select case p_why when 'weather' then ' because of weather' when 'closed' then ' because the course is closed' when 'players' then ' because there aren''t enough players' else '' end $f$;

create or replace function public._bg_off_on(p_map jsonb, p_key text) returns boolean language sql immutable set search_path to 'public' as $f$
  select case when jsonb_typeof(p_map) = 'object' then coalesce(jsonb_typeof(p_map->p_key) not in ('null','boolean') or (p_map->>p_key) = 'true', false) else false end $f$;

-- tells p_ids (off = true) or whoever was told before (off = false); returns how many
create or replace function public._bg_off_tell(p_id uuid, p_ref text, p_off boolean, p_ids uuid[], p_title text, p_body text, p_data jsonb) returns integer
language plpgsql security definer set search_path to 'public' as $f$
declare v uuid[];
begin
  if p_off then
    with i as (insert into public.event_notif_log (tournament_id, user_id, kind, ref, sent_at)
               select p_id, u, 'off', p_ref, now() from (select distinct unnest(p_ids) u) x where u is not null
               on conflict do nothing returning user_id) select array_agg(user_id) into v from i;
  else
    with d as (delete from public.event_notif_log where tournament_id = p_id and kind = 'off' and ref = p_ref returning user_id) select array_agg(user_id) into v from d;
    v := array_remove(v, auth.uid());
  end if;
  if v is null or array_length(v, 1) is null then return 0; end if;
  perform public._bg_event_push(v, p_title, p_body, p_data, 'off:' || p_id::text || ':' || p_ref);
  return array_length(v, 1);
end $f$;

create or replace function public.bg_trg_tourney_off() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare v_ids uuid[]; v_today date; d record; v_multi boolean := coalesce(new.num_days, 1) > 1; v_was boolean; v_is boolean; v_name text := coalesce(nullif(btrim(new.name), ''), 'Tournament'); v_last date;
begin
  v_today := (now() at time zone public._bg_event_tz(new.settings))::date;
  select max(play_date) into v_last from public.tournament_days where tournament_id = new.id;
  select array_agg(distinct u) into v_ids from (
    select p.user_id u from public.tournament_players p where p.tournament_id = new.id
       and not (case when jsonb_typeof(new.settings->'withdrawn') = 'array' then new.settings->'withdrawn' else '[]'::jsonb end ? p.id::text)
    union all select new.commissioner_id
    union all select a::uuid from jsonb_array_elements_text(case when jsonb_typeof(new.settings->'admins') = 'array' then new.settings->'admins' else '[]'::jsonb end) a where a ~ '^[0-9a-f-]{36}$') x
   where u is not null and u is distinct from auth.uid();
  v_was := public._bg_off_on(old.settings, 'canceled') or (not v_multi and public._bg_off_on(old.settings->'canceledDays', '1'));
  v_is  := public._bg_off_on(new.settings, 'canceled') or (not v_multi and public._bg_off_on(new.settings->'canceledDays', '1'));
  if v_was <> v_is and (v_last is null or v_last >= v_today) then
    perform public._bg_off_tell(new.id, 'ev', v_is, v_ids, v_name,
      case when v_is then 'This event is canceled' || public._bg_off_why(coalesce(new.settings->'canceled'->>'why', new.settings->'canceledDays'->'1'->>'why')) || '.' else 'This event is back on.' end,
      jsonb_build_object('kind', 'event', 'type', case when v_is then 'event_canceled' else 'event_back_on' end, 'tournament_id', new.id));
  end if;
  if v_multi and not public._bg_off_on(old.settings, 'canceled') and not public._bg_off_on(new.settings, 'canceled') then
    for d in select day_number n, play_date from public.tournament_days where tournament_id = new.id and (play_date is null or play_date >= v_today) order by day_number loop
      v_was := public._bg_off_on(old.settings->'canceledDays', d.n::text); v_is := public._bg_off_on(new.settings->'canceledDays', d.n::text);
      continue when v_was = v_is;
      perform public._bg_off_tell(new.id, 'd' || d.n, v_is, v_ids, v_name,
        case when v_is then 'Golf on Day ' || d.n || ' is canceled' || public._bg_off_why(new.settings->'canceledDays'->(d.n::text)->>'why') || '.' else 'Golf on Day ' || d.n || ' is back on.' end,
        jsonb_build_object('kind', 'event', 'type', case when v_is then 'event_canceled' else 'event_back_on' end, 'tournament_id', new.id, 'day', d.n));
    end loop;
  end if;
  return null;
exception when others then return null;   -- a message never blocks the cancel itself
end $f$;
drop trigger if exists trg_bg_tourney_off on public.tournaments;
create trigger trg_bg_tourney_off after update of settings on public.tournaments for each row
  when (old.settings->'canceled' is distinct from new.settings->'canceled' or old.settings->'canceledDays' is distinct from new.settings->'canceledDays')
  execute function public.bg_trg_tourney_off();

create or replace function public.bg_trg_trip_off() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare v_ids uuid[]; v_day uuid[]; v_name text := coalesce(nullif(btrim(new.name), ''), 'Trip'); v_today date := (now() at time zone 'America/Chicago')::date; k text; v_is boolean; v_date date; v_both boolean;
begin
  select array_agg(distinct m.user_id) into v_ids from public.trip_members m
   where m.trip_id = new.id and m.user_id is not null and coalesce(m.status, '') <> 'out' and m.user_id is distinct from auth.uid();
  if (old.canceled_at is null) <> (new.canceled_at is null) then
    v_is := new.canceled_at is not null;
    if coalesce(new.end_date, new.start_date) is null or coalesce(new.end_date, new.start_date) >= v_today then
      v_both := new.tournament_id is not null and coalesce(case when v_is then new.cancel else old.cancel end->>'tourney', '') = 'cancel';
      if v_both and v_is then   -- the tourney goes with it: these people have heard
        insert into public.event_notif_log (tournament_id, user_id, kind, ref, sent_at) select new.tournament_id, u, 'off', 'ev', now() from unnest(v_ids) u on conflict do nothing;
      elsif v_both then
        delete from public.event_notif_log l where l.tournament_id = new.tournament_id and l.kind = 'off' and l.ref = 'ev'
           and l.user_id in (select user_id from public.event_notif_log where tournament_id = new.id and kind = 'off' and ref = 'ev');
      end if;
      perform public._bg_off_tell(new.id, 'ev', v_is, v_ids, v_name,
        case when v_is then 'This trip is canceled' || public._bg_off_why(new.cancel->>'why') || '.' else 'This trip is back on.' end,
        jsonb_build_object('kind', 'trip', 'type', case when v_is then 'trip_canceled' else 'trip_back_on' end, 'trip_id', new.id));
    end if;
  end if;
  if old.canceled_at is null and new.canceled_at is null and new.start_date is not null then
    for k in select distinct x from (select jsonb_object_keys(case when jsonb_typeof(old.canceled_days) = 'object' then old.canceled_days else '{}'::jsonb end) x
                                      union select jsonb_object_keys(case when jsonb_typeof(new.canceled_days) = 'object' then new.canceled_days else '{}'::jsonb end)) y where x ~ '^[0-9]{1,3}$' loop
      v_is := public._bg_off_on(new.canceled_days, k);
      continue when v_is = public._bg_off_on(old.canceled_days, k);
      v_date := new.start_date + (k::int - 1);
      continue when v_date < v_today;
      -- the tourney's own message went out a moment ago: only the ones who are not in the tourney
      select array_agg(u) into v_day from unnest(v_ids) u where new.tournament_id is null or not exists (
        select 1 from public.event_notif_log l where l.tournament_id = new.tournament_id and l.user_id = u and l.kind = 'off' and l.sent_at > now() - interval '5 minutes');
      perform public._bg_off_tell(new.id, 'd' || k, v_is, v_day, v_name,
        'Golf on ' || to_char(v_date, 'FMDy, FMMon FMDD') || case when v_is then ' is canceled' || public._bg_off_why(new.canceled_days->k->>'why') || '.' else ' is back on.' end,
        jsonb_build_object('kind', 'trip', 'type', case when v_is then 'trip_canceled' else 'trip_back_on' end, 'trip_id', new.id));
    end loop;
  end if;
  return null;
exception when others then return null;
end $f$;
drop trigger if exists trg_bg_trip_off on public.trips;
create trigger trg_bg_trip_off after update of canceled_at, canceled_days on public.trips for each row
  when (old.canceled_at is distinct from new.canceled_at or old.canceled_days is distinct from new.canceled_days)
  execute function public.bg_trg_trip_off();

revoke all on function public._bg_off_why(text), public._bg_off_on(jsonb, text), public._bg_off_tell(uuid, text, boolean, uuid[], text, text, jsonb), public.bg_trg_tourney_off(), public.bg_trg_trip_off() from public, anon, authenticated;
