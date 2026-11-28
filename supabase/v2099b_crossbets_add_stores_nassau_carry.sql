-- Tyler 11/28: the Cross bets screen's "Carry overs" choice for a Nassau was dropped by bg_t2_crossbets_add
-- (the stored bet had no `carry`, so the engine fell back to its default: off for two players, ON for three or more).
-- Store what the screen sent. Only Nassau bets get the key.
-- APPLIED to project ojclesuwxhtzvrymqrwg on 2026-11-28 as migration crossbets_add_stores_nassau_carry.
do $mig$
declare v_def text; v_old text; v_new text;
begin
  select pg_get_functiondef(p.oid) into v_def from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bg_t2_crossbets_add';
  if v_def is null then raise exception 'bg_t2_crossbets_add not found'; end if;
  v_old := '''byUid'', v_uid));';
  v_new := '''byUid'', v_uid) || (case when v_kind = ''nassau'' then jsonb_build_object(''carry'', coalesce((v_b->>''carry'')::boolean, false)) else ''{}''::jsonb end));';
  if position(v_old in v_def) = 0 then raise exception 'anchor not found'; end if;
  if position('jsonb_build_object(''carry''' in v_def) > 0 then raise exception 'already patched'; end if;
  v_def := replace(v_def, v_old, v_new);
  execute v_def;
end
$mig$;
