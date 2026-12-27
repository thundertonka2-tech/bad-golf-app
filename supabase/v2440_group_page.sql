-- v2440 (Tyler 12/27/2026: "can you make this a page on our website that I can share everyone?"): one page for a group's tourneys. officialbadgolf.com/group/?k=<key>
-- The names and scores stay in the database: the page asks for them with the key in its link. Same opt-out as the event pages ("Show me on public event pages").
create table if not exists public.group_pages (
  key text primary key check (length(key) >= 12),
  name text not null,
  logo text,                                  -- a picture on the site, such as /img/groups/kerbo.png
  match text not null,                        -- the tourney names it takes in (ilike)
  commissioners uuid[] not null,              -- and only theirs
  aliases jsonb not null default '{}'::jsonb, -- "britt" -> "Britt Hogland"
  hcp jsonb not null default '{}'::jsonb,     -- date -> name -> handicap before the tee adjustment, where the round only kept the adjusted one
  created_at timestamptz not null default now()
);
alter table public.group_pages enable row level security;   -- no policies: only the function below reads it
revoke all on table public.group_pages from anon, authenticated;

create or replace function public.bg_group_page(p_key text) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare c record; v_events jsonb; v_players jsonb;
begin
  if coalesce(length(p_key), 0) < 12 then return null; end if;
  select * into c from public.group_pages where key = p_key; if c.key is null then return null; end if;
  with ev as (
    select t.id, t.name, d.id did, d.play_date from public.tournaments t join public.tournament_days d on d.tournament_id = t.id
     where t.name ilike c.match and t.commissioner_id = any(c.commissioners) and t.settings->'testEvent' is null and t.settings->'canceled' is null
       and exists (select 1 from public.tournament_groups g where g.day_id = d.id and g.game_code is not null)
       and not exists (select 1 from public.tournament_groups g left join public.games x on x.code = g.game_code
                        where g.day_id = d.id and g.game_code is not null and (x.data->>'finishedAt' is null or jsonb_typeof(x.data->'settledMoney'->'net') is distinct from 'object'))
  ), pl as (
    select ev.id eid, ev.play_date, g.group_number, p.ord, p.v p, x.data x, tp.handicap entered,
           coalesce(c.aliases->>lower(p.v->>'name'), p.v->>'name') nm
      from ev join public.tournament_groups g on g.day_id = ev.did join public.games x on x.code = g.game_code
      cross join lateral jsonb_array_elements(x.data->'players') with ordinality p(v, ord)
      left join public.tournament_players tp on tp.id::text = p.v->>'t2pid'
      left join public.profiles pr on pr.id::text = p.v->>'uid'
     where coalesce(pr.public_events, true)
  )
  select jsonb_agg(jsonb_build_object('id', left(md5(ev.id::text), 8), 'name', ev.name, 'date', ev.play_date,
      'course', (select x->>'course' from pl where eid = ev.id limit 1), 'pars', (select x->'pars' from pl where eid = ev.id limit 1), 'sis', (select x->'sis' from pl where eid = ev.id limit 1),
      'rules', (select x->'hcpRules' from pl where eid = ev.id limit 1),
      'players', (select jsonb_agg(jsonb_build_object('n', nm, 'g', group_number, 'h', p->'hcp', 'e', coalesce(c.hcp->(play_date::text)->nm, to_jsonb(entered)), 'est', (c.hcp->(play_date::text)) ? nm,
                    't', p->>'teeLabel', 's', x->'scores'->(p->>'id'), 'w', x->'settledMoney'->'net'->(p->>'id'), 'plain', p->'playsGross',
                    'pars', x->'teePars'->(p->>'teeLabel'), 'sis', x->'teeSis'->(p->>'teeLabel')) order by group_number, ord) from pl where eid = ev.id)) order by ev.play_date desc)
    into v_events from ev;
  select jsonb_object_agg(my_player, jsonb_build_object('i', hcp_index, 'a', case when avatar_pick is not null and avatar_pick_md5 = md5(avatar) then avatar_pick end)) into v_players
    from public.profiles where coalesce(public_events, true) and my_player in (select distinct q->>'n' from jsonb_array_elements(coalesce(v_events, '[]'::jsonb)) e, jsonb_array_elements(e->'players') q)
     and id::text in (select distinct p->>'uid' from public.tournaments t join public.tournament_days d on d.tournament_id = t.id join public.tournament_groups g on g.day_id = d.id join public.games x on x.code = g.game_code, jsonb_array_elements(x.data->'players') p
                       where t.name ilike c.match and t.commissioner_id = any(c.commissioners));
  return jsonb_build_object('name', c.name, 'logo', c.logo, 'events', coalesce(v_events, '[]'::jsonb), 'players', coalesce(v_players, '{}'::jsonb));
end $f$;
revoke all on function public.bg_group_page(text) from public;
grant execute on function public.bg_group_page(text) to anon, authenticated;
