-- v2441 (Tyler 12/27/2026: "could we make this an option in tourney setup? Then keep it updated for them like you are doing these three? We give them the link to share with their group").
-- His picks: a group is picked in setup; anyone running a tourney can make one; the organizer checks which games count; real photos show on the page.
alter table public.group_pages add column if not exists id uuid not null default gen_random_uuid();
create unique index if not exists group_pages_id on public.group_pages(id);
alter table public.group_pages add column if not exists owner uuid;
alter table public.group_pages add column if not exists slug text;                              -- its own address on the site, only our first three
alter table public.group_pages add column if not exists skip text[] not null default '{}';     -- tourney games that don't count
alter table public.group_pages add column if not exists side boolean not null default false;   -- games between players (group games, cross-group games) count too
alter table public.group_pages alter column match drop not null;                               -- only our first three also go by name
create table if not exists public.group_page_events (
  tid uuid primary key references public.tournaments(id) on delete cascade,   -- a tourney is in one group at most
  gid uuid references public.group_pages(id) on delete cascade,               -- null = the organizer said none
  by uuid, at timestamptz not null default now()
);
create index if not exists group_page_events_gid on public.group_page_events(gid);
alter table public.group_page_events enable row level security;   -- no policies: only the functions below
revoke all on table public.group_page_events from anon, authenticated;

create or replace function public.bg_group_tids(p_gid uuid) returns setof uuid language sql stable security definer set search_path to 'public', 'pg_temp' as $f$
  select e.tid from public.group_page_events e where e.gid = p_gid
  union
  select t.id from public.group_pages c join public.tournaments t on c.match is not null and t.name ~* c.match and t.commissioner_id = any(c.commissioners)
   where c.id = p_gid and not exists (select 1 from public.group_page_events e where e.tid = t.id)
$f$;
revoke all on function public.bg_group_tids(uuid) from public, anon, authenticated;

-- who may put tourneys in a group: its owner and co-organizers, and an admin of a tourney already in it
create or replace function public.bg_group_can(p_gid uuid) returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $f$
  select auth.uid() is not null and (exists (select 1 from public.group_pages c where c.id = p_gid and (c.owner = auth.uid() or auth.uid() = any(c.commissioners)))
    or exists (select 1 from public.group_page_events e join public.tournaments t on t.id = e.tid where e.gid = p_gid and coalesce(t.settings->'admins', '[]'::jsonb) ? auth.uid()::text))
$f$;
revoke all on function public.bg_group_can(uuid) from public, anon, authenticated;

create or replace function public.bg_series_key(p text) returns text language sql immutable set search_path to 'public', 'pg_temp' as $f$
  select trim(regexp_replace(regexp_replace(lower(coalesce(p, '')), '\m(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\M|[0-9]+', ' ', 'g'), '[^[:alpha:]]+', ' ', 'g'))
$f$;

create or replace function public.bg_group_mine(p_tid uuid default null) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare me uuid := auth.uid(); t record; v_g jsonb; v_t jsonb; v_cur uuid; v_dec boolean := false; v_sug uuid;
begin
  if me is null then return null; end if;
  select jsonb_agg(g order by g->>'last' desc nulls last, g->>'name') into v_g from (
    select jsonb_build_object('id', c.id, 'name', c.name, 'key', c.key, 'slug', c.slug, 'skip', to_jsonb(c.skip), 'side', c.side, 'mine', c.owner = me, 'edit', coalesce(c.owner = me, false) or me = any(c.commissioners),
      'n', (select count(*) from public.bg_group_tids(c.id)), 'last', (select max(d.play_date) from public.tournament_days d where d.tournament_id in (select public.bg_group_tids(c.id))),
      'games', (select coalesce(jsonb_agg(distinct k), '[]'::jsonb) from public.tourney_game_units u, jsonb_each(u.split) s, jsonb_object_keys(coalesce(s.value->'g', '{}'::jsonb)) k where u.tid in (select public.bg_group_tids(c.id)))) g
      from public.group_pages c where public.bg_group_can(c.id)) q;
  select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'date', q.d, 'gid', q.gid) order by q.d desc nulls last) into v_t from (
    select y.id, y.name, (select min(d.play_date) from public.tournament_days d where d.tournament_id = y.id) d,
           coalesce(e.gid, (select c.id from public.group_pages c where e.tid is null and c.match is not null and y.name ~* c.match and y.commissioner_id = any(c.commissioners) limit 1)) gid
      from public.tournaments y left join public.group_page_events e on e.tid = y.id
     where (y.commissioner_id = me or coalesce(y.settings->'admins', '[]'::jsonb) ? me::text) and y.settings->'testEvent' is null and y.settings->'canceled' is null
     order by 3 desc nulls last limit 120) q;
  if p_tid is not null and public.tourney_is_commissioner(p_tid) then
    select * into t from public.tournaments where id = p_tid;
    select e.gid, true into v_cur, v_dec from public.group_page_events e where e.tid = p_tid;
    if not coalesce(v_dec, false) then
      select c.id into v_cur from public.group_pages c where c.match is not null and t.name ~* c.match and t.commissioner_id = any(c.commissioners) limit 1;
      if v_cur is null and t.settings->'testEvent' is null then
        select c.id into v_sug from public.group_pages c where public.bg_group_can(c.id) and length(public.bg_series_key(t.name)) >= 4
           and (public.bg_series_key(t.name) = public.bg_series_key(c.name) or public.bg_series_key(t.name) in (select public.bg_series_key(x.name) from public.tournaments x where x.id in (select public.bg_group_tids(c.id))))
         order by c.owner = me desc, c.created_at desc limit 1;
      end if;
    end if;
  end if;
  return jsonb_build_object('groups', coalesce(v_g, '[]'::jsonb), 'tourneys', coalesce(v_t, '[]'::jsonb), 'cur', v_cur, 'decided', coalesce(v_dec, false), 'sug', v_sug);
end $f$;

create or replace function public.bg_group_set(p_tid uuid, p_gid uuid) returns boolean language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
begin
  if auth.uid() is null or not public.tourney_is_commissioner(p_tid) then return false; end if;
  if p_gid is not null and not public.bg_group_can(p_gid) then return false; end if;
  insert into public.group_page_events(tid, gid, by) values (p_tid, p_gid, auth.uid()) on conflict (tid) do update set gid = excluded.gid, by = excluded.by, at = now();
  return true;
end $f$;

-- p_id null = a new group. p_tids = every tourney of mine that belongs in it (null = leave them as they are).
create or replace function public.bg_group_save(p_id uuid, p_name text, p_skip text[], p_side boolean, p_tids uuid[]) returns uuid language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
declare me uuid := auth.uid(); v_id uuid := p_id; v_name text := trim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')); v_skip text[]; x uuid;
begin
  if me is null then return null; end if;
  select coalesce(array_agg(distinct left(s, 60)), '{}') into v_skip from unnest(coalesce(p_skip, '{}')) s where s is not null; if cardinality(v_skip) > 60 then return null; end if;
  if p_tids is not null and cardinality(p_tids) > 200 then return null; end if;
  if v_id is null then
    if length(v_name) < 2 or length(v_name) > 40 then return null; end if;
    if (select count(*) from public.group_pages where owner = me) >= 20 then return null; end if;
    if not exists (select 1 from unnest(coalesce(p_tids, '{}')) q where public.tourney_is_commissioner(q)) then return null; end if;   -- only someone running a tourney
    insert into public.group_pages(key, name, commissioners, owner, skip, side) values ('grp-' || encode(extensions.gen_random_bytes(9), 'hex'), v_name, array[me], me, v_skip, coalesce(p_side, false)) returning id into v_id;
  else
    if not public.bg_group_can(v_id) then return null; end if;
    if exists (select 1 from public.group_pages c where c.id = v_id and (c.owner = me or me = any(c.commissioners))) then
      if length(v_name) < 2 or length(v_name) > 40 then return null; end if;
      update public.group_pages set name = v_name, skip = v_skip, side = coalesce(p_side, false) where id = v_id;
    end if;
  end if;
  if p_tids is not null then
    foreach x in array p_tids loop
      if not exists (select 1 from public.group_page_events e where e.tid = x and e.gid = v_id) then perform public.bg_group_set(x, v_id); end if;
    end loop;
    for x in select q from public.bg_group_tids(v_id) q where not (q = any(p_tids)) loop perform public.bg_group_set(x, null); end loop;   -- refuses the ones I don't run
  end if;
  return v_id;
end $f$;

create or replace function public.bg_group_new_link(p_id uuid) returns text language sql security definer set search_path to 'public', 'pg_temp' as $f$
  update public.group_pages set key = 'grp-' || encode(extensions.gen_random_bytes(9), 'hex') where id = p_id and owner = auth.uid() returning key
$f$;
create or replace function public.bg_group_remove(p_id uuid) returns boolean language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
begin delete from public.group_pages where id = p_id and owner = auth.uid(); return found; end $f$;

-- the split is kept for any tourney in any group (the organizer can change what counts later)
create or replace function public.bg_save_game_units(p_tid uuid, p_split jsonb) returns text language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
declare t record; v_bad int; v_n int;
begin
  if auth.uid() is null or jsonb_typeof(p_split) is distinct from 'object' or length(p_split::text) > 60000 then return 'no'; end if;
  select * into t from public.tournaments where id = p_tid; if t.id is null then return 'no'; end if;
  if not exists (select 1 from public.group_page_events e where e.tid = p_tid and e.gid is not null)
     and not exists (select 1 from public.group_pages c where c.match is not null and t.name ~* c.match and t.commissioner_id = any(c.commissioners)) then return 'no page'; end if;
  if not public.tourney_is_commissioner(p_tid) and not exists (select 1 from public.tournament_players p where p.tournament_id = p_tid and p.user_id = auth.uid()) then return 'no'; end if;
  if exists (select 1 from public.tournament_days d join public.tournament_groups g on g.day_id = d.id left join public.games x on x.code = g.game_code
              where d.tournament_id = p_tid and g.game_code is not null and (x.data->>'finishedAt' is null or jsonb_typeof(x.data->'settledMoney'->'net') is distinct from 'object')) then return 'not finished'; end if;
  select count(*), count(*) filter (where s.u is null or abs(s.u - q.w) > 0.05) into v_n, v_bad from (
    select p->>'name' nm, sum(coalesce((x.data->'settledMoney'->'net'->>(p->>'id'))::numeric, 0)) w from public.tournament_days d join public.tournament_groups g on g.day_id = d.id join public.games x on x.code = g.game_code
      cross join lateral jsonb_array_elements(x.data->'players') p where d.tournament_id = p_tid group by 1) q
    left join lateral (select (p_split->q.nm->>'t')::numeric u) s on true;
  if v_n = 0 or v_bad > 0 then return 'does not match'; end if;
  if exists (select 1 from jsonb_each(p_split) e, jsonb_each_text(coalesce(e.value->'g', '{}'::jsonb)) g group by g.key having abs(sum(g.value::numeric)) > 0.15) then return 'does not add up'; end if;
  insert into public.tourney_game_units(tid, split) values (p_tid, p_split) on conflict (tid) do update set split = excluded.split, at = now() where public.tourney_game_units.split is distinct from excluded.split;
  return 'saved';
exception when invalid_text_representation or numeric_value_out_of_range then return 'no';
end $f$;

create or replace function public.bg_group_page(p_key text) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare c record; v_events jsonb; v_players jsonb; v_logo text;
begin
  if coalesce(length(p_key), 0) < 12 then return null; end if;
  select * into c from public.group_pages where key = p_key; if c.key is null then return null; end if;
  with ev as (   -- a day shows once every group that teed off that day is in; units only once the whole tourney is
    select t.id, t.name, t.num_days, d.id did, d.day_number dn, d.play_date,
           not exists (select 1 from public.tournament_days d2 left join public.tournament_groups g2 on g2.day_id = d2.id left join public.games x2 on x2.code = g2.game_code
                        where d2.tournament_id = t.id and ((g2.game_code is not null and (x2.data->>'finishedAt' is null or jsonb_typeof(x2.data->'settledMoney'->'net') is distinct from 'object'))
                          or (g2.game_code is null and d2.play_date >= current_date and not exists (select 1 from public.tournament_groups g3 where g3.day_id = d2.id and g3.game_code is not null)))) done
      from public.tournaments t join public.tournament_days d on d.tournament_id = t.id
     where t.id in (select public.bg_group_tids(c.id)) and t.settings->'testEvent' is null and t.settings->'canceled' is null
       and exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code is not null)
       and not exists (select 1 from public.tournament_groups g left join public.games x on x.code = g.game_code
                        where g.day_id = d.id and g.game_code is not null and (x.data->>'finishedAt' is null or jsonb_typeof(x.data->'settledMoney'->'net') is distinct from 'object'))
  ), pl as (
    select ev.id tid, ev.did eid, ev.play_date, ev.done, g.group_number, p.ord, p.v p, x.data x, tp.handicap entered, u.split->(p.v->>'name') us,
           pr.id uid, coalesce(c.aliases->>lower(p.v->>'name'), case when pr.id is not null then first_value(p.v->>'name') over (partition by pr.id order by ev.play_date desc, p.ord) end, p.v->>'name') nm,   -- one person, one name: the one on his newest card
           coalesce((x.data->'settledMoney'->'net'->>(p.v->>'id'))::numeric, 0) w
      from ev join public.tournament_groups g on g.day_id = ev.did join public.games x on x.code = g.game_code
      cross join lateral jsonb_array_elements(x.data->'players') with ordinality p(v, ord)
      left join public.tournament_players tp on tp.id::text = p.v->>'t2pid'
      left join public.tourney_game_units u on u.tid = ev.id
      left join public.profiles pr on pr.id::text = p.v->>'uid'
     where coalesce(pr.public_events, true)
  ), pw as (   -- a tourney of several days settles as one: its units sit on the player's last day
    select pl.*, sum(w) over (partition by tid, p->>'name') tot, row_number() over (partition by tid, p->>'name' order by play_date desc, ord) rn from pl
  )
  select (select jsonb_agg(jsonb_build_object('id', left(md5(ev.did::text), 8), 'name', ev.name || case when coalesce(ev.num_days, 1) > 1 then ' (Day ' || ev.dn || ')' else '' end, 'date', ev.play_date,
      'course', (select x->>'course' from pw where eid = ev.did limit 1), 'pars', (select x->'pars' from pw where eid = ev.did limit 1), 'sis', (select x->'sis' from pw where eid = ev.did limit 1),
      'rules', (select x->'hcpRules' from pw where eid = ev.did limit 1),
      'players', (select jsonb_agg(jsonb_build_object('n', nm, 'g', group_number, 'h', p->'hcp', 'e', coalesce(c.hcp->(play_date::text)->nm, to_jsonb(entered)), 'est', (c.hcp->(play_date::text)) ? nm,
                    't', p->>'teeLabel', 's', case when x->'games' ?| array['scramble','ryderCup'] then null else x->'scores'->(p->>'id') end, 'x', x->'games' ? 'shamble',
                    'w', case when not done then null when rn > 1 then to_jsonb(0) when c.side and cardinality(c.skip) = 0 then to_jsonb(tot)
                              when abs((us->>'t')::numeric - tot) <= 0.05 then to_jsonb((select coalesce(sum(q.value::numeric) filter (where not (q.key = any(c.skip))), 0) + case when c.side then tot - coalesce(sum(q.value::numeric), 0) else 0 end from jsonb_each_text(coalesce(us->'g', '{}'::jsonb)) q)) end,
                    'plain', p->'playsGross', 'pars', x->'teePars'->(p->>'teeLabel'), 'sis', x->'teeSis'->(p->>'teeLabel')) order by group_number, ord) from pw where eid = ev.did)) order by ev.play_date desc, ev.name)
    from ev),
    -- his picture: the Bad Golf avatar he picked, or his own photo (Tyler 12/27: show them here); whoever turned off "Show me on public event pages" is left out altogether
    (select jsonb_object_agg(z.nm, jsonb_strip_nulls(jsonb_build_object('i', pr.hcp_index, 'a', case when pr.avatar_pick is not null and pr.avatar_pick_md5 = md5(pr.avatar) then pr.avatar_pick end,
        'p', case when (pr.avatar_pick is null or pr.avatar_pick_md5 is distinct from md5(pr.avatar)) and length(pr.avatar) < 60000 and pr.avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then pr.avatar end)))
       from (select distinct on (nm) nm, uid from pw where uid is not null order by nm, play_date desc) z join public.profiles pr on pr.id = z.uid)
    into v_events, v_players;
  v_logo := c.logo;
  if v_logo is null then   -- the picture of its newest tourney that has one
    select im.data->>t.id::text into v_logo from public.games im, public.tournaments t where im.code = 'shared:event-images' and t.id in (select public.bg_group_tids(c.id))
       and im.data->>t.id::text ~ '^(data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|https://officialbadgolf\.com/assets/event-pics/[a-z]+\.jpg)$'
     order by (select max(d.play_date) from public.tournament_days d where d.tournament_id = t.id) desc nulls last limit 1;
  end if;
  return jsonb_build_object('name', c.name, 'logo', v_logo, 'skip', to_jsonb(c.skip), 'side', c.side,
    'games', (select coalesce(jsonb_agg(distinct k), '[]'::jsonb) from public.tourney_game_units u, jsonb_each(u.split) s, jsonb_object_keys(coalesce(s.value->'g', '{}'::jsonb)) k where u.tid in (select public.bg_group_tids(c.id)) and not (k = any(c.skip))),
    'events', coalesce(v_events, '[]'::jsonb), 'players', coalesce(v_players, '{}'::jsonb));
end $f$;

revoke all on function public.bg_series_key(text), public.bg_group_mine(uuid), public.bg_group_set(uuid, uuid), public.bg_group_save(uuid, text, text[], boolean, uuid[]), public.bg_group_new_link(uuid), public.bg_group_remove(uuid), public.bg_save_game_units(uuid, jsonb) from public, anon;
grant execute on function public.bg_group_mine(uuid), public.bg_group_set(uuid, uuid), public.bg_group_save(uuid, text, text[], boolean, uuid[]), public.bg_group_new_link(uuid), public.bg_group_remove(uuid), public.bg_save_game_units(uuid, jsonb) to authenticated;
revoke all on function public.bg_group_page(text) from public;
grant execute on function public.bg_group_page(text) to anon, authenticated;

-- our first three
update public.group_pages c set owner = p.id, slug = q.slug, side = q.side, skip = q.skip from (values
  ('kerbo', 'Tyler OConnor', 'kerbo', false, array['Birdie Bump','Quota (field)','Stableford (field)','Tournament Nassau','Best Ball Pool','Best Ball (teams)','Shamble (teams)','Scramble (field)','Team Quota (teams)','Team games (A vs B)','Par 3 Greenie','11''s','Team 11''s']),
  ('(senior|sr\.?) *sunday', 'Tyler OConnor', 'senior-sunday', true, '{}'::text[]),
  ('^bad (golf )?wed', 'Kevin Wells', 'wednesday', false, array['Birdie Bump','Stableford (field)','Tournament Nassau','Best Ball Pool','Best Ball (teams)','Shamble (teams)','Scramble (field)','Team Quota (teams)','Team games (A vs B)','Par 3 Greenie','11''s','Team 11''s','Low Net','Most GIRs','Fewest Putts','Long Putt Pool','Skins won'])
) q(match, who, slug, side, skip), public.profiles p where c.match = q.match and p.my_player = q.who;

-- v2441b (Tyler 12/27: "on the other tourney pages, we only need the Bad Golf HCP. Kerbo group is the only one that managed outside our app and that is done next week"):
-- own_hcp = the group keeps its own handicaps, so the page shows both. When Kerbo moves over: update public.group_pages set own_hcp = false where slug = 'kerbo';
alter table public.group_pages add column if not exists own_hcp boolean not null default false;
update public.group_pages set own_hcp = true where slug = 'kerbo';
do $d$ declare s text := pg_get_functiondef('public.bg_group_page(text)'::regprocedure); n text; begin
  n := replace(s, '''side'', c.side,', '''side'', c.side, ''own'', c.own_hcp,'); if n = s then raise exception 'no change'; end if; execute n; end $d$;

-- v2441c (Tyler 12/27: "on the tourney pages shows the CTP's somehow as well with player bubbles and distances"): each hole's closest ball across every group, added to bg_group_page.
-- c to f were applied to the live function the same way as v2441b (a do-block that edits its text): 'ctp' per tourney (hole, feet, inches, winners); 'gu' units by tourney game,
-- 'gd' what each shows (skins, net, GIRs, putts, putt length, quota, birdies), 'gs' games between players (only where side = true); app admins may save a split. The function as it
-- stands: select pg_get_functiondef('public.bg_group_page(text)'::regprocedure);
