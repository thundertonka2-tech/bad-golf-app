#!/usr/bin/env python3
# v2114 (Tyler 11/30 04:38, round-complete screenshot): "the final awards section here can be removed, its the same
# information as final standings. It should go final standing, who pays who then the scorecard tiles with the option
# to see the full scorecard on this screen as well."
#   Round-complete screen, new order: Final standings -> Who pays who -> Scorecard (tiles, Standard button) -> the
#   per-game sections, stats and prize-pool lists.
#   - plain round: the "Final award" heading and its rows are gone (they repeated Final standings).
#   - tournament round: that slot is the EVENT's combined total, which is not the same thing as this cart's Final
#     standings, so it stays - retitled "Tournament total" - with the event's Who pays who inside it, in second place.
import sys
OLD_V, NEW_V = 'v2026.11.2113', 'v2026.11.2114'

JS = r'''// v2114: the round-complete screen's scorecard as tiles (best net first, like the Games sheet), Standard on the heading.
// Tyler 05:37 ("these should be the game tiles with totals ... quota ... a tile here with the rest of the games"): one
// rounded tile per game - icon, name, the game's result line, and a row per player with his circle and signed units.
function bgGameTilesHtml(g, money, heading) {
  try {
    const by = (money && Array.isArray(money.byGame)) ? money.byGame.filter(b => b && b.money && Object.keys(b.money).some(k => Math.abs(b.money[k] || 0) >= 0.005)) : [];
    if (!by.length) return '';
    const cols = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {};
    let h = heading ? '<h3 style="margin:0 0 8px">' + escapeHtml(heading) + '</h3>' : '';
    h += '<div class="bg-et-list" id="bg-game-tiles">';
    by.forEach(bg => {
      const parts = g.players.map(p => ({ p: p, n: displayFull(p), v: (bg.money[p.id] || 0) })).filter(x => Math.abs(x.v) >= 0.005).sort((a, b) => b.v - a.v);
      if (!parts.length) return;
      let rl = ''; try { rl = bgGameResultLine(g, bg.key, (money && money.results) || {}); } catch (e) { rl = ''; }
      const ic = (typeof bgGameIcon === 'function') ? (bgGameIcon(String(bg.key).replace(/^grp:/, '')) || '') : '';
      h += '<div class="bg-et-grp" data-game="' + escapeHtml(String(bg.key)) + '">'
        + '<div class="bg-et-ghd">' + (ic ? '<span aria-hidden="true" data-noi18n>' + escapeHtml(ic) + '</span> ' : '') + escapeHtml(bg.label || bg.key) + '</div>'
        + (rl ? '<div class="small-text" style="margin:-1px 0 4px;color:var(--text-muted);line-height:1.4">' + escapeHtml(rl) + '</div>' : '')
        + parts.map(x => '<div class="bg-et-row">' + bgAvCircleHtml(x.p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[x.p.id] || null, false) + '<span class="bg-et-nm">' + escapeHtml(x.n) + '</span> <span class="rt-bd-money bg-et-amt ' + (x.v > 0 ? 'positive' : (x.v < 0 ? 'negative' : 'zero')) + '" data-noi18n>' + signed(x.v) + '</span></div>').join('')
        + '</div>';
    });
    return h + '</div>';
  } catch (e) { return ''; }
}
function bgSumScView() { try { return localStorage.getItem('bg_sum_sc_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }
function bgSumTiles(g) {
  try {
    const host = document.getElementById('summary-sc-tiles'), sc = document.getElementById('summary-scorecard'), sw = document.getElementById('summary-sc-view');
    if (!host || !sc || !g) return;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const teamOnly = !!(g.games && (g.games.scramble || g.games.ryderCup));
    let M = null; if (!teamOnly) { M = bgScStandModel(g); bgScStandRankNet(M); }
    const ok = !!(M && M.rows && M.rows.length);
    let h = '';
    if (ok && bgSumScView() === 'tiles') {
      const seed = 'sum:' + String(g.code || '');
      if (!_bgScStand.seeded[seed]) { _bgScStand.seeded[seed] = 1; M.rows.forEach(r => { delete _bgScStand.open[r.id]; }); }   // Tyler 05:23: all closed to start
      h = bgScStandHtml(g, M) || '';
    }
    const on = !!h;
    host.innerHTML = h; host.style.display = on ? '' : 'none'; sc.style.display = on ? 'none' : '';
    if (sw) { sw.style.display = ok ? '' : 'none'; sw.textContent = TT(on ? 'Standard' : 'Tiles'); sw.onclick = function () { try { localStorage.setItem('bg_sum_sc_view', on ? 'standard' : 'tiles'); } catch (e) {} bgSumTiles(g); }; }
    host.onclick = function (ev) { try { const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return; const id = tg.dataset.ssToggle; if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgSumTiles(g); } catch (e) {} };
  } catch (e) {}
}
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgBoardScView() {", JS + "function bgBoardScView() {")
    rep('css-ids', ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles, #rb-sc-tiles)', ':is(#bg-sc-stand, #gps-sc-tiles, #board-sc-tiles, #rb-sc-tiles, #summary-sc-tiles)', 7)
    rep('css', "  #rb-sc-head #rb-sc-view { flex: 0 0 auto; min-height: 44px !important; }", "  #rb-sc-head #rb-sc-view { flex: 0 0 auto; min-height: 44px !important; }\n  #summary-sc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n  #summary-sc-head #summary-sc-view { flex: 0 0 auto; min-height: 44px !important; }")

    # where Final standings ends: everything hoisted lands here
    rep('cut', "  html += `</div>`;\n\n  // Quota standings — show where each player finished vs their quota target\n",
        "  html += `</div>`;\n  const _fsCut = html.length;   // v2114: Who pays who and the scorecard are lifted to right under Final standings\n  let _topHtml = '', _gamesHtml = '';\n  const _quotaTile = !!(_agm && Array.isArray(_agm.byGame) && _agm.byGame.some(b => b && b.key === 'quota' && b.money && Object.keys(b.money).some(k => Math.abs(b.money[k] || 0) >= 0.005)));   // Tyler 05:37: Quota is a tile with the rest of the games\n\n  // Quota standings — show where each player finished vs their quota target\n")
    rep('quota-off', "  if (g.games.quota && quota && quota.result) {\n    const qSorted = [...g.players]\n      .filter(p => quota.points[p.id] != null || quota.result[p.id] != null)", "  if (!_quotaTile && g.games.quota && quota && quota.result) {\n    const qSorted = [...g.players]\n      .filter(p => quota.points[p.id] != null || quota.result[p.id] != null)")
    # Final award: gone on a plain round; "Tournament total" (the event's own figure) on a tournament round, in second place
    rep('award-t2', "  html += `<h3 style=\"margin:0 0 8px\">Final award</h3>`;\n  if (g.t2 && g.t2.tournamentId) {\n    html += '<div id=\"summary-payout-board\"><div class=\"help-text\" style=\"padding:16px;text-align:center\">Loading combined award…</div></div>';\n  } else {",
        "  if (g.t2 && g.t2.tournamentId) {\n    _topHtml += '<h3 style=\"margin:0 0 8px\">Tournament total</h3><div id=\"summary-payout-board\" style=\"margin-bottom:14px\"><div class=\"help-text\" style=\"padding:16px;text-align:center\">Loading combined award…</div></div>';\n  } else {")
    rep('award-plain', "    html += '<div id=\"summary-payout-board\">' + _t2PayoutBoardRowsHtml(_srRows) + _payHtml + _potHtml3 + '</div>';\n",
        "    // v2114 (Tyler): \"the final awards section here can be removed, its the same information as final standings.\"\n    if (_payHtml) _topHtml += '<div style=\"margin-bottom:14px\">' + _payHtml.replace('<h3 style=\"margin:14px 0 8px\">', '<h3 style=\"margin:0 0 8px\">') + '</div>';\n    try { _gamesHtml = bgGameTilesHtml(g, _agm, 'Games') || ''; } catch (e) { _gamesHtml = ''; }   // Tyler 05:37: game tiles with every player's total, in place of the one-winner pool list\n    html += '<div id=\"summary-payout-board\">' + (_gamesHtml ? '' : _potHtml3) + '</div>';\n")
    rep('sc', "      html += '<h3 style=\"margin:18px 0 8px\">\\u{1F4CB} Scorecard</h3>'\n           +  '<div class=\"scorecard-wrap\" id=\"summary-scorecard\">' + _scHtml + '</div>';\n    }\n  } catch (e) { /* never let the card cost anyone their award */ }\n  return html;\n}",
        "      _topHtml += '<h3 id=\"summary-sc-head\" style=\"margin:0 0 8px\"><span>\\u{1F4CB} Scorecard</span><button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"summary-sc-view\">Standard</button></h3>'\n           +  '<div id=\"summary-sc-tiles\"></div>'\n           +  '<div class=\"scorecard-wrap\" id=\"summary-scorecard\">' + _scHtml + '</div><div style=\"height:16px\"></div>';\n    }\n  } catch (e) { /* never let the card cost anyone their award */ }\n  try { html = html.slice(0, _fsCut) + _topHtml + (_gamesHtml ? '<div style=\"margin-bottom:16px\">' + _gamesHtml + '</div>' : '') + html.slice(_fsCut); } catch (e) {}   // v2114: Final standings, Who pays who, Scorecard, Games, then the rest\n  return html;\n}")
    rep('paint', "      $('summary-content').innerHTML = buildRoundSummary(g);\n", "      $('summary-content').innerHTML = buildRoundSummary(g);\n      try { bgSumTiles(g); } catch (e) {}   // v2114: the scorecard opens as tiles\n")

    # ---- Games sheet > Group games: a tile per game, players inside with circles (Tyler 04:40: "We need these screens
    #      to match and look and feel the same throughout the app.") ----
    rep('gg-parts', "        .map(p => ({ n: displayFull(p), v: (bg.money[p.id] || 0) }))\n        .filter(x => Math.abs(x.v) >= 0.005)\n        .sort((a, b) => b.v - a.v);\n      if (!parts.length) return;\n      // v1291: say what the game's RESULT was",
        "        .map(p => ({ n: displayFull(p), v: (bg.money[p.id] || 0), p: p }))\n        .filter(x => Math.abs(x.v) >= 0.005)\n        .sort((a, b) => b.v - a.v);\n      if (!parts.length) return;\n      // v1291: say what the game's RESULT was")
    a = src.index("      html += '<div class=\"rt-bd-row\" style=\"flex-direction:column;align-items:stretch;gap:5px\">'\n        + '<div class=\"rt-bd-game\">' + escapeHtml(bg.label || bg.key) + '</div>'\n        + (_rl ?")
    b = src.index("        + '</div></div>';\n    });\n  }\n\n  // Settle-up: the SAME numbers and the SAME lines the text settle-up sends.", a)
    assert 0 < b - a < 1400, (path, 'gg', b - a)
    new = ("      // v2114: the tile look - icon + game, the result line, then a row per player (circle, name, signed units)\n"
           "      const _ggCols = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {};\n"
           "      const _ggIc = (typeof bgGameIcon === 'function') ? (bgGameIcon(String(bg.key).replace(/^grp:/, '')) || '') : '';\n"
           "      _ggHtml += '<div class=\"bg-et-grp\" style=\"margin-bottom:8px\">'\n"
           "        + '<div class=\"bg-et-ghd rt-bd-game\">' + (_ggIc ? '<span aria-hidden=\"true\" data-noi18n>' + escapeHtml(_ggIc) + '</span> ' : '') + escapeHtml(bg.label || bg.key) + '</div>'\n"
           "        + (_rl ? '<div class=\"small-text\" style=\"margin:-1px 0 4px;color:var(--text-muted);line-height:1.4\">' + escapeHtml(_rl) + '</div>' : '')\n"
           "        + parts.map(x => '<div class=\"bg-et-row\">' + bgAvCircleHtml(x.p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', _ggCols[x.p.id] || null, false)\n"
           "            + '<span class=\"bg-et-nm\">' + escapeHtml(x.n) + '</span> <span class=\"rt-bd-money bg-et-amt ' + (x.v > 0 ? 'positive' : (x.v < 0 ? 'negative' : 'zero')) + '\" data-noi18n>' + signed(x.v) + '</span></div>').join('')\n"
           "        + '</div>';\n"
           "    });\n  }\n  if (_ggList) html += '<div style=\"font-weight:800;font-size:15px;margin-bottom:4px\">Group games</div>' + _ggHtml;   // the old position, only behind the switch\n\n  // Settle-up: the SAME numbers and the SAME lines the text settle-up sends.")
    src = src[:a] + new + src[b + len("        + '</div></div>';\n    });\n  }\n\n  // Settle-up: the SAME numbers and the SAME lines the text settle-up sends."):]

    # ---- Games sheet order (Tyler 05:22, screenshot): "so here I should see Final Standings, Scorecards, then the tiles
    #      for the group games." The Group games block leaves the top; its games become tiles (icon, name, result line,
    #      a row per player with circle and units) UNDER the scorecard. window._bgGroupGamesList puts it back on top. ----
    rep('gg-off', "  let html = '<div id=\"rb-tabs\"></div><div id=\"rb-scope-group\">'\n    + '<div style=\"font-weight:800;font-size:15px;margin-bottom:4px\">Group games</div>';\n  if (!byGame.length) {\n    html += '<div class=\"help-text\" style=\"padding:4px 0 2px\">No units games were played in this round.</div>';\n  } else {\n",
        "  const _ggList = !!window._bgGroupGamesList;   // v2114: off - the games are tiles under the scorecard\n  let _ggHtml = '';\n  let html = '<div id=\"rb-tabs\"></div><div id=\"rb-scope-group\">';\n  if (!byGame.length) {\n    _ggHtml = '<div class=\"help-text\" style=\"padding:4px 0 2px\">No units games were played in this round.</div>';\n  } else {\n")
    rep('gg-place', "    if (_sc) html += '<div id=\"rb-sc-head\" style=\"font-weight:800;font-size:15px;margin:16px 0 6px\">Scorecard</div><div id=\"rb-scorecard\">' + _sc + '</div>' +\n      '<div id=\"rb-stats\">' + _grpStatHtml + '</div>'; }",
        "    const _ggBlock = _ggList ? '' : ('<div id=\"rb-gg-tiles\"><div style=\"font-weight:800;font-size:15px;margin:16px 0 6px\">Games</div>' + _ggHtml + '</div>');   // v2114: Final standings, Scorecard, then the game tiles\n    if (_sc) html += '<div id=\"rb-sc-head\" style=\"font-weight:800;font-size:15px;margin:16px 0 6px\">Scorecard</div><div id=\"rb-scorecard\">' + _sc + '</div>' + _ggBlock +\n      '<div id=\"rb-stats\">' + _grpStatHtml + '</div>';\n    else html += _ggBlock; }")
    # on the Tournament tab the event's own lists carry the games; this cart's tiles belong to the Group tab
    rep('gg-scope', "    body.classList.toggle('bg-rb-tiles', on && !!(M && M._field));\n", "    body.classList.toggle('bg-rb-tiles', on && !!(M && M._field));\n    try { const _gg = body.querySelector('#rb-gg-tiles'); if (_gg) _gg.style.display = raw ? 'none' : ''; } catch (e) {}   // v2114\n")
    # ---- Tyler 05:23: "instead of opening the score card for the active player lets just collapse them all and keep
    #      everything clean" - the results screens (Games sheet, round complete) open with every player tile closed. ----
    rep('rb-closed', "        _bgScStand.seeded[seed] = 1;\n        let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }\n        const mid = (me != null) ? (M._field ? String(g.code || '') + ':' + me : me) : null;\n        if (mid != null && M.rows.some(r => r.id === mid)) _bgScStand.open[mid] = 1;\n",
        "        _bgScStand.seeded[seed] = 1;\n        M.rows.forEach(r => { delete _bgScStand.open[r.id]; });   // v2114 (Tyler): all closed to start\n")
    # ---- Tyler 05:30 (Score screen, "Hole 15 - Par 4" box): "This section on the scoring screen should be removed too,
    #      it is duplicated information that is in the game tiles below it." ----
    rep('recap-off', "    const hide = () => { sect.style.display = 'none'; };\n    if (!g || !Array.isArray(g.players) || !g.players.length || !g.scores) return hide();\n    const seq = _bgPlaySeq(g);",
        "    const hide = () => { sect.style.display = 'none'; };\n    if (!window._bgHoleRecap) return hide();   // v2114 (Tyler): the game tiles below carry it; window._bgHoleRecap = true brings the box back\n    if (!g || !Array.isArray(g.players) || !g.players.length || !g.scores) return hide();\n    const seq = _bgPlaySeq(g);")

    rep('t2-own', "                + (_bgPotTableHtml(bgPotRowsForRound(g), \"Your group's games — who won what\") || '');", "                + ((function () { try { const _t = bgGameTilesHtml(g, computeAllGameMoney(g), \"Your group's games\"); return _t ? '<div style=\"margin-top:14px\">' + _t + '</div>' : ''; } catch (e) { return ''; } })() || _bgPotTableHtml(bgPotRowsForRound(g), \"Your group's games — who won what\") || '');   // v2114")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
