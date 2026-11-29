#!/usr/bin/env python3
# v2106 (Tyler 11/29 13:44, leaderboard screenshot): "Can you fix the score card here as well to be tiles? with the
# option to go to standard." The leaderboard's Scorecard card opens on the same player tiles as the Score screen and
# the GPS Card (gross to par, net under it, tap a player for his card); a Standard / Tiles button on the title brings
# back the full table (yardages, Strokes / Units / game tabs, the whole field under Tournament total).
import sys
OLD_V, NEW_V = 'v2026.11.2105', 'v2026.11.2106'

JS = r'''// v2106: the leaderboard's Scorecard card, tiles first.
function bgBoardScView() { try { return localStorage.getItem('bg_board_sc_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }
function bgBoardScPaint() {
  try {
    const g = state.game, box = document.getElementById('board-sc-tiles'), wrap = document.getElementById('board-sc-wrap'), sw = document.getElementById('board-sc-view');
    if (!box || !wrap) return;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    // The tiles read the round's layout (teams, best ball) off the Score screen's copy of the card. A round opened
    // straight onto the leaderboard has not painted that copy yet: give it the card the leaderboard just drew.
    try {
      const src = document.getElementById('scorecard'), dst = document.getElementById('scorecard-score-tab');
      if (g && src && dst && dst._bgSsCode !== String(g.code || '') && src.querySelector('thead tr')) { dst.innerHTML = src.innerHTML; dst._bgSsCode = String(g.code || ''); if (src.dataset.scCode != null) dst.dataset.scCode = src.dataset.scCode; if (src.dataset.scMode && typeof bgScApplyMode === 'function') bgScApplyMode(dst, src.dataset.scMode); }
    } catch (e) {}
    const ok = !!(g && typeof bgGpsCardTilesOk === 'function' && bgGpsCardTilesOk(g));
    let h = '';
    if (ok && bgBoardScView() === 'tiles') {
      const M = bgScStandModel(g), code = String(g.code || '');
      if (!_bgScStand.seeded[code]) {   // first look: my own card open, like the Score screen
        let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
        if (me != null && M.rows.some(r => r.id === me)) { _bgScStand.open = {}; _bgScStand.open[me] = 1; _bgScStand.seeded[code] = 1; }
      }
      h = bgScStandHtml(g, M) || '';
    }
    const tiles = !!h;
    if (box._h !== h) { box._h = h; box.innerHTML = h; }
    box.style.display = tiles ? '' : 'none';
    wrap.style.display = tiles ? 'none' : '';
    if (sw) { sw.style.display = ok ? '' : 'none'; sw.textContent = TT(tiles ? 'Standard' : 'Tiles'); sw.onclick = function () { try { localStorage.setItem('bg_board_sc_view', tiles ? 'standard' : 'tiles'); } catch (e) {} bgBoardScPaint(); }; }
    box.onclick = function (ev) {
      try { const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return; const id = tg.dataset.ssToggle; _bgScStand.seeded[String((state.game && state.game.code) || '')] = 1; if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgBoardScPaint(); } catch (e) {}
    };
  } catch (e) {}
}
try { window.bgBoardScPaint = bgBoardScPaint; } catch (e) {}
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('html', '        <h2>Scorecard <span id="round-duration" style="float:right;font-size:13px;font-weight:500;color:var(--text-muted)"></span></h2>\n        <div class="scorecard-wrap">\n          <table class="scorecard" id="scorecard"></table>',
        '        <h2 class="bg-gt-h2"><span>Scorecard <span id="round-duration" style="font-size:13px;font-weight:500;color:var(--text-muted);margin-left:8px;white-space:nowrap" data-noi18n></span></span><button type="button" class="bg-btn bg-btn--ghost bg-btn--sm" id="board-sc-view">Standard</button></h2>\n        <div id="board-sc-tiles"></div>\n        <div class="scorecard-wrap" id="board-sc-wrap">\n          <table class="scorecard" id="scorecard"></table>')
    rep('css', ':is(#bg-sc-stand, #gps-sc-tiles)', ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles)', 7)
    rep('js', "function bgGpsCardView() {", JS + "function bgGpsCardView() {")
    rep('mark', "    dst.innerHTML = src.innerHTML;\n    // v1706 (Tyler)", "    dst.innerHTML = src.innerHTML;\n    try { dst._bgSsCode = String(g.code || ''); } catch (e) {}   // v2106: which round this copy is of\n    // v1706 (Tyler)")
    rep('hook', "  try { _bgGtWatch(); clearTimeout(_bgGT.t); _bgGT.t = setTimeout(function () { bgGtPaint(false); }, 0); } catch (e) {}   // v2103\n",
        "  try { _bgGtWatch(); clearTimeout(_bgGT.t); _bgGT.t = setTimeout(function () { bgGtPaint(false); }, 0); } catch (e) {}   // v2103\n  try { bgBoardScPaint(); } catch (e) {}   // v2106\n")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
