#!/usr/bin/env python3
# v2116 (Tyler 11/30 08:28, Tournament Summary screenshot): "now just update this tournament summary section".
# The prize-pool tiles (Tournament Summary, and every other "who won what" list drawn by _bgPotTableHtml) get the
# game-tile look: bold game name as the tile header with the amount pinned right, then one row per winner with the
# player's circle, name and how many they won, then the detail lines. Same pools, same figures, same order.
# The winner text is unchanged for anything reading it (the separators stay in the DOM, hidden).
import sys
OLD_V, NEW_V = 'v2026.11.2115', 'v2026.11.2116'

OLD_CSS = [
"  .bg-pot-tile .bg-pot-nm { flex: 1 1 auto; min-width: 0; font-size: 12.5px; font-weight: 700; letter-spacing: .02em; color: var(--bg-text-muted); overflow-wrap: break-word; line-height: 1.3; }\n",
"  .bg-pot-tile .bg-pot-amt { flex: 0 0 auto; white-space: nowrap; font-weight: 800; font-variant-numeric: tabular-nums; font-size: 20px; }\n",
"  .bg-pot-tile .bg-pot-win { font-size: 16px; font-weight: 800; margin-top: 2px; overflow-wrap: break-word; line-height: 1.25; }\n",
"  .bg-pot-tile .bg-pot-det { font-size: 12px; color: var(--bg-text-muted); overflow-wrap: break-word; line-height: 1.35; }\n",
]
NEW_CSS = (
"  .bg-pot-tile .bg-pot-nm { flex: 1 1 auto; min-width: 0; font-size: 14.5px; font-weight: 800; color: var(--bg-brand-dark, var(--bg-text)); overflow-wrap: break-word; line-height: 1.3; }\n"
"  .bg-pot-tile .bg-pot-amt { flex: 0 0 auto; white-space: nowrap; font-weight: 800; font-variant-numeric: tabular-nums; font-size: 22px; }\n"
"  .bg-pot-tile .bg-pot-win { font-size: 15px; font-weight: 700; margin-top: 6px; overflow-wrap: break-word; line-height: 1.25; }\n"
"  /* v2116: one row per winner - circle, name, how many */\n"
"  .bg-pot-tile .bg-pot-w { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 0; border-top: 1px solid var(--bg-border); }\n"
"  .bg-pot-tile .bg-pot-w .bg-gt-av { width: 28px; height: 28px; font-size: 11px; flex: 0 0 auto; }\n"
"  .bg-pot-tile .bg-pot-wn { flex: 1 1 auto; min-width: 0; overflow-wrap: break-word; }\n"
"  .bg-pot-tile .bg-pot-wc { flex: 0 0 auto; font-size: 13px; font-weight: 700; color: var(--bg-text-muted); font-variant-numeric: tabular-nums; }\n"
"  .bg-pot-tile .bg-pot-sep { display: none; }\n"
"  .bg-pot-tile .bg-pot-dets { border-top: 1px solid var(--bg-border); padding-top: 6px; }\n"
"  .bg-pot-tile .bg-pot-det { font-size: 12.5px; color: var(--bg-text-muted); overflow-wrap: break-word; line-height: 1.4; }\n"
)

OLD_WIN = ("        + '<div class=\"bg-pot-win\">'\n"
"          + (r.winner ? escapeHtml(r.winner) : '<span style=\"font-weight:400;color:var(--text-muted)\">no winner</span>') + '</div>'\n"
"        + (r.note ? '<div class=\"bg-pot-det\">' + escapeHtml(r.note) + '</div>' : '')\n"
"        + det.map(d => '<div class=\"bg-pot-det\">' + escapeHtml(d) + '</div>').join('')\n"
"        + '</div>';\n")
NEW_WIN = ("        + '<div class=\"bg-pot-win\">'\n"
"          + (r.winner ? _bgPotWinnersHtml(r.winner) : '<div class=\"bg-pot-w\"><span class=\"bg-pot-wn\" style=\"font-weight:400;color:var(--text-muted)\">no winner</span></div>') + '</div>'\n"
"        + ((r.note || det.length) ? '<div class=\"bg-pot-dets\">' : '')\n"
"        + (r.note ? '<div class=\"bg-pot-det\">' + escapeHtml(r.note) + '</div>' : '')\n"
"        + det.map(d => '<div class=\"bg-pot-det\">' + escapeHtml(d) + '</div>').join('')\n"
"        + ((r.note || det.length) ? '</div>' : '')\n"
"        + '</div>';\n")

FN = r'''// v2116: a prize pool's winners, one row each - circle, name, and the "×N" count on the right.
// "A ×10, B ×2" and "A & B & C" both split into people; the separators stay in the DOM (hidden) so the text reads as before.
function _bgPotWinnersHtml(winner) {
  try {
    const s = String(winner || '');
    const parts = s.split(/(,\s+|\s+&\s+)/);
    let h = '';
    for (let i = 0; i < parts.length; i += 2) {
      const raw = parts[i]; if (!raw) continue;
      const m = raw.match(/^(.*?)(\s*×\s*\d+)$/);
      const nm = (m ? m[1] : raw).trim(); const cnt = m ? m[2] : '';
      let av = '';
      try {
        let p = null; try { p = (state.game && typeof _bgGtPlayer === 'function') ? _bgGtPlayer(state.game, nm) : null; } catch (e) { p = null; }
        const col = (p && typeof bgScStandColors === 'function') ? ((bgScStandColors(state.game) || {})[p.id] || null) : null;
        av = bgAvCircleHtml(p || { id: 'n:' + nm, name: nm }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', col, false);
      } catch (e) { av = ''; }
      h += '<div class="bg-pot-w">' + av + '<span class="bg-pot-wn">' + escapeHtml(m ? m[1] : raw) + '</span>'
        + (cnt ? '<span class="bg-pot-wc">' + escapeHtml(cnt) + '</span>' : '')
        + (parts[i + 1] ? '<span class="bg-pot-sep">' + escapeHtml(parts[i + 1]) + '</span>' : '') + '</div>';
    }
    return h || escapeHtml(s);
  } catch (e) { return escapeHtml(String(winner || '')); }
}

'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('css', ''.join(OLD_CSS), NEW_CSS)
    rep('win', OLD_WIN, NEW_WIN)
    rep('fn', "// ---- HTML: the PRIZE POOL / WINNER / WINS table ----\nfunction _bgPotTableHtml(rows, heading) {\n", FN + "// ---- HTML: the PRIZE POOL / WINNER / WINS table ----\nfunction _bgPotTableHtml(rows, heading) {\n")
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
