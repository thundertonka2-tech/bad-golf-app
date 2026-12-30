#!/usr/bin/env python3
"""v2477 tourneys 02. Small words that disagreed between screens: the TV board wrote a plus handicap as HCP -1 (everywhere else +1); a Ryder Cup match was headed "Alternate shot"; the event page listed a day's matches in no order (now by group);
the results list said "all square" for a match somebody is leading (now "Al 2 up thru 7"); a cross game in Quota made the event page and the leaderboard show a two-player "Quota" table on a tourney with no Quota."""
R = [
 ("(r.hcp != null ? 'HCP ' + t2esc(String(r.hcp)) : '')", "(r.hcp != null ? 'HCP ' + t2esc(fmtHcp(r.hcp).replace(/\\.0$/, '')) : '')"),
 ("function bgCupGameLbl(m) { return", "function bgCupGameLbl(m, g) { if (m && m.game === 'ryderCup') { const c = g && g.games && g.games.ryderCup, a = c ? [c.seg1, c.seg2, c.seg3] : []; if (a.some(x => x && x !== 'altshot')) return 'Ryder Cup'; }   /* v2477 */ return"),
 ("t2esc(bgCupGameLbl(m)) + '</span>'\n      + side(A", "t2esc(bgCupGameLbl(m, g)) + '</span>'\n      + side(A"),
 ("class=\"bg-rd-title\">' + esc(bgCupGameLbl(m)) + '</div>", "class=\"bg-rd-title\">' + esc(bgCupGameLbl(m, g)) + '</div>"),
 ("  let aF = 0, bF = 0, aP = 0, bP = 0, live = false;\n  (D.rounds || []).forEach(g => {", "  let aF = 0, bF = 0, aP = 0, bP = 0, live = false;\n  (D.rounds || []).slice().sort((x, y) => { const k = g => { const z = (g && g.t2) || {}; return (Number(z.day) || 1) * 1000 + (Number(z.group) || 0); }; return k(x) - k(y); }).forEach(g => {   // v2477: groups in order"),
 ("(m.winner ? ' \u2014 ' + String(m.winner).split(/\\s+/)[0] : ' \u2014 all square')) : '').filter(Boolean).join(' \u00b7 ');\n        } else if (K === 'stableford'", "(m.winner && m.winner !== 'AS' ? ' \u2014 ' + String(m.winner).split(/\\s+/)[0] : m.finalUp && !m.winner ? ' \u2014 ' + String(m.finalUp > 0 ? m.a : m.b).split(/\\s+/)[0] + ' ' + Math.abs(m.finalUp) + ' up' + (m.played ? ' thru ' + m.played : '') : ' \u2014 all square')) : '').filter(Boolean).join(' \u00b7 ');   // v2477\n        } else if (K === 'stableford'"),
 ("{ rows: {}, teams: [], label: 'Quota', early: null };", "{ rows: {}, teams: [], label: 'Quota', early: null, xOnly: true };"),
 ("seen[rg.code] = 1; bgGcList(rg).forEach(x => { if (xm && x.key === 'match') return;", "seen[rg.code] = 1; bgGcList(rg).forEach(x => { if ((xm && x.key === 'match') || (x.key === 'quota' && x.m && x.m.xOnly)) return;   /* v2477: a cross game in Quota has its own tab */"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'xOnly: true' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
