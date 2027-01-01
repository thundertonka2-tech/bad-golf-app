-- v2486 (Tyler 1/1/27: "Gregory started it but my phone could not connect to it. Neither could Chris Curry").
-- The app marked the group as started, then sent the round as a second request. His phone went to sleep between the two: for 50 minutes the group pointed at a round that did not exist.
-- One call now does both, or neither. Runs as the caller, so the same rules as today decide who may start a group. Older builds keep their two requests.
-- Undo: drop function public.bg_t2_start_group(uuid, text, jsonb);
create or replace function public.bg_t2_start_group(p_group uuid, p_code text, p_data jsonb)
returns jsonb language plpgsql security invoker set search_path to 'public', 'pg_temp' as $$
declare v_cur text; v_at timestamptz; v_data jsonb;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if p_group is null or p_code is null or p_code = '' or position(':' in p_code) > 0 then raise exception 'bad code' using errcode = '22023'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or p_data->'t2'->>'groupId' is distinct from p_group::text then raise exception 'bad data' using errcode = '22023'; end if;
  update tournament_groups set game_code = p_code where id = p_group and game_code is null;
  if not found then
    select game_code into v_cur from tournament_groups where id = p_group;
    if v_cur is distinct from p_code then return jsonb_build_object('ok', false, 'taken', v_cur is not null, 'code', v_cur); end if;
    select updated_at, data into v_at, v_data from games where code = p_code;   -- the same call again (the first answer got lost): already done
    if found then return jsonb_build_object('ok', true, 'again', true, 'updated_at', public.bg_iso_ms(v_at), 'data', v_data); end if;
  end if;
  insert into games (code, data, updated_at) values (p_code, p_data, now()) returning updated_at, data into v_at, v_data;
  if v_data is null then raise exception 'round not stored' using errcode = 'P0001'; end if;   -- refused (a deleted code): the group is given back too
  return jsonb_build_object('ok', true, 'updated_at', public.bg_iso_ms(v_at), 'data', v_data);
end $$;
revoke all on function public.bg_t2_start_group(uuid, text, jsonb) from public, anon;
grant execute on function public.bg_t2_start_group(uuid, text, jsonb) to authenticated;
