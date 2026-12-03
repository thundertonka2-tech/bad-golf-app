import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
# v2182 Tyler decision (Known rounding): the Per-game breakdown's Total column rounded each player on his own
# (Rambo 50.34 -> 50) while Unit totals use the zero-sum whole figures (bgNetsWhole: Rambo 51), so a provisional event
# read +50 in the breakdown and +51 everywhere else. The Total column now uses the same whole figures.
apply([
("    const tot = r.net || 0;\n    const tcls = tot > 0.005 ? 'pos' : (tot < -0.005 ? 'neg' : 'zero');\n",
 "    let tot = r.net || 0;\n"
 "    try { const _w = _q17W[r.id]; if (typeof _w === 'number' && isFinite(_w)) tot = _w; } catch (e) {}   // v2182 Tyler decision (Known): the Unit totals figure\n"
 "    const tcls = tot > 0.005 ? 'pos' : (tot < -0.005 ? 'neg' : 'zero');\n"),
("  const nameOf = k => { const r = rows.find(x => x.id === k); return r ? (r.first || r.name || k) : k; };\n  let html = '<h3>Per-game breakdown</h3>';",
 "  const nameOf = k => { const r = rows.find(x => x.id === k); return r ? (r.first || r.name || k) : k; };\n"
 "  let _q17W = {}; try { const _d = {}; rows.forEach(r => { if (r && r.id != null) _d[r.id] = Number(r.net) || 0; }); _q17W = bgNetsWhole(_d, rows) || {}; } catch (e) { _q17W = {}; }   // v2182 Tyler decision (Known): same zero-sum whole units as Unit totals\n"
 "  let html = '<h3>Per-game breakdown</h3>';"),
], '17_known_breakdown_rounding')
