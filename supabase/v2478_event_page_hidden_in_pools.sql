-- v2478 (Tyler 12/30/2026): on the public event page a player with "Show me on public event pages" off now counts in the prize pools as "Private player".
-- He was left out of them, so everybody else's units differed from the app. What changes in what bg_event_page sends, only for a tourney with such a player:
--   * his round carries his `privatePlayers` entry (id, handicap, tee, and now his side, under the alias) also when the tourney has a prize pool
--   * who-is-in lists (fieldNames, players) keep his place under the alias; a list kept by name (the flights) reads his alias, not his name
-- He is still off every card, player list and tee sheet. Nobody hidden: sent exactly as before. No data is touched.
-- Older web builds ignore what is new. APPLIED LIVE 12/30/2026.
-- Undo: _bg_evp_scrub2 from v2448_event_page_hidden_own_cart_games.sql; for bg_event_page take out what is marked v2478 / v_pools (NOT the v2448 file: v2464 added the group team names since).
create or replace function public._bg_evp_scrub2(j jsonb, p_keys text[], p_names text[], p_uids text[], p_alias text[]) returns jsonb language plpgsql stable set search_path to 'public', 'pg_temp' as $f$
declare k text; v jsonb; o jsonb; s text;
begin
  if jsonb_typeof(j) = 'object' then
    o := '{}'::jsonb;
    for k, v in select * from jsonb_each(j) loop
      if k = any(p_uids) then continue; end if;
      -- v2478: a list kept BY name (the flights) had his name as the key; it reads his alias
      if array_position(p_keys, public._t2_name_key(k)) is not null then k := lower(coalesce(p_alias[array_position(p_keys, public._t2_name_key(k))], 'private player')); end if;
      if jsonb_typeof(v) = 'string' then
        s := lower(v #>> '{}');
        if (v #>> '{}') = any(p_uids) or public._t2_name_key(v #>> '{}') = any(p_keys) or exists (select 1 from unnest(p_names) n where (position(' ' in n) > 0 or length(n) >= 6 or k = 'note') and position(n in s) > 0) then continue; end if;
        o := o || jsonb_build_object(k, v);
      elsif jsonb_typeof(v) = 'object' and jsonb_typeof(v->'names') = 'array' and exists (select 1 from jsonb_array_elements_text(v->'names') e where public._t2_name_key(e) = any(p_keys)) then
        -- v2446: a cross game he is in stays on the page; his name becomes his alias, everything else in it is scrubbed as usual (who saved it, notes)
        o := o || jsonb_build_object(k, public._bg_evp_scrub2(v - 'names', p_keys, p_names, p_uids, p_alias)
               || jsonb_build_object('private', true, 'names', (
                    select jsonb_agg(case when jsonb_typeof(e) = 'string' and array_position(p_keys, public._t2_name_key(e #>> '{}')) is not null
                                          then to_jsonb(coalesce(p_alias[array_position(p_keys, public._t2_name_key(e #>> '{}'))], 'Private player')) else e end order by i)
                      from jsonb_array_elements(v->'names') with ordinality x(e, i))));
      elsif k in ('participantNames', 'fieldNames', 'players') and jsonb_typeof(v) = 'array' then
        -- v2448: who plays a match on a card, by name, in order: his place stays, under his alias. v2478: who is in a prize pool too; anything in the list that is not a name is scrubbed as usual
        o := o || jsonb_build_object(k, coalesce((select jsonb_agg(case when jsonb_typeof(e) = 'string' and array_position(p_keys, public._t2_name_key(e #>> '{}')) is not null
                                          then to_jsonb(coalesce(p_alias[array_position(p_keys, public._t2_name_key(e #>> '{}'))], 'Private player'))
                                               when jsonb_typeof(e) in ('object', 'array') then public._bg_evp_scrub2(e, p_keys, p_names, p_uids, p_alias) else e end order by i)
                      from jsonb_array_elements(v) with ordinality x(e, i)
                     where not (jsonb_typeof(e) = 'string' and (e #>> '{}') = any(p_uids))), '[]'::jsonb));
      else
        o := o || jsonb_build_object(k, public._bg_evp_scrub2(v, p_keys, p_names, p_uids, p_alias));
      end if;
    end loop;
    return o;
  elsif jsonb_typeof(j) = 'array' then
    return coalesce((select jsonb_agg(case when jsonb_typeof(e) in ('object', 'array') then public._bg_evp_scrub2(e, p_keys, p_names, p_uids, p_alias) else e end order by i)
      from jsonb_array_elements(j) with ordinality x(e, i)
     where not (jsonb_typeof(e) = 'string' and ((e #>> '{}') = any(p_uids) or public._t2_name_key(e #>> '{}') = any(p_keys)))), '[]'::jsonb);
  end if;
  return j;
end $f$;
revoke all on function public._bg_evp_scrub2(jsonb, text[], text[], text[], text[]) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.bg_event_page(p_tid uuid, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_res jsonb; t record; v_vans jsonb; v_out uuid[]; v_outnames text[]; v_days jsonb; v_rounds jsonb; v_photos jsonb; v_players jsonb; v_games jsonb;
  v_alias text[]; v_xkeys text[]; v_pools boolean;   -- v2446: the name each hidden player is shown under in a cross game; the hidden players who are in one
begin
  select id, name, num_days, status, settings into t from public.tournaments where id = p_tid;
  if t.id is null then return null; end if;
  if coalesce(length(t.settings->>'pageKey'), 0) < 12 or p_key is distinct from (t.settings->>'pageKey') then return null; end if;
  select array_agg(tp.user_id), array_agg(public._t2_name_key(tp.display_name)) into v_out, v_outnames
    from public.tournament_players tp join public.profiles pr on pr.id = tp.user_id
   where tp.tournament_id = p_tid and pr.public_events = false;
  v_out := coalesce(v_out, '{}'::uuid[]); v_outnames := coalesce(v_outnames, '{}'::text[]);
  /* v2446 (Tyler 12/28): a cross game with a hidden player stays on the page with his NAME hidden, so his opponent's public Units count it.
     v_alias[i] is what v_outnames[i] is called there; v_xkeys = the hidden players named in one of the tourney's cross games. */
  select coalesce(array_agg(case when i = 1 then 'Private player' else 'Private player ' || i end order by i), '{}'::text[]) into v_alias from generate_series(1, cardinality(v_outnames)) i;
  select coalesce(array_agg(distinct public._t2_name_key(e)), '{}'::text[]) into v_xkeys
    from jsonb_each(case when jsonb_typeof(t.settings->'crossBets') = 'object' then t.settings->'crossBets' else '{}'::jsonb end) d(dk, dv),
         jsonb_each(case when jsonb_typeof(dv) = 'object' then dv else '{}'::jsonb end) b(bk, bv),
         jsonb_array_elements_text(case when jsonb_typeof(bv->'names') = 'array' then bv->'names' else '[]'::jsonb end) e
   where public._t2_name_key(e) = any(v_outnames);
  /* v2478 (Tyler 12/30): he counts in the prize pools as "Private player", like in the app -- leaving him out changed what everybody else won. */
  v_pools := exists (select 1 from unnest(array['tourneySkins','tourneyNassau','tourneyLongPutt','tourneyPot','tourneyScramble','tourneyBestBall']) k where t.settings->k->>'on' = 'true')
          or exists (select 1 from unnest(array['tourneySidePots','eventPools']) k, jsonb_each(case when jsonb_typeof(t.settings->k) = 'object' then t.settings->k else '{}'::jsonb end) e(ek, ev) where jsonb_typeof(ev) = 'object' and ev->>'on' = 'true');
  select coalesce(jsonb_agg(jsonb_build_object(
      'day', d.day_number, 'date', d.play_date,
      'course', t.settings->'dayCourses'->(d.day_number::text)->>'name',
      'shotgun', coalesce((t.settings->'shotgun'->(d.day_number::text)->>'on')::boolean, false),
      'format', d.format, 'mtype', t.settings->'dayMatchType'->>(d.day_number::text),
      'ctp', t.settings->'dayGames'->(d.day_number::text)->'ctp'->'holes',
      'courseLogo', coalesce(t.settings->'courseLogos'->(t.settings->'dayCourses'->(d.day_number::text)->>'id'),
                             (select jsonb_build_object('img', cl.img) from public.course_logos cl where cl.course_id = t.settings->'dayCourses'->(d.day_number::text)->>'id')),
      'groups', coalesce((
        select jsonb_agg(jsonb_build_object(
            'n', g.group_number, 'id', g.id, 'time', g.tee_time,
            'hole', t.settings->'shotgun'->(d.day_number::text)->'holes'->>(g.id::text),
            'players', coalesce((
              select jsonb_agg(tp.display_name order by m.slot nulls last, tp.display_name)
                from public.tournament_group_members m join public.tournament_players tp on tp.id = m.tournament_player_id
               where m.group_id = g.id and (tp.user_id is null or not (tp.user_id = any(v_out)))), '[]'::jsonb),
            'teams', coalesce((
              select jsonb_agg(coalesce(m.team, tp.team, '') order by m.slot nulls last, tp.display_name)
                from public.tournament_group_members m join public.tournament_players tp on tp.id = m.tournament_player_id
               where m.group_id = g.id and (tp.user_id is null or not (tp.user_id = any(v_out)))), '[]'::jsonb))
          order by g.group_number)
          from public.tournament_groups g where g.day_id = d.id), '[]'::jsonb))
      order by d.day_number), '[]'::jsonb) into v_days
    from public.tournament_days d where d.tournament_id = p_tid;
  select coalesce(jsonb_agg(
      (g.data - 'chat' - 'messages' - 'shots' - 'shotTrack' - 'photos' - 'feed' - 'gpsTrack')
      || jsonb_build_object('players', coalesce((
          select jsonb_agg(p - 'email' - 'phone' - 'uid' - 'userId' - 'user_id' - 'photo' - 'avatar')
            from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p
           where not (coalesce(p->>'uid', p->>'userId', p->>'user_id', '') <> '' and coalesce(p->>'uid', p->>'userId', p->>'user_id') = any(v_out::text[]))
             and not (public._t2_name_key(coalesce(p->>'name', '')) = any(v_outnames))), '[]'::jsonb))
      /* v2446: a hidden player who is in a cross game, v2448: or in a cart with games of its own -- what the game needs to be settled (his id, handicap, tee), under his alias. Never his name, account or picture.
         He is still off the card, the player list and every other list. Nothing is added for a round with no such player. */
      || coalesce((
          select case when count(*) = 0 then '{}'::jsonb else jsonb_build_object('privatePlayers', jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', p->'id', 'hcp', p->'hcp', 'rawHcp', p->'rawHcp', 'baseHcp', p->'baseHcp',
                   'teeLabel', p->'teeLabel', 'tee', p->'tee', 'gender', p->'gender', 'playsGross', p->'playsGross',
                   'team', (select tp.team from public.tournament_players tp where tp.tournament_id = p_tid and (tp.user_id::text = nullif(coalesce(p->>'uid', p->>'userId', p->>'user_id', ''), '') or public._t2_name_key(tp.display_name) = public._t2_name_key(coalesce(p->>'name', ''))) order by tp.user_id is null limit 1) /* v2478 */))
                   || jsonb_build_object('name', v_alias[coalesce(array_position(v_out::text[], nullif(coalesce(p->>'uid', p->>'userId', p->>'user_id', ''), '')), array_position(v_outnames, public._t2_name_key(coalesce(p->>'name', ''))))], 'private', true))) end
            from jsonb_array_elements(case when jsonb_typeof(g.data->'players') = 'array' then g.data->'players' else '[]'::jsonb end) p
           where jsonb_typeof(p->'id') in ('string', 'number')
             -- in a cross game (v2446), or his own cart plays games of its own (v2448): his match partner's Units need him. v2478: or the tourney has prize pools
             and (v_pools or (cardinality(v_xkeys) > 0 and public._t2_name_key(coalesce(p->>'name', '')) = any(v_xkeys))
               or (jsonb_typeof(g.data->'groupGames') = 'object' and g.data->'groupGames' <> '{}'::jsonb) or (jsonb_typeof(g.data->'games') = 'object' and g.data->'games' <> '{}'::jsonb))
             and coalesce(array_position(v_out::text[], nullif(coalesce(p->>'uid', p->>'userId', p->>'user_id', ''), '')), array_position(v_outnames, public._t2_name_key(coalesce(p->>'name', '')))) is not null), '{}'::jsonb)
      order by g.code), '[]'::jsonb) into v_rounds
    from public.games g
   where (g.data->>'tourneyId' = p_tid::text or g.data->'t2'->>'tournamentId' = p_tid::text)
     and public.bg_round_tid(g.data) = p_tid;
  select coalesce(jsonb_agg(jsonb_build_object('url', e.url, 'hole', e.hole, 'day', e.day, 'w', e.w, 'h', e.h) order by e.created_at desc), '[]'::jsonb) into v_photos
    from public.event_photos e
   where e.kind = 't' and e.event_id = p_tid and e.removed_at is null and not exists (select 1 from public.trips x where x.tournament_id = p_tid and not coalesce(x.deleted, false)) /* v2381 */ and not (e.uploaded_by = any(v_out));
  select coalesce(jsonb_agg(jsonb_build_object('day', case when i.day ~ '^[0-9]+$' then coalesce((select d.day_number from public.tournament_days d where d.tournament_id = p_tid and d.play_date = tr.start_date + (i.day::int - 1)), i.day::int) end, 'time', i.time, 'title', i.title, 'dir', i.data->>'dir', 'outing', i.data->>'outing', 'venue', i.data->>'venue', 'seats', i.data->'seats', 'note', i.detail, 'groups', i.data->'groups', 'driverName', nullif(i.data->>'driverName', ''),
      'driver', (select m.display_name from public.trip_members m where m.id::text = i.data->>'driver' and (m.user_id is null or not (m.user_id = any(v_out)))),
      'riders', coalesce((select jsonb_agg(m.display_name order by m.display_name) from public.trip_members m
                           where m.id::text in (select jsonb_array_elements_text(case when jsonb_typeof(i.data->'riders') = 'array' then i.data->'riders' else '[]'::jsonb end))
                             and (m.user_id is null or not (m.user_id = any(v_out)))), '[]'::jsonb))
      order by i.day, i.time nulls last, i.title), '[]'::jsonb) into v_vans
    from public.trip_plan_items i join public.trips tr on tr.id = i.trip_id
   where tr.tournament_id = p_tid and coalesce(tr.deleted, false) = false and i.kind = 'car';
  select coalesce(jsonb_agg(jsonb_build_object('id', tp.id, 'tournament_id', tp.tournament_id, 'display_name', tp.display_name,
                                               'team', tp.team, 'handicap', tp.handicap, 'created_at', tp.created_at) order by tp.created_at), '[]'::jsonb) into v_players
    from public.tournament_players tp
   where tp.tournament_id = p_tid and (tp.user_id is null or not (tp.user_id = any(v_out)));
  select coalesce(jsonb_object_agg(k, t.settings->k), '{}'::jsonb) into v_games
    from unnest(array['dayGames','groupGames','hcpRules','dayHcpRules','dayCourses','dayHoles','tourneySkins','tourneyNassau',
                      'tourneyLongPutt','tourneySidePots','tourneyPot','withdrawn','teamsSet','numPlayers','type','flights','longDriveDay','longDriveDayF','tourneyScramble','teamNames','crossBets','crossRenames','tourneyBestBall','eventPools','canceledDays','canceled','groupTeam','teamSize']) k
   where t.settings ? k;
  v_res := jsonb_build_object('id', t.id, 'name', t.name, 'num_days', t.num_days, 'status', t.status,
    'settings', jsonb_build_object('flights', t.settings->'flights', 'type', t.settings->'type', 'sponsors', t.settings->'sponsors',
                                   'team_names', jsonb_build_object('A', (select team_a_name from public.tournaments where id = p_tid), 'B', (select team_b_name from public.tournaments where id = p_tid)),
                                   'logoA', t.settings->'logoA', 'logoB', t.settings->'logoB', 'logo', t.settings->'logo'),
    'vans', v_vans,
    'game_settings', v_games, 'players', v_players,
    'days', v_days, 'rounds', v_rounds, 'photos', v_photos);
  /* v2443: a player with public events off must not be named anywhere in the page's data (game lists, cross games, notes), nor any account id of his.
     v2446: a cross game he is in is kept, with his alias in place of his name (_bg_evp_scrub2). */
  if cardinality(v_out) > 0 then
    v_res := public._bg_evp_scrub2(v_res, v_outnames, (select array_agg(lower(btrim(tp.display_name))) from public.tournament_players tp where tp.tournament_id = p_tid and tp.user_id = any(v_out)), (select array_agg(u::text) from unnest(v_out) u), v_alias);
  end if;
  return v_res;
end $function$;
