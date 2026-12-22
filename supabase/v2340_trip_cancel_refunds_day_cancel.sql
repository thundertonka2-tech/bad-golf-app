-- v2340 (Tyler 12/21): cancel a trip, cancel a golf day, money back. ALREADY APPLIED to the live database as migration
-- v2340_trip_cancel_refunds_day_cancel. Kept here for the record; the event-page / TV-board / reminder / settle edits
-- made in the same migration are in the project's migration history.
alter table public.trips add column if not exists canceled_at timestamptz, add column if not exists cancel jsonb, add column if not exists canceled_days jsonb;
alter table public.trip_expenses add column if not exists refund jsonb;

CREATE OR REPLACE FUNCTION public._trip_refund_of(p_canceled boolean, p_days jsonb, p_amt bigint, r jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
begin
  if r is null or jsonb_typeof(r) <> 'object' then return null; end if;
  if r->>'why' = 'trip' and not p_canceled then r := r->'prev'; if r is null or jsonb_typeof(r) <> 'object' then return null; end if; end if;
  if r->>'why' = 'day' and not coalesce(p_days ? coalesce(r->>'day',''), false) then return null; end if;
  if (r->>'of')::numeric is distinct from p_amt::numeric then return null; end if;
  return r;
exception when others then return null;
end $function$
;
CREATE OR REPLACE FUNCTION public._trip_calc(p_trip uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  t record; direct boolean; commish uuid; active uuid[]; morder uuid[];
  e record; ids uuid[]; x uuid; n integer; amt bigint; base bigint; rem bigint; tgt uuid; cat text; kv record; v bigint;
  a_mid uuid[] := '{}'; a_cat text[] := '{}'; a_c bigint[] := '{}'; a_cr uuid[] := '{}'; cr uuid;
  f_mid uuid[] := '{}'; f_c bigint[] := '{}';
  res jsonb := '{}'; mr record; settle jsonb := '[]'; owes jsonb; sd record; sumside bigint;
  cr_id uuid[] := '{}'; cr_v bigint[] := '{}'; db_id uuid[] := '{}'; db_v bigint[] := '{}';
  ci integer; di integer; i integer; g integer := 0; nexp integer := 0; cost bigint := 0; amtx bigint; rf jsonb; k_num bigint := 0; k_den bigint := 0; pos bigint; negk text;
begin
  select * into t from public.trips where id = p_trip;
  direct := (t.money_flow = 'direct');
  select id into commish from public.trip_members where trip_id = p_trip and user_id = t.created_by order by created_at limit 1;
  select coalesce(array_agg(id order by created_at, id), '{}') into active from public.trip_members where trip_id = p_trip and coalesce(status,'in') <> 'out';
  select coalesce(array_agg(id order by created_at, id), '{}') into morder from public.trip_members where trip_id = p_trip;
  select coalesce(sum(case when r.x is null then y.amount_cents else y.amount_cents - (r.x->>'back')::bigint end), 0), coalesce(sum(y.amount_cents), 0) into k_num, k_den
    from public.trip_expenses y cross join lateral (select public._trip_refund_of(t.canceled_at is not null, t.canceled_days, y.amount_cents::bigint, y.refund) x) r
   where y.trip_id = p_trip and coalesce(y.kind,'expense') <> 'adjust' and not coalesce(y.pay_on_own,false);
  for e in select * from public.trip_expenses where trip_id = p_trip order by created_at loop
    amt := round(coalesce(e.amount_cents, 0));
    -- v2340: what came back comes off the cost; the lost part is split as saved with the refund. A dropout adjustment shrinks with the total.
    rf := case when coalesce(e.kind,'expense') = 'adjust' or coalesce(e.pay_on_own,false) then null else public._trip_refund_of(t.canceled_at is not null, t.canceled_days, amt, e.refund) end;
    if rf is not null then amt := amt - (rf->>'back')::bigint; e.split_type := 'custom'; e.split := coalesce(e.split,'{}'::jsonb) || jsonb_build_object('amounts', rf->'amounts'); end if;
    if e.kind = 'adjust' and k_num <> k_den and k_den > 0 then
      pos := 0; negk := null; rf := '{}'::jsonb;
      for kv in select key, value from jsonb_each_text(coalesce(e.split->'amounts','{}'::jsonb)) loop
        begin v := round(kv.value::numeric); exception when others then v := 0; end;
        if v > 0 then v := trunc(v::numeric * k_num / k_den); pos := pos + v; rf := rf || jsonb_build_object(kv.key, v); elsif v < 0 then negk := kv.key; end if;
      end loop;
      if negk is not null then rf := rf || jsonb_build_object(negk, -pos); end if;
      e.split := e.split || jsonb_build_object('amounts', rf);
    end if;
    if coalesce(e.kind,'expense') <> 'adjust' and coalesce(e.pay_on_own,false) then continue; end if;
    if coalesce(e.kind,'expense') <> 'adjust' and (e.split->>'auto') is null then nexp := nexp + 1; end if;
    cat := case when e.kind = 'adjust' then 'Adjustment' else coalesce(nullif(e.category,''),'Misc') end;
    if coalesce(e.kind,'expense') <> 'adjust' and e.paid_by is not null then f_mid := f_mid || e.paid_by; f_c := f_c || amt; end if;
    cr := case when not direct and coalesce(e.kind,'expense') <> 'adjust' and e.paid_by is not null and e.paid_by is distinct from commish
                    and (e.split->>'auto') is null and e.paid_by = any(morder) then e.paid_by else null end;
    if e.kind = 'adjust' or e.split_type in ('custom','nights') then
      for kv in select key, value from jsonb_each_text(coalesce(e.split->'amounts','{}'::jsonb)) loop
        begin v := round(kv.value::numeric); exception when others then v := 0; end;
        if v <> 0 then
          begin a_mid := a_mid || kv.key::uuid; a_cat := a_cat || cat; a_c := a_c || v; a_cr := a_cr || cr; exception when others then null; end;
        end if;
      end loop;
    else
      ids := '{}';
      if jsonb_typeof(e.split->'members') = 'array' and jsonb_array_length(e.split->'members') > 0 then
        for kv in select value from jsonb_array_elements_text(e.split->'members') as value loop
          begin x := kv.value::uuid; exception when others then x := null; end;
          if x is not null and not (x = any(ids)) then ids := ids || x; end if;
        end loop;
      else ids := active; end if;
      n := coalesce(array_length(ids,1),0);
      if n = 0 or amt = 0 then continue; end if;
      base := trunc(amt::numeric / n); rem := amt - base * n;
      tgt := case when commish is not null and commish = any(ids) then commish else ids[1] end;
      foreach x in array ids loop
        a_mid := a_mid || x; a_cat := a_cat || cat; a_c := a_c || (base + case when x = tgt then rem else 0 end); a_cr := a_cr || cr;
      end loop;
    end if;
  end loop;
  cost := round(coalesce(t.cost_per_player, 0) * 100);
  if t.canceled_at is not null then cost := 0; end if;
  if nexp = 0 and cost > 0 then
    foreach x in array active loop a_mid := a_mid || x; a_cat := a_cat || 'Trip cost'::text; a_c := a_c || cost; a_cr := a_cr || null::uuid; end loop;
  end if;
  for mr in
    with m as (select id, display_name, status, created_at, user_id from public.trip_members where trip_id = p_trip),
    u as (select * from unnest(a_mid, a_cat, a_c, a_cr) as u(mid, ct, c, cr)),
    sh as (select u.mid, u.ct, sum(u.c)::bigint c from u group by 1,2),
    shc as (select u.mid, sum(u.c)::bigint c from u where u.cr is null group by 1),
    fr as (select u.mid, sum(u.c)::bigint c from unnest(f_mid, f_c) as u(mid, c) group by 1),
    py as (select member_id mid, sum(case when status='waiting' then 0 else amount_cents end)::bigint paid,
                  sum(case when status='waiting' then amount_cents else 0 end)::bigint waiting,
                  sum(case when status <> 'waiting' and (to_member_id is null or to_member_id = commish or to_member_id = member_id or direct) then amount_cents else 0 end)::bigint paidc
             from public.trip_payments where trip_id = p_trip group by 1),
    rc as (select to_member_id mid, sum(amount_cents)::bigint c from public.trip_payments where trip_id = p_trip and status <> 'waiting' and to_member_id is not null group by 1)
    select m.id, m.display_name, coalesce(m.status,'in') status,
      coalesce((select sum(c) from sh where sh.mid = m.id),0)::bigint share,
      coalesce((select c from shc where shc.mid = m.id),0)::bigint sharec,
      coalesce((select jsonb_object_agg(sh.ct, sh.c) from sh where sh.mid = m.id and sh.c <> 0),'{}'::jsonb) cats,
      coalesce((select c from fr where fr.mid = m.id),0) fronted,
      coalesce((select paid from py where py.mid = m.id),0) paid,
      coalesce((select paidc from py where py.mid = m.id),0) paidc,
      coalesce((select waiting from py where py.mid = m.id),0) waiting,
      coalesce((select c from rc where rc.mid = m.id),0) received
    from m order by m.created_at, m.id
  loop
    owes := '{}'; sumside := 0;
    if not direct then
      for sd in
        select k.cr, (coalesce((select sum(u.c) from unnest(a_mid, a_c, a_cr) as u(mid, c, cr) where u.mid = mr.id and u.cr = k.cr), 0)
                     - coalesce((select sum(p.amount_cents) from public.trip_payments p where p.trip_id = p_trip and p.status <> 'waiting' and p.member_id = mr.id and p.to_member_id = k.cr), 0))::bigint v
        from (select distinct u.cr from unnest(a_mid, a_cr) as u(mid, cr) where u.mid = mr.id and u.cr is not null and u.cr <> mr.id
              union select p.to_member_id from public.trip_payments p where p.trip_id = p_trip and p.status <> 'waiting' and p.member_id = mr.id
                    and p.to_member_id is not null and p.to_member_id is distinct from commish and p.to_member_id <> mr.id) k
      loop
        if sd.v <> 0 then owes := owes || jsonb_build_object(sd.cr::text, sd.v); sumside := sumside + sd.v;
          if sd.v > 0 then settle := settle || jsonb_build_object('from', mr.id, 'to', sd.cr, 'cents', sd.v); end if;
        end if;
      end loop;
    end if;
    res := res || jsonb_build_object(mr.id::text, jsonb_build_object('name', mr.display_name, 'out', mr.status = 'out',
      'share', mr.share, 'cats', mr.cats, 'fronted', mr.fronted, 'paid', mr.paid, 'waiting', mr.waiting,
      'received', case when direct then mr.received else mr.received end,
      'is_commish', mr.id = commish, 'owes', owes,
      'owed_c', case when direct then null else mr.sharec - mr.paidc end,
      'owed', case when direct then -(mr.fronted + mr.paid - mr.received - mr.share) else (mr.sharec - mr.paidc) + sumside end));
    if direct then
      v := mr.fronted + mr.paid - mr.received - mr.share;
      if v > 0 then cr_id := cr_id || mr.id; cr_v := cr_v || v; elsif v < 0 then db_id := db_id || mr.id; db_v := db_v || (-v); end if;
    end if;
  end loop;
  if direct then
    while coalesce(array_length(cr_id,1),0) > 0 and coalesce(array_length(db_id,1),0) > 0 and g < 500 loop
      g := g + 1; ci := null; di := null;
      for i in 1..array_length(cr_id,1) loop if cr_v[i] > 0 and (ci is null or cr_v[i] > cr_v[ci]) then ci := i; end if; end loop;
      for i in 1..array_length(db_id,1) loop if db_v[i] > 0 and (di is null or db_v[i] > db_v[di]) then di := i; end if; end loop;
      exit when ci is null or di is null;
      amtx := least(cr_v[ci], db_v[di]);
      settle := settle || jsonb_build_object('from', db_id[di], 'to', cr_id[ci], 'cents', amtx);
      cr_v[ci] := cr_v[ci] - amtx; db_v[di] := db_v[di] - amtx;
    end loop;
  end if;
  return jsonb_build_object('members', res, 'settle', settle, 'commish', commish, 'direct', direct, 'estimate', (nexp = 0 and cost > 0));
end $function$
;
