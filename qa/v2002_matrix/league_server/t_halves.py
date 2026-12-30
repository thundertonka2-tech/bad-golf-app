"""v2477: split seasons (first half / second half tables) and "best N weeks count", seeded random, against the arithmetic below (written from the
rules, not from the SQL). python3 t_halves.py [seasons] [first seed]"""
import random, sys
from t_season import *
N = int(sys.argv[1]) if len(sys.argv) > 1 else 60; OFF = int(sys.argv[2]) if len(sys.argv) > 2 else 0
for s in range(OFF, OFF + N):
    rnd = random.Random(s); shape, sys_ = rnd.choice([('field', 'position'), ('h2h', 'match_per_hole'), ('h2h', 'net_stroke'), ('h2h', 'stableford')])
    n = rnd.choice([3, 4, 5, 6]) if shape == 'field' else rnd.choice([4, 5, 6]); weeks = rnd.randint(3, 6); h1 = rnd.randint(1, weeks - 1); best = rnd.choice([None, None, 1, 2, weeks - 1]); absent = rnd.choice([0, .15, .3])
    more = {'split_season': {'enabled': True, 'h1_weeks': h1}}
    if best: more['points'] = {'system': sys_, 'count_best_n_weeks': best}
    tag = 'h%d %s/%s n%d w%d h1=%d best=%s' % (s, shape, sys_, n, weeks, h1, best); axis = 'halves x ' + sys_
    try: L, st, sn, hc, W, D, pp = scenario(3000 + s, shape, sys_, n, weeks=weeks, holes=rnd.choice([18, 9]), absent_pct=absent, more=more)
    except Exception as e: check('halves', axis, tag + ' ran', False, str(e)[:300]); continue
    P = {m: [] for m in L.mid}   # member -> [(week, points, possible, bye, played, won/lost/tied)]
    for wk, (w, mus, cards) in enumerate(W, 1):
        nets = oracle_week_nets(L, st, sn, hc, cards); fp = O.field_points(nets, pp) if shape == 'field' else None; seen = set()
        for i in range(n):
            if shape == 'field': P[L.mid[i]].append((wk, fp[i], pp, False, nets[i] is not None, None)); continue
            m = [x for x in D['mu'] if x['id'] == mus[i]][0]
            if m['id'] in seen: continue
            seen.add(m['id'])
            if m['kind'] == 'bye': P[L.mid[i]].append((wk, float(m['ap'] or 0), float(m['pp'] or 0), True, nets[i] is not None, None)); continue
            a, b = L.mid.index(m['a']), L.mid.index(m['b']); ap, bp, full, stt = O.match_points(nets[a], nets[b], sys_, pp, sn['holes'], sn=sn); f = stt in ('final', 'forfeit')
            if m['st'] == 'void': continue   # both away: no match was played (OPEN-L6: neither points possible nor an absence)
            for x, p, q in ((a, ap, bp), (b, bp, ap)): P[L.mid[x]].append((wk, p, full, False, nets[x] is not None, (p > q) - (p < q) if f else None))
    for seg, on in (('full', lambda k: True), ('h1', lambda k: k <= h1), ('h2', lambda k: k > h1)):
        got = {x['e']: x for x in D['st'] if x['seg'] == seg}; ok = set(got) == set(L.mid); why = [] if ok else ['players']; tab = {}
        for m in L.mid:
            R0 = [r for r in P[m] if on(r[0])]; K = R0
            if seg == 'full' and best and best < weeks:
                byes = [r for r in R0 if r[3]]; K = sorted([r for r in R0 if not r[3]], key=lambda r: (-(r[1] / r[2] if r[2] else -1), -r[1], r[0]))[:best] + byes
            pts = round(sum(r[1] for r in K), 4); poss = sum(r[2] for r in K); pl = sum(1 for r in R0 if r[4]); ab = sum(1 for r in R0 if not r[4] and not r[3]); tab[m] = (round(100 * pts / poss, 4) if poss else 0)
            g = got.get(m)
            if not g: continue
            e = (pts, poss, pl, ab, sum(1 for r in R0 if r[5] == 1), sum(1 for r in R0 if r[5] == -1), sum(1 for r in R0 if r[5] == 0)); a = (float(g['pts']), float(g['poss']), g['wp'], g['wa'], g['w'], g['l'], g['t'])
            if any(abs(x - y) > 1e-3 for x, y in zip(e, a)): why.append('%s app %s want %s' % (m[-2:], a, e))
        for x in got:
            for y in got:
                if tab[x] > tab[y] + 1e-3 and got[x]['rank'] > got[y]['rank']: why.append('order %s %s' % (x[-2:], y[-2:]))
        check('halves', axis, tag + ' ' + seg + ' table', not why, '; '.join(why)[:600])
bad = [r for r in R if not r[3]]
for r in bad[:12]: print('FAIL ' + r[2] + '\n     ' + r[4])
print('halves: %d checks, %d failed' % (len(R), len(bad)))
