import sys
JS = r'''/* ===================================================================================================
   v2170 (Tyler 12/02, after Bad Golf Wednesday): pools first, the WHOLE field, and where I stand.
   "on the quota box it is only showing my group not the whole tournament field, also I need to always know
   what my quota is and how many points I have gained at that moment. Anytime we have pool games in a
   tournament going on we should list them first, then the score tiles, then any side games, group bets,
   cross bets" -- and on the Score screen: Games above the Scorecard, the scorecard showing the whole field.
   bgFieldLive(g): this round's event, every group's card (mine swapped for the live copy), read in the
   background every 20 s; the screens repaint when another group's card moves.
   =================================================================================================== */
window._bgFL = window._bgFL || {};
function bgFieldLive(g) {
  try {
    if (!g || !g.t2 || !g.t2.tournamentId) return null;
    const tid = String(g.t2.tournamentId), S = window._bgFL[tid] || (window._bgFL[tid] = {});
    if (!S.busy && (!S.at || Date.now() - S.at > 20000) && typeof supa !== 'undefined' && supa) {
      S.busy = 1;
      (async function () {
        try {
          let t = S.t; if (!t || Date.now() - (S.tAt || 0) > 120000) { try { t = await t2Get(tid); } catch (e) {} if (t) { S.t = t; S.tAt = Date.now(); } }
          if (!S.t) return;
          const raw = await loadTourneyRawRounds(S.t).catch(() => null);
          if (Array.isArray(raw)) {
            const sig = (typeof _bgT2RoundsSig === 'function') ? _bgT2RoundsSig(raw) : String(raw.length);
            const ch = sig !== S.sig; S.rows = raw; S.sig = sig;
            if (ch) setTimeout(bgFieldLiveRepaint, 0);
          }
        } catch (e) {} finally { S.at = Date.now(); S.busy = 0; }
      })();
    }
    if (!S.rows || !S.t) return null;
    const code = String(g.code || '');
    const rows = S.rows.filter(r => { const d = r && r.data ? r.data : r; return d && String(d.code) !== code; });
    rows.push({ data: g, updated_at: new Date().toISOString() });
    return { t: S.t, rows: rows };
  } catch (e) { return null; }
}
function bgFieldLiveRepaint() {
  try {
    const g = state && state.game; if (!g) return;
    try { if (typeof bgGtPaint === 'function') bgGtPaint(true); } catch (e) {}
    try { if (typeof bgScStandPaint === 'function') bgScStandPaint(g); } catch (e) {}
  } catch (e) {}
}
// The whole field as score tiles for the Score screen: my group's rows keep their own ids (tap a score to fix it),
// everyone else is "CODE:id" and read-only. Ranked like the Board's field tiles (gross to par).
function bgScFieldModel(g) {
  try {
    if (!g || !(g.t2 && g.t2.tournamentId) || (g.games && (g.games.scramble || g.games.ryderCup))) return null;
    const F = bgFieldLive(g); if (!F) return null;
    const day = Number((g.t2 && g.t2.day) || 1);
    const rounds = F.rows.map(r => (r && r.data) ? r.data : r).filter(r => r && Array.isArray(r.players) && r.players.length && r.t2 && Number(r.t2.day || 1) === day && !(r.games && (r.games.scramble || r.games.ryderCup)));
    if (rounds.length < 2) return null;
    const base = bgScStandModel(g); const M = { rows: [], nines: base.nines, net: base.net, holes: base.holes, gamePct: base.gamePct, field: true };
    rounds.forEach((rg, ri) => { const mine = rg === g; const m = mine ? base : bgScStandModel(rg); if (m.net) M.net = true;
      (m.rows || []).forEach(r => { if (!mine) { r.id = String(rg.code || ri) + ':' + r.id; r.ro = true; } r.order = (mine ? 0 : (ri + 1) * 100) + (r.order || 0); M.rows.push(r); }); });
    const val = r => r.grossPar;
    M.rows.sort((a, b) => ((a.thru ? 0 : 1) - (b.thru ? 0 : 1)) || (a.thru ? (val(a) - val(b)) : 0) || (a.order - b.order));
    let prev = null, place = 0;
    M.rows.forEach((r, i) => { if (!r.thru) { r.rank = ''; return; } if (prev == null || val(r) !== prev) { place = i + 1; prev = val(r); } r.place = place; });
    M.rows.forEach(r => { if (!r.thru) return; const tied = M.rows.filter(x => x.thru && x.place === r.place).length > 1; r.rank = (tied ? 'T' : '') + r.place; r.big = bgScStandToPar(val(r)); });
    M.rows.forEach(r => { if (!r.thru) r.big = '—'; });
    return M;
  } catch (e) { return null; }
}
// One player's quota line from his own card: "24 pts · quota 30 · −6 · thru 18".
function bgQuotaLineFor(rg, p) {
  try {
    if (!rg || !p) return null;
    const pts = (computeQuotaPoints(rg, {}, [p]).points || {})[p.id] || 0;
    const q = quotaTargetFor(rg, { basis: 'auto' }, p);
    const arr = (rg.scores && rg.scores[p.id]) || []; let thru = 0; for (let i = 0; i < arr.length; i++) if (arr[i] != null && arr[i] !== '') thru++;
    return { pts: pts, quota: q, res: pts - q, thru: thru };
  } catch (e) { return null; }
}
function _bgSg(v) { v = Math.round((Number(v) || 0) * 100) / 100; return v > 0 ? '+' + v : (v < 0 ? '−' + Math.abs(v) : '0'); }
// The field Quota pool as a game tile: my line pinned in the header, every player in the field ranked below.
function bgGtFieldQuotaTile(g) {
  try {
    const qc = g && g.games && g.games.quota;
    if (!g || !g.t2 || !g.t2.tournamentId || !qc || !qc._t2field) return null;
    const F = bgFieldLive(g); if (!F) return null;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const fq = t2ComputeFieldQuota(F.rows, F.t, null); if (!fq || !Array.isArray(fq.standings) || !fq.standings.length) return null;
    const nm = s => normalizeNameSegment(String(s || ''));
    const st = fq.standings, done = fq.complete !== false;
    const pByN = {}; F.rows.forEach(r => { const d = r && r.data ? r.data : r; ((d && d.players) || []).forEach(p => { if (p && p.name && !pByN[nm(p.name)]) pByN[nm(p.name)] = { p: p, g: d }; }); });
    let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) {}
    const mp = (g.players || []).find(p => p && p.id === me) || null;
    const rank = []; st.forEach((x, i) => { const pv = i ? st[i - 1] : null; rank.push((pv && pv.result === x.result && pv.flight === x.flight) ? rank[i - 1] : i + 1); });
    const tie = i => st.filter((y, j) => rank[j] === rank[i] && y.flight === st[i].flight).length > 1;
    const T = { key: 'pool:quota', ci: -1, icon: '\u{1F3AF}', name: TT('Quota pool'), pool: true, grp: false, rows: [],
      terms: TT('whole field') + ' · ' + st.length + ' ' + TT('players') + ((fq.pool || 0) > 0 ? ' · ' + TT('pool') + ' ' + fq.pool : '') + (done ? '' : ' · ' + TT('live')), pill: '' };
    if (mp) {
      const L = bgQuotaLineFor(g, mp);
      const i = st.findIndex(x => nm(x.name) === nm(mp.name));
      if (L) T.now = TT('You') + ': ' + L.pts + ' ' + TT('pts') + ' · ' + TT('quota') + ' ' + L.quota + ' · ' + _bgSg(L.res) + (L.thru && L.thru < 18 ? ' · ' + TT('thru') + ' ' + L.thru : '') + (i >= 0 ? ' · ' + (tie(i) ? 'T' : '') + bgOrdinal(rank[i]) : '');
    }
    const lead = st.filter((x, i) => rank[i] === 1);
    T.pill = lead.length > 1 ? TT('Tied') + ' ' + _bgSg(lead[0].result) : (String(lead[0].name || '').split(/\s+/)[0] + ' ' + _bgSg(lead[0].result));
    st.forEach((x, i) => {
      const hit = pByN[nm(x.name)]; const p = hit ? hit.p : { id: 'fq:' + nm(x.name), name: x.name };
      const L = hit ? bgQuotaLineFor(hit.g, hit.p) : null;
      const u = (done && fq.money) ? (Number(fq.money[nm(x.name)]) || 0) : null;
      T.rows.push({ t: 'fq', p: p, rk: (tie(i) ? 'T' : '') + rank[i], me: !!(mp && nm(mp.name) === nm(x.name)),
        sub: (Number(x.points) || 0) + ' ' + TT('pts') + ' · ' + TT('quota') + ' ' + ((Number(x.points) || 0) - (Number(x.result) || 0)) + (L && L.thru && L.thru < 18 ? ' · ' + TT('thru') + ' ' + L.thru : ''),
        res: Number(x.result) || 0, u: u });
    });
    if (done && (fq.pool || 0) > 0) { try { const how = bgPoolHowPaid((fq.perDay || [])[0]); if (how.length > 1) T.rows.push({ t: 'html', html: '<span class="bg-gt-muted">' + escapeHtml(how.slice(1, -1).join(' · ')) + '</span>' }); } catch (e) {} }
    return T;
  } catch (e) { return null; }
}
function bgOrdinal(n) { n = Number(n) || 0; const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
// a quota cross bet's details on its own tile (Tyler: "show the details here as well, don't make them go to the Event leaderboard")
function bgGtCrossQuotaRows(g, names) {
  const out = [];
  try {
    const F = bgFieldLive(g); const rows = F ? F.rows : [{ data: g }];
    const nm = s => normalizeNameSegment(String(s || ''));
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    (names || []).forEach(n => {
      let hit = null;
      rows.forEach(r => { const d = r && r.data ? r.data : r; ((d && d.players) || []).forEach(p => { if (!hit && p && p.name && (nm(p.name) === nm(n) || nm(String(p.name).split(/\s+/)[0]) === nm(n))) hit = { p: p, g: d }; }); });
      if (!hit) return;
      const L = bgQuotaLineFor(hit.g, hit.p); if (!L) return;
      out.push({ t: 'fq', p: hit.p, rk: '', me: false, sub: L.pts + ' ' + TT('pts') + ' · ' + TT('quota') + ' ' + L.quota + (L.thru && L.thru < 18 ? ' · ' + TT('thru') + ' ' + L.thru : ''), res: L.res, u: null });
    });
    out.sort((a, b) => b.res - a.res);
  } catch (e) {}
  return out;
}
function bgGtAll(g) {
  const M = bgGtModel(g); let a = [], b = []; try { a = bgGtUnitTiles(g, M); } catch (e) {} try { b = bgGtCrossTiles(g); } catch (e) {}
  let all = M.concat(a, b);
  try {
    if (g && g.t2 && g.t2.tournamentId) {
      const P = bgGtFieldQuotaTile(g);
      if (P) all = all.filter(T => !/^(grp:)?(u-)?quota(-\d+)?$/.test(String(T.key)));
      // pools first: the field Quota pool, then the event's field games (CTP, long putt, greenies, birdie bump, low net, skins)
      const isPool = T => !T.grp && !T.cross && /closest|ctp|long putt|long drive|greenie|birdie bump|low net|field skins|skins — whole field/i.test(String(T.name || ''));
      all.forEach(T => { if (isPool(T)) T.pool = true; });
      all = (P ? [P] : []).concat(all.filter(T => T.pool), all.filter(T => !T.pool));
    }
  } catch (e) {}
  return bgGtAddHoleTeams(g, all);
}
'''
CSS = r'''  /* v2170: field pool rows + my row */
  .bg-gt-fq { display: flex; align-items: center; gap: 8px; }
  .bg-gt-fq .bg-gt-rk { flex: 0 0 26px; text-align: center; font-weight: 800; color: var(--bg-text-muted); font-size: 14px; }
  .bg-gt-fq .bg-gt-fqn { flex: 1 1 auto; min-width: 0; }
  .bg-gt-fq .bg-gt-fqn b { display: block; font-weight: 800; font-size: 15px; overflow-wrap: break-word; line-height: 1.2; }
  .bg-gt-fq .bg-gt-fqn small { display: block; font-size: 12.5px; color: var(--bg-text-muted); font-weight: 600; margin-top: 1px; }
  .bg-gt-fq .bg-gt-fqr { flex: 0 0 auto; text-align: right; line-height: 1.1; }
  .bg-gt-fq .bg-gt-fqr b { display: block; font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .bg-gt-fq .bg-gt-fqr small { display: block; font-size: 11px; font-weight: 700; color: var(--bg-text-muted); text-transform: uppercase; letter-spacing: .03em; }
  .bg-gt-fq .up { color: var(--bg-success); } .bg-gt-fq .dn { color: var(--bg-danger-text, var(--danger-text)); }
  .bg-gt-fq.is-me { background: color-mix(in srgb, var(--bg-brand) 9%, transparent); border-radius: 10px; padding-left: 6px; padding-right: 6px; }
  #board-pools-card .bg-gt-h2 { margin-bottom: 8px; }
  #board-units-standings-card { display: none !important; }
'''
def patch(path):
    s = open(path, encoding='utf-8').read()
    # 1) JS: replace bgGtAll
    o = "function bgGtAll(g) { const M = bgGtModel(g); let a = [], b = []; try { a = bgGtUnitTiles(g, M); } catch (e) {} try { b = bgGtCrossTiles(g); } catch (e) {} return bgGtAddHoleTeams(g, M.concat(a, b)); }\n"
    assert s.count(o) == 1; s = s.replace(o, JS)
    # 2) fq row render
    o = "        else if (r.t === 'mu') h += bgGtMatchHtml(g, r, cols);   // v2158: two player bubbles"
    n = """        else if (r.t === 'fq') h += '<div class="bg-gt-line bg-gt-fq' + (r.me ? ' is-me' : '') + '">' + (r.rk ? '<span class="bg-gt-rk" data-noi18n>' + E(r.rk) + '</span>' : '')   // v2170: a field pool row
          + ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(r.p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[r.p.id] || null, false) : '')
          + '<span class="bg-gt-fqn"><b>' + E((typeof displayFull === 'function') ? displayFull(r.p) : r.p.name) + '</b><small data-noi18n>' + E(r.sub) + '</small></span>'
          + '<span class="bg-gt-fqr"><b class="' + (r.res > 0 ? 'up' : (r.res < 0 ? 'dn' : '')) + '" data-noi18n>' + E(_bgSg(r.res)) + '</b><small>' + E(TT('vs quota')) + '</small></span>'
          + (r.u != null ? '<span class="bg-gt-fqr"><b class="' + (r.u > 0.005 ? 'up' : (r.u < -0.005 ? 'dn' : '')) + '" data-noi18n>' + E(_bgSg(r.u)) + '</b><small>' + E(TT('Units')) + '</small></span>' : '') + '</div>';
""" + o
    assert s.count(o) == 1; s = s.replace(o, n)
    # 3) cross tiles: no "settles on the Event Leaderboard" footer; quota bets carry each player's line
    o = "    const seen = {}; const add = T => { let k = T.key; let n = 2; while (seen[k]) k = T.key + '-' + (n++); seen[k] = 1; T.key = k; T.ci = -1; T.grp = false; T.cross = true; T.rows.push(foot); out.push(T); };"
    n = "    const seen = {}; const add = T => { let k = T.key; let n = 2; while (seen[k]) k = T.key + '-' + (n++); seen[k] = 1; T.key = k; T.ci = -1; T.grp = false; T.cross = true; out.push(T); };   // v2170: the details are on the tile, no footer sending you to the Event Leaderboard"
    assert s.count(o) == 1; s = s.replace(o, n)
    o = "      add({ key: 'x-' + kd[0] + '-' + slug([n.aKey, n.bKey]), icon: bgGameIcon(kd[0]) || '🚩', name: kd[1] + ': ' + L.first(n.aKey, n.aFirst) + ' vs ' + L.first(n.bKey, n.bFirst), terms: terms(n, true), pill: rows.length > 1 ? '' : last, rows: unitRows([n.aKey, n.bKey], nassauNet(n), !n.settled, n.value).concat(rows."
    assert s.count(o) == 1
    s = s.replace(o, "      if (kd[0] === 'quota') { try { const _qr = bgGtCrossQuotaRows(g, [L.name ? L.name(n.aKey) : n.aKey, L.name ? L.name(n.bKey) : n.bKey]); if (_qr.length) rows.unshift.apply(rows, _qr); } catch (e) {} }   // v2170\n" + o.replace("pill: rows.length > 1 ? '' : last", "pill: rows.filter(r => r.t !== 'fq').length > 1 ? '' : last").replace("concat(rows.", "concat(rows.filter(r => r.t === 'fq'), rows.filter(r => r.t !== 'fq')."))
    # 4) Board: the pool tiles get their own card on top; game tiles carry the rest
    o = """    if (bl) { const h = (std || !g) ? '' : bgGtHtml(g, M, 'board'); if (force || bl._gtH !== h) { bl._gtH = h; bl.innerHTML = h; } bl.onclick = function (ev) { _bgGtClick('board', ev); }; }"""
    n = """    let MB = M, MP = [];
    try { if (g && g.t2 && g.t2.tournamentId) { MP = M.filter(T => T.pool); MB = M.filter(T => !T.pool); } } catch (e) { MB = M; MP = []; }   // v2170: pools on top of the Board
    try {
      const pc = document.getElementById('board-pools-card'), pl = document.getElementById('board-pool-tiles'), ep = document.getElementById('board-event-pots-card');
      if (pc && pl) { const hp = (std || !g || !MP.length) ? '' : bgGtHtml(g, MP, 'board'); pc.style.display = hp ? '' : 'none'; if (force || pl._gtH !== hp) { pl._gtH = hp; pl.innerHTML = hp; } pl.onclick = function (ev) { _bgGtClick('board', ev); }; if (ep) ep.classList.toggle('bg-hide-by-pools', !!hp); }
    } catch (e) {}
    if (bl) { const h = (std || !g) ? '' : bgGtHtml(g, MB, 'board'); if (force || bl._gtH !== h) { bl._gtH = h; bl.innerHTML = h; } bl.onclick = function (ev) { _bgGtClick('board', ev); }; }"""
    assert s.count(o) == 1; s = s.replace(o, n)
    # 5) markup: Board order
    o = """      <div class="card">
        <h2>Units standings</h2>
        <div id="money-board"></div>
      </div>

      <div class="card money-breakdown" id="money-breakdown" style="display:none;margin-top:0;padding-top:0;border-top:none"></div>
"""
    n = """      <!-- v2170 (Tyler 12/02): pools first (the field Quota pool with my line, then the event's field games), then the
           scorecard, then the side games / group bets / cross bets, Unit Totals, and the Per-game breakdown at the bottom.
           Units standings is gone (same figures as Unit Totals); its box stays in the page, hidden, for the painters. -->
      <div class="card" id="board-pools-card" style="display:none">
        <h2 class="bg-gt-h2"><span>Pools</span></h2>
        <div id="board-pool-tiles"></div>
      </div>

      <div class="card" id="board-units-standings-card">
        <h2>Units standings</h2>
        <div id="money-board"></div>
      </div>
"""
    assert s.count(o) == 1; s = s.replace(o, n)
    o = """      <!-- v1127: the housekeeping row, moved down from the top of the panel."""
    n = """      <div class="card money-breakdown" id="money-breakdown" style="display:none;margin-top:0;padding-top:0;border-top:none"></div>

""" + o
    assert s.count(o) == 1; s = s.replace(o, n)
    # 6) Score screen: Games above the Scorecard
    a = s.index('      <div id="score-tab-scorecard-section" style="margin-top:16px">')
    gs = s.index('      <!-- v2103 (Tyler): a tile for every game, under the scorecard. A GPS bubble lands on its tile. -->', a)
    ge = s.index('      </div>\n', s.index('<div id="score-games-section"', gs)) + len('      </div>\n')
    games = s[gs:ge].replace('<!-- v2103 (Tyler): a tile for every game, under the scorecard. A GPS bubble lands on its tile. -->', '<!-- v2103: a tile for every game. v2170 (Tyler 12/02): above the Scorecard now. A GPS bubble lands on its tile. -->').replace('id="score-games-section" style="display:none;margin-top:18px"', 'id="score-games-section" style="display:none;margin-top:16px"')
    s = s[:a] + games + '\n' + s[a:gs] + s[ge:]
    # 7) Score screen scorecard: the whole field in a tournament round
    o = """    const M = bgScStandModel(g);
    const code = String(g.code || '');"""
    n = """    let M = null; try { M = (!teamOnly && typeof bgScFieldModel === 'function') ? bgScFieldModel(g) : null; } catch (e) { M = null; }   // v2170: the whole field
    if (M) { D.mode = 'strokes'; D.tabs = []; D.bands = []; D.cap = ''; D.label = ''; } else M = bgScStandModel(g);
    const code = String(g.code || '');"""
    assert s.count(o) == 1; s = s.replace(o, n)
    o = "        if (cell) { if (state.viewOnlyMode) return; bgOpenHoleScoreEdit("
    n = "        if (cell) { if (state.viewOnlyMode || String(cell.dataset.ssPid || '').indexOf(':') >= 0) return; bgOpenHoleScoreEdit("   # v2170: another group's card is read-only
    assert s.count(o) == 1; s = s.replace(o, n)
    # 8) CSS
    o = "  /* v2168 (Tyler 12/02): field Quota on the Event Leaderboard as tiles */"
    assert s.count(o) == 1; s = s.replace(o, CSS + "  .bg-hide-by-pools { display: none !important; }\n" + o)
    s = s.replace('<!--BGVER=v2026.11.2169-->', '<!--BGVER=v2026.11.2170-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2169';", "const BG_BUILD = 'v2026.11.2170';", 1)
    assert 'BGVER=v2026.11.2170' in s and "BG_BUILD = 'v2026.11.2170'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
