#!/usr/bin/env python3
# v2109 (Tyler 11/29 17:30, Unit Totals screenshot): "move this whole area to the bottom of the page below the new
# game tiles and update it to match the other tiles."
#   - the Unit Totals card (who gives whom, Game Totals, Text Final Standings) moves from the top of the leaderboard
#     to the bottom, right under Game results
#   - its rows become tiles: both players' circles, giver over receiver, the units as the big number
import sys, re
OLD_V, NEW_V = 'v2026.11.2108', 'v2026.11.2109'

JS = r'''// v2109: Unit Totals in the tile look - each row gets the two players' circles. The rows themselves are still
// bgSettleCardsHtml's (same figures as the text and the event screens); this only dresses them.
var _bgST = { obs: null, t: null };
function bgSettleTilesDress() {
  try {
    const box = document.getElementById('settle-up-list'), g = state.game; if (!box || !g) return;
    const cols = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {};
    box.querySelectorAll('.settle-row').forEach(function (row) {
      if (row.dataset.stDone) return; row.dataset.stDone = '1';
      ['from', 'to'].forEach(function (k) {
        const el = row.querySelector('.' + k); if (!el || el.querySelector('.bg-gt-av')) return;
        const nm = el.textContent; const p = _bgGtPlayer(g, nm) || { id: 'n:' + nm, name: nm };
        el.innerHTML = bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[p.id] || 'var(--accent)', false) + '<span class="bg-st-nm">' + escapeHtml(nm) + '</span>';
      });
    });
  } catch (e) {}
}
function _bgStWatch() {
  try {
    if (_bgST.obs || !window.MutationObserver) return;
    const box = document.getElementById('settle-up-list'); if (!box) return;
    _bgST.obs = new MutationObserver(function () { clearTimeout(_bgST.t); _bgST.t = setTimeout(bgSettleTilesDress, 30); });
    _bgST.obs.observe(box, { childList: true });
    bgSettleTilesDress();
  } catch (e) {}
}
try { setTimeout(_bgStWatch, 1200); } catch (e) {}
'''

CSS = r'''  /* v2109: Unit Totals, the tile look (leaderboard card only) */
  #settle-up-list .settle-row { gap: 12px; padding: 12px; margin-bottom: 8px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); min-height: 60px; }
  #settle-up-list .settle-row .from, #settle-up-list .settle-row .to { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 16px; }
  #settle-up-list .settle-row .bg-gt-av { width: 34px; height: 34px; font-size: 13px; flex: 0 0 auto; }
  #settle-up-list .settle-row .bg-st-nm { min-width: 0; overflow-wrap: break-word; line-height: 1.2; }
  #settle-up-list .settle-row .arrow { margin: 3px 0 3px 42px; }
  #settle-up-list .settle-row .amt { background: none; padding: 0; font-weight: 800; font-size: 22px; }
  #settle-up-list .settle-summary { border-radius: 10px; background: rgba(127,140,155,.14); color: var(--bg-text-muted); font-size: 12.5px; }
  #settle-up-list .settle-empty { border-radius: 14px; background: rgba(127,140,155,.14); }
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    # ---- move the card: cut it from the top, paste it under Game results ----
    a = src.index('      <div class="card" id="settle-up-card">\n')
    end_marker = '          <button id="btn-text-settle" class="bg-btn bg-btn--primary bg-btn--full primary full">📲 Text Final Standings</button>\n        </div>\n      </div>\n\n'
    b = src.index(end_marker, a) + len(end_marker)
    block = src[a:b]
    assert block.count('<div class="card"') == 1 and 'settle-up-list' in block and len(block) < 2500, (path, 'block', len(block))
    src = src[:a] + src[b:]
    rep('paste', '        <div id="game-tiles-list"></div>\n        <div id="game-results-list"></div>\n      </div>\n\n',
        '        <div id="game-tiles-list"></div>\n        <div id="game-results-list"></div>\n      </div>\n\n      <!-- v2109 (Tyler): Unit Totals lives at the bottom, under the game tiles -->\n' + block)

    rep('js', "function bgBoardScView() {", JS + "function bgBoardScView() {")
    rep('css', "  /* v2104: units tiles, cross-bet tiles, the Games section on the GPS Card sheet */\n", CSS + "  /* v2104: units tiles, cross-bet tiles, the Games section on the GPS Card sheet */\n")
    rep('hook', "  try { bgBoardScPaint(); } catch (e) {}   // v2106\n", "  try { bgBoardScPaint(); } catch (e) {}   // v2106\n  try { _bgStWatch(); bgSettleTilesDress(); } catch (e) {}   // v2109\n")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
