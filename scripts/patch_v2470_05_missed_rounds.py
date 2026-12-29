#!/usr/bin/env python3
"""v2470, part 5 (Tyler 12/29, the Palm Springs test's own page): "the total net and gross scores here seem off". The sums are right, but a player with 6 of 9 rounds stood first: v2335's rule (someone who
missed a day is not ahead of the ones who played it) was on the TV board only. Now also on the tourney's page, the app's standings and the printed results, which say "6 of 9 rounds". Safe to run twice."""
S = ".sort((a, b) => (a.toPar - b.toPar) || (b.holesToday - a.holesToday) || String(a.name).localeCompare(String(b.name)));"
R = [
 ("const rows = M.rows.filter(r => !f || r.flight === f)" + S, "const rows = _bgTvSort(M.rows.filter(r => !f || r.flight === f));", 2),
 ("""      if (i === 0 || r.toPar !== rows[i - 1].toPar) pos = i + 1;
      const tie = rows.filter(z => z.toPar === r.toPar).length > 1;
      const has =""", """      const sm = z => z.toPar === r.toPar && (z.missed || 0) === (r.missed || 0); if (i === 0 || !sm(rows[i - 1])) pos = i + 1;
      const tie = rows.filter(sm).length > 1;
      const has =""", 1),
 ("""        if (i === 0 || r.toPar !== rows[i - 1].toPar) pos = i + 1;
        const tie = rows.filter(z => z.toPar === r.toPar).length > 1;
        const _has =""", """        const sm = z => z.toPar === r.toPar && (z.missed || 0) === (r.missed || 0); if (i === 0 || !sm(rows[i - 1])) pos = i + 1;
        const tie = rows.filter(sm).length > 1;
        const _has =""", 1),
 ("      const bits = [];\n      if (r.hcp != null)", "      const bits = r.missed ? ['<span data-noi18n>' + esc(_sTf('{0} of {1} rounds', [r.played, r.played + r.missed])) + '</span>'] : [];\n      if (r.hcp != null)", 1),
 ("esc(String(hs))); }   // v2332", "esc(String(hs).replace(/\\.0$/, ''))); }   // v2332", 1),
 ("""      if (i === 0 || r.toPar !== rows[i - 1].toPar) pos = i + 1;
      const tie = rows.filter(z => z.toPar === r.toPar).length > 1;
      if (i % 2""", """      const sm = z => z.toPar === r.toPar && (z.missed || 0) === (r.missed || 0); if (i === 0 || !sm(rows[i - 1])) pos = i + 1;
      const tie = rows.filter(sm).length > 1;
      if (i % 2""", 1),
 # the app's standings: the same rule from the days each player has a card for
 ("days: Object.keys(rec._days).length, toPar:", "days: Object.keys(rec._days).length, dl: Object.keys(rec._days), toPar:", 1),
 ("      _fieldList.sort((a, b) => {\n        const aw = a.wd ? 1 : 0, bw = b.wd ? 1 : 0;\n        if (aw !== bw) return aw - bw;   // v1903: withdrawn last\n        const an =",
  "      { const past = new Set(); let mx = 0; _fieldList.forEach(r => (r.dl || []).forEach(d => { if (!isFinite(d)) return; past.add(Number(d)); mx = Math.max(mx, Number(d)); })); past.delete(mx); _fieldList.forEach(r => { r.missed = (r.thru && r.dl) ? Array.from(past).filter(d => r.dl.indexOf(String(d)) < 0).length : 0; }); }   // v2335's rule\n      _fieldList.sort((a, b) => {\n        const aw = a.wd ? 1 : 0, bw = b.wd ? 1 : 0;\n        if (aw !== bw) return aw - bw;   // v1903: withdrawn last\n        if (a.netToPar != null && b.netToPar != null && (a.missed || 0) !== (b.missed || 0)) return (a.missed || 0) - (b.missed || 0);\n        const an =", 1),
 ("(pv && r.netToPar != null && pv.netToPar === r.netToPar) ? _fPos", "(pv && r.netToPar != null && pv.netToPar === r.netToPar && (pv.missed || 0) === (r.missed || 0)) ? _fPos", 1),
 ("          : ((r.gross != null ? 'Gross '", "          : ((r.missed ? _sTf('{0} of {1} rounds', [r.dl.length, r.dl.length + r.missed]) + ' \\u00b7 ' : '') + (r.gross != null ? 'Gross '", 1),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "{0} of {1} rounds', [r.dl" in s: print('already applied:', f); continue
    for a, b, n in R: assert s.count(a) == n, (f, a[:70], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
