-- v2486: bg_t2_publish_settled also marks the finished days complete. Undo: run the previous version (supabase function history / handoff v2486).
CREATE OR REPLACE FUNCTION public.bg_t2_publish_settled(p_tid uuid, p_maps jsonb, p_expected jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid      uuid := auth.uid();
  v_codes    text[];
  v_code     text;
  v_missing  text[] := '{}';
  v_unfin    text[] := '{}';
  v_conflict text[] := '{}';
  v_sum      numeric := 0;
  v_now_ms   bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_map      jsonb;
  v_exp      timestamptz;
  r          record;
begin
  if v_uid is null or p_tid is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if not (coalesce(public.tourney_is_member(p_tid), false) or coalesce(public._t2_can_manage(p_tid), false)) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_maps is null or jsonb_typeof(p_maps) <> 'object' then
    raise exception 'bad maps' using errcode = '22023';
  end if;

  -- every launched round of the tournament, locked for the duration
  select coalesce(array_agg(g.code order by g.code), '{}') into v_codes
    from public.games g
   where g.type = 'game'
     and (g.data->'t2'->>'tournamentId' = p_tid::text or g.data->>'tourneyId' = p_tid::text)
     and exists (select 1 from public.tournament_groups tg
                   join public.tournament_days td on td.id = tg.day_id
                  where td.tournament_id = p_tid and tg.game_code = g.code
                    and not coalesce((select tt.settings->'canceledDays' from public.tournaments tt where tt.id = p_tid) ? td.day_number::text, false));
  if coalesce(array_length(v_codes, 1), 0) = 0 then
    raise exception 'no launched rounds' using errcode = '22023';
  end if;

  for r in select g.code, g.data, g.updated_at from public.games g where g.code = any (v_codes) for update loop
    if nullif(r.data->>'finishedAt', '') is null
       and not (coalesce(r.data->'t2'->>'noShow', 'false') = 'true'
                and not exists (select 1 from jsonb_each(coalesce(r.data->'scores', '{}'::jsonb)) s,
                                  jsonb_array_elements(case when jsonb_typeof(s.value) = 'array' then s.value else '[]'::jsonb end) v
                                 where jsonb_typeof(v) = 'number')) then
      v_unfin := v_unfin || r.code;   -- v2002c (live test): a no-show group counts as in
    end if;
    v_map := p_maps->r.code;
    if v_map is null or jsonb_typeof(v_map) <> 'object' or jsonb_typeof(v_map->'net') <> 'object' then
      v_missing := v_missing || r.code;
    else
      select v_sum + coalesce(sum((e.value)::numeric), 0) into v_sum
        from jsonb_each_text(v_map->'net') e;
    end if;
    if p_expected is not null and jsonb_typeof(p_expected) = 'object' and p_expected ? r.code then
      begin
        v_exp := (p_expected->>r.code)::timestamptz;
      exception when others then v_exp := null; end;
      if v_exp is null or abs(extract(epoch from (r.updated_at - v_exp))) >= 0.002 then
        v_conflict := v_conflict || r.code;
      end if;
    end if;
  end loop;

  if array_length(v_unfin, 1) > 0 then
    raise exception 'rounds not finished: %', array_to_string(v_unfin, ',') using errcode = '22023';
  end if;
  if array_length(v_missing, 1) > 0 then
    raise exception 'maps missing for: %', array_to_string(v_missing, ',') using errcode = '22023';
  end if;
  if abs(v_sum) > 0.01 then
    raise exception 'maps do not sum to zero (%)', round(v_sum, 4) using errcode = '22023';
  end if;
  if array_length(v_conflict, 1) > 0 then
    return jsonb_build_object('ok', false, 'conflict', true, 'codes', to_jsonb(v_conflict));
  end if;

  perform set_config('bg.settle_publish', 'on', true);   -- transaction-local; bg_guard_games_write honours it
  foreach v_code in array v_codes loop
    v_map := (p_maps->v_code) || jsonb_build_object('at', v_now_ms, 'final', true);
    update public.games
       set data = jsonb_set(data, '{settledMoney}', v_map, true), updated_at = now()
     where code = v_code;
  end loop;
  perform set_config('bg.settle_publish', '', true);

  update public.tournaments t
     set status = 'complete', updated_at = now()
   where t.id = p_tid
     and t.status is distinct from 'complete'
     and not exists (select 1 from public.tournament_days d                        -- v2479: golf still to be played
                      where d.tournament_id = p_tid and d.play_date >= (now() at time zone public._bg_event_tz(t.settings))::date
                        and not coalesce(t.settings->'canceledDays' ? d.day_number::text, false)
                        and (not exists (select 1 from public.tournament_groups g where g.day_id = d.id)
                             or exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code is null)));

  -- v2486: every launched round is in, so each day whose groups have all played is complete. Only the organizer's phone could write this, and only after a tap on the summary: 6 of 14 events since 12/2 never got it
  update public.tournament_days d set status = 'complete'
   where d.tournament_id = p_tid and d.status is distinct from 'complete'
     and exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code = any (v_codes))
     and not exists (select 1 from public.tournament_groups g where g.day_id = d.id and (g.game_code is null or not (g.game_code = any (v_codes))));

  return jsonb_build_object('ok', true, 'codes', to_jsonb(v_codes), 'at', v_now_ms);
end $function$;
