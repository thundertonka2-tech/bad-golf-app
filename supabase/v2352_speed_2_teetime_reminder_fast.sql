-- v2352 speed QA (2 of 2): the hourly "course preview" reminder keeps one database CPU busy 3.6 s every hour (at :25).
-- STATUS: APPLIED live 2026-12-23 by the lead.
-- WHY   for each open tee time ever posted (42 now, growing) it reads pg_timezone_names, about 80 ms a time, before looking at the date.
-- CHANGE skip tee times more than 2 days away first, and do not look up the default zone. Reminders sent are the same:
--       checked against all live tee times, every hour since 6/1: 101 of 101 reminder windows still pass.
-- UNDO  the version before this is at the bottom of this file, commented out (same as live, md5 checked).
-- TESTED on a local Postgres 16: qa/qa_v2352_speed_sql.sh
CREATE OR REPLACE FUNCTION public.bg_teetime_preview_reminders()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_arr   jsonb;
  e       jsonb;
  v_tz    text;
  v_time  text;
  v_tee   timestamptz;
  v_ids   uuid[];
  v_n     int := 0;
  v_course text;
  v_clock text;
  v_uuid  constant text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
begin
  select data into v_arr from public.games where code = 'shared:tourneys';
  if v_arr is null or jsonb_typeof(v_arr) <> 'array' then return 0; end if;

  for e in select x from jsonb_array_elements(v_arr) x loop
    continue when coalesce(e ->> 'type', '') <> 'teetime';
    continue when coalesce(e ->> 'status', '') in ('cancelled', 'complete', 'live');
    continue when coalesce(e ->> '_ttDeleted', '') = 'true' or coalesce(e ->> 'isTemplate', '') = 'true';
    continue when nullif(e ->> 'activeCode', '') is not null;
    continue when coalesce(e ->> 'date', '') !~ '^\d{4}-\d{2}-\d{2}$';
    continue when nullif(e ->> 'courseId', '') is null or nullif(e ->> 'id', '') is null;

    -- v2352: days away in any time zone -> skip before the slow time-zone lookup (80 ms each)
    continue when (e ->> 'date') not between to_char(now() - interval '2 days', 'YYYY-MM-DD') and to_char(now() + interval '2 days', 'YYYY-MM-DD');

    v_tz := coalesce(nullif(e ->> 'tz', ''), 'America/Chicago');
    if v_tz <> 'America/Chicago' and not exists (select 1 from pg_timezone_names where name = v_tz) then v_tz := 'America/Chicago'; end if;
    v_time := substring(coalesce(e ->> 'time', '') from '^(\d{1,2}:\d{2})');
    begin
      v_tee := ((e ->> 'date') || ' ' || coalesce(v_time, '10:00'))::timestamp at time zone v_tz;
    exception when others then continue;
    end;
    continue when not (now() >= v_tee - interval '2 hours' and now() < v_tee - interval '1 hour');
    continue when exists (select 1 from public.bg_teetime_notif_log l where l.tt_id = e ->> 'id' and l.kind = 'preview');

    select array_agg(distinct s.u) into v_ids
      from (
        select (p ->> 'uid')::uuid as u
          from jsonb_array_elements(case when jsonb_typeof(e -> 'playersList') = 'array' then e -> 'playersList' else '[]'::jsonb end) p
         where coalesce(p ->> 'uid', '') ~ v_uuid
           and coalesce(p ->> 'status', '') <> 'declined'
        union
        select (e ->> 'createdByUid')::uuid where coalesce(e ->> 'createdByUid', '') ~ v_uuid
      ) s
     where not exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(e -> 'declined') = 'array' then e -> 'declined' else '[]'::jsonb end) d where d = s.u::text)
       and not (jsonb_typeof(e -> 'left') = 'object' and (e -> 'left') ? ('u:' || s.u::text))
       -- v1916: its own switch in Settings > Notifications ("Course preview before my tee time")
       and not exists (select 1 from public.notif_prefs np where np.user_id = s.u and np.teetime_preview = false);

    insert into public.bg_teetime_notif_log (tt_id, kind) values (e ->> 'id', 'preview') on conflict do nothing;
    continue when v_ids is null or array_length(v_ids, 1) is null;

    v_course := coalesce(nullif(btrim(e ->> 'course'), ''), 'the course');
    v_clock := case when v_time is null then null
                    else btrim(to_char(((e ->> 'date') || ' ' || v_time)::timestamp, 'FMHH12:MI AM')) end;
    perform public._league_push(
      v_ids,
      'Bad Golf',
      case when v_clock is null
           then 'Today at ' || v_course || '. Tap to preview the course before you get there.'
           else 'Tee time today at ' || v_course || ', ' || v_clock || '. Tap to preview the course before you get there.' end,
      jsonb_build_object('type', 'teetime_preview', 'tt', e ->> 'id', 'course_id', e ->> 'courseId'),
      'ttpv:' || (e ->> 'id'));
    v_n := v_n + 1;
  end loop;
  return v_n;
end
$function$;

-- UNDO: the version before v2352
-- CREATE OR REPLACE FUNCTION public.bg_teetime_preview_reminders()
--  RETURNS integer
--  LANGUAGE plpgsql
--  SECURITY DEFINER
--  SET search_path TO 'public'
-- AS $function$
-- declare
--   v_arr   jsonb;
--   e       jsonb;
--   v_tz    text;
--   v_time  text;
--   v_tee   timestamptz;
--   v_ids   uuid[];
--   v_n     int := 0;
--   v_course text;
--   v_clock text;
--   v_uuid  constant text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
-- begin
--   select data into v_arr from public.games where code = 'shared:tourneys';
--   if v_arr is null or jsonb_typeof(v_arr) <> 'array' then return 0; end if;
-- 
--   for e in select x from jsonb_array_elements(v_arr) x loop
--     continue when coalesce(e ->> 'type', '') <> 'teetime';
--     continue when coalesce(e ->> 'status', '') in ('cancelled', 'complete', 'live');
--     continue when coalesce(e ->> '_ttDeleted', '') = 'true' or coalesce(e ->> 'isTemplate', '') = 'true';
--     continue when nullif(e ->> 'activeCode', '') is not null;
--     continue when coalesce(e ->> 'date', '') !~ '^\d{4}-\d{2}-\d{2}$';
--     continue when nullif(e ->> 'courseId', '') is null or nullif(e ->> 'id', '') is null;
-- 
--     v_tz := coalesce(nullif(e ->> 'tz', ''), 'America/Chicago');
--     if not exists (select 1 from pg_timezone_names where name = v_tz) then v_tz := 'America/Chicago'; end if;
--     v_time := substring(coalesce(e ->> 'time', '') from '^(\d{1,2}:\d{2})');
--     begin
--       v_tee := ((e ->> 'date') || ' ' || coalesce(v_time, '10:00'))::timestamp at time zone v_tz;
--     exception when others then continue;
--     end;
--     continue when not (now() >= v_tee - interval '2 hours' and now() < v_tee - interval '1 hour');
--     continue when exists (select 1 from public.bg_teetime_notif_log l where l.tt_id = e ->> 'id' and l.kind = 'preview');
-- 
--     select array_agg(distinct s.u) into v_ids
--       from (
--         select (p ->> 'uid')::uuid as u
--           from jsonb_array_elements(case when jsonb_typeof(e -> 'playersList') = 'array' then e -> 'playersList' else '[]'::jsonb end) p
--          where coalesce(p ->> 'uid', '') ~ v_uuid
--            and coalesce(p ->> 'status', '') <> 'declined'
--         union
--         select (e ->> 'createdByUid')::uuid where coalesce(e ->> 'createdByUid', '') ~ v_uuid
--       ) s
--      where not exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(e -> 'declined') = 'array' then e -> 'declined' else '[]'::jsonb end) d where d = s.u::text)
--        and not (jsonb_typeof(e -> 'left') = 'object' and (e -> 'left') ? ('u:' || s.u::text))
--        -- v1916: its own switch in Settings > Notifications ("Course preview before my tee time")
--        and not exists (select 1 from public.notif_prefs np where np.user_id = s.u and np.teetime_preview = false);
-- 
--     insert into public.bg_teetime_notif_log (tt_id, kind) values (e ->> 'id', 'preview') on conflict do nothing;
--     continue when v_ids is null or array_length(v_ids, 1) is null;
-- 
--     v_course := coalesce(nullif(btrim(e ->> 'course'), ''), 'the course');
--     v_clock := case when v_time is null then null
--                     else btrim(to_char(((e ->> 'date') || ' ' || v_time)::timestamp, 'FMHH12:MI AM')) end;
--     perform public._league_push(
--       v_ids,
--       'Bad Golf',
--       case when v_clock is null
--            then 'Today at ' || v_course || '. Tap to preview the course before you get there.'
--            else 'Tee time today at ' || v_course || ', ' || v_clock || '. Tap to preview the course before you get there.' end,
--       jsonb_build_object('type', 'teetime_preview', 'tt', e ->> 'id', 'course_id', e ->> 'courseId'),
--       'ttpv:' || (e ->> 'id'));
--     v_n := v_n + 1;
--   end loop;
--   return v_n;
-- end
-- $function$;
