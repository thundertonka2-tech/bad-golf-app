-- v2358 events: a commissioner who is not on a live card, and did not start it, could not add a late player to it.
-- WHY: RLS lets only the card's owner_uid, its participants and app admins update a games row, so saveGame was refused. bg_t2_save_round is the
--      commissioner's way in, but it did not take 'joinedRound' (the hole a late player starts on) and a new player had no score line.
-- CHANGE: public.bg_t2_save_round only: 'joinedRound' added to the allowed keys; a player with no score line gets 18 blanks. It never touches a line that exists.
-- SAFE FOR OLD BUILDS: v2341 sends the same keys as before; same result. A patch that has 'players' and full score lines is unchanged.
-- UNDO: run the function again without 'joinedRound' and without the v2358 block.
-- CHECKED: only against the offline stand-in (qa/qa_v2352_events_removed_stays_off.js). NOT run on the live database.
CREATE OR REPLACE FUNCTION public.bg_t2_save_round(p_code text, p_patch jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid   uuid := auth.uid();
  v_row   public.games%rowtype;
  v_tid   uuid;
  v_data  jsonb;
  v_at    timestamptz;
  v_k     text;
  v_allowed text[] := array['finishedAt','finishOpen','games','players','settledMoney','t2','wolfData','groupGames','removedPlayerIds','removedPlayerNames','joinedRound'];
begin
  if v_uid is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_code is null or p_code = '' or position(':' in p_code) > 0 then
    raise exception 'bad code' using errcode = '22023';
  end if;
  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception 'bad patch' using errcode = '22023';
  end if;
  for v_k in select k from jsonb_object_keys(p_patch) k loop
    if not (v_k = any (v_allowed)) then
      raise exception 'key % not allowed', v_k using errcode = '22023';
    end if;
  end loop;

  select * into v_row from public.games where code = p_code for update;
  if not found or v_row.type is distinct from 'game' then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  v_tid := public.bg_round_tid(v_row.data);
  if v_tid is null or v_row.data->'t2'->>'tournamentId' is null then
    raise exception 'not allowed' using errcode = '42501';   -- not an event round
  end if;
  if not coalesce(public._t2_can_manage(v_tid), false) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  v_data := coalesce(v_row.data, '{}'::jsonb) || p_patch;   -- top-level keys replaced
  -- v2358: a player added to a live card by a commissioner who is not on it needs his own empty score line. Only ever ADDS a missing line.
  if p_patch ? 'players' and jsonb_typeof(v_data->'players') = 'array' then
    if jsonb_typeof(v_data->'scores') is distinct from 'object' then v_data := jsonb_set(v_data, '{scores}', '{}'::jsonb, true); end if;
    for v_k in select p->>'id' from jsonb_array_elements(v_data->'players') p where coalesce(p->>'id','') <> '' loop
      if not (v_data->'scores' ? v_k) then
        v_data := jsonb_set(v_data, array['scores', v_k], (select jsonb_agg(null::text) from generate_series(1, 18)), true);
      end if;
    end loop;
  end if;
  update public.games
     set data = v_data, updated_at = now()
   where code = p_code
   returning updated_at, data into v_at, v_data;

  return jsonb_build_object('ok', true, 'updated_at', public.bg_iso_ms(v_at), 'data', v_data);
end $function$;
