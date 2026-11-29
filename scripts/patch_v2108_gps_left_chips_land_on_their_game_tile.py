#!/usr/bin/env python3
# v2108 (Tyler 11/29 16:17, GPS screenshot): "The quota button on the right works great when I click it but the ones
# on the left including Nassau still work the old way taking you to the wrong screen and area. Make all the bubbles
# work the way you did Quota here on the right, you click it and it takes you to that game's card on the scoring screen."
# The left stack (#gps-mm-matches: Nassau sides, match, quota place, skins, cross bets, huckles ...) each land on
# their own game tile. The net-units bubble (not a game) still opens the leaderboard.
import sys
OLD_V, NEW_V = 'v2026.11.2107', 'v2026.11.2108'

JS = r'''// v2108: which tile does a left-stack GPS chip belong to? Every chip's label starts with its game's icon.
function bgGtChipMatcher(s) {
  const lab = String((s && s.label) || '');
  let keys = [];
  try { keys = /^🔥/.test(lab) ? ['nassau'] : Object.keys(BG_GAME_ICON).filter(k => BG_GAME_ICON[k] && lab.indexOf(BG_GAME_ICON[k]) === 0); } catch (e) { keys = []; }
  const names = {}; try { Object.keys(_BG_GT_KEYS).forEach(n => { if (keys.indexOf(_BG_GT_KEYS[n]) >= 0) names[n] = 1; }); } catch (e) {}
  const kinds = keys.map(k => String(k).toLowerCase());
  return { test: function (name, T) {
    const nm = String((T && T.name) || name || '').toLowerCase().trim();
    if (!T) return !!names[nm];
    if (s && s.cross) return !!T.cross && kinds.some(k => String(T.key).indexOf('x-' + k + '-') === 0) && bgGtMine(state.game, T);
    return !T.cross && !!names[nm];
  } };
}
'''

JS2 = r'''// v2108 (Tyler: "It should all be in Tiles with the standard option like the rest"): under Tournament total the
// leaderboard's Scorecard tiles are the whole field for this round's day - every cart's players, ranked together.
var _bgBoardField = { code: null, rows: null };
function bgBoardFieldSet(g, raw) { try { _bgBoardField = { code: String((g && g.code) || ''), rows: (raw || []).map(r => (r && r.data) ? r.data : r).filter(x => x && Array.isArray(x.players) && x.players.length) }; } catch (e) {} }
function bgBoardFieldModel(g) {
  try {
    if (!g || !(g.t2 && g.t2.tournamentId)) return null;
    if (((typeof _t2BoardFilterScope !== 'undefined' && _t2BoardFilterScope[g.code]) || 'total') === 'group') return null;
    if (_bgBoardField.code !== String(g.code || '') || !_bgBoardField.rows || !_bgBoardField.rows.length) return null;
    const day = Number((g.t2 && g.t2.day) || 1);
    const rounds = _bgBoardField.rows.filter(r => r && r.t2 && Number(r.t2.day || 1) === day && !(r.games && (r.games.scramble || r.games.ryderCup))).map(r => (r.code === g.code ? g : r));
    if (!rounds.some(r => r === g)) rounds.unshift(g);
    if (rounds.length < 2) return null;
    const base = bgScStandModel(g); const M = { rows: [], nines: base.nines, net: base.net, holes: base.holes, gamePct: base.gamePct, field: true };
    rounds.forEach((rg, ri) => { const m = (rg === g) ? base : bgScStandModel(rg); if (m.net) M.net = true; (m.rows || []).forEach(r => { r.id = String(rg.code || ri) + ':' + r.id; r.order = ri * 100 + (r.order || 0); M.rows.push(r); }); });
    const val = r => r.grossPar;
    M.rows.sort((a, b) => ((a.thru ? 0 : 1) - (b.thru ? 0 : 1)) || (a.thru ? (val(a) - val(b)) : 0) || (a.order - b.order));
    let prev = null, place = 0;
    M.rows.forEach((r, i) => { if (!r.thru) { r.rank = ''; return; } if (prev == null || val(r) !== prev) { place = i + 1; prev = val(r); } r.place = place; });
    M.rows.forEach(r => { if (!r.thru) return; const tied = M.rows.filter(x => x.thru && x.place === r.place).length > 1; r.rank = (tied ? 'T' : '') + r.place; });
    M.rows.forEach(r => { r.big = r.thru ? bgScStandToPar(val(r)) : '—'; });
    return M;
  } catch (e) { return null; }
}
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgGtHtml(g, M, where) {\n", JS + "function bgGtHtml(g, M, where) {\n")
    rep('want', "want = M.find(T => rx.test(T.name)) || null;", "want = M.find(T => rx.test(T.name, T)) || null;")
    rep('chip-html', "      '<div class=\"gps-mm ' + (s.cls || 'even') + '\" style=\"display:flex;cursor:pointer'", "      '<div class=\"gps-mm ' + (s.cls || 'even') + '\" data-mm-i=\"' + statuses.indexOf(s) + '\" style=\"display:flex;cursor:pointer'")
    rep('chip-click', "    matchesEl.onclick = goToBoard;\n",
        "    matchesEl.onclick = function (ev) {   // v2108 (Tyler): each chip lands on its own game tile on the Score screen\n"
        "      let s = null; try { const c = ev && ev.target && ev.target.closest ? ev.target.closest('[data-mm-i]') : null; s = c ? statuses[Number(c.dataset.mmI)] : null; } catch (e) { s = null; }\n"
        "      if (!s || typeof bgGoGameTile !== 'function') return goToBoard();\n"
        "      try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e) {}\n"
        "      try { gpsView.close(); } catch (e) {}\n"
        "      try { const _ov = document.getElementById('gps-overlay'); if (_ov) _ov.classList.remove('open', 'viewing', 'map-only', 'spectating'); document.body.classList.remove('gps-open'); } catch (e) {}\n"
        "      try { bgGoGameTile(bgGtChipMatcher(s)); } catch (e) { goToBoard(); }\n"
        "    };\n")

    # ---- Long Putt / Long Drive bubbles: to entry until one is recorded, to the tile after (Tyler: "Yes") ----
    rep('lp', "close(); bgGoGameTile(/long putt/i); } catch (e) {} }; }   // v2105",
        "close(); const _d = state.game && state.game.longPuttData; if (_d && (_d.pid || _d.ft != null)) bgGoGameTile(/long putt/i); else if (typeof switchTab === 'function') switchTab('score'); } catch (e) {} }; }   // v2105, v2108: entry until one is recorded")
    rep('ld', "close(); bgGoGameTile(/long drive/i); } catch (e) {} }; }   // v2105",
        "close(); const _d = state.game && state.game.longDriveData; if (_d && (_d.pid || _d.yds != null)) bgGoGameTile(/long drive/i); else if (typeof switchTab === 'function') switchTab('score'); } catch (e) {} }; }   // v2105, v2108: entry until one is recorded")
    # ---- leaderboard Scorecard tiles: the whole field under Tournament total ----
    rep('js2', "function bgBoardScView() {", JS2 + "function bgBoardScView() {")
    rep('field-set', "    tbl.innerHTML = _t2BuildFieldScorecardHtml(raw, g, fieldSkinMap, fieldPlayers);\n", "    tbl.innerHTML = _t2BuildFieldScorecardHtml(raw, g, fieldSkinMap, fieldPlayers);\n    try { bgBoardFieldSet(g, raw); bgBoardScPaint(); } catch (e) {}   // v2108: the field for the tiles\n")
    rep('field-use', "      const M = bgScStandModel(g), code = String(g.code || '');\n      if (!_bgScStand.seeded[code]) {   // first look: my own card open, like the Score screen\n        let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }\n        if (me != null && M.rows.some(r => r.id === me)) { _bgScStand.open = {}; _bgScStand.open[me] = 1; _bgScStand.seeded[code] = 1; }\n      }\n      h = bgScStandHtml(g, M) || '';",
        "      const FM = bgBoardFieldModel(g);   // v2108: the whole field under Tournament total\n      const M = FM || bgScStandModel(g), code = String(g.code || '') + (FM ? ':field' : '');\n      if (!_bgScStand.seeded[code]) {   // first look: my own card open, like the Score screen\n        let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }\n        const mid = (me != null && FM) ? String(g.code || '') + ':' + me : me;\n        if (mid != null && M.rows.some(r => r.id === mid)) { if (!FM) _bgScStand.open = {}; _bgScStand.open[mid] = 1; _bgScStand.seeded[code] = 1; }\n      }\n      h = bgScStandHtml(g, M) || '';")
    rep('field-ok', "    const ok = !!(g && typeof bgGpsCardTilesOk === 'function' && bgGpsCardTilesOk(g));\n    let h = '';", "    const ok = !!(g && ((typeof bgGpsCardTilesOk === 'function' && bgGpsCardTilesOk(g)) || bgBoardFieldModel(g)));\n    let h = '';")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
