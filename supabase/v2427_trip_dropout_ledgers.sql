-- v2427: a player who leaves a trip (Tyler 12/26 full test of trips).
-- 1) What he owed another player (not the commissioner) moves to everyone else TOWARD THAT PLAYER, not toward the commissioner.
-- 2) Changing a cost after he left keeps him settled: his leaving is worked out again from what he left in ("keep").
-- An adjustment row's split: { dropout, refund, to:[ids], keep:{c|creditor: cents}, led:{c|creditor:{member:cents}}, amounts:{member:cents} (all ledgers together, what older apps read) }

create or replace function public._trip_parts_of(p_type text, p_split jsonb, p_amt bigint, p_active uuid[], p_commish uuid)
returns jsonb language plpgsql immutable set search_path to 'public' as $f$
declare o jsonb := '{}'; ids uuid[] := '{}'; kv record; x uuid; v bigint; n int; base bigint; rem bigint; tgt uuid;
begin
  if p_type in ('custom','nights') then
    for kv in select key, value from jsonb_each_text(coalesce(p_split->'amounts','{}'::jsonb)) loop
      begin v := round(kv.value::numeric); exception when others then v := 0; end;
      if v <> 0 then o := o || jsonb_build_object(kv.key, v); end if;
    end loop;
    return o;
  end if;
  if jsonb_typeof(p_split->'members') = 'array' and jsonb_array_length(p_split->'members') > 0 then
    for kv in select value from jsonb_array_elements_text(p_split->'members') as value loop
      begin x := kv.value::uuid; exception when others then x := null; end;
      if x is not null and not (x = any(ids)) then ids := ids || x; end if;
    end loop;
  else ids := coalesce(p_active,'{}'); end if;
  n := coalesce(array_length(ids,1),0);
  if n = 0 or p_amt = 0 then return o; end if;
  base := trunc(p_amt::numeric / n); rem := p_amt - base * n;
  tgt := case when p_commish is not null and p_commish = any(ids) then p_commish else ids[1] end;
  foreach x in array ids loop o := o || jsonb_build_object(x::text, base + case when x = tgt then rem else 0 end); end loop;
  return o;
end $f$;

-- one member's part of the ordinary costs, by who is owed it ('c' = the commissioner). p_eff: after money that came back.
create or replace function public._trip_led_share(p_trip uuid, p_mid uuid, p_eff boolean)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare t record; e record; commish uuid; active uuid[]; r jsonb; pa jsonb; o jsonb := '{}'; k text; v bigint;
begin
  select * into t from public.trips where id = p_trip;
  select id into commish from public.trip_members where trip_id = p_trip and user_id = t.created_by order by created_at limit 1;
  select coalesce(array_agg(id order by created_at, id), '{}') into active from public.trip_members where trip_id = p_trip and coalesce(status,'in') <> 'out';
  for e in select * from public.trip_expenses where trip_id = p_trip and coalesce(kind,'expense') <> 'adjust' and not coalesce(pay_on_own,false) and (split->>'auto') is null order by created_at loop
    r := case when p_eff then public._trip_refund_of(t.canceled_at is not null, t.canceled_days, e.amount_cents::bigint, e.refund) end;
    pa := case when r is not null then public._trip_parts_of('custom', r, 0, active, commish) else public._trip_parts_of(e.split_type, e.split, e.amount_cents::bigint, active, commish) end;
    v := coalesce((pa->>(p_mid::text))::bigint, 0);
    k := case when t.money_flow <> 'direct' and e.paid_by is not null and e.paid_by is distinct from commish then e.paid_by::text else 'c' end;
    if v <> 0 then o := o || jsonb_build_object(k, coalesce((o->>k)::bigint,0) + v); end if;
  end loop;
  return o;
end $f$;

create or replace function public._trip_dropout_rebalance(p_trip uuid)
returns void language plpgsql security definer set search_path to 'public' as $f$
declare a record; b record; commish uuid; mid uuid; sh jsonb; keep jsonb; led jsonb; amts jsonb; one jsonb; ks text[]; k text; ids uuid[]; x uuid; mv bigint; tot bigint; n int; base bigint; rem bigint; tgt uuid; sp jsonb;
begin
  if not exists (select 1 from public.trip_expenses where trip_id = p_trip and kind = 'adjust' and split ? 'keep') then return; end if;
  if not exists (select 1 from public.trips where id = p_trip) then return; end if;
  select m.id into commish from public.trip_members m join public.trips t on t.id = m.trip_id and t.created_by = m.user_id where m.trip_id = p_trip order by m.created_at limit 1;
  for a in select * from public.trip_expenses where trip_id = p_trip and kind = 'adjust' and split ? 'keep' order by created_at, id loop
    begin mid := (a.split->>'dropout')::uuid; exception when others then continue; end;
    sh := public._trip_led_share(p_trip, mid, false); keep := coalesce(a.split->'keep','{}'::jsonb);
    -- plus what earlier leavers passed on to him
    for b in select * from public.trip_expenses where trip_id = p_trip and kind = 'adjust' and (created_at, id) < (a.created_at, a.id) order by created_at, id loop
      if b.split ? 'led' then
        for k in select jsonb_object_keys(b.split->'led') loop
          if coalesce((b.split->'led'->k->>(mid::text))::bigint,0) <> 0 then sh := sh || jsonb_build_object(k, coalesce((sh->>k)::bigint,0) + (b.split->'led'->k->>(mid::text))::bigint); end if;
        end loop;
      elsif coalesce((b.split->'amounts'->>(mid::text))::numeric,0) <> 0 then sh := sh || jsonb_build_object('c', coalesce((sh->>'c')::bigint,0) + round((b.split->'amounts'->>(mid::text))::numeric)); end if;
    end loop;
    -- who carries it: the players who were there then and still are, and anyone who has joined the costs since
    select coalesce(array_agg(m.id order by coalesce(o.i, 100000), m.created_at, m.id), '{}') into ids
      from public.trip_members m left join lateral (select w.i from jsonb_array_elements_text(coalesce(a.split->'to','[]'::jsonb)) with ordinality w(v,i) where w.v = m.id::text limit 1) o on true
     where m.trip_id = p_trip and m.id <> mid and coalesce(m.status,'in') <> 'out' and (o.i is not null or public._trip_led_share(p_trip, m.id, false) <> '{}'::jsonb);
    n := coalesce(array_length(ids,1),0); if n = 0 then continue; end if;
    tgt := case when commish = any(ids) then commish else ids[1] end;
    select array_agg(distinct q) into ks from (select jsonb_object_keys(sh) q union select jsonb_object_keys(keep)) z;
    led := '{}'; amts := '{}'; tot := 0;
    foreach k in array coalesce(ks,'{}') loop
      mv := coalesce((sh->>k)::bigint,0) - case when k = mid::text then least(coalesce((keep->>k)::bigint,0), greatest(coalesce((sh->>k)::bigint,0),0)) else coalesce((keep->>k)::bigint,0) end; if mv = 0 then continue; end if;
      base := trunc(mv::numeric / n); rem := mv - base * n; one := jsonb_build_object(mid::text, -mv);
      foreach x in array ids loop one := one || jsonb_build_object(x::text, base + case when x = tgt then rem else 0 end); end loop;
      led := led || jsonb_build_object(k, one); tot := tot + mv;
      select amts || coalesce(jsonb_object_agg(q.key, coalesce((amts->>q.key)::bigint,0) + q.value::bigint),'{}'::jsonb) into amts from jsonb_each_text(one) q;
    end loop;
    sp := a.split || jsonb_build_object('led', led, 'amounts', amts);
    if sp <> a.split or a.amount_cents <> tot then update public.trip_expenses set split = sp, amount_cents = tot where id = a.id; end if;
  end loop;
end $f$;

create or replace function public.bg_trg_trip_dropout_rebalance() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  perform public._trip_dropout_rebalance(coalesce(new.trip_id, old.trip_id));
  return null;
end $f$;
drop trigger if exists bg_trip_dropout_rebalance_iu on public.trip_expenses;
create trigger bg_trip_dropout_rebalance_iu after insert or update of amount_cents, split, split_type, paid_by, pay_on_own on public.trip_expenses for each row when (new.kind <> 'adjust') execute function public.bg_trg_trip_dropout_rebalance();
drop trigger if exists bg_trip_dropout_rebalance_d on public.trip_expenses;
create trigger bg_trip_dropout_rebalance_d after delete on public.trip_expenses for each row execute function public.bg_trg_trip_dropout_rebalance();
revoke all on function public._trip_parts_of(text,jsonb,bigint,uuid[],uuid) from public, anon, authenticated;
revoke all on function public._trip_led_share(uuid,uuid,boolean) from public, anon, authenticated;
revoke all on function public._trip_dropout_rebalance(uuid) from public, anon, authenticated;
revoke all on function public.bg_trg_trip_dropout_rebalance() from public, anon, authenticated;

-- the ledgers after money came back (a canceled trip or day): each one shrinks with his own part of those costs
create or replace function public._trip_led_scaled(p_trip uuid, p_split jsonb, p_num bigint, p_den bigint)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare mid text := p_split->>'dropout'; raw jsonb; eff jsonb; k text; j jsonb; o jsonb := '{}'; one jsonb; mv bigint; nw bigint; r0 bigint; used bigint; kv record; f text; v bigint;
begin
  raw := public._trip_led_share(p_trip, mid::uuid, false); eff := public._trip_led_share(p_trip, mid::uuid, true);
  for k, j in select key, value from jsonb_each(p_split->'led') loop
    mv := -coalesce((j->>mid)::bigint,0); if mv = 0 then continue; end if; r0 := coalesce((raw->>k)::bigint,0);
    nw := case when r0 <> 0 then trunc(mv::numeric * coalesce((eff->>k)::bigint,0) / r0) else trunc(mv::numeric * p_num / p_den) end;
    one := jsonb_build_object(mid, -nw); used := 0; f := null;
    for kv in select key, value from jsonb_each_text(j) where key <> mid order by key collate "C" loop
      if f is null then f := kv.key; end if; v := trunc(kv.value::numeric * nw / mv); used := used + v; one := one || jsonb_build_object(kv.key, v);
    end loop;
    if f is not null then one := one || jsonb_build_object(f, (one->>f)::bigint + nw - used); end if;
    o := o || jsonb_build_object(k, one);
  end loop;
  return o;
end $f$;
revoke all on function public._trip_led_scaled(uuid,jsonb,bigint,bigint) from public, anon, authenticated;

do $do$
declare s text; a text; b text;
begin
  s := pg_get_functiondef('public._trip_calc(uuid)'::regprocedure);
  if position('_trip_led_scaled' in s) = 0 then
    a := 'if e.kind = ''adjust'' and k_num <> k_den and k_den > 0 then'; if position(a in s) = 0 then raise exception 'calc 1'; end if;
    s := replace(s, a, 'if e.kind = ''adjust'' and not (e.split ? ''led'') and k_num <> k_den and k_den > 0 then');
    a := '    if e.kind = ''adjust'' or e.split_type in (''custom'',''nights'') then'; if position(a in s) = 0 then raise exception 'calc 2'; end if;
    b := '    if e.kind = ''adjust'' and e.split ? ''led'' then   -- v2427: each part goes to the one it is owed to
      for sd in select key k, value j from jsonb_each(case when k_num <> k_den and k_den > 0 then public._trip_led_scaled(p_trip, e.split, k_num, k_den) else e.split->''led'' end) loop
        cr := null; if not direct and sd.k <> ''c'' and sd.k is distinct from commish::text then select q into cr from unnest(morder) q where q::text = sd.k; end if;
        for kv in select key, value from jsonb_each_text(sd.j) loop
          v := round(kv.value::numeric);
          if v <> 0 then a_mid := a_mid || kv.key::uuid; a_cat := a_cat || cat; a_c := a_c || v; a_cr := a_cr || cr; end if;
        end loop;
      end loop;
      continue;
    end if;
';
    s := replace(s, a, b || a); execute s;
  end if;
  if to_regproc('public.bg_replace_player') is not null then
    s := pg_get_functiondef('public.bg_replace_player'::regproc);
    if position('_trip_dropout_rebalance' in s) = 0 then
      a := '      update public.trip_stays set paid_by = out_id where trip_id = t.id and paid_by = m.id;'; if position(a in s) = 0 then raise exception 'replace 1'; end if;
      s := replace(s, a, a || '
      -- v2427: someone who left earlier had paid him: that stays with the one who has the money
      update public.trip_expenses set split = jsonb_set(split, ''{keep}'', ((split->''keep'') - m.id::text) || jsonb_build_object(out_id::text, split->''keep''->(m.id::text)))
       where trip_id = t.id and kind = ''adjust'' and split->''keep'' ? m.id::text;
      perform public._trip_dropout_rebalance(t.id);'); execute s;
    end if;
  end if;
end $do$;
