-- UNDO for v2446_event_page_hidden_cross_game.sql (applied 12/28/2026; this undo has NOT been run): bg_event_page exactly as v2443 left it (a hidden player's cross game is not on the page), and the v2446 helper removed.
-- No data is touched.

CREATE OR REPLACE FUNCTION public.bg_event_page(p_tid uuid, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_res jsonb; t record; v_vans jsonb; v_out uuid[]; v_outnames text[]; v_days jsonb; v_rounds jsonb; v_photos jsonb; v_players jsonb; v_games jsonb;
begin
  select id, name, num_days, status, settings into t from public.tournaments where id = p_tid;
  if t.id is null then return null; end if;
  if coalesce(length(t.settings->>'pageKey'), 0) < 12 or p_key is distinct from (t.settings->>'pageKey') then return null; end if;
  select array_agg(tp.user_id), array_agg(public._t2_name_key(tp.display_name)) into v_out, v_outnames
    from public.tournament_players tp join public.profiles pr on pr.id = tp.user_id
   where tp.tournament_id = p_tid and pr.public_events = false;
  v_out := coalesce(v_out, '{}'::uuid[]); v_outnames := coalesce(v_outnames, '{}'::text[]);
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
            'n', g.group_number, 'time', g.tee_time,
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
                      'tourneyLongPutt','tourneySidePots','tourneyPot','withdrawn','teamsSet','numPlayers','type','flights','longDriveDay','longDriveDayF','tourneyScramble','teamNames','crossBets','crossRenames','tourneyBestBall','eventPools','canceledDays','canceled']) k
   where t.settings ? k;
  v_res := jsonb_build_object('id', t.id, 'name', t.name, 'num_days', t.num_days, 'status', t.status,
    'settings', jsonb_build_object('flights', t.settings->'flights', 'type', t.settings->'type', 'sponsors', t.settings->'sponsors',
                                   'team_names', jsonb_build_object('A', (select team_a_name from public.tournaments where id = p_tid), 'B', (select team_b_name from public.tournaments where id = p_tid)),
                                   'logoA', t.settings->'logoA', 'logoB', t.settings->'logoB', 'logo', t.settings->'logo'),
    'vans', v_vans,
    'game_settings', v_games, 'players', v_players,
    'days', v_days, 'rounds', v_rounds, 'photos', v_photos);
  /* v2443: a player with public events off must not be named anywhere in the page's data (game lists, cross games, notes), nor any account id of his */
  if cardinality(v_out) > 0 then
    v_res := public._bg_evp_scrub(v_res, v_outnames, (select array_agg(lower(btrim(tp.display_name))) from public.tournament_players tp where tp.tournament_id = p_tid and tp.user_id = any(v_out)), (select array_agg(u::text) from unnest(v_out) u));
  end if;
  return v_res;
end $function$;

drop function if exists public._bg_evp_scrub2(jsonb, text[], text[], text[], text[]);
