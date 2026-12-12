-- Bad Golf — live definitions of three triggers on public.games that decide who owns a row and what a
-- phone may write. Exported read-only 2026-12-12 with pg_get_functiondef(). REFERENCE ONLY — do not run.
-- (bg_games_guard_check, bg_guard_games_write, bg_sync_round_participants and bg_resolve_player_uids are
--  also on this path; their live bodies are byte-identical to copies already in the repo, so not repeated.)

-- trg_bg_set_row_type  BEFORE INSERT OR UPDATE: sets type, owner_uid and participants. A phone can never
-- change a round's owner or remove anyone from participants; it can only add itself.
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
        new.participants := (select array_agg(distinct x)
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
$function$
;

-- bg_games_write_guard  BEFORE INSERT OR UPDATE OF data, code: runs bg_games_guard_check for every
-- signed-in non-admin write (the server itself and admins skip it).
CREATE OR REPLACE FUNCTION public.bg_trg_games_write_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_why text;
begin
  if current_user <> 'authenticated' or auth.uid() is null then
    return new;
  end if;
  if public.is_admin() then return new; end if;
  v_why := public.bg_games_guard_check(new.code, case when tg_op = 'UPDATE' then old.data else null end, new.data, auth.uid());
  if v_why is not null then
    raise exception 'Bad Golf: write to % refused (%)', new.code, v_why using errcode = '42501';
  end if;
  return new;
end;
$function$
;

-- bg_guard_bulk_insert / bg_guard_bulk_update  AFTER ... FOR EACH STATEMENT: a phone may not change more than 25 rows at once.
CREATE OR REPLACE FUNCTION public.bg_guard_bulk_write()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare n int;
begin
  -- server-side / service_role has no auth.uid(); admins are trusted for bulk work
  if auth.uid() is null then return null; end if;
  if public.is_admin() then return null; end if;
  -- LIMIT 26 so this never scans a large transition table
  select count(*) into n from (select 1 from changed limit 26) t;
  if n > 25 then
    raise exception 'BG_BULK_WRITE_BLOCKED: % rows in one statement exceeds the 25-row client limit', n
      using hint = 'The app writes at most 20 rows per statement. Bulk edits are admin-only.';
  end if;
  return null;
end $function$
;
