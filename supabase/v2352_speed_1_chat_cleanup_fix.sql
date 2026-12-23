-- v2352 speed QA (1 of 2): the nightly tourney-chat clean-up has failed every night (7 of 7 in the last week).
-- STATUS: APPLIED live 2026-12-23 by the lead (dry run first).
-- WHY   Any SERVER write (cron, no signed-in user) to a row in public.games whose participants list is empty fails:
--       array_agg over nothing is NULL and the column is NOT NULL. 23 rows are like that (13 tourney chats, 10 rounds).
--       bg_t2chat_prune stops on the first one, so no chat older than 5 days is ever removed.
-- CHANGE one expression in the trigger function bg_set_row_type: coalesce(array_agg(distinct x), '{}').
--       Signed-in phones (any build) take the other branch: nothing changes for them.
-- AFTER the 4:55 AM Central job starts working again, so tourney chat messages older than 5 days go that night
--       (Tyler's 12/12 rule), including the backlog. Look first with:  select public.bg_t2chat_prune(5, true);
-- WHEN  it sits in the path of every score save, so watch the logs for save errors after applying it.
-- UNDO  the version before this is in supabase/live_export_2026-12-12/functions_games_row_guards.sql (same as live, md5 checked).
-- TESTED on a local Postgres 16: qa/qa_v2352_speed_sql.sh
CREATE OR REPLACE FUNCTION public.bg_set_row_type()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_key text;
begin
  new.type := case
    when new.code is null then null
    when position(':' in new.code) = 0 then 'game'
    else split_part(new.code, ':', 1)
  end;

  -- Owner-keyed namespaces: the uid is part of the primary key, so the code is the
  -- authoritative source. Always re-derive -- a client cannot claim someone else's row.
  if new.type in ('roster','recent','mytomb') then
    v_key := split_part(new.code, ':', 2);
    if v_key ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      new.owner_uid := v_key::uuid;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if v_uid is null then
      -- Server-side / service_role (migrations, backfills): trust the supplied value.
      null;
    else
      -- v994: any CLIENT update leaves ownership exactly as it was, NULL included.
      new.owner_uid := old.owner_uid;
    end if;
  elsif new.owner_uid is null and v_uid is not null then
    new.owner_uid := v_uid;
  end if;

  -- ---- participants (2026-08-27 §0.1 Phase A; 2026-10-08 server-side growth) -------
  -- Server-authored, append-only, never client-settable. A CLIENT write can only add
  -- its own uid. A SERVER write (no auth.uid(): backfills) may ADD uids but can never
  -- remove one -- the old list is always kept.
  if new.type = 'game' then
    if tg_op = 'UPDATE' then
      if v_uid is null then
        new.participants := (select coalesce(array_agg(distinct x), '{}'::uuid[])   -- v2352: an empty list stays empty, never NULL
                               from unnest(coalesce(old.participants, '{}'::uuid[])
                                        || coalesce(new.participants, '{}'::uuid[])) x);
      else
        new.participants := old.participants;          -- discard whatever the client sent
        if not (v_uid = ANY(coalesce(new.participants, '{}'::uuid[]))) then
          new.participants := coalesce(new.participants, '{}'::uuid[]) || v_uid;
        end if;
      end if;
    else
      new.participants := coalesce(new.participants, '{}'::uuid[]);
      if v_uid is not null and not (v_uid = ANY(new.participants)) then
        new.participants := new.participants || v_uid;
      end if;
    end if;
  end if;

  return new;
end;
$function$;
