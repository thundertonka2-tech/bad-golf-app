#!/usr/bin/env python3
"""v2470, part 4 (Tyler 12/29, the Quota tile and the leaderboard's Quota tab): "this should just show the players quota then what they are to quota (how many points in the round) both areas need the update."
Each player: Quota 15, 13 pts, -2. While a round is in play the tab still says how many holes. Safe to run twice."""
R = [
 # the Quota tile (tourney card, results sheet, summary)
 ("tags: q ? [_sTf('{0} pts', [x.points]), _sTf('{0} vs quota', [sg === 0 ? 'E' : (sg > 0 ? '+' : '\\u2212') + Math.abs(sg)])] : [_sTf('{0} pts', [x.points])] }; });",
  "to: q ? { t: (sg > 0 ? '+' : sg < 0 ? '\\u2212' : '') + Math.abs(sg), c: sg > 0 ? ' up' : sg < 0 ? ' dn' : '' } : null, tags: (q ? [_sTf('Quota {0}', [Math.round((Number(x.points) - sg) * 10) / 10])] : []).concat([_sTf('{0} pts', [x.points])]) }; });"),
 ("x.tags.map(z => '<span class=\"bg-pot-hole\">' + E(z) + '</span>').join('') + '</span></span>' + _bgPotAmt(x.amt)",
  "x.tags.map(z => '<span class=\"bg-pot-hole\">' + E(z) + '</span>').join('') + (x.to ? '<span class=\"bg-pot-hole bg-pot-to' + x.to.c + '\">' + E(x.to.t) + '</span>' : '') + '</span></span>' + _bgPotAmt(x.amt)"),
 # the leaderboard's Quota tab
 ("""sub: (q ? '<b class="bg-tqpr-of" data-noi18n>' + escapeHtml(_sTf('{0} of {1}', [num(q.pts), num(q.quota)])) + '</b> \\u00b7 ' : a.r.small""",
  """sub: q ? '<b class="bg-tqpr-of bg-tqpr-q" data-noi18n>' + escapeHtml(_sTf('Quota {0}', [num(q.quota)]) + (a.n ? ' \\u00b7 ' + _sTf('{0} pts', [num(q.pts)]) : '')) + '</b>' + (a.fin && a.n ? '' : ' \\u00b7 ' + st) : (a.r.small"""),
 # the tourney's own page ranked every hole played; the pool pays on the holes every group finished (a day that ended early), so the page now does too
 ("day = Math.max.apply(null, days), rows = all.filter(r => dn(r.data) === day), g =", "day = Math.max.apply(null, days), rows = bgT2EarlyTrimRows(all.filter(r => dn(r.data) === day)), g ="),
 ("lab: X.kind === 'low' ? '' : live ? 'vs pace' : 'pts',", "lab: X.kind === 'low' ? '' : live ? 'vs pace' : q ? '' : 'pts',"),
 ("  .bg-pot-cw > .bg-pot-hole{min-width:40px;", "  .bg-pot-to.up{color:#15803d}.bg-pot-to.dn{color:#b45309}[data-theme=\"dark\"] .bg-pot-to.up{color:#4ade80}[data-theme=\"dark\"] .bg-pot-to.dn{color:#fb923c}body.bg-cb .bg-pot-to.up{color:#0072b2}body.bg-cb .bg-pot-to.dn{color:#d55e00}.bg-tqpr-q{font-size:14px}details[open] > .bg-pot-rest{margin-top:8px}@media (max-width:360px){.bg-pot-w.bg-pot-cw > .bg-pot-hole{min-width:32px}.bg-pot-w .bg-pot-hs{gap:3px}.bg-pot-w .bg-pot-hs .bg-pot-hole{padding:4px;min-width:0}}\n  .bg-pot-cw > .bg-pot-hole{min-width:40px;"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-tqpr-q' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:70], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
