-- v2440b (Tyler 12/27/2026): Kerbo units = the tourney's own pools only ("Low Net, GIRs, Putts, CTP on 17, Long Putt and skins"); Senior Sunday = "all bets, pool and all units".
-- group_pages.games: null = every bet; a list = only those. The app saves each finished tourney's split (bg_save_game_units); the page adds up the listed games.
create table if not exists public.tourney_game_units (
  tid uuid primary key references public.tournaments(id) on delete cascade,
  split jsonb not null,                       -- player's name -> {t: his whole total, g: {game: units}}
  at timestamptz not null default now()
);
alter table public.tourney_game_units enable row level security;   -- no policies: only the functions below touch it
revoke all on table public.tourney_game_units from anon, authenticated;
alter table public.group_pages add column if not exists games text[];
comment on column public.group_pages.match is 'the tourney names it takes in (regular expression, any case)';

create or replace function public.bg_save_game_units(p_tid uuid, p_split jsonb) returns text language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
declare t record; v_bad int; v_n int;
begin
  if auth.uid() is null or jsonb_typeof(p_split) is distinct from 'object' or length(p_split::text) > 60000 then return 'no'; end if;
  select * into t from public.tournaments where id = p_tid; if t.id is null then return 'no'; end if;
  if not exists (select 1 from public.group_pages c where c.games is not null and t.name ~* c.match and t.commissioner_id = any(c.commissioners)) then return 'no page'; end if;
  if t.commissioner_id <> auth.uid() and not exists (select 1 from public.tournament_players p where p.tournament_id = p_tid and p.user_id = auth.uid()) then return 'no'; end if;
  if exists (select 1 from public.tournament_days d join public.tournament_groups g on g.day_id = d.id left join public.games x on x.code = g.game_code
              where d.tournament_id = p_tid and g.game_code is not null and (x.data->>'finishedAt' is null or jsonb_typeof(x.data->'settledMoney'->'net') is distinct from 'object')) then return 'not finished'; end if;
  -- every player is there, and his total is the one already settled
  select count(*), count(*) filter (where s.u is null or abs(s.u - q.w) > 0.05) into v_n, v_bad from (
    select p->>'name' nm, sum(coalesce((x.data->'settledMoney'->'net'->>(p->>'id'))::numeric, 0)) w from public.tournament_days d join public.tournament_groups g on g.day_id = d.id join public.games x on x.code = g.game_code
      cross join lateral jsonb_array_elements(x.data->'players') p where d.tournament_id = p_tid group by 1) q
    left join lateral (select (p_split->q.nm->>'t')::numeric u) s on true;
  if v_n = 0 or v_bad > 0 then return 'does not match'; end if;
  -- units only move between players: every game adds up to zero
  if exists (select 1 from jsonb_each(p_split) e, jsonb_each_text(coalesce(e.value->'g', '{}'::jsonb)) g group by g.key having abs(sum(g.value::numeric)) > 0.15) then return 'does not add up'; end if;
  insert into public.tourney_game_units(tid, split) values (p_tid, p_split) on conflict (tid) do update set split = excluded.split, at = now() where public.tourney_game_units.split is distinct from excluded.split;
  return 'saved';
exception when invalid_text_representation or numeric_value_out_of_range then return 'no';
end $f$;
revoke all on function public.bg_save_game_units(uuid, jsonb) from public, anon;
grant execute on function public.bg_save_game_units(uuid, jsonb) to authenticated;

create or replace function public.bg_group_page(p_key text) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare c record; v_events jsonb; v_players jsonb;
begin
  if coalesce(length(p_key), 0) < 12 then return null; end if;
  select * into c from public.group_pages where key = p_key; if c.key is null then return null; end if;
  with ev as (
    select t.id, t.name, d.id did, d.play_date from public.tournaments t join public.tournament_days d on d.tournament_id = t.id
     where t.name ~* c.match and t.commissioner_id = any(c.commissioners) and t.settings->'testEvent' is null and t.settings->'canceled' is null
       and exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code is not null)
       and not exists (select 1 from public.tournament_groups g left join public.games x on x.code = g.game_code
                        where g.day_id = d.id and g.game_code is not null and (x.data->>'finishedAt' is null or jsonb_typeof(x.data->'settledMoney'->'net') is distinct from 'object'))
  ), pl as (
    select ev.id eid, ev.play_date, g.group_number, p.ord, p.v p, x.data x, tp.handicap entered, u.split->(p.v->>'name') us,
           coalesce(c.aliases->>lower(p.v->>'name'), p.v->>'name') nm
      from ev join public.tournament_groups g on g.day_id = ev.did join public.games x on x.code = g.game_code
      cross join lateral jsonb_array_elements(x.data->'players') with ordinality p(v, ord)
      left join public.tournament_players tp on tp.id::text = p.v->>'t2pid'
      left join public.tourney_game_units u on u.tid = ev.id
      left join public.profiles pr on pr.id::text = p.v->>'uid'
     where coalesce(pr.public_events, true)
  )
  select jsonb_agg(jsonb_build_object('id', left(md5(ev.id::text), 8), 'name', ev.name, 'date', ev.play_date,
      'course', (select x->>'course' from pl where eid = ev.id limit 1), 'pars', (select x->'pars' from pl where eid = ev.id limit 1), 'sis', (select x->'sis' from pl where eid = ev.id limit 1),
      'rules', (select x->'hcpRules' from pl where eid = ev.id limit 1),
      'players', (select jsonb_agg(jsonb_build_object('n', nm, 'g', group_number, 'h', p->'hcp', 'e', coalesce(c.hcp->(play_date::text)->nm, to_jsonb(entered)), 'est', (c.hcp->(play_date::text)) ? nm,
                    't', p->>'teeLabel', 's', x->'scores'->(p->>'id'), 'w', case when c.games is null then x->'settledMoney'->'net'->(p->>'id')
                         when abs((us->>'t')::numeric - (x->'settledMoney'->'net'->>(p->>'id'))::numeric) <= 0.05 then to_jsonb((select coalesce(sum((us->'g'->>q)::numeric), 0) from unnest(c.games) q)) end, 'plain', p->'playsGross',
                    'pars', x->'teePars'->(p->>'teeLabel'), 'sis', x->'teeSis'->(p->>'teeLabel')) order by group_number, ord) from pl where eid = ev.id)) order by ev.play_date desc)
    into v_events from ev;
  select jsonb_object_agg(my_player, jsonb_build_object('i', hcp_index, 'a', case when avatar_pick is not null and avatar_pick_md5 = md5(avatar) then avatar_pick end)) into v_players
    from public.profiles where coalesce(public_events, true) and my_player in (select distinct q->>'n' from jsonb_array_elements(coalesce(v_events, '[]'::jsonb)) e, jsonb_array_elements(e->'players') q)
     and id::text in (select distinct p->>'uid' from public.tournaments t join public.tournament_days d on d.tournament_id = t.id join public.tournament_groups g on g.day_id = d.id join public.games x on x.code = g.game_code, jsonb_array_elements(x.data->'players') p
                       where t.name ~* c.match and t.commissioner_id = any(c.commissioners));
  return jsonb_build_object('name', c.name, 'logo', c.logo, 'games', to_jsonb(c.games), 'events', coalesce(v_events, '[]'::jsonb), 'players', coalesce(v_players, '{}'::jsonb));
end $f$;
revoke all on function public.bg_group_page(text) from public;
grant execute on function public.bg_group_page(text) to anon, authenticated;

update public.group_pages set match = 'kerbo', games = array['Low Net','Most GIRs','Fewest Putts','Closest to Pin','Long Putt Pool','Skins won'] where match = '%kerbo%';
-- Added the same day, straight in the database (their keys are not kept here, this repo is public): Senior Sunday (match '(senior|sr\.?) *sunday', games null = every bet) and
-- Bad Golf Wednesday (match '^bad (golf )?wed', games Quota (field) + Closest to Pin). The split of every past tourney was worked out with the app's own payout and checked against the settled units.
