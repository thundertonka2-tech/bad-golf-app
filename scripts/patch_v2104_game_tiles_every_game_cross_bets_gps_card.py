#!/usr/bin/env python3
# v2104 (Tyler 11/29 12:40): "since we don't show units, match's 11's quota and all that now we need to show those
# tiles below the players tiles here when they are active for any game. Also make sure include game tiles for active
# cross bets ... Check that crossbets tiles show on the scoring screen too ... make sure we have these new game tiles
# for every single game we offer."
#   1. Games that only ever showed up as units (Hammer, Niners, High & Low, Marks, Hot Potato, Birdie Bump, Long
#      Drive, Long Putt, Low Net / GIR / Fewest Putts pools) get a tile built from the same per-game units the Board
#      totals use.
#   2. A tile per cross bet this card's players are in (Match, Nassau, Stroke play, Quota; two players or 3+).
#   3. The GPS Card sheet's tiles get the same Games section under the player tiles.
#   4. 6's / Niners icons (a keycap digit) parse as the icon, not as part of the name.
import sys
OLD_V, NEW_V = 'v2026.11.2103', 'v2026.11.2104'

JS = r'''/* v2104: tiles for every game. bgGtAll = the Board's own result blocks (bgGtModel) + a units tile for each game
   the Board never gave a block + a tile per cross bet this card is in. */
var _BG_GT_UNITS = { hammer: 'Hammer', niners: 'Niners', highLow: 'High & Low', marks: 'Marks', hotPotato: 'Hot Potato', birdiePool: 'Birdie Bump', longDrive: 'Long Drive', longPutt: 'Long Putt', lowNetPool: 'Low Net Pool', girPool: 'GIR Pool', puttsPool: 'Fewest Putts Pool' };
function bgGtUnitTiles(g, M) {
  const out = [];
  try {
    if (!g || !Array.isArray(g.players)) return out;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const have = {}; (M || []).forEach(T => { have[(T.grp ? 'grp:' : '') + String(T.name).toLowerCase()] = 1; });
    let by = []; try { const ag = computeAllGameMoney(g); by = (ag && ag.byGame) || []; } catch (e) { by = []; }
    const done = {};
    const push = (k, grp, money) => {
      const nm = _BG_GT_UNITS[k]; if (!nm) return;
      const id = (grp ? 'grp:' : '') + nm.toLowerCase(); if (have[id] || done[id]) return; done[id] = 1;
      const T = { key: (grp ? 'grp:' : '') + 'u-' + k.toLowerCase(), ci: -1, icon: (typeof bgGameIcon === 'function' ? bgGameIcon(k) : '') || '⛳', name: nm, terms: '', grp: grp, pill: '', rows: [] };
      const vals = g.players.filter(p => p && money && Object.prototype.hasOwnProperty.call(money, p.id)).map(p => ({ p: p, v: Number(money[p.id]) || 0 })).sort((a, b) => b.v - a.v);
      const live = vals.some(x => Math.abs(x.v) >= 0.005);
      if (!live) { T.pill = TT('No units yet'); T.rows.push({ t: 'html', html: '<span class="bg-gt-muted">' + escapeHtml(TT('No units yet.')) + '</span>' }); }
      else {
        vals.forEach(x => { const s = signed(x.v); T.rows.push({ t: 'player', p: x.p, val: Math.abs(x.v) < 0.005 ? '—' : '', delta: Math.abs(x.v) < 0.005 ? '' : s, cls: x.v > 0 ? 'pos' : 'neg', big: true }); });
        const top = vals[0]; if (top && top.v > 0.005) T.pill = ((typeof displayFirst === 'function') ? displayFirst(top.p, g.players) : top.p.name) + ' ' + signed(top.v);
      }
      out.push(T);
    };
    by.forEach(b => { if (!b || b.dropped) return; push(String(b.key).replace(/^grp:/, ''), !!b.group, b.money); });
    [[g.games, false], [g.groupGames, true]].forEach(a => { const bag = a[0]; if (!bag) return; Object.keys(_BG_GT_UNITS).forEach(k => { if (bag[k]) push(k, a[1], null); }); });
  } catch (e) {}
  return out;
}
function bgGtCrossTiles(g) {
  const out = [];
  try {
    if (!g || !(g.t2 && g.t2.tournamentId)) return out;
    const TT = (typeof bgT === 'function') ? bgT : (x => x), E = escapeHtml;
    const tid = g.t2.tournamentId, cache = window._t2CrossGps;
    const foot = { t: 'html', html: '<span class="bg-gt-muted">⚡ ' + E(TT('Settles on the Event Leaderboard — separate from your group games.')) + '</span>' };
    const X = (cache && cache.tid === tid && cache.t) ? _t2CrossFromCache(cache, g) : null;
    if (!X) {
      // the event has not been fetched on this phone yet: show the card's own cross picks now, the live lines once it lands
      try {
        if (typeof _t2RefreshCrossGpsCache === 'function' && _bgGT.xWait !== tid) {
          _bgGT.xWait = tid;
          Promise.resolve(_t2RefreshCrossGpsCache(g)).then(function () { try { if (state.game === g) bgGtPaint(true); } catch (e) {} }).catch(function () {}).then(function () { setTimeout(function () { if (_bgGT.xWait === tid) _bgGT.xWait = null; }, 20000); });
        }
      } catch (e) {}
      const seen = {};
      [g.games, g.groupGames].forEach(bag => { if (!bag) return; ['match', 'nassau'].forEach(kind => { const c = bag[kind]; if (!c) return;
        ((Array.isArray(c.instances) && c.instances.length) ? c.instances : [c]).forEach(inst => {
          if (!inst || typeof _nassauInstCross !== 'function' || !_nassauInstCross(g, inst)) return;
          const names = (inst.participantNames || inst.pair || []).map(n => String(n).split(/\s+/)[0]);
          const k = kind + '|' + names.slice().sort().join('|'); if (seen[k]) return; seen[k] = 1;
          out.push({ key: 'x-' + k.toLowerCase().replace(/[^a-z0-9]+/g, '-'), ci: -1, icon: bgGameIcon(kind) || '⚔️', name: (kind === 'match' ? 'Match' : 'Nassau') + ': ' + names.join(kind === 'match' ? ' vs ' : ', '), terms: TT('cross bet') + ' · ' + String(inst.value || 0) + (kind === 'nassau' ? '/side' : '') + ' · ' + (inst.net !== false ? TT('net') : TT('gross')), grp: false, cross: true, pill: '', rows: [foot] });
        }); }); });
      return out;
    }
    const L = X.labels, day = Number((g.t2 && g.t2.day) || 1);
    const mine = new Set((g.players || []).filter(p => p && p.name).map(p => _t2SKey(p.name)));
    const onDay = x => x.day == null || Number(x.day) === day, hasMe = keys => (keys || []).some(k => mine.has(k));
    const slug = a => a.join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const terms = (x, side) => TT('cross bet') + ' · ' + String(Number(x.value) || 0) + (x.xkind ? (x.per ? (x.xkind === 'quota' ? ' ' + TT('per point') : ' ' + TT('per stroke')) : ' ' + TT('flat')) : (side ? '/side' : '')) + (x.xkind === 'quota' ? '' : ' · ' + (x.net === false ? TT('gross') : TT('net')));
    const kindOf = x => x.xkind === 'quota' ? ['quota', 'Quota'] : (x.xkind === 'stroke' ? ['stroke', 'Stroke play'] : ['nassau', 'Nassau']);
    const seen = {}; const add = T => { let k = T.key; let n = 2; while (seen[k]) k = T.key + '-' + (n++); seen[k] = 1; T.key = k; T.ci = -1; T.grp = false; T.cross = true; T.rows.push(foot); out.push(T); };
    X.matches.filter(m => onDay(m) && hasMe([m.aKey, m.bKey])).forEach(m => {
      add({ key: 'x-match-' + slug([m.aKey, m.bKey]), icon: bgGameIcon('match') || '⚔️', name: 'Match: ' + L.first(m.aKey, m.aFirst) + ' vs ' + L.first(m.bKey, m.bFirst), terms: terms(m, false), pill: _t2CrossMatchLine(m, L), rows: [] });
    });
    X.nassaus.filter(n => onDay(n) && hasMe([n.aKey, n.bKey])).forEach(n => {
      const kd = kindOf(n), rows = []; let last = '';
      if (!n.segments.length) last = TT('Not started');
      n.segments.forEach(s => { const r = _t2CrossSegLine(s, n, L); rows.push({ t: 'kv', k: s.name, v: r.text, st: r.state }); last = r.text; });
      add({ key: 'x-' + kd[0] + '-' + slug([n.aKey, n.bKey]), icon: bgGameIcon(kd[0]) || '🚩', name: kd[1] + ': ' + L.first(n.aKey, n.aFirst) + ' vs ' + L.first(n.bKey, n.bFirst), terms: terms(n, true), pill: rows.length > 1 ? '' : last, rows: rows.length > 1 ? rows : [] });
    });
    X.nassauGroups.filter(G => onDay(G) && hasMe(G.keys)).forEach(G => {
      const kd = kindOf(G), rows = []; let last = '';
      if (!G.segments.length) last = TT('Not started');
      G.segments.forEach(s => { const r = _t2CrossGroupSegLine(s, G, L); rows.push({ t: 'kv', k: s.name, v: r.text, st: r.state }); last = r.text; });
      add({ key: 'x-' + kd[0] + '-' + slug(G.keys), icon: bgGameIcon(kd[0]) || '🚩', name: kd[1] + ': ' + G.keys.map(k => L.first(k)).join(', '), terms: terms(G, true), pill: rows.length > 1 ? '' : last, rows: rows.length > 1 ? rows : [] });
    });
  } catch (e) {}
  return out;
}
function bgGtAll(g) { const M = bgGtModel(g); let a = [], b = []; try { a = bgGtUnitTiles(g, M); } catch (e) {} try { b = bgGtCrossTiles(g); } catch (e) {} return M.concat(a, b); }
// The GPS Card sheet's tiles: the Board's painter has to have run for this card before the game tiles can be read.
function bgGtGpsRefresh() {
  try {
    const g = state.game; if (!g || !document.getElementById('gps-game-tiles')) return;
    _bgGtWatch();
    const sig = String(g.code || '') + '|' + JSON.stringify(g.scores || {}) + '|' + Object.keys(g.games || {}).join();
    bgGtPaint(true);
    if (_bgGT.gpsSig === sig) return;
    clearTimeout(_bgGT.gt);
    _bgGT.gt = setTimeout(function () { try { if (state.game !== g || !document.getElementById('gps-game-tiles')) return; _bgGT.gpsSig = sig; if (typeof renderBoard === 'function') renderBoard(); bgGtPaint(true); } catch (e) {} }, 60);
  } catch (e) {}
}
'''

CSS = r'''  /* v2104: units tiles, cross-bet tiles, the Games section on the GPS Card sheet */
  .bg-gt-pv small.bg-gt-big { font-size: 17px; font-weight: 800; margin-left: 0; }
  .bg-gt-kv { display: flex; align-items: baseline; gap: 10px; }
  .bg-gt-kv > span { flex: 0 0 64px; font-size: 12.5px; color: var(--bg-text-muted); }
  .bg-gt-kv > b { flex: 1 1 auto; min-width: 0; font-weight: 700; font-size: 14.5px; overflow-wrap: anywhere; }
  .bg-gt-kv > b.won { color: var(--bg-success); }
  #gps-game-tiles-sec { margin-top: 16px; }
  #gps-game-tiles-sec > h3 { margin: 0 0 8px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: var(--bg-text-muted); }
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgGtHtml(g, M, where) {\n", JS + "function bgGtHtml(g, M, where) {\n")
    rep('css', "  /* v2103: Units standings + Per-game breakdown, the tile look */\n", CSS + "  /* v2103: Units standings + Per-game breakdown, the tile look */\n")
    # the keycap icons (6's, Niners) are an icon, not part of the name
    rep('keycap', "let icon = '', rest = lbl; const im = /^([^A-Za-z0-9(]+)\\s*(.*)$/.exec(lbl);", "let icon = '', rest = lbl; const im = /^(\\d\\uFE0F?\\u20E3|[^A-Za-z0-9(]+)\\s*(.*)$/.exec(lbl);")
    # every painter reads the whole set
    rep('all', "    const M = g ? bgGtModel(g) : [];\n    const std = bgGtMode() === 'standard';", "    const M = g ? bgGtAll(g) : [];\n    const std = bgGtMode() === 'standard';")
    # three open-states: board (all open), score, gps
    rep('open', "const open = where === 'board' ? !_bgGT.closedBoard[T.key] : !!_bgGT.openScore[T.key];", "const open = where === 'board' ? !_bgGT.closedBoard[T.key] : (where === 'gps' ? !!(_bgGT.openGps && _bgGT.openGps[T.key]) : !!_bgGT.openScore[T.key]);")
    rep('click', "    else { if (_bgGT.openScore[k]) delete _bgGT.openScore[k]; else _bgGT.openScore[k] = 1; }\n    bgGtPaint(true);",
        "    else if (where === 'gps') { _bgGT.openGps = _bgGT.openGps || {}; if (_bgGT.openGps[k]) delete _bgGT.openGps[k]; else _bgGT.openGps[k] = 1; }\n    else { if (_bgGT.openScore[k]) delete _bgGT.openScore[k]; else _bgGT.openScore[k] = 1; }\n    bgGtPaint(true);")
    # rows: a big coloured units number, and label/value lines for a cross bet's sides
    rep('big', "(r.delta ? '<small class=\"' + r.cls + '\" data-noi18n>'", "(r.delta ? '<small class=\"' + r.cls + (r.big ? ' bg-gt-big' : '') + '\" data-noi18n>'")
    rep('kv', "        else if (r.t === 'btn') h += ", "        else if (r.t === 'kv') h += '<div class=\"bg-gt-line bg-gt-kv\"><span>' + E(TT(r.k)) + '</span><b class=\"' + E(r.st || '') + '\">' + E(r.v) + '</b></div>';\n        else if (r.t === 'btn') h += ")
    # cross tiles say so under the name
    rep('paint-gps', "    if (sec && sl) {\n      const live = !!(g && M.length);",
        "    try {   // v2104: the GPS Card sheet\n      const gs = document.getElementById('gps-game-tiles-sec'), gl = document.getElementById('gps-game-tiles');\n      if (gs && gl) { gs.style.display = (g && M.length) ? '' : 'none'; const hg = (g && M.length) ? bgGtHtml(g, M, 'gps') : ''; if (force || gl._gtH !== hg) { gl._gtH = hg; gl.innerHTML = hg; } gl.onclick = function (ev) { _bgGtClick('gps', ev); }; }\n    } catch (e) {}\n    if (sec && sl) {\n      const live = !!(g && M.length);")
    rep('gps-html', "    if (_th) { body.innerHTML = _bgGpsScSwitchHtml(g) + _th; _bgGpsScWire(); return; }",
        "    if (_th) { body.innerHTML = _bgGpsScSwitchHtml(g) + _th + '<div id=\"gps-game-tiles-sec\" style=\"display:none\"><h3>🎲 ' + escapeHtml((typeof bgT === 'function') ? bgT('Games') : 'Games') + '</h3><div id=\"gps-game-tiles\"></div></div>'; _bgGpsScWire(); try { bgGtGpsRefresh(); } catch (e) {} return; }")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
