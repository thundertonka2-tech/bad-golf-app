#!/usr/bin/env python3
# v2263 (tourney) 07 -- Tyler decision 29: the public event page's Leaderboard tab gets the tile look, with a Standard
# switch (the pattern every other screen uses: tiles by default, Standard brings the table back).
#  Before: the Leaderboard tab of the page the texted link opens was a small six-column table, while the Scorecard tab
#  beside it (v2261) and the public round page (v2247) were tiles.
#  Now: one tile per player -- place, the player's circle, full name, "Net 73 . Gross 78 . Thru 12" (plus Today on a
#  multi-day event) under the name, and the net-to-par total big on the right (green when under par). A "Leaderboard"
#  heading carries the Standard / Tiles switch; the choice is kept while the page refreshes itself. Same rows, same
#  order, same ties, same numbers -- the table is untouched and one tap away. Reuses the Event Leaderboard's tile
#  classes (bg-fst-list / bg-fs-row / bg-et-pos / bg-fs-main / bg-fst-big); display only.
#   python3 07_public_event_leaderboard_tiles.py golf-app.html www/index.html
import sys
EDITS = [
# 1. the two helpers
("async function _bgEvpRender(reload) {\n  const S = _bgEvp; if (!S) return;",
 "/* v2263 (Tyler decision 29): the public event page's Leaderboard as tiles, Standard switch on the heading. */\n"
 "function bgEvpLbView() { try { return sessionStorage.getItem('bg_evp_lb_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }\n"
 "function bgEvpLbTilesHtml(rows, multi) {\n"
 "  try {\n"
 "    const esc = t2esc; let pos = 0, h = '<div class=\"bg-fst-list evp-lbt\">';\n"
 "    rows.forEach((r, i) => {\n"
 "      if (i === 0 || r.toPar !== rows[i - 1].toPar) pos = i + 1;\n"
 "      const tie = rows.filter(z => z.toPar === r.toPar).length > 1;\n"
 "      const has = !!(r.holesTotal && r.gross);\n"
 "      let av = ''; try { av = bgAvCircleHtml({ name: r.name || '' }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { av = ''; }\n"
 "      const bits = [];\n"
 "      if (has && r.net != null) bits.push('<span>Net</span> ' + esc(String(r.net)));\n"
 "      if (has) bits.push('<span>Gross</span> ' + esc(String(r.gross)));\n"
 "      if (multi) bits.push('<span>Today</span> ' + _bgTvToPar(r.today));\n"
 "      if (r.thru) bits.push(r.thru === 'F' ? '<span>Finished</span>' : ('<span>Thru</span>\\u00a0' + esc(String(r.thru))));\n"
 "      h += '<div class=\"bg-fs-row bg-fst-row\"><span class=\"bg-et-pos\">' + (tie ? 'T' : '') + pos + '</span>' + av\n"
 "        + '<div class=\"bg-fs-main\"><strong data-noi18n>' + esc(r.name) + '</strong><div class=\"small-text\">' + bits.join(' \\u00b7 ') + '</div></div>'\n"
 "        + '<span class=\"bg-fst-big\"><span class=\"bg-fs-amt' + (r.toPar < 0 ? ' pos' : '') + '\">' + _bgTvToPar(r.toPar) + '</span><small>To par</small></span></div>';\n"
 "    });\n"
 "    return h + '</div>';\n"
 "  } catch (e) { return ''; }\n"
 "}\n"
 "async function _bgEvpRender(reload) {\n  const S = _bgEvp; if (!S) return;",
 'helpers'),
# 2. the heading with the switch
("    const fl = M.flights > 1 ? Array.from({ length: M.flights }, (_, i) => i + 1) : [0];\n",
 "    const _lbTiles = bgEvpLbView() === 'tiles';   // v2263 (Tyler decision 29)\n"
 "    if (M.rows.length) h += '<h3 class=\"bg-sec evp-lbhead\" id=\"evp-lb-head\"><span>Leaderboard</span><button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"evp-lb-view\">' + (_lbTiles ? 'Standard' : 'Tiles') + '</button></h3>';\n"
 "    const fl = M.flights > 1 ? Array.from({ length: M.flights }, (_, i) => i + 1) : [0];\n",
 'heading + switch'),
# 3. tiles instead of the table (per flight)
("      h += '<div class=\"evp-card\"><div class=\"evp-row lb hd' + (multi ? ' multi' : '') + '\">",
 "      if (_lbTiles) { const _th = bgEvpLbTilesHtml(rows, multi); if (_th) { h += _th; return; } }   // v2263: tiles; Standard falls through to the table\n"
 "      h += '<div class=\"evp-card\"><div class=\"evp-row lb hd' + (multi ? ' multi' : '') + '\">",
 'tiles branch'),
# 4. the switch
("  S.el.querySelectorAll('[data-evtab]').forEach(b => b.onclick = () => { S.tab = b.dataset.evtab; _bgEvpRender(false); });",
 "  S.el.querySelectorAll('[data-evtab]').forEach(b => b.onclick = () => { S.tab = b.dataset.evtab; _bgEvpRender(false); });\n"
 "  try { const _lv = S.el.querySelector('#evp-lb-view'); if (_lv) _lv.onclick = () => { try { sessionStorage.setItem('bg_evp_lb_view', bgEvpLbView() === 'tiles' ? 'standard' : 'tiles'); } catch (e) {} _bgEvpRender(false); }; } catch (e) {}   // v2263 (Tyler decision 29)",
 'switch wiring'),
# 5. css
("    + '#bgevp .evp-row.lb .g{color:var(--text-muted);font-weight:600}'\n",
 "    + '#bgevp .evp-row.lb .g{color:var(--text-muted);font-weight:600}'\n"
 "    + '#bgevp .evp-lbhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 8px}#bgevp .evp-lbhead #evp-lb-view{flex:0 0 auto;min-height:44px !important}#bgevp .evp-lbt{margin-bottom:10px}'   /* v2263 (Tyler decision 29) */\n",
 'css'),
]
TAG = '07_public_event_leaderboard_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
