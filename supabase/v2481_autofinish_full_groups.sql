-- v2481 (Tyler 12/31): a tourney group with every score in that nobody finished is finished by the server after three minutes with no changes.
-- Runs every minute, so it works with every phone in a pocket and on every build. "No changes" is measured here (a fingerprint of the card), never by a phone's clock.
-- Never touched: regular rounds, leagues, a reopened round (Tyler 9/17: "I'll just finish it myself"), a canceled day, a card with a blank, a Wolf hole with no pick.
-- A closest to the pin nobody answered does not hold it: same as the commissioner's Force finish.
-- UNDO: select cron.unschedule('autofinish-full-groups'); drop function public.bg_autofinish_full_groups(); drop function public.bg_round_all_in(jsonb); drop table public.bg_autofinish_watch;
create table if not exists public.bg_autofinish_watch (code text primary key, sig text not null, since timestamptz not null default now());
alter table public.bg_autofinish_watch enable row level security;
revoke all on public.bg_autofinish_watch from public, anon, authenticated;
grant select, insert, update, delete on public.bg_autofinish_watch to service_role;

create or replace function public.bg_round_all_in(d jsonb) returns boolean
language plpgsql immutable set search_path to 'public', 'pg_temp' as $function$
declare
  n int; h int; st int; pid text; lp int; jp int; pos int; act int; ok boolean; w jsonb; sd jsonb;
begin
  if jsonb_typeof(d->'players') is distinct from 'array' or jsonb_array_length(d->'players') = 0 or jsonb_typeof(d->'scores') is distinct from 'object' then return false; end if;
  n := case when d->>'holes' = '9' then 9
            when jsonb_typeof(d->'pars') = 'array' and (select count(*) from jsonb_array_elements(d->'pars') x where jsonb_typeof(x) <> 'null') = 9 then 9 else 18 end;
  st := case when d->>'startHole' ~ '^\d{1,2}$' and (d->>'startHole')::int between 1 and n then (d->>'startHole')::int else 1 end;
  -- a scramble has team scores only: one team (4-man) or two
  if d->'games' ? 'scramble' then
    for h in 1..n loop
      sd := d->'scrambleData'->(h::text);
      if jsonb_typeof(sd->'teamA') is distinct from 'number' then return false; end if;
      if coalesce(d->'games'->'scramble'->>'teamMode', '') <> '4man' and jsonb_typeof(sd->'teamB') is distinct from 'number' then return false; end if;
    end loop;
    return true;
  end if;
  w := coalesce(d->'games'->'wolf', d->'groupGames'->'wolf');
  for h in 1..n loop
    pos := (h - st + n) % n; ok := true; act := 0;
    for pid in select p->>'id' from jsonb_array_elements(d->'players') p loop
      lp := case when d->'leftRound'->'byId'->>pid ~ '^\d{1,2}$' then (d->'leftRound'->'byId'->>pid)::int end;
      jp := case when d->'joinedRound'->'byId'->>pid ~ '^\d{1,2}$' then (d->'joinedRound'->'byId'->>pid)::int end;
      if lp is not null and (lp = 0 or pos > (lp - st + n) % n) then continue; end if;   -- left before this hole
      if jp is not null and jp > 0 and pos < (jp - st + n) % n then continue; end if;    -- had not joined yet
      act := act + 1;
      if jsonb_typeof(d->'scores'->pid->(h - 1)) is distinct from 'number' then ok := false; end if;
    end loop;
    if act = 0 then return false; end if;   -- nobody played it: an early finish is the group's own call
    if not ok then   -- a Ryder Cup team hole has the two teams' scores instead
      sd := d->'ryderCupData'->(h::text);
      if not (d->'games' ? 'ryderCup') or jsonb_typeof(sd->'teamA') is distinct from 'number' or jsonb_typeof(sd->'teamB') is distinct from 'number' then return false; end if;
    end if;
    if jsonb_typeof(w) = 'object' and act >= 3 and coalesce(d->'wolfData'->'holes'->(h::text)->>'choice', '') = '' then return false; end if;
  end loop;
  return true;
end $function$;

create or replace function public.bg_autofinish_full_groups() returns integer
language plpgsql security definer set search_path to 'public', 'pg_temp' as $function$
declare r record; v_sig text; w public.bg_autofinish_watch; n int := 0; v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  delete from bg_autofinish_watch where since < now() - interval '3 days';
  for r in
    select g.code, g.data from games g
     where g.type = 'game' and g.updated_at > now() - interval '36 hours' and position(':' in g.code) = 0
       and jsonb_typeof(g.data) = 'object' and nullif(g.data->>'finishedAt', '') is null and nullif(g.data->>'reopenedAt', '') is null
       and g.data->'t2'->>'tournamentId' is not null
       and exists (select 1 from tournaments t where t.id::text = g.data->'t2'->>'tournamentId'
                     and not (coalesce(t.settings->'canceledDays', '[]'::jsonb) ? coalesce(g.data->'t2'->>'day', '1'))
                     and not (coalesce(t.settings->'canceledDays', '[]'::jsonb) @> coalesce(g.data->'t2'->'day', '1'::jsonb)))
  loop
    begin
      if not bg_round_all_in(r.data) then delete from bg_autofinish_watch where code = r.code; continue; end if;
      -- the scores and everything entered for a game (putts, closest to the pin, wolf, junk ...): not chat, pop-ups or the hole somebody is looking at
      v_sig := md5((select string_agg(e.key || e.value::text, '|' order by e.key) from jsonb_each(r.data) e where e.key ~ 'Data$' or e.key in ('scores', 'players', 'games', 'groupGames', 'leftRound', 'joinedRound')));
      select * into w from bg_autofinish_watch where code = r.code;
      if w.code is null or w.sig <> v_sig then
        insert into bg_autofinish_watch(code, sig, since) values (r.code, v_sig, now()) on conflict (code) do update set sig = excluded.sig, since = excluded.since;
        continue;
      end if;
      if w.since > now() - interval '3 minutes' then continue; end if;
      update games set data = data || jsonb_build_object('finishedAt', v_now, 'updatedAt', v_now, 't2', (data->'t2') || jsonb_build_object('autoFinishedAt', v_now)), updated_at = now()
       where code = r.code and nullif(data->>'finishedAt', '') is null and nullif(data->>'reopenedAt', '') is null and data->'scores' = r.data->'scores';
      if found then n := n + 1; delete from bg_autofinish_watch where code = r.code; end if;
    exception when others then raise warning 'autofinish %: %', r.code, sqlerrm;   -- one bad card never stops the others
    end;
  end loop;
  return n;
end $function$;
revoke all on function public.bg_autofinish_full_groups() from public, anon, authenticated;
revoke all on function public.bg_round_all_in(jsonb) from public, anon, authenticated;

-- runs every minute (already set up on the live project, job 'autofinish-full-groups')
select cron.schedule('autofinish-full-groups','* * * * *','select public.bg_autofinish_full_groups();');
