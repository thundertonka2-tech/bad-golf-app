#!/usr/bin/env python3
# v2110 (Tyler 11/29 17:45, the Games sheet - Tournament tab): "do the same updates to this screen. With the new
# tiles we don't need the standings, just sort the tiles by the best Net score. Make sure to have a button for the old
# card like the other screens. The final standings here need updated too. Lastly ... update the Tournament Summary area
# as well to give it the new look."
#   1. Games sheet scorecard (Tournament tab = whole field, Group tab / plain round = the card): player tiles sorted
#      by net to par, with a Standard / Tiles button on the heading. In tiles the "Standings - whole field" table is
#      not shown (Standard brings it back).
#   2. "Who gives whom" rows (Final standings on the sheet, and every other screen that uses the same rows) take the
#      tile look: circles, rounded, big units number.
#   3. Tournament Summary / who-won-what pool lists: one rounded tile per prize pool.
import sys
OLD_V, NEW_V = 'v2026.11.2109', 'v2026.11.2110'

JS = r'''// v2110: the Games sheet's scorecard as tiles, best net first.
function bgScStandRankNet(M) {
  try {
    const val = r => r.netPar;
    M.rows.sort((a, b) => ((a.thru ? 0 : 1) - (b.thru ? 0 : 1)) || (a.thru ? ((val(a) - val(b)) || (a.grossPar - b.grossPar)) : 0) || (a.order - b.order));
    let prev = null, place = 0;
    M.rows.forEach((r, i) => { if (!r.thru) { r.rank = ''; r.place = null; return; } if (prev == null || val(r) !== prev) { place = i + 1; prev = val(r); } r.place = place; });
    M.rows.forEach(r => { if (!r.thru) return; const tied = M.rows.filter(x => x.thru && x.place === r.place).length > 1; r.rank = (tied ? 'T' : '') + r.place; });
    M.net = true;
  } catch (e) {}
  return M;
}
function bgRbFieldModel(g, raw) {
  try {
    const day = Number((g && g.t2 && g.t2.day) || 1);
    const rounds = (raw || []).map(r => (r && r.data) ? r.data : r).filter(r => r && Array.isArray(r.players) && r.players.length && r.t2 && Number(r.t2.day || 1) === day && !(r.games && (r.games.scramble || r.games.ryderCup))).map(r => (r.code === g.code ? g : r));
    if (!rounds.some(r => r === g)) rounds.unshift(g);
    if (rounds.length < 2) return null;
    const base = bgScStandModel(g); const M = { rows: [], nines: base.nines, net: true, holes: base.holes, gamePct: base.gamePct, field: true };
    rounds.forEach((rg, ri) => { const m = (rg === g) ? base : bgScStandModel(rg); (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); });
    return M;
  } catch (e) { return null; }
}
function bgRbScView() { try { return localStorage.getItem('bg_rb_sc_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }
function bgRbTiles(body, g, raw) {
  try {
    const sc = body.querySelector('#rb-scorecard'), hd = body.querySelector('#rb-sc-head'); if (!sc || !hd || !g) return;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    let host = body.querySelector('#rb-sc-tiles'); if (!host) { host = document.createElement('div'); host.id = 'rb-sc-tiles'; sc.parentNode.insertBefore(host, sc); }
    const teamOnly = !!(g.games && (g.games.scramble || g.games.ryderCup));
    let M = null;
    if (!teamOnly) { M = raw ? bgRbFieldModel(g, raw) : null; const field = !!M; if (!M) M = bgScStandModel(g); bgScStandRankNet(M); M._field = field; }
    const ok = !!(M && M.rows && M.rows.length);
    const tiles = ok && bgRbScView() === 'tiles';
    let h = '';
    if (tiles) {
      const seed = 'rb:' + String(g.code || '') + (M._field ? ':f' : '');
      if (!_bgScStand.seeded[seed]) {
        _bgScStand.seeded[seed] = 1;
        let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
        const mid = (me != null) ? (M._field ? String(g.code || '') + ':' + me : me) : null;
        if (mid != null && M.rows.some(r => r.id === mid)) _bgScStand.open[mid] = 1;
      }
      h = bgScStandHtml(g, M) || '';
    }
    const on = !!h;
    host.innerHTML = h; host.style.display = on ? '' : 'none'; sc.style.display = on ? 'none' : '';
    body.classList.toggle('bg-rb-tiles', on && !!(M && M._field));
    // the heading carries the switch
    hd.style.display = 'flex'; hd.style.alignItems = 'center'; hd.style.justifyContent = 'space-between'; hd.style.gap = '10px';
    let sw = hd.querySelector('#rb-sc-view');
    if (!sw) { const lab = document.createElement('span'); lab.textContent = hd.textContent; hd.textContent = ''; hd.appendChild(lab); sw = document.createElement('button'); sw.type = 'button'; sw.id = 'rb-sc-view'; sw.className = 'bg-btn bg-btn--ghost bg-btn--sm'; hd.appendChild(sw); }
    sw.style.display = ok ? '' : 'none'; sw.textContent = TT(on ? 'Standard' : 'Tiles');
    sw.onclick = function () { try { localStorage.setItem('bg_rb_sc_view', on ? 'standard' : 'tiles'); } catch (e) {} bgRbTiles(body, g, raw); };
    host.onclick = function (ev) { try { const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return; const id = tg.dataset.ssToggle; if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgRbTiles(body, g, raw); } catch (e) {} };
  } catch (e) {}
}
function bgRbTilesClear(body) { try { const h = body.querySelector('#rb-sc-tiles'); if (h) { h.innerHTML = ''; h.style.display = 'none'; } const sc = body.querySelector('#rb-scorecard'); if (sc) sc.style.display = ''; body.classList.remove('bg-rb-tiles'); } catch (e) {} }
'''

CSS = r'''  /* v2110: the Games sheet's tiles; "who gives whom" and prize-pool rows in the tile look on every screen */
  .bg-rb-tiles .bg-rb-fieldstd { display: none; }
  #rb-sc-head #rb-sc-view { flex: 0 0 auto; min-height: 44px !important; }
  .settle-row { gap: 12px; padding: 12px; margin-bottom: 8px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); min-height: 60px; }
  .settle-row .from, .settle-row .to { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 16px; }
  .settle-row .bg-gt-av { width: 34px; height: 34px; font-size: 13px; flex: 0 0 auto; }
  .settle-row .bg-st-nm { min-width: 0; overflow-wrap: break-word; line-height: 1.2; }
  .settle-row .arrow { margin: 3px 0 3px 42px; }
  .settle-row .amt { background: none; padding: 0; font-weight: 800; font-size: 22px; }
  .settle-summary { border-radius: 10px; background: rgba(127,140,155,.14); color: var(--bg-text-muted); font-size: 12.5px; }
  .settle-empty { border-radius: 14px; background: rgba(127,140,155,.14); }
  .bg-pot-list { display: flex; flex-direction: column; gap: 8px; }
  .bg-pot-tile { padding: 12px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-pot-tile .bg-pot-top { display: flex; gap: 10px; align-items: center; }
  .bg-pot-tile .bg-pot-nm { flex: 1 1 auto; min-width: 0; font-size: 12.5px; font-weight: 700; letter-spacing: .02em; color: var(--bg-text-muted); overflow-wrap: break-word; line-height: 1.3; }
  .bg-pot-tile .bg-pot-amt { flex: 0 0 auto; white-space: nowrap; font-weight: 800; font-variant-numeric: tabular-nums; font-size: 20px; }
  .bg-pot-tile .bg-pot-win { font-size: 16px; font-weight: 800; margin-top: 2px; overflow-wrap: break-word; line-height: 1.25; }
  .bg-pot-tile .bg-pot-det { font-size: 12px; color: var(--bg-text-muted); overflow-wrap: break-word; line-height: 1.35; }
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgBoardScView() {", JS + "function bgBoardScView() {")
    # the v2109 leaderboard-only rules become the rule for every screen
    a = src.index("  /* v2109: Unit Totals, the tile look (leaderboard card only) */\n"); b = src.index("  /* v2104: units tiles, cross-bet tiles", a)
    assert 0 < b - a < 2000, (path, 'css2109', b - a)
    src = src[:a] + CSS + src[b:]
    rep('css-ids', ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles)', ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles, #rb-sc-tiles)', 7)

    # ---- "who gives whom" rows: circles built in, for every screen ----
    rep('settle-html', "        + '<div class=\"from\" title=\"' + escAttr(f) + '\">' + escapeHtml(f) + '</div>'\n        + '<div class=\"arrow\">↓ gives</div>'\n        + '<div class=\"to\" title=\"' + escAttr(t) + '\">' + escapeHtml(t) + '</div>'",
        "        + '<div class=\"from\" title=\"' + escAttr(f) + '\">' + _av(f) + '<span class=\"bg-st-nm\">' + escapeHtml(f) + '</span></div>'\n        + '<div class=\"arrow\">↓ gives</div>'\n        + '<div class=\"to\" title=\"' + escAttr(t) + '\">' + _av(t) + '<span class=\"bg-st-nm\">' + escapeHtml(t) + '</span></div>'")
    rep('settle-av', "    let h = '';\n    for (let i = 0; i < list.length; i++) {\n      const s = list[i];\n      // A name here is player-controlled text",
        "    let h = '';\n    // v2110: each name gets its circle (photo by name when there is one, else initials); aria-hidden, so it adds nothing to what is read out\n    const _av = function (nm) { try { let p = null; try { p = (state.game && typeof _bgGtPlayer === 'function') ? _bgGtPlayer(state.game, nm) : null; } catch (e) { p = null; } const col = (p && typeof bgScStandColors === 'function') ? ((bgScStandColors(state.game) || {})[p.id] || null) : null; return bgAvCircleHtml(p || { id: 'n:' + nm, name: nm }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', col, false); } catch (e) { return ''; } };\n    for (let i = 0; i < list.length; i++) {\n      const s = list[i];\n      // A name here is player-controlled text")

    # ---- prize pools: a tile each ----
    a = src.index("    h += '<div style=\"border:1px solid var(--border);border-radius:10px;overflow:hidden\">';\n    list.forEach((r, i) => {\n      const det = String(r.detail || '').split('\\n').filter(Boolean);")
    b = src.index("    h += '</div>';\n    return h;\n  } catch (e) { return ''; }\n}", a)
    assert 0 < b - a < 2600, (path, 'pot', b - a)
    new = ("    h += '<div class=\"bg-pot-list\">';   // v2110: one rounded tile per prize pool\n"
           "    list.forEach((r, i) => {\n"
           "      const det = String(r.detail || '').split('\\n').filter(Boolean);\n"
           "      h += '<div class=\"bg-pot-tile\">'\n"
           "        + '<div class=\"bg-pot-top\">'\n"
           "          + '<span class=\"bg-pot-nm\">' + escapeHtml(r.pot) + '</span>'\n"
           "          + '<span class=\"money bg-pot-amt ' + (r.wins > 0.005 ? 'pos' : (r.wins < -0.005 ? 'neg' : 'zero')) + '\">'\n"
           "            + (r.wins > 0.005 ? _bgPotMoneyFmt(r.wins) : (r.wins < -0.005 ? ('−' + _bgPotMoneyFmt(r.wins)) : '—')) + '</span>'\n"
           "        + '</div>'\n"
           "        + '<div class=\"bg-pot-win\">'\n"
           "          + (r.winner ? escapeHtml(r.winner) : '<span style=\"font-weight:400;color:var(--text-muted)\">no winner</span>') + '</div>'\n"
           "        + (r.note ? '<div class=\"bg-pot-det\">' + escapeHtml(r.note) + '</div>' : '')\n"
           "        + det.map(d => '<div class=\"bg-pot-det\">' + escapeHtml(d) + '</div>').join('')\n"
           "        + '</div>';\n"
           "    });\n")
    src = src[:a] + new + src[b:]

    # ---- the Games sheet ----
    rep('fs-wrap', "      if (_fs) evHtml += '<div style=\"margin-bottom:10px\">' + _fs + '</div>';", "      if (_fs) evHtml += '<div class=\"bg-rb-fieldstd\" style=\"margin-bottom:10px\">' + _fs + '</div>';   // v2110: not shown while the scorecard is in tiles (they are the standings)")
    rep('rb-load', "        if (_scEl) _scEl.innerHTML = '<div class=\"bg-inline-load\" style=\"padding:18px 4px\"><span class=\"sp\"></span>Pulling the whole field\\u2019s scorecard\\u2026</div>';\n",
        "        try { bgRbTilesClear(body); } catch (e) {}   // v2110\n        if (_scEl) _scEl.innerHTML = '<div class=\"bg-inline-load\" style=\"padding:18px 4px\"><span class=\"sp\"></span>Pulling the whole field\\u2019s scorecard\\u2026</div>';\n")
    rep('rb-paint', "      if (_scHd) _scHd.textContent = _ev ? 'Scorecard — whole field' : 'Scorecard';\n",
        "      if (_scHd) _scHd.textContent = _ev ? 'Scorecard — whole field' : 'Scorecard';\n      try { bgRbTiles(body, g, _ev ? _evRaw : null); } catch (e) {}   // v2110: tiles, best net first, with the Standard button\n")

    rep('rb-first', "  // v1320: the scope tabs. Only on a tournament round — a plain round has one scope\n", "  try { bgRbTiles(body, g, null); } catch (e) {}   // v2110: a plain round has no tabs to trigger the painter\n  // v1320: the scope tabs. Only on a tournament round — a plain round has one scope\n")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
