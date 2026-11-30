#!/usr/bin/env python3
# v2113 (Tyler 11/30 04:35: "yes to 1 and 2"):
#  1. The 6's / Vegas / Dynamic Vegas boxes at the top of the Score screen go too. Their tiles say who is teamed with
#     whom on the hole being played ("Hole 13: Gregory & Steve vs Tyler & Larry"), on the tile's header so it shows
#     even when the tile is closed, plus the tie-streak multiplier when one is running.
#  2. The Putts & greens table on the Games sheet becomes a tile per player.
import sys
OLD_V, NEW_V = 'v2026.11.2112', 'v2026.11.2113'

JS = r'''// v2113: the teams on the hole being played, for the games whose teams move (6's, Vegas, Dynamic Vegas). The same
// reads the retired Score-screen boxes made: calcSixes' segments, vegasSegmentPlan, calcDynamicVegas.teamsByHole.
function bgGtHoleTeams(g, key, h) {
  try {
    if (!g || !g.games || !g.games[key] || !h) return null;
    const cfg = g.games[key], parts = getParticipants(g, cfg); if (!parts || parts.length !== 4) return null;
    const fn = p => { try { return displayFirst(p, g.players) || p.name; } catch (e) { return p.name; } };
    let A = null, B = null, note = '';
    if (key === 'sixes') {
      const n = (typeof roundHoles === 'function') ? (roundHoles(g) || 18) : 18, seg = Math.max(1, Math.floor(n / 3));
      const cur = Math.min(2, Math.floor(_bgPlayPos(g, h) / seg)); const pr = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]][cur];
      A = pr[0].map(i => parts[i]); B = pr[1].map(i => parts[i]);
    } else if (key === 'vegas') {
      let plan = null; try { plan = vegasSegmentPlan(g, cfg, parts); } catch (e) { plan = null; }
      if (!plan || !plan.length) plan = [{ teamA: [parts[0], parts[1]], teamB: [parts[2], parts[3]], start: 0 }];
      let cur = 0; const pos = _bgPlayPos(g, h); for (let s = 0; s < plan.length; s++) { if (pos >= plan[s].start) cur = s; }
      A = plan[cur].teamA; B = plan[cur].teamB;
      try { const r = calcVegas(g); const m = r ? pendingTieMultiplier(r.holeResults, h, g) : 1; if (m > 1) note = '🔥 ' + m + 'x'; } catch (e) {}
    } else if (key === 'dvegas') {
      const dv = calcDynamicVegas(g); const t = dv && dv.teamsByHole && dv.teamsByHole[h - 1]; if (!t) return null;
      const by = id => g.players.find(p => p.id === id); A = t[0].map(by).filter(Boolean); B = t[1].map(by).filter(Boolean);
      try { const m = pendingTieMultiplier(dv.holeResults, h, g); if (m > 1) note = '🔥 ' + m + 'x'; } catch (e) {}
    }
    if (!A || !B || !A.length || !B.length) return null;
    return { text: A.map(fn).join(' & ') + ' vs ' + B.map(fn).join(' & '), note: note, hole: h };
  } catch (e) { return null; }
}
function bgGtAddHoleTeams(g, M) {
  try {
    const h = Number(state.currentHole) || 0; if (!g || g !== state.game || !h || g.finishedAt) return M;
    [['sixes', "6's"], ['vegas', 'Vegas'], ['dvegas', 'Dynamic Vegas']].forEach(function (a) {
      if (a[0] === 'vegas' && g.games && g.games.sixes) { /* same teams as 6's */ }
      const t = bgGtHoleTeams(g, a[0], h); if (!t) return;
      let T = M.find(x => !x.cross && String(x.name).toLowerCase() === a[1].toLowerCase());
      if (!T) { T = { key: 't-' + a[0].toLowerCase(), ci: -1, icon: (typeof bgGameIcon === 'function' ? bgGameIcon(a[0]) : '') || '⛳', name: a[1], terms: '', grp: false, pill: '', rows: [] }; M.unshift(T); }
      T.now = 'Hole ' + t.hole + ': ' + t.text + (t.note ? '  ' + t.note : '');
    });
  } catch (e) {}
  return M;
}
'''

CSS = r'''  /* v2113: this hole's teams on a game tile's header; Putts & greens as tiles */
  .bg-gt-now { display: block; font-weight: 800; font-size: 13.5px; color: var(--bg-text); line-height: 1.3; overflow-wrap: break-word; margin-top: 1px; }
  .bg-stt-list { display: flex; flex-direction: column; gap: 8px; }
  .bg-stt-row { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 12px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-stt-row .bg-gt-av { width: 34px; height: 34px; font-size: 13px; flex: 0 0 auto; }
  .bg-stt-nm { flex: 1 1 auto; min-width: 0; font-weight: 800; font-size: 16px; overflow-wrap: break-word; line-height: 1.2; }
  .bg-stt-box { flex: 0 0 auto; min-width: 58px; text-align: center; background: rgba(127,140,155,.14); border-radius: 10px; padding: 5px 8px; }
  .bg-stt-box span { display: block; font-size: 10.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--bg-text-muted); line-height: 1.2; }
  .bg-stt-box b { display: block; font-size: 17px; font-weight: 800; white-space: nowrap; line-height: 1.25; }
  .bg-stt-box b small { font-size: 11.5px; font-weight: 600; color: var(--bg-text-muted); }
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgGtHtml(g, M, where) {\n", JS + "function bgGtHtml(g, M, where) {\n")
    rep('css', "  /* v2111: Tournament total / each group's own games, the tile look */\n", CSS + "  /* v2111: Tournament total / each group's own games, the tile look */\n")
    rep('all', "function bgGtAll(g) { const M = bgGtModel(g); let a = [], b = []; try { a = bgGtUnitTiles(g, M); } catch (e) {} try { b = bgGtCrossTiles(g); } catch (e) {} return M.concat(a, b); }",
        "function bgGtAll(g) { const M = bgGtModel(g); let a = [], b = []; try { a = bgGtUnitTiles(g, M); } catch (e) {} try { b = bgGtCrossTiles(g); } catch (e) {} return bgGtAddHoleTeams(g, M.concat(a, b)); }")
    rep('hdr', "      + (longPill ? '<span class=\"bg-gt-sum\">' + E(T.pill) + '</span>' : '') + '</span>'",
        "      + (T.now ? '<span class=\"bg-gt-now\" data-noi18n>' + E(T.now) + '</span>' : '')   /* v2113: this hole's teams */\n      + (longPill ? '<span class=\"bg-gt-sum\">' + E(T.pill) + '</span>' : '') + '</span>'")

    # ---- the partner boxes come off the top of the Score screen ----
    a = src.index("function renderGameBanners() {\n"); b = src.index("\n}\n", a) + 3
    fn = src[a:b]
    for key, cond, new in [('sixes', "\n  if (g.games.sixes) {\n", "\n  if (_stat && (g.games.sixes)) {   // v2113: the 6's tile says who is teamed on this hole\n"),
                           ('vegas', "\n  if (g.games.vegas && !g.games.sixes) {\n", "\n  if (_stat && (g.games.vegas && !g.games.sixes)) {   // v2113\n"),
                           ('dvegas', "\n  if (g.games.dvegas) {\n", "\n  if (_stat && (g.games.dvegas)) {   // v2113\n")]:
        assert fn.count(cond) == 1, (path, key, fn.count(cond)); fn = fn.replace(cond, new)
    src = src[:a] + fn + src[b:]

    # ---- Putts & greens: a tile per player ----
    a = src.index("    h += '<div style=\"border:1px solid var(--border);border-radius:10px;overflow:hidden\">';\n    h += '<div style=\"display:flex;background:var(--surface-2);font-size:11px;font-weight:700;' +")
    b = src.index("    return h + '</div>';\n  } catch (e) { return ''; }\n}\n\n// Resolve participants for a given game config.", a)
    assert 0 < b - a < 2200, (path, 'stat', b - a)
    new = ("    // v2113 (Tyler): a rounded tile per player - circle, name, and a box per stat\n"
           "    const _av = function (nm) { try { let p = null; try { p = (state.game && typeof _bgGtPlayer === 'function') ? _bgGtPlayer(state.game, nm) : null; } catch (e) { p = null; } const col = (p && typeof bgScStandColors === 'function') ? ((bgScStandColors(state.game) || {})[p.id] || null) : null; return bgAvCircleHtml(p || { id: 'n:' + nm, name: nm }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', col, false); } catch (e) { return ''; } };\n"
           "    h += '<div class=\"bg-stt-list\">';\n"
           "    list.forEach(function (r, i) {\n"
           "      h += '<div class=\"bg-stt-row\">' + _av(r.name) + '<div class=\"bg-stt-nm\">' + escapeHtml(r.name) + '</div>' +\n"
           "        (anyP ? '<div class=\"bg-stt-box\"><span>Putts</span><b data-noi18n>' + (r.puttHoles ? r.putts : '\\u2014') + '</b></div>' : '') +\n"
           "        (anyG ? '<div class=\"bg-stt-box\"><span>GIR</span><b data-noi18n>' + (r.girHoles ? (r.girs + '<small> of ' + r.girHoles + '</small>') : '\\u2014') + '</b></div>' : '') +\n"
           "        '</div>';\n"
           "    });\n")
    src = src[:a] + new + src[b:]

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
