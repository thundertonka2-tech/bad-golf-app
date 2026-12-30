-- v2478 (12/30/2026): the TV board reads "Private player" for a player with "Show me on public event pages" off. APPLIED LIVE 12/30/2026.
-- A player who turned off "Show me on public event pages" is "Private player" on the TV board too. Every score, pool and match stays: only the name (and account id) changes.
create or replace function public._bg_tv_alias(j jsonb, p_keys text[], p_names text[], p_uids text[], p_alias text[]) returns jsonb language plpgsql stable set search_path to 'public', 'pg_temp' as $f$
declare k text; v jsonb; o jsonb; i int; s text;
begin
  if jsonb_typeof(j) = 'object' then
    o := '{}'::jsonb;
    for k, v in select * from jsonb_each(j) loop
      if k = any(p_uids) then continue; end if;
      i := array_position(p_keys, public._t2_name_key(k));
      o := o || jsonb_build_object(case when i is null then k else p_alias[i] end, public._bg_tv_alias(v, p_keys, p_names, p_uids, p_alias));
    end loop;
    if jsonb_typeof(j->'name') = 'string' then i := array_position(p_keys, public._t2_name_key(j->>'name'));
      if i is not null then o := (o - 'lastName' - 'nickname' - 'nick' - 'displayName') || jsonb_build_object('firstName', p_alias[i]); end if; end if;
    return o;
  elsif jsonb_typeof(j) = 'array' then
    return coalesce((select jsonb_agg(public._bg_tv_alias(e, p_keys, p_names, p_uids, p_alias) order by x.n) from jsonb_array_elements(j) with ordinality x(e, n)), '[]'::jsonb);
  elsif jsonb_typeof(j) = 'string' then
    s := j #>> '{}'; if s = any(p_uids) then return 'null'::jsonb; end if;
    i := array_position(p_keys, public._t2_name_key(s)); if i is not null then return to_jsonb(p_alias[i]); end if;
    if exists (select 1 from unnest(p_names) n where (position(' ' in n) > 0 or length(n) >= 6) and position(n in lower(s)) > 0) then return to_jsonb(''::text); end if;
  end if;
  return j;
end $f$;
revoke all on function public._bg_tv_alias(jsonb, text[], text[], text[], text[]) from public, anon, authenticated;
do $x$ declare d text; a1 text := $q$declare t record;$q$; b1 text := $q$declare t record; v_res jsonb; v_out text[]; v_keys text[]; v_nm text[]; v_al text[];$q$;
  a2 text := $q$  return jsonb_build_object(
    'id', t.id,$q$; b2 text := $q$  select array_agg(tp.user_id::text order by tp.created_at, tp.id), array_agg(public._t2_name_key(tp.display_name) order by tp.created_at, tp.id), array_agg(lower(btrim(tp.display_name)) order by tp.created_at, tp.id),
         array_agg('Private player' || case when n > 1 then ' ' || n else '' end order by tp.created_at, tp.id) into v_out, v_keys, v_nm, v_al
    from (select tp0.*, row_number() over (order by tp0.created_at, tp0.id) n from public.tournament_players tp0 join public.profiles pr on pr.id = tp0.user_id where tp0.tournament_id = p_tid and pr.public_events = false) tp;
  v_res := jsonb_build_object(
    'id', t.id,$q$; a3 text := $q$'[]'::jsonb));
end $q$; b3 text := $q$'[]'::jsonb));
  if v_out is not null then v_res := public._bg_tv_alias(v_res, v_keys, v_nm, v_out, v_al); end if;
  return v_res;
end $q$;
begin d := pg_get_functiondef('public.bg_tv_board(uuid,text)'::regprocedure); if position('_bg_tv_alias' in d) > 0 then raise notice 'already applied'; return; end if;
  if position(a1 in d) = 0 or position(a2 in d) = 0 or position(a3 in d) = 0 then raise exception 'bg_tv_board changed since: not applied'; end if;
  execute replace(replace(replace(d, a1, b1), a2, b2), a3, b3); end $x$;
-- UNDO: run bg_tv_board_now.sql (the function as it is today), then: drop function public._bg_tv_alias(jsonb, text[], text[], text[], text[]);
