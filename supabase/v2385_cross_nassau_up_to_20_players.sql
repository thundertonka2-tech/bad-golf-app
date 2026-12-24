-- APPLIED LIVE 2026-12-24 (migration v2385_cross_nassau_up_to_20_players). Record only.
-- Gregory 12/24: one cross-group Nassau took at most 5 players on the server while the app offers the whole field. 5 -> 20.
do $mig$
declare d text; r record;
begin
  for r in select * from (values
    ('bg_t2_crossbets_add',      'when v_kind = ''nassau'' then 5 when',  'when v_kind = ''nassau'' then 20 when'),
    ('bg_t2_crossbets_change',   'when v_kind = ''nassau'' then 5 when',  'when v_kind = ''nassau'' then 20 when'),
    ('bg_t2_save_cross_results', 'array_length(v_keys, 1) not between 2 and 5)', 'array_length(v_keys, 1) not between 2 and 20)')
  ) v(fn, o, n) loop
    select pg_get_functiondef(p.oid) into strict d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = r.fn;
    if (length(d) - length(replace(d, r.o, ''))) <> length(r.o) then raise exception '% : limit not found exactly once', r.fn; end if;
    execute replace(d, r.o, r.n);
  end loop;
end $mig$;
