-- v2442 (Tyler 12/27/2026, on the group stats page: "we need to put this same option into leagues as well"). One link per LEAGUE (every season), the same page
-- tourneys use: officialbadgolf.com/group/?k=lg-<key>. bg_group_page hands a league key to bg__league_page, which answers in the same shape plus the season table.
-- Made and turned off by the league's commissioners; any member can read the link once it is on. The tables are never read directly.
create table if not exists public.league_pages (league_id uuid primary key references public.leagues(id) on delete cascade, key text not null unique, made_by uuid, made_at timestamptz not null default now());
alter table public.league_pages enable row level security;
revoke all on public.league_pages from anon, authenticated;

create or replace function public.bg_league_page_get(p_sid uuid) returns jsonb language sql stable security definer set search_path to 'public', 'pg_temp' as $f$
  select case when auth.uid() is null or not public.league_is_member(p_sid) then null else jsonb_build_object('can', public.league_is_commissioner(p_sid) or public.bg_is_app_admin(),
    'key', (select g.key from public.league_pages g join public.league_seasons s on s.league_id = g.league_id where s.id = p_sid)) end
$f$;

-- p_do: 'on' (makes it, or answers the link it has), 'new' (new link, the old one stops), 'off'
create or replace function public.bg_league_page_set(p_sid uuid, p_do text) returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $f$
declare v_lid uuid; v_key text;
begin
  if auth.uid() is null or not (public.league_is_commissioner(p_sid) or public.bg_is_app_admin()) then return null; end if;
  select league_id into v_lid from public.league_seasons where id = p_sid; if v_lid is null then return null; end if;
  if p_do = 'on' then insert into public.league_pages(league_id, key, made_by) values (v_lid, 'lg-' || encode(extensions.gen_random_bytes(9), 'hex'), auth.uid()) on conflict (league_id) do nothing;
  elsif p_do = 'new' then update public.league_pages set key = 'lg-' || encode(extensions.gen_random_bytes(9), 'hex') where league_id = v_lid;
  elsif p_do = 'off' then delete from public.league_pages where league_id = v_lid;
  else return null; end if;
  select key into v_key from public.league_pages where league_id = v_lid;
  insert into public.league_audit(season_id, actor_id, action, target_type, target_id, after) values (p_sid, auth.uid(), 'stats_page_changed', 'league', v_lid, jsonb_build_object('do', p_do));
  return jsonb_build_object('can', true, 'key', v_key);
end $f$;

create or replace function public.bg__league_page(p_key text) returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $f$
declare v_lid uuid; v_l record; v_s record; v_ev jsonb; v_pl jsonb; v_rows jsonb; v_po jsonb; v_multi boolean;
begin
  select league_id into v_lid from public.league_pages where key = p_key; if v_lid is null then return null; end if;
  select * into v_l from public.leagues where id = v_lid;
  select count(*) > 1 into v_multi from public.league_seasons where league_id = v_lid and status <> 'planning';
  -- the season on the table: the one being played, else the newest
  select * into v_s from public.league_seasons where league_id = v_lid order by (status in ('active', 'playoffs')) desc, (status <> 'planning') desc, created_at desc limit 1;
  with mem as (   -- one name per person: his newest season's; a player who turned his page off is not shown
    select m.id, m.season_id, m.team_id, m.user_id, coalesce(pr.public_events, true) ok,
           first_value(m.display_name) over (partition by coalesce(m.user_id::text, public.league_norm_name(m.display_name)) order by s.created_at desc, m.created_at desc) nm
      from public.league_members m join public.league_seasons s on s.id = m.season_id left join public.profiles pr on pr.id = m.user_id where s.league_id = v_lid
  ), wk as (
    select w.*, s.name sname, s.settings sset, coalesce(w.settings_snapshot, '{}'::jsonb) wset, coalesce(w.course_snapshot, '{}'::jsonb) cs from public.league_weeks w join public.league_seasons s on s.id = w.season_id where s.league_id = v_lid and w.status = 'final'
  ), cd as (   -- the real cards: not a stand-in for somebody who wasn't there. One card a side in a scramble: it is the team's.
    select c.*, mu.week_id, mu.a_entrant_id, mu.a_points, mu.b_points, mu.entrant_kind ek, wk.season_id, wk.wset, wk.cs,
           (mu.entrant_kind = 'team' and coalesce(nullif(wk.wset->>'team_rule', ''), case when wk.wset->>'format' = 'scramble' then 'scramble' else 'bestball' end) = 'scramble') team
      from public.league_cards c join public.league_matchups mu on mu.id = c.matchup_id join wk on wk.id = mu.week_id
     where c.gross is not null and c.source not in ('blind_draw', 'ghost', 'course', 'forfeit') and not public._league_card_is_standin(c.id)
  ), mo as (
    select x.week_id, x.member_id, x.kind, sum(x.amount) amt, max(substring(x.note from '(\d+) skins?')::int) filter (where x.kind = 'skins' and x.amount > 0) sk
      from public.league_money x join wk on wk.id = x.week_id where x.party = 'member' and x.status <> 'void' group by 1, 2, 3
  ), rw as (
    select distinct on (cd.week_id, case when cd.team then cd.entrant_id else cd.member_id end) cd.*, mem.nm mnm, mem.ok, t.name tnm
      from cd left join mem on mem.id = cd.member_id left join public.league_teams t on t.id = cd.entrant_id order by cd.week_id, case when cd.team then cd.entrant_id else cd.member_id end, cd.posted_at desc
  ), pw as (   -- closest to the pin and longest putt winners, with the distance the round recorded
    select w.id week_id, p.kind, p.hole, m.nm, m.ok, (select max(case p.kind when 'ctp' then (g.data->'ctpData'->(p.hole::text)->>'ft') else g.data->'longPuttData'->>'ft' end) from cd join public.games g on g.code = cd.game_code
              where cd.week_id = w.id and exists (select 1 from jsonb_array_elements(coalesce(g.data->'players', '[]'::jsonb)) v where v->>'mid' = q.mid::text
                and v->>'id' = case p.kind when 'ctp' then g.data->'ctpData'->(p.hole::text)->>'pid' else g.data->'longPuttData'->>'pid' end)) ft,
           (select max(case p.kind when 'ctp' then (g.data->'ctpData'->(p.hole::text)->>'in') else g.data->'longPuttData'->>'in' end) from cd join public.games g on g.code = cd.game_code
              where cd.week_id = w.id and exists (select 1 from jsonb_array_elements(coalesce(g.data->'players', '[]'::jsonb)) v where v->>'mid' = q.mid::text
                and v->>'id' = case p.kind when 'ctp' then g.data->'ctpData'->(p.hole::text)->>'pid' else g.data->'longPuttData'->>'pid' end)) inch, public._league_hole_label(to_jsonb(w), p.hole) lab
      from public.league_pool_winners p join public.league_weeks w on w.id = p.week_id cross join lateral unnest(array_prepend(p.member_id, coalesce(p.co_member_ids, '{}'))) q(mid) left join mem m on m.id = q.mid where w.id in (select id from wk)
  )
  select jsonb_agg(jsonb_build_object('id', left(md5(wk.id::text), 8), 'name', case when v_multi then wk.sname || ', ' else '' end || case when wk.is_playoff then 'Playoffs, week ' else 'Week ' end || wk.week_number,
      'date', coalesce(wk.date, wk.finalized_at::date, wk.created_at::date), 'course', coalesce(wk.cs->>'course_name', wk.cs->>'name', wk.cs->>'course'), 'pars', wk.cs->'pars', 'sis', wk.cs->'si', 'wk', wk.week_number,
      'hl', (select jsonb_agg(public._league_hole_label(to_jsonb(wk) - 'sname' - 'sset' - 'wset' - 'cs', i)) from generate_series(1, jsonb_array_length(coalesce(wk.cs->'pars', '[]'::jsonb))) i), 'rules', wk.wset->'hcp_rules',
      'ctp', (select jsonb_agg(z order by (z->>'o')::int) from (select jsonb_build_object('o', pw.hole, 'h', pw.lab, 'f', max(pw.ft), 'i', max(pw.inch), 'w', jsonb_agg(pw.nm order by pw.nm)) z from pw where pw.week_id = wk.id and pw.kind = 'ctp' group by pw.hole, pw.lab having bool_and(pw.ok)) q),
      'mu', (select jsonb_agg(jsonb_build_object('a', coalesce(ma.nm, ta.name), 'b', coalesce(mb.nm, tb.name), 'x', mu.a_points, 'y', mu.b_points, 't', mu.entrant_kind = 'team') order by mu.created_at, mu.id) from public.league_matchups mu
               left join mem ma on ma.id = mu.a_entrant_id left join mem mb on mb.id = mu.b_entrant_id left join public.league_teams ta on ta.id = mu.a_entrant_id left join public.league_teams tb on tb.id = mu.b_entrant_id
              where mu.week_id = wk.id and mu.kind = 'match' and mu.a_points is not null and coalesce(ma.ok, true) and coalesce(mb.ok, true)),
      'players', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('n', case when rw.team then rw.tnm else rw.mnm end, 'team', case when rw.team then true end, 's', to_jsonb(rw.gross), 'net', (select sum(v) from unnest(rw.net) v),
                    'k', (select jsonb_agg(public.league_week_max_score(rw.gross[i], coalesce(rw.course_pars[i], (rw.cs->'pars'->>(i - 1))::int), rw.wset) - rw.net[i] order by i) from generate_series(1, cardinality(rw.gross)) i),
                    'cap', (select count(*) from generate_series(1, cardinality(rw.gross)) i where public.league_week_max_score(rw.gross[i], coalesce(rw.course_pars[i], (rw.cs->'pars'->>(i - 1))::int), rw.wset) < rw.gross[i]),
                    'pars', to_jsonb(rw.course_pars), 'at', rw.course_name, 'pt', case when rw.ek = 'member' or rw.team then case when rw.entrant_id = rw.a_entrant_id then rw.a_points else rw.b_points end end,
                    'w', (select sum(amt) from mo where mo.week_id = rw.week_id and mo.member_id = rw.member_id),
                    'gu', (select jsonb_object_agg(g.l, g.a) from (select case mo.kind when 'skins' then 'Skins won' when 'lowest_net' then 'Low Net' when 'ctp' then 'Closest to Pin' when 'longest_drive' then 'Long Drive' when 'longest_putt' then 'Long Putt Pool' when 'most_girs' then 'Most GIRs' when 'fewest_putts' then 'Fewest Putts' when 'birdie_pool' then 'Birdie Bump' else 'Side games' end l, sum(amt) a from mo where mo.week_id = rw.week_id and mo.member_id = rw.member_id group by 1) g),
                    'gd', jsonb_strip_nulls(jsonb_build_object('Skins won', (select mo.sk from mo where mo.week_id = rw.week_id and mo.member_id = rw.member_id and mo.kind = 'skins'), 'Low Net', (select sum(v) from unnest(rw.net) v),
                          'Most GIRs', (select count(*) filter (where v) from unnest(rw.gir) v having count(v) > 0), 'Fewest Putts', (select sum(v) from unnest(rw.putts) v),
                          'Long Putt Pool', (select max(coalesce(pw.ft, '0') || ''' ' || coalesce(pw.inch, '0') || '"') from pw where pw.week_id = rw.week_id and pw.kind = 'longest_putt' and pw.nm = rw.mnm and (pw.ft is not null or pw.inch is not null))))))
                  order by (select sum(v) from unnest(rw.net) v), rw.mnm) from rw where rw.week_id = wk.id and (rw.team or rw.ok))) order by coalesce(wk.date, wk.finalized_at::date, wk.created_at::date) desc, wk.week_number desc),
    (select jsonb_object_agg(z.nm, jsonb_strip_nulls(jsonb_build_object('i', pr.hcp_index, 'a', case when pr.avatar_pick is not null and pr.avatar_pick_md5 = md5(pr.avatar) then pr.avatar_pick end,
        'p', case when (pr.avatar_pick is null or pr.avatar_pick_md5 is distinct from md5(pr.avatar)) and length(pr.avatar) < 60000 and pr.avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' then pr.avatar end)))
       from (select distinct on (nm) nm, user_id from mem where user_id is not null and ok order by nm) z join public.profiles pr on pr.id = z.user_id)
    into v_ev, v_pl from wk;
  select coalesce(jsonb_agg(jsonb_build_object('r', st.rank, 'fl', st.flight, 'n', case when coalesce(pr.public_events, true) then coalesce(m.display_name, t.name) end, 'pt', st.points, 'pp', st.points_possible, 'w', st.wins, 'l', st.losses, 't', st.ties, 'wk', st.weeks_played,
            'tp', st.to_par, 'dq', st.dq, 'ln', st.low_net, 'lg', st.low_gross, 'sk', st.skins_won, 'race', coalesce(st.tiebreak_json->>'race', 'points')) order by coalesce(st.flight, 0), st.rank, coalesce(m.display_name, t.name)), '[]'::jsonb) into v_rows
    from public.league_standings st left join public.league_members m on m.id = st.entrant_id left join public.league_teams t on t.id = st.entrant_id left join public.profiles pr on pr.id = m.user_id where st.season_id = v_s.id and st.segment = 'full';
  select coalesce(jsonb_agg(jsonb_build_object('r', st.rank, 'n', case when coalesce(pr.public_events, true) then coalesce(m.display_name, t.name) end) order by st.rank), '[]'::jsonb) into v_po
    from public.league_standings st left join public.league_members m on m.id = st.entrant_id left join public.league_teams t on t.id = st.entrant_id left join public.profiles pr on pr.id = m.user_id where st.season_id = v_s.id and st.segment = 'playoff';
  return jsonb_build_object('kind', 'league', 'name', v_l.name, 'logo', v_l.logo->>'img', 'skip', '[]'::jsonb, 'side', true, 'own', false, 'games', '[]'::jsonb, 'events', coalesce(v_ev, '[]'::jsonb), 'players', coalesce(v_pl, '{}'::jsonb),
    'units', exists (select 1 from public.league_money x join public.league_weeks w on w.id = x.week_id join public.league_seasons s on s.id = w.season_id where s.league_id = v_lid and x.party = 'member' and x.status <> 'void'),
    'season', jsonb_build_object('name', v_s.name, 'weeks', (select count(*) from public.league_weeks where season_id = v_s.id and status <> 'void'), 'done', (select count(*) from public.league_weeks where season_id = v_s.id and status = 'final'),
      'next', (select jsonb_build_object('w', week_number, 'd', date) from public.league_weeks where season_id = v_s.id and status not in ('final', 'void') order by week_number limit 1), 'team', coalesce(v_s.settings->>'type', 'individual') <> 'individual', 'rows', v_rows, 'po', v_po));
end $f$;

-- bg_group_page: a key that is no group's may be a league's
do $do$ declare d text; begin
  select pg_get_functiondef('public.bg_group_page(text)'::regprocedure) into d;
  if position('bg__league_page' in d) = 0 then
    if position('if c.key is null then return null; end if;' in d) = 0 then raise exception 'bg_group_page changed'; end if;
    execute replace(d, 'if c.key is null then return null; end if;', 'if c.key is null then return public.bg__league_page(p_key); end if;');
  end if;
end $do$;

revoke all on function public.bg__league_page(text), public.bg_league_page_get(uuid), public.bg_league_page_set(uuid, text) from public, anon, authenticated;
grant execute on function public.bg_league_page_get(uuid), public.bg_league_page_set(uuid, text) to authenticated;
