#!/usr/bin/env python3
"""v2182 Tyler decision Q4 (games2): the texted standings get one line per $0 game under the units, e.g.
"Quota: Kevin won (by 6) · no stakes" -- every $0 game, group and cross.
  bgZeroGameTextLines(g): every game on a round whose stakes are all 0 (its own games + its group bets; an event's own
    field games settle on the Event Leaderboard and are skipped). The result comes from the Board's own $0 scoreboard
    (bgGtZeroResult / the Low Net standings) where there is one, Quota from points vs quota, and every other game by
    replaying it for 1 unit on a copy of the card and naming who comes out on top ("won" / "Tied"). Display only.
  bgZeroCrossTextLines(t, rows): every 0-unit cross bet in the event (Match, Nassau, Stroke, Quota), from the event engine.
Both texts (plain round, whole event) add the lines after the transfers, before the link.
Usage: python3 03_q4_zero_games_in_text.py <repo root>
"""
import sys, os
root = sys.argv[1]
HELPERS = r"""// ===== v2182 Tyler decision Q4: $0 games in the texted standings =====================================
// One line per game played for nothing, under the units: "Quota: Kevin won (by 6) · no stakes".
var _BG_ZT_NAMES = { skins: 'Skins', nassau: 'Nassau', match: 'Match play', stroke: 'Stroke play', banker: 'Banker', vegas: 'Vegas', dvegas: 'Dynamic Vegas', sixes: "6's", splixSixes: "Splix 6's", niners: 'Niners', highLow: 'High & Low', animals: 'Animals', marks: 'Marks', hotPotato: 'Hot Potato', stableford: 'Stableford', bingoBangoBongo: 'Bingo Bango Bongo', wolf: 'Wolf', hammer: 'Hammer', teamMatch: 'Team match', teamLowball: 'Team low ball', shamble: 'Shamble', comboScore: 'Combo Score', quota: 'Quota', teamQuota: 'Team Quota', p3greenie: 'Par 3 Greenie', ctp: 'Closest to Pin', longPutt: 'Long Putt', longDrive: 'Long Drive', lowNetPool: 'Low Net Pool', elevens: "11's", teamElevens: "Team 11's", girPool: 'GIR Pool', puttsPool: 'Fewest Putts Pool', junk: 'Junk', birdiePool: 'Birdie Bump', ryderCup: 'Ryder Cup', scramble: 'Scramble', umbrella: 'Umbrella', potofgold: 'Pot of Gold' };
var _BG_ZT_STAKE = ['value', 'buyin', 'defaultBet', 'bfValue', 'birdie', 'eagle', 'hio', 'base'];
// games that only have a result once something is logged (no "Tied" when nothing happened)
var _BG_ZT_LOGGED = { ctp: 1, longPutt: 1, longDrive: 1, p3greenie: 1, junk: 1, birdiePool: 1, animals: 1, marks: 1, bingoBangoBongo: 1, hotPotato: 1 };
// null = no stake field we know of (never listed); otherwise the total stake (0 = a $0 game)
function _bgZtStake(k, cfg) {
  let seen = false, sum = 0;
  const add = v => { const n = (typeof v === 'number') ? v : ((typeof v === 'string' && v.trim() !== '') ? Number(v) : NaN); if (isFinite(n)) { seen = true; sum += Math.abs(n); } };
  try {
    if (k === 'junk') { Object.keys(cfg).forEach(x => { if (typeof cfg[x] === 'number') add(cfg[x]); }); return seen ? sum : null; }
    _BG_ZT_STAKE.forEach(x => { if (cfg[x] != null) add(cfg[x]); });
    if (Array.isArray(cfg.values)) cfg.values.forEach(add);
    if (Array.isArray(cfg.instances)) cfg.instances.forEach(i => { if (i && i.value != null) add(i.value); });
  } catch (e) { return null; }
  return seen ? sum : null;
}
// the same game for 1 unit, so the engine says who came out on top
function _bgZtVirtual(k, cfg) {
  const c = JSON.parse(JSON.stringify(cfg));
  if (k === 'junk') { Object.keys(c).forEach(x => { if (typeof c[x] === 'number' && c[x] === 0) c[x] = 1; }); return c; }
  _BG_ZT_STAKE.forEach(x => { if (c[x] != null && !(Number(c[x]) > 0)) c[x] = 1; });
  if (Array.isArray(c.values)) c.values = c.values.map(() => 1);
  if (Array.isArray(c.instances)) c.instances.forEach(i => { if (i) i.value = 1; });
  return c;
}
function _bgZtResult(g, k, cfg, grp, agAll) {
  const TT = (typeof bgT === 'function') ? bgT : (x => x);
  const fn = p => (typeof displayFirst === 'function') ? displayFirst(p, g.players) : p.name;
  let done = !!g.finishedAt; try { if (!done && typeof allHolesScored === 'function') done = !!allHolesScored(g); } catch (e) {}
  // 1) the Board's own $0 scoreboard (Hammer, Niners, High & Low, Marks, Hot Potato, Birdie Bump, the pools, Long Drive/Putt)
  try {
    const T = { rows: [], pill: '' }; let ag = agAll || null; if (!ag) { try { ag = computeAllGameMoney(g); } catch (e) {} }
    if (k === 'lowNetPool' && typeof bgGtLowNetRows === 'function' && bgGtLowNetRows(g, T, grp) && T.pill) return T.pill;
    const T2 = { rows: [], pill: '' };
    if (typeof bgGtZeroResult === 'function' && bgGtZeroResult(g, k, grp, ag, T2) && T2.pill) return T2.pill;
  } catch (e) {}
  // 2) Quota: points against quota, like the Quota tiles
  if (k === 'quota') {
    try {
      const ids = (Array.isArray(cfg.participants) && cfg.participants.length) ? cfg.participants : g.players.map(p => p.id);
      const L = g.players.filter(p => p && ids.indexOf(p.id) >= 0).map(p => ({ p: p, l: bgQuotaLineFor(g, p) })).filter(x => x.l && x.l.thru).sort((a, b) => b.l.res - a.l.res);
      if (L.length < 2) return '';
      const lead = L.filter(x => x.l.res === L[0].l.res);
      if (lead.length > 1) return done ? TT('Tied') : TT('All square');
      return fn(L[0].p) + ' ' + (done ? TT('won') : TT('leads')) + ' (' + TT('by') + ' ' + Math.abs(L[0].l.res - L[1].l.res) + ')';
    } catch (e) { return ''; }
  }
  // 3) everything else: replay the game for 1 unit on a copy of the card -- whoever comes out on top won it
  try {
    const v = JSON.parse(JSON.stringify(g));
    delete v.t2; delete v.lg; v.groupGames = {}; v.games = {}; v.games[k] = _bgZtVirtual(k, cfg);
    const ag = computeAllGameMoney(v); const tot = {};
    ((ag && ag.byGame) || []).forEach(b => { if (!b || b.dropped) return; Object.keys(b.money || {}).forEach(id => { tot[id] = (tot[id] || 0) + (Number(b.money[id]) || 0); }); });
    const ps = g.players.filter(p => p && tot[p.id] != null);
    const top = ps.reduce((a, p) => Math.max(a, tot[p.id]), -Infinity);
    const hasRes = !!(ag && ag.results && Object.keys(ag.results).some(x => ag.results[x]));   // a halved game moves nothing but still has a result
    if (!(top > 0.005)) {
      if (_BG_ZT_LOGGED[k] || (!ps.length && !hasRes)) return '';
      const any = g.players.some(p => ((g.scores && g.scores[p.id]) || []).some(s => s != null && s !== ''));
      return any ? (done ? TT('Tied') : TT('All square')) : '';
    }
    const W = ps.filter(p => Math.abs(tot[p.id] - top) < 0.005);
    return W.map(fn).join(' & ') + ' ' + (done ? TT('won') : TT('leads'));
  } catch (e) { return ''; }
}
function bgZeroGameTextLines(g) {
  const out = [];
  try {
    if (!g || !Array.isArray(g.players) || g.players.length < 2) return out;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const isEv = !!(g.t2 && g.t2.tournamentId);
    let owned = null; if (isEv) { try { owned = _t2OwnedGameKeys(g); } catch (e) { owned = null; } }
    let agAll; const agOf = () => { if (agAll === undefined) { try { agAll = computeAllGameMoney(g); } catch (e) { agAll = null; } } return agAll; };   // once per card
    [[g.games, false], [g.groupGames, true]].forEach(([bag, grp]) => {
      if (!bag || typeof bag !== 'object') return;
      Object.keys(bag).forEach(k => {
        try {
          let cfg = bag[k]; const nm = _BG_ZT_NAMES[k];
          if (!nm || !cfg || typeof cfg !== 'object' || cfg.fieldOnly || cfg._t2field) return;
          if (!grp && isEv && (!owned || owned.has(k))) return;   // the event's own games settle on the Event Leaderboard
          if ((k === 'nassau' || k === 'match') && typeof _nassauInstCross === 'function') {   // a cross bet gets its own line from the event engine
            const ins = (Array.isArray(cfg.instances) && cfg.instances.length) ? cfg.instances : [cfg];
            const local = ins.filter(i => i && !_nassauInstCross(g, i)); if (!local.length) return;
            if (local.length !== ins.length) cfg = Object.assign({}, local[0], { instances: local });
          }
          const st = _bgZtStake(k, cfg); if (st == null || st > 0) return;
          const res = _bgZtResult(g, k, cfg, grp, agOf()); if (!res) return;
          let label = TT(nm);
          const ids = (Array.isArray(cfg.participants) && cfg.participants.length) ? cfg.participants
            : ((Array.isArray(cfg.instances) && cfg.instances.length === 1 && Array.isArray(cfg.instances[0].participants)) ? cfg.instances[0].participants : null);
          if (ids && ids.length === 2 && g.players.length > 2) {
            const ps = ids.map(id => g.players.find(p => p && p.id === id)).filter(Boolean);
            if (ps.length === 2) label += ' (' + ps.map(p => displayFirst(p, g.players)).join(' vs ') + ')';
          }
          const line = label + ': ' + res + ' · ' + TT('no stakes');
          if (out.indexOf(line) < 0) out.push(line);
        } catch (e) {}
      });
    });
  } catch (e) {}
  return out;
}
function bgZeroCrossTextLines(t, rows) {
  const out = [];
  try {
    if (!t || !Array.isArray(rows) || typeof _t2CrossCompute !== 'function') return out;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const X = _t2CrossCompute(t, rows); const L = _t2CrossLabels(rows); if (!X) return out;
    const zero = x => !(Number(x && x.value) > 0);
    const push = s => { if (s && out.indexOf(s) < 0) out.push(s); };
    const kd = x => x.xkind === 'quota' ? 'Quota' : (x.xkind === 'stroke' ? 'Stroke play' : 'Nassau');
    (X.matches || []).filter(zero).forEach(m => { try { push(TT('Match') + ' (' + L.first(m.aKey, m.aFirst) + ' vs ' + L.first(m.bKey, m.bFirst) + '): ' + _t2CrossMatchLine(m, L) + ' · ' + TT('no stakes')); } catch (e) {} });
    (X.nassaus || []).filter(zero).forEach(n => { try {
      const segs = (n.segments || []).map(s => ({ k: s.name, v: _t2CrossSegLine(s, n, L).text }));
      const res = !segs.length ? TT('Not started') : (segs.length === 1 ? segs[0].v : segs.map(s => s.k + ' ' + s.v).join(', '));
      push(TT(kd(n)) + ' (' + L.first(n.aKey, n.aFirst) + ' vs ' + L.first(n.bKey, n.bFirst) + '): ' + res + ' · ' + TT('no stakes'));
    } catch (e) {} });
    (X.nassauGroups || []).filter(zero).forEach(G => { try {
      const segs = (G.segments || []).map(s => ({ k: s.name, v: _t2CrossGroupSegLine(s, G, L).text }));
      const res = !segs.length ? TT('Not started') : (segs.length === 1 ? segs[0].v : segs.map(s => s.k + ' ' + s.v).join(', '));
      push(TT(kd(G)) + ' (' + (G.keys || []).map(k => L.first(k)).join(', ') + '): ' + res + ' · ' + TT('no stakes'));
    } catch (e) {} });
  } catch (e) {}
  return out;
}
// Plain round, name · date, nets, who pays whom, link."""
EDITS = [
 ("// Plain (non-tournament) round: name · date, nets, who pays whom, link.", HELPERS.replace("// Plain round, name · date, nets, who pays whom, link.", "// Plain (non-tournament) round: name · date, nets, who pays whom, link.")),
 ("""  (await _settleUpLinesFor(settlements, nm, id => g.players.find(pp => pp.id === id))).forEach(l => lines.push(l));
  const link = await bgRoundShareLink(g);""",
  """  (await _settleUpLinesFor(settlements, nm, id => g.players.find(pp => pp.id === id))).forEach(l => lines.push(l));
  try { const _zl = bgZeroGameTextLines(g); if (_zl.length) { lines.push(''); _zl.forEach(l => lines.push(l)); } } catch (e) {}   // v2182 Tyler decision Q4: every $0 game's result under the units
  const link = await bgRoundShareLink(g);"""),
 ("""  (await _settleUpLinesFor(settlements, nm, findPlayer)).forEach(l => lines.push(l));
  try {
    const link = await bgT2EnsureWebLink(t);""",
  """  (await _settleUpLinesFor(settlements, nm, findPlayer)).forEach(l => lines.push(l));
  // v2182 Tyler decision Q4: every $0 game in the event -- each group's own games and group bets, then the cross bets
  try {
    let _raw = null; try { _raw = await loadTourneyRawRounds(t); } catch (e) { _raw = null; }
    const _cur = (typeof state !== 'undefined' && state && state.game) ? state.game : null;
    const _rows = (Array.isArray(_raw) ? _raw : []).map(r => { const d = r && r.data ? r.data : r; return (_cur && d && d.code && d.code === _cur.code) ? { data: _cur } : r; });
    const _zl = [];
    _rows.forEach(r => { const d = r && r.data ? r.data : r; if (d && Array.isArray(d.players)) bgZeroGameTextLines(d).forEach(l => { if (_zl.indexOf(l) < 0) _zl.push(l); }); });
    bgZeroCrossTextLines(t, _rows).forEach(l => { if (_zl.indexOf(l) < 0) _zl.push(l); });
    if (_zl.length) { lines.push(''); _zl.forEach(l => lines.push(l)); }
  } catch (e) {}
  try {
    const link = await bgT2EnsureWebLink(t);"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
