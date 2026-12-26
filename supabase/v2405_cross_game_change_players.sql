-- APPLIED LIVE 2026-12-25 (migration v2405_cross_game_change_players). Record only.
-- v2405 (Tyler 12/25): players can be added to or taken out of a cross game that is already set.
-- bg_t2_crossbets_change reads an optional p_bet.names. Left out (every older app version) = the players stay as they are.
do $m$
declare s text; o text;
begin
  select pg_get_functiondef('public.bg_t2_crossbets_change(uuid,integer,text,jsonb)'::regprocedure) into s;
  if position('v2405' in s) > 0 then return; end if;
  o := s;
  s := replace(s, $a$  v_kind := p_bet->>'kind';
$a$, $b$  -- v2405: a new list of players, checked the same way as when a game is set
  if p_bet ? 'names' then
    if jsonb_typeof(p_bet->'names') <> 'array' or jsonb_array_length(p_bet->'names') > 20 then return jsonb_build_object('ok', false, 'reason', 'bad_names'); end if;
    if exists (select 1 from jsonb_array_elements(p_bet->'names') x where jsonb_typeof(x) <> 'string' or length(btrim(x #>> '{}')) = 0 or length(x #>> '{}') > 80) then
      return jsonb_build_object('ok', false, 'reason', 'bad_names');
    end if;
    select array_agg(distinct public._bg_xb_name_key(x) order by public._bg_xb_name_key(x)) into v_keys from jsonb_array_elements_text(p_bet->'names') x;
    v_n := coalesce(array_length(v_keys, 1), 0);
    if v_n <> jsonb_array_length(p_bet->'names') then return jsonb_build_object('ok', false, 'reason', 'bad_names'); end if;
    if exists (select 1 from unnest(v_keys) k where not exists (select 1 from public.tournament_players tp where tp.tournament_id = p_tid and public._bg_xb_name_key(tp.display_name) = k)) then
      return jsonb_build_object('ok', false, 'reason', 'not_in_field');
    end if;
    v_bet := v_bet || jsonb_build_object('names', p_bet->'names');
  end if;

  v_kind := p_bet->>'kind';
$b$);
  if s = o then raise exception 'v2405: anchor not found'; end if;
  execute s;
end $m$;
