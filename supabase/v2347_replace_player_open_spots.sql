-- v2347 (Tyler 12/22): "someone backs out and then someone takes their place". A SPOT changes hands: the trip_members row and the
-- tournament_players row stay (so cost shares, room, van, team, groups, matches all stay put) and get the new person's name + account.
-- The one who leaves gets his own 'out' row that keeps his payments and anything he paid for.
create or replace function public._bg_is_open_name(n text) returns boolean language sql immutable set search_path to 'public' as $$
  select btrim(coalesce(n,'')) ~* '^open \d+$' $$;

create or replace function public._bg_swap_ids(j jsonb, p_old text, p_new text) returns jsonb language sql immutable set search_path to 'public' as $$
  select case when j is null then null else replace(j::text, p_old, p_new)::jsonb end $$;

create or replace function public.bg_replace_player(p_trip uuid, p_member uuid, p_tp uuid, p_uid uuid, p_name text, p_hcp numeric default null, p_back bigint default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare
  me uuid := auth.uid(); t public.trips%rowtype; m public.trip_members%rowtype; p public.tournament_players%rowtype; tt public.tournaments%rowtype;
  nm text; v_open boolean; old_uid uuid; old_name text; started boolean := false; new_tp uuid; out_id uuid; r record; s jsonb; d text; k text;
  v_put bigint := 0; v_back bigint := 0; left_ bigint; x bigint; fut uuid[] := '{}'; done_days int[]; drives int := 0; was_open boolean;
begin
  if me is null then raise exception 'NOT_SIGNED_IN'; end if;
  nm := left(btrim(regexp_replace(coalesce(p_name,''), '\s+', ' ', 'g')), 40);
  if nm = '' or position('@' in nm) > 0 then raise exception 'BAD_NAME'; end if;
  v_open := public._bg_is_open_name(nm);
  if v_open and p_uid is not null then raise exception 'BAD_NAME'; end if;
  if p_uid is not null and not exists (select 1 from public.profiles where id = p_uid) then raise exception 'NO_ACCOUNT'; end if;

  -- find both halves of the spot
  if p_tp is not null then select * into p from public.tournament_players where id = p_tp; if p.id is null then raise exception 'NOT_FOUND'; end if; end if;
  if p_member is not null then
    select * into m from public.trip_members where id = p_member;
    if m.id is null then raise exception 'NOT_FOUND'; end if;
    select * into t from public.trips where id = m.trip_id and not deleted for update;
  elsif p.id is not null then
    select * into t from public.trips where tournament_id = p.tournament_id and not deleted order by created_at limit 1 for update;
  end if;
  if t.id is null and p.id is null then raise exception 'NOT_FOUND'; end if;
  if t.id is not null and not public.trip_is_admin(t.id) then raise exception 'NOT_ALLOWED'; end if;
  if t.id is not null and p_trip is not null and p_trip <> t.id then raise exception 'NOT_FOUND'; end if;
  if t.tournament_id is not null then
    perform public.trip_sync_tourney_members(t.id);
    if p.id is null and m.id is not null then
      select * into m from public.trip_members where id = m.id;
      select * into p from public.tournament_players where id = m.tp_id and tournament_id = t.tournament_id;
    elsif p.id is not null and m.id is null then
      select * into m from public.trip_members where trip_id = t.id and tp_id = p.id and coalesce(status,'in') <> 'out' order by created_at limit 1;
    end if;
    if p.id is not null and p.tournament_id <> t.tournament_id then raise exception 'NOT_FOUND'; end if;
  end if;
  if m.id is not null and coalesce(m.status,'in') = 'out' then raise exception 'ALREADY_OUT'; end if;
  if m.id is not null and t.canceled_at is not null then raise exception 'CANCELED'; end if;
  if p.id is not null then
    select * into tt from public.tournaments where id = p.tournament_id for update;
    if not (public.tourney_is_commissioner(tt.id) or public.is_admin()) then raise exception 'NOT_ALLOWED'; end if;
    if p.user_id is not null and p.user_id = tt.commissioner_id then raise exception 'COMMISSIONER'; end if;
  end if;
  if m.id is not null and m.user_id is not null and m.user_id = t.created_by then raise exception 'COMMISSIONER'; end if;
  old_uid := coalesce(m.user_id, p.user_id); old_name := coalesce(p.display_name, m.display_name);
  was_open := public._bg_is_open_name(old_name) and old_uid is null;
  if p_uid is not null and p_uid = old_uid then raise exception 'SAME'; end if;

  -- the new person can't already be in
  if m.id is not null and exists (select 1 from public.trip_members q where q.trip_id = t.id and q.id <> m.id and coalesce(q.status,'in') <> 'out'
       and ((p_uid is not null and q.user_id = p_uid) or public._bg_name_key(q.display_name) = public._bg_name_key(nm))) then raise exception 'ALREADY_IN'; end if;
  if p.id is not null and exists (select 1 from public.tournament_players q where q.tournament_id = p.tournament_id and q.id <> p.id
       and ((p_uid is not null and q.user_id = p_uid) or public._bg_name_key(q.display_name) = public._bg_name_key(nm))) then raise exception 'ALREADY_IN'; end if;

  -- ================= the tourney spot
  if p.id is not null then
    started := public._bg_t2_spot_launched(p.id);
    -- his admin rights go with him, never to the new player
    s := coalesce(tt.settings, '{}'::jsonb);
    if old_uid is not null and coalesce(s->'admins','[]'::jsonb) ? old_uid::text then
      s := jsonb_set(s, '{admins}', (s->'admins') - old_uid::text);
      if jsonb_typeof(s->'adminNames') = 'array' then
        s := jsonb_set(s, '{adminNames}', coalesce((select jsonb_agg(e) from jsonb_array_elements(s->'adminNames') e where public._bg_name_key(e #>> '{}') <> public._bg_name_key(p.display_name)), '[]'::jsonb));
      end if;
      update public.tournaments set settings = s where id = tt.id;
    end if;
    if not started then
      update public.tournament_players set user_id = null, claimed = false where id = p.id;
      if not public._bg_t2_rename_spot(p.id, nm) then raise exception 'RENAME'; end if;
      update public.tournament_players set user_id = p_uid, claimed = (p_uid is not null), handicap = p_hcp, invite_token = gen_random_uuid()::text, invited_at = null where id = p.id;
      update public.tournaments set settings = jsonb_set(settings, '{withdrawn}', (settings->'withdrawn') - p.id::text)
        where id = tt.id and jsonb_typeof(settings->'withdrawn') = 'array' and settings->'withdrawn' ? p.id::text;
      new_tp := p.id;
    else
      -- he already played: his rounds and results stay his. The new player takes the days that have not been started.
      insert into public.tournament_players(tournament_id, display_name, team, handicap, user_id, claimed, invite_token)
        values (p.tournament_id, nm, p.team, p_hcp, p_uid, p_uid is not null, gen_random_uuid()::text) returning id into new_tp;
      select coalesce(array_agg(distinct dy.day_number), '{}') into done_days
        from public.tournament_group_members gm join public.tournament_groups g on g.id = gm.group_id join public.tournament_days dy on dy.id = g.day_id
       where gm.tournament_player_id = p.id and g.game_code is not null;
      select coalesce(array_agg(gm.id), '{}') into fut
        from public.tournament_group_members gm join public.tournament_groups g on g.id = gm.group_id join public.tournament_days dy on dy.id = g.day_id
       where gm.tournament_player_id = p.id and g.game_code is null;
      update public.tournament_groups g set captain = nm where g.game_code is null and g.captain is not null and public._bg_name_key(g.captain) = public._bg_name_key(p.display_name)
        and g.id in (select group_id from public.tournament_group_members where id = any(fut));
      update public.tournament_matches mt set a_player_ids = array_replace(mt.a_player_ids, p.id, new_tp), b_player_ids = array_replace(mt.b_player_ids, p.id, new_tp)
       where mt.tournament_id = p.tournament_id and mt.group_id in (select group_id from public.tournament_group_members where id = any(fut));
      update public.tournament_group_members set tournament_player_id = new_tp where id = any(fut);
      select settings into s from public.tournaments where id = tt.id;
      foreach k in array array['dayMatchups','dayGames','crossBets'] loop
        if jsonb_typeof(s->k) = 'object' then
          for d in select jsonb_object_keys(s->k) loop
            if d ~ '^\d+$' and not (d::int = any(done_days)) then
              s := jsonb_set(s, array[k, d], public._bg_jsonb_rename(public._bg_swap_ids(s->k->d, p.id::text, new_tp::text), p.display_name, nm));
            end if;
          end loop;
        end if;
      end loop;
      if jsonb_typeof(s->'playerTees') = 'object' then
        for k in select jsonb_object_keys(s->'playerTees') loop
          if jsonb_typeof(s->'playerTees'->k) = 'object' and s->'playerTees'->k ? p.id::text then s := jsonb_set(s, array['playerTees', k, new_tp::text], s->'playerTees'->k->(p.id::text), true); end if;
        end loop;
      end if;
      if not coalesce(s->'withdrawn' ? p.id::text, false) then
        s := jsonb_set(s, '{withdrawn}', (case when jsonb_typeof(s->'withdrawn') = 'array' then s->'withdrawn' else '[]'::jsonb end) || to_jsonb(p.id::text), true);
      end if;
      update public.tournaments set settings = s where id = tt.id;
      update public.tournament_days dy set settings = public._bg_jsonb_rename(public._bg_swap_ids(dy.settings, p.id::text, new_tp::text), p.display_name, nm)
       where dy.tournament_id = p.tournament_id and dy.settings is not null and not (dy.day_number = any(done_days));
    end if;
  end if;

  -- ================= the trip spot
  if m.id is not null then
    -- someone who left before and comes back: his old row steps aside
    if p_uid is not null then update public.trip_members set user_id = null where trip_id = t.id and user_id = p_uid and status = 'out' and id <> m.id; end if;
    if not (was_open and not exists (select 1 from public.trip_payments where member_id = m.id or to_member_id = m.id) and not exists (select 1 from public.trip_expenses where trip_id = t.id and paid_by = m.id)) then
      insert into public.trip_members(trip_id, user_id, display_name, trip_only, added_by, status, out_at, tp_id, pay_handles)
        values (t.id, old_uid, m.display_name, m.trip_only, m.added_by, 'out', now(), case when started then p.id else null end, m.pay_handles) returning id into out_id;
      update public.trip_payments set member_id = out_id where trip_id = t.id and member_id = m.id;
      update public.trip_payments set to_member_id = out_id where trip_id = t.id and to_member_id = m.id;
      update public.trip_expenses set paid_by = out_id where trip_id = t.id and paid_by = m.id;
      update public.trip_stays set paid_by = out_id where trip_id = t.id and paid_by = m.id;
      select coalesce(sum(amount_cents),0) into v_put from public.trip_payments where trip_id = t.id and member_id = out_id and status <> 'waiting';
      v_back := greatest(0, least(greatest(v_put,0), coalesce(p_back, greatest(v_put,0))));
      left_ := greatest(v_put,0) - v_back;   -- stays paid toward the spot
      for r in select to_member_id tm, sum(amount_cents)::bigint c from public.trip_payments where trip_id = t.id and member_id = out_id and status <> 'waiting'
                group by 1 having sum(amount_cents) > 0 order by (to_member_id is not null) desc, 1 loop
        exit when left_ <= 0; x := least(left_, r.c); left_ := left_ - x;
        insert into public.trip_payments(trip_id, member_id, to_member_id, amount_cents, method, paid_on, note, status, logged_by) values
          (t.id, out_id, r.tm, -x, 'other', current_date, left('Left on the spot for ' || nm, 200), 'confirmed', me),
          (t.id, m.id, r.tm, x, 'other', current_date, left('Already paid by ' || m.display_name, 200), 'confirmed', me);
      end loop;
    end if;
    update public.trip_members set user_id = p_uid, display_name = nm, pay_handles = null, reminded_count = 0, reminded_at = null,
           tp_id = coalesce(new_tp, tp_id) where id = m.id;
    delete from public.trip_guest_links where member_id = m.id;
    if old_uid is not null then update public.trips set admins = array_remove(admins, old_uid) where id = t.id and old_uid = any(admins); end if;
    -- his flight is his own; vans and cars keep the spot (the app says so when he was driving)
    update public.trip_plan_items set data = jsonb_set(data, '{who}', (data->'who') - m.id::text)
     where trip_id = t.id and kind = 'flight' and jsonb_typeof(data->'who') = 'array' and data->'who' ? m.id::text;
    delete from public.trip_plan_items where trip_id = t.id and kind = 'flight' and jsonb_typeof(data->'who') = 'array' and jsonb_array_length(data->'who') = 0;
    update public.trip_plan_items set data = data - 'driverName' where trip_id = t.id and kind = 'car' and data->>'driver' = m.id::text and data ? 'driverName';
    select count(*) into drives from public.trip_plan_items where trip_id = t.id and kind = 'car' and data->>'driver' = m.id::text;
    if jsonb_typeof(t.vehicles) = 'array' then drives := drives + (select count(*) from jsonb_array_elements(t.vehicles) v where v->>'driver' = m.id::text); end if;
    if t.tournament_id is not null then perform public._trip_sync_entry(t.id); end if;
  end if;
  return jsonb_build_object('ok', true, 'member', m.id, 'out', out_id, 'tp', new_tp, 'started', started, 'back', v_back, 'kept', greatest(v_put,0) - v_back, 'drives', drives, 'trip', t.id, 'tourney', p.tournament_id);
end $function$;
revoke all on function public.bg_replace_player(uuid,uuid,uuid,uuid,text,numeric,bigint) from public, anon;
grant execute on function public.bg_replace_player(uuid,uuid,uuid,uuid,text,numeric,bigint) to authenticated;

-- An "Open n" spot filled on the tourney side (invite link, Fill seat, Add players) shows the real name on the trip too.
create or replace function public.trip_sync_tourney_members(p_trip uuid)
 returns integer language plpgsql security definer set search_path to 'public'
as $function$
declare t record; n integer := 0;
begin
  if not public.trip_is_member(p_trip) then return 0; end if;
  select * into t from public.trips where id = p_trip;
  if t.tournament_id is null then return 0; end if;
  update public.trip_members m set tp_id = p.id
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id is null and p.tournament_id = t.tournament_id
     and ((p.user_id is not null and m.user_id = p.user_id)
       or (p.user_id is null and m.user_id is null and lower(trim(m.display_name)) = lower(trim(p.display_name))));
  update public.trip_members m set user_id = p.user_id
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id = p.id and m.user_id is null and p.user_id is not null
     and not exists (select 1 from public.trip_members x where x.trip_id = p_trip and x.user_id = p.user_id);
  -- v2347: an open spot takes the name of whoever filled it
  update public.trip_members m set display_name = left(trim(p.display_name), 60)
    from public.tournament_players p
   where m.trip_id = p_trip and m.tp_id = p.id and p.tournament_id = t.tournament_id
     and public._bg_is_open_name(m.display_name) and not public._bg_is_open_name(p.display_name) and nullif(trim(p.display_name),'') is not null;
  delete from public.trip_guest_links g using public.trip_members m where g.member_id = m.id and m.trip_id = p_trip and m.user_id is not null;
  insert into public.trip_members(trip_id, user_id, display_name, trip_only, added_by, tp_id)
  select p_trip, p.user_id, coalesce(nullif(trim(p.display_name),''),'Player'), false, null, p.id
  from public.tournament_players p
  where p.tournament_id = t.tournament_id
    and not exists (select 1 from public.trip_members m where m.trip_id = p_trip and (
      m.tp_id = p.id
      or (p.user_id is not null and m.user_id = p.user_id)
      or (p.user_id is null and m.user_id is null and lower(trim(m.display_name)) = lower(trim(p.display_name)))));
  get diagnostics n = row_count;
  update public.trip_members m set trip_only = false
  from public.tournament_players p
  where m.trip_id = p_trip and m.trip_only and p.tournament_id = t.tournament_id and p.user_id is not null and m.user_id = p.user_id;
  perform public._trip_sync_entry(p_trip);
  return n;
end $function$;

create or replace function public.trip_claim_guest(p_token text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare l record; m record; me uuid := auth.uid(); v_nm text;
begin
  if me is null then raise exception 'sign in'; end if;
  select * into l from public.trip_guest_links where token = p_token;
  if l.member_id is null then raise exception 'dead link'; end if;
  select * into m from public.trip_members where id = l.member_id;
  if m.user_id is not null then
    if m.user_id = me then return m.trip_id; end if;
    raise exception 'claimed';
  end if;
  if exists (select 1 from public.trip_members where trip_id = m.trip_id and user_id = me) then raise exception 'already'; end if;
  v_nm := case when public._bg_is_open_name(m.display_name) then public._bg_account_name(me) else null end;   -- v2347
  update public.trip_members set user_id = me, display_name = coalesce(v_nm, display_name) where id = m.id;
  delete from public.trip_guest_links where member_id = m.id;
  return m.trip_id;
end $function$;
