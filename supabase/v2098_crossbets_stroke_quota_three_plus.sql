-- v2098 (Tyler 11/28): Stroke play / Quota cross bets may name 3..8 players (ONE game, winner takes from each).
-- Match play stays exactly two; Nassau stays 2..5. A 3+ Stroke/Quota game is always a flat amount (per = false).
-- APPLIED to project ojclesuwxhtzvrymqrwg on 2026-11-28 as migration v2098_crossbets_add_stroke_quota_three_plus_one_game.
-- It edits the live bg_t2_crossbets_add in place (two exact-text replacements), so it is safe to re-run only on the
-- v2054 body; on an already-patched function it raises 'anchor not found' and changes nothing.
do $mig$
declare
  v_def text; v_old1 text; v_new1 text; v_old2 text; v_new2 text;
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bg_t2_crossbets_add';
  if v_def is null then raise exception 'bg_t2_crossbets_add not found'; end if;
  v_old1 := 'or (v_kind <> ''nassau'' and v_n <> 2) or v_n > 5 then';
  v_new1 := 'or (v_kind = ''match'' and v_n <> 2) or v_n > (case when v_kind = ''nassau'' then 5 when v_kind = ''match'' then 2 else 8 end) then';
  v_old2 := '''per'', case when v_kind in (''stroke'', ''quota'') then coalesce((v_b->>''per'')::boolean, false) else false end,';
  v_new2 := '''per'', case when v_kind in (''stroke'', ''quota'') and v_n = 2 then coalesce((v_b->>''per'')::boolean, false) else false end,';
  if position(v_old1 in v_def) = 0 or position(v_old2 in v_def) = 0 then raise exception 'anchor not found (1=% 2=%)', position(v_old1 in v_def), position(v_old2 in v_def); end if;
  v_def := replace(replace(v_def, v_old1, v_new1), v_old2, v_new2);
  execute v_def;
end
$mig$;
