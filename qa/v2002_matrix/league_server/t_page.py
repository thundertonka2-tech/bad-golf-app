"""v2443: the league's group stats page (bg__league_page, v2442) against the season it is drawn from -- real server functions, LOCAL copy only (see qa/local_pg/README.md).
Random seasons (field / head-to-head, 9 and 18 holes, absences): every real card is on the page with its gross and net, a stand-in is not; the table has the standings' points;
units are the league ledger's; a player with public events off is named nowhere; a wrong or turned-off link shows nothing.   LGPG_HOST=.. LGPG_PORT=.. python3 t_page.py [seasons]"""
import sys, json, random
from t_season import *
R2 = []; KEY = 'lg-qa0123456789abcdef'
def ck(axis, name, ok, detail=''): R2.append((axis, name, bool(ok), str(detail)[:500]))
seeds = int(sys.argv[1]) if len(sys.argv) > 1 else 24
combos = [(sh, sy, n, h) for sh, sy in [('field', 'position'), ('h2h', 'match_per_hole'), ('h2h', 'net_stroke'), ('h2h', 'stableford')] for n in ([3, 5, 8] if sh == 'field' else [2, 4, 6]) for h in [18, 9]]
for s in range(seeds):
    shape, sys_, n, holes = combos[s % len(combos)]; rnd = random.Random(7000 + s); tag = 's%d %s/%s n%d h%d' % (s, shape, sys_, n, holes)
    try:
        L, st, sn, hc, WEEKS, D, pp = scenario(3000 + s, shape, sys_, n, weeks=2, holes=holes, absent_pct=rnd.choice([0, 0.2]))
        page_sql = "insert into public.league_pages(league_id, key) values ('%s','%s');" % (L.lid, KEY)
        get = lambda *pre: json.loads(psql(L.text(page_sql, *pre, "select json_build_object('p', public.bg_group_page('%s'), 'st', (select json_agg(json_build_object('e', entrant_id, 'pt', points, 'r', rank)) from public.league_standings where season_id='%s' and segment='full'), 'mo', (select json_agg(json_build_object('w', week_id, 'm', member_id, 'a', amount)) from public.league_money where season_id='%s' and party='member' and status<>'void' and week_id is not null), 'cards', (select json_agg(json_build_object('m', c.member_id, 'w', mu.week_id, 'g', c.gross, 'n', c.net, 'src', c.source)) from public.league_cards c join public.league_matchups mu on mu.id=c.matchup_id join public.league_weeks w on w.id=mu.week_id where w.season_id='%s'));" % (KEY, L.sid, L.sid, L.sid)))[-1])
        X = get(); P = X['p']; nm = {L.mid[i]: L.members[i]['name'] for i in range(n)}
        ck(tag, 'the page opens with the league key', P and P.get('kind') == 'league', str(P)[:120])
        if not P: continue
        ck(tag, 'every final week is on it', len(P['events']) == len(WEEKS), len(P['events']))
        for wi, (w, mus, cards) in enumerate(WEEKS, 1):
            ev = [e for e in P['events'] if e['wk'] == wi]; ck(tag, 'week %d there once' % wi, len(ev) == 1)
            if len(ev) != 1: continue
            rows = {q['n']: q for q in (ev[0]['players'] or [])}
            for i in range(n):
                name = L.members[i]['name']
                if cards[i] is None: ck(tag, 'week %d: a player with no card of his own is not shown as if he played' % wi, name not in rows, name); continue
                q = rows.get(name); ck(tag, 'week %d: every real card is on the page' % wi, q is not None, name)
                if not q: continue
                c = [x for x in X['cards'] if x['m'] == L.mid[i] and x['w'] == w and x['src'] not in ('blind_draw', 'ghost', 'course', 'forfeit')]
                ck(tag, 'week %d: gross hole by hole is the card\'s' % wi, q['s'] == cards[i], (q['s'], cards[i]))
                ck(tag, 'week %d: net is the card\'s' % wi, c and q['net'] == sum(c[0]['n']), (q.get('net'), c and sum(c[0]['n'])))
                mo = round(sum(float(x['a']) for x in (X['mo'] or []) if x['m'] == L.mid[i] and x['w'] == w), 2)
                ck(tag, 'week %d: units are the league ledger\'s' % wi, abs(float(q.get('w') or 0) - mo) < 0.005, (q.get('w'), mo))
            ck(tag, 'week %d: pars and hole numbers match the card (%d holes)' % (wi, holes), len(ev[0]['pars']) == holes and len(ev[0]['hl']) == holes)
        srows = {r['n']: r for r in P['season']['rows']}
        for r in X['st'] or []:
            q = srows.get(nm.get(r['e'])); ck(tag, 'season table: points and place are the standings\'', q is not None and float(q['pt']) == float(r['pt']) and q['r'] == r['r'], (q, r))
        ck(tag, 'season: weeks done', P['season']['done'] == len(WEEKS), P['season'])
        # a player who turned public events off
        hid = 1 if n > 1 else 0; hname = L.members[hid]['name']; hu = U0 if hid == 0 else uid('user', hid)
        Y = get("insert into public.profiles(id, display_name, my_player, public_events) values ('%s','x','x',false) on conflict (id) do update set public_events=false;" % hu); t = json.dumps(Y['p'])
        ck(tag, 'hidden player: his name is nowhere on the page', hname not in t, t[max(0, t.find(hname) - 60):t.find(hname) + 30])
        ck(tag, 'hidden player: no account id', hu not in t)
        ck(tag, 'hidden player: the table keeps his row without a name', sum(1 for r in Y['p']['season']['rows'] if r['n'] is None) == 1 and len(Y['p']['season']['rows']) == len(P['season']['rows']))
        others = lambda p: sorted((e['wk'], q['n'], q.get('net'), q.get('w')) for e in p['events'] for q in (e['players'] or []) if q['n'] != hname)
        ck(tag, 'hidden player: everybody else is as before', others(Y['p']) == others(P))
        for k in ["'lg-qa0123456789abcdeX'", "'lg-qa'", "null", "upper('%s')" % KEY]:
            v = psql(L.text(page_sql, "select coalesce(public.bg_group_page(%s)::text, 'NULL');" % k))[-1]; ck(tag, 'wrong link shows nothing', v == 'NULL', (k, v[:60]))
        v = psql(L.text(page_sql, "delete from public.league_pages where league_id='%s';" % L.lid, "select coalesce(public.bg_group_page('%s')::text, 'NULL');" % KEY))[-1]; ck(tag, 'turned off: the old link shows nothing', v == 'NULL', v[:60])
    except Exception as e:
        ck(tag, 'ran', False, str(e)[:400])
bad = [r for r in R2 if not r[2]]; seen = set()
for r in bad:
    if r[1] in seen: continue
    seen.add(r[1]); print('FAIL ' + r[0] + ' | ' + r[1] + '\n     ' + r[3])
print('league page: %d checks, %d failed' % (len(R2), len(bad)))
sys.exit(1 if bad else 0)
