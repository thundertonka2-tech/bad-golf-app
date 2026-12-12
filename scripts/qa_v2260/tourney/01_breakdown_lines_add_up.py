#!/usr/bin/env python3
# v2260 QA (tourney) 01: Per-game breakdown -- every player's lines add up to his Unit totals figure.
#  a) each line was rounded on its own (a 2.5 split printed "+2"), so a row could read -9 +2 -15 -10 (= -32) under a
#     total of -31. The whole units are now handed out per row by largest remainder so the lines sum to the total the
#     Unit totals card shows. DISPLAY ONLY: nothing is written back, pay.rows / byGame are untouched.
#  b) a pool that is still live printed its running figure as a normal +/- pill ("Birdie Bump +8") although it is NOT in
#     the total yet, and its label ran together ("Quota (field)still live"). The tile now reads "Birdie Bump  still live"
#     with a grey pill, and a live Quota pool is called "Quota pool" like the settled one.
#   python3 01_breakdown_lines_add_up.py golf-app.html www/index.html
import sys
EDITS = [
("function _t2BreakdownTableHtml(byGame, rows) {",
 "/* v2260 QA: one player's per-game figures as whole units that ADD UP to his total (largest remainder). Only a figure\n"
 "   that is not already whole can move, and only to its own floor or ceiling; if the row cannot be reconciled it is\n"
 "   returned rounded the old way. Display only. */\n"
 "function bgBdRowWhole(vals, total) {\n"
 "  const plain = (vals || []).map(v => bgWhole(Number(v) || 0));\n"
 "  try {\n"
 "    if (typeof total !== 'number' || !isFinite(total)) return plain;\n"
 "    const v = (vals || []).map(x => Number(x) || 0), w = plain.slice();\n"
 "    let resid = Math.round(total - w.reduce((a, x) => a + x, 0)), guard = v.length * 2 + 4;\n"
 "    const frac = x => Math.abs(x - Math.round(x)) > 0.005;\n"
 "    while (resid !== 0 && guard-- > 0) {\n"
 "      let pick = -1, best = -Infinity;\n"
 "      v.forEach((x, i) => { if (!frac(x)) return; const d = resid > 0 ? (w[i] < Math.ceil(x) ? x - w[i] : null) : (w[i] > Math.floor(x) ? w[i] - x : null); if (d != null && d > best) { best = d; pick = i; } });\n"
 "      if (pick < 0) break;\n"
 "      if (resid > 0) { w[pick] += 1; resid -= 1; } else { w[pick] -= 1; resid += 1; }\n"
 "    }\n"
 "    return resid === 0 ? w : plain;\n"
 "  } catch (e) { return plain; }\n"
 "}\n"
 "try { window.bgBdRowWhole = bgBdRowWhole; } catch (e) {}\n"
 "function _t2BreakdownTableHtml(byGame, rows) {", 'helper'),
("    byGame.forEach(gm => {\n      const v = (gm.money && gm.money[r.id]) || 0;\n      const cls = v > 0.005 ? 'pos' : (v < -0.005 ? 'neg' : 'zero');\n      // v851 (Tyler): \"Skins won\" column",
 "    let _q60W = null; try { _q60W = bgBdRowWhole(byGame.map(gm => (gm.money && gm.money[r.id]) || 0), _q17W[r.id]); } catch (e) { _q60W = null; }   // v2260 QA: the lines add up to the Total\n"
 "    byGame.forEach((gm, _q60i) => {\n      const v = (gm.money && gm.money[r.id]) || 0;\n      const cls = v > 0.005 ? 'pos' : (v < -0.005 ? 'neg' : 'zero');\n      // v851 (Tyler): \"Skins won\" column", 'row whole'),
("(Math.abs(v) < 0.005 ? zeroCellHtml : signed(v) + cntStr) + '</td>';",
 "(Math.abs(v) < 0.005 ? zeroCellHtml : signed((_q60W && typeof _q60W[_q60i] === 'number') ? _q60W[_q60i] : v) + cntStr) + '</td>';", 'cell'),
("    const heads = Array.from(tbl.querySelectorAll('thead th')).map(th => N(th.textContent));",
 "    const _q60Live = [];   // v2260 QA: a column that is still live -- its figure is not in the total yet\n"
 "    const heads = Array.from(tbl.querySelectorAll('thead th')).map((th, i) => { let t = N(th.textContent); try { const sp = th.querySelector('span'); if (sp && /still live/i.test(sp.textContent || '')) { _q60Live[i] = true; t = N(t.replace(/still live\\s*$/i, '')); } } catch (e) {} return t; });", 'heads'),
("lines += '<div class=\"bg-bd-ln\"><span>' + E(_gname(heads[i] || '')) + '</span><b class=\"bg-bd-pill ' + cls(v) + '\" data-noi18n>' + E(v) + '</b></div>'; }",
 "lines += '<div class=\"bg-bd-ln\"><span>' + E(_gname(heads[i] || '')) + (_q60Live[i] ? ' <small class=\"bg-bd-live\" style=\"font-weight:600;font-size:11px;color:var(--bg-text-muted);white-space:nowrap\">still live</small>' : '') + '</span><b class=\"bg-bd-pill ' + (_q60Live[i] ? 'zero' : cls(v)) + '\" data-noi18n>' + E(v) + '</b></div>'; }", 'tile line'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '01_breakdown_lines_add_up: %s: %s expected 1 match, got %d' % (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK 01_breakdown_lines_add_up', path)
