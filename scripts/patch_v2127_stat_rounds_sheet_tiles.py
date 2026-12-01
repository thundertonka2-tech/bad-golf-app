#!/usr/bin/env python3
"""v2127 (Tyler, 12/1, Avg Score sheet screenshot: "lets give this the tile look as well").

openStatRounds is the one sheet behind every stat box on Home and Stats (Avg Score, Putts / Round,
GIR %, Fairway %, Sand Save %). Each round is now the shared round tile (bgRoundTileHtml): date block,
course, home / away icon (only on MY stats - it is about my home course), tournament green / league red,
the stat as the big number on the right (Gross 80 / 31 Putts / 44% GIR ...), detail line under the course.
Sheet title on the 20 / 800 scale; headline unchanged.

Run:  python3 scripts/patch_v2127_stat_rounds_sheet_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2126', 'v2026.11.2127'

NEW_ROWS = r"""  /* v2127 (Tyler, 12/1): the shared round tile, stat as the big number. */
  const _tileFor = (s, i) => {
    let big = null, lbl = '', detail = '';
    if (key === 'putts') { big = s.putts; lbl = 'Putts'; detail = s.puttHoles + ' holes · ' + (s.putts / s.puttHoles * 18).toFixed(1) + ' per round'; }
    else if (key === 'gir') { const gh = s.girHoles || s.puttHoles; big = Math.round(s.girs / gh * 100) + '%'; lbl = 'GIR'; detail = s.girs + ' of ' + gh + ' greens'; }
    else if (key === 'score') { big = s.gross; lbl = 'Gross'; detail = (typeof s.differential === 'number' ? 'Diff ' + s.differential.toFixed(1) : '') + (s.hcpOff ? ((typeof s.differential === 'number') ? ' · ' : '') + 'Not in HCP' : ''); }
    else if (key === 'sand') { big = Math.round(s.sandSaves / s.sandHoles * 100) + '%'; lbl = 'Sand saves'; detail = s.sandSaves + ' of ' + s.sandHoles + ' sand saves'; }
    else { big = Math.round(s.fairways / s.fairwayHoles * 100) + '%'; lbl = 'Fairways'; detail = s.fairways + ' of ' + s.fairwayHoles + ' fairways'; }
    let type = '';
    try { type = (s.t2Id && !(typeof bgIsDeadEvent === 'function' && bgIsDeadEvent(s.t2Id))) ? 't' : (s.lgSid ? 'l' : ''); } catch (e) {}
    return bgRoundTileHtml({ when: s.date, course: s.course || 'Untitled', courseId: s.courseId || '', type: type, noHa: !_statRoundsIsMe,
      gross: big, bigLabel: lbl, subHtml: esc(detail), tapAttrs: ' onclick="openRoundCard(' + i + ')"' });
  };
  let rowsHtml = '';
  try {
    rowsHtml = rounds.length ? rounds.map(_tileFor).join('')
      : '<div class="help-text" style="padding:16px 0;text-align:center">No tracked rounds for this stat yet. Turn on tracking when you start a round to see it here.</div>';
  } catch (eT) { console.warn('stat tiles', eT); rowsHtml = ''; }
  if (!rowsHtml) rowsHtml = rounds.length
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ("(hasGross ? ', gross ' + o.gross : '')", "(hasGross ? ', ' + String(o.bigLabel || 'gross').toLowerCase() + ' ' + o.gross : '')", 'aria'),
        # the tile's right-hand label is no longer always "Gross"
        ("'<span class=\"bg-rt-gr\"><span class=\"bg-rt-gn\">' + escapeHtml(String(o.gross)) + '</span><span class=\"bg-rt-gl\">Gross</span></span>'",
         "'<span class=\"bg-rt-gr\"><span class=\"bg-rt-gn\">' + escapeHtml(String(o.gross)) + '</span><span class=\"bg-rt-gl\">' + escapeHtml(o.bigLabel || 'Gross') + '</span></span>'", 'big label'),
        ("  const rowsHtml = rounds.length\n    ? rounds.map((s, i) => {\n        const dateStr = s.date ? new Date(s.date).toLocaleDateString() : '—';",
         NEW_ROWS + "    ? rounds.map((s, i) => {\n        const dateStr = s.date ? new Date(s.date).toLocaleDateString() : '—';", 'rows'),
        ("    +   '<div style=\"flex:1\"><div style=\"font-size:18px;font-weight:800\">' + def.title + '</div>'",
         "    +   '<div style=\"flex:1\"><div style=\"font-size:20px;font-weight:800;line-height:1.2\">' + def.title + '</div>'", 'title'),
        ("'<div class=\"small-text\" style=\"color:var(--text-muted);font-size:12px\">' + esc(def.hdr) + (who ? ' · ' + esc(who) : '') + '</div></div>'",
         "'<div class=\"small-text\" style=\"color:var(--text-muted);font-size:13px\">' + esc(def.hdr) + (who ? ' · ' + esc(who) : '') + '</div></div>'", 'hdr'),
        ("lifetime · ' + rounds.length + ' round' + (rounds.length === 1 ? '' : 's') + '</span></div>'",
         "lifetime · ' + rounds.length + ' round' + (rounds.length === 1 ? '' : 's') + '</span></div>' + '<div style=\"height:2px\"></div>'", 'headline gap'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
