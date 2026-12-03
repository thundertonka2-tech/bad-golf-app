# v2179 overnight QA (tourney) 11: TV board, Quota / Stableford pool column while live: the "Thru" column read
# x.thru, which the field standings never carry -- the column was always blank (Paul, Robert thru 9: nothing). Thru is
# counted from each player's card now (holes with a score), and a full card reads "F" like the scores column.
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
apply([(
"      const st = r.standings, done = r.complete !== false;",
"      const st = r.standings, done = r.complete !== false;\n"
"      // v2179 overnight QA: holes played per player, from the cards (the standings carry no thru)\n"
"      const _thru = {}; try { (raw || []).forEach(rw => { const g = rw && rw.data ? rw.data : rw; if (!g || !Array.isArray(g.players)) return; const nH = (Array.isArray(g.pars) && g.pars.length) || 18;\n"
"        g.players.forEach(p => { if (!p || !p.name) return; const a = (g.scores && g.scores[p.id]) || []; let c = 0; for (let i = 0; i < a.length; i++) if (a[i] != null && a[i] !== '') c++; const k = nm(p.name); if (c > (_thru[k] ? _thru[k].c : -1)) _thru[k] = { c: c, f: c >= nH || !!g.finishedAt }; }); }); } catch (e) {}"
), (
"(u == null ? t2esc(String(x.thru || '')) : sg(Math.round(u * 100) / 100))",
"(u == null ? t2esc(String(x.thru || (_thru[nm(x.name)] ? (_thru[nm(x.name)].f ? 'F' : (_thru[nm(x.name)].c || '')) : ''))) : sg(Math.round(u * 100) / 100))   /* v2179 overnight QA: thru from the cards */"
)], '11_tv_quota_thru')
