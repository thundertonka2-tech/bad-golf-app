#!/usr/bin/env python3
"""v2445 (old rounds keep the units they were settled with) -- patch 03: Wolf, Banker and Hammer.

  Wolf    v2408 changed whose turn it is when a player leaves or joins late (the turn carries on in order) and stopped counting a bad
          partner pick. A round settled before keeps the turn of its day: the players on the hole, by the hole's place in the round.
  Banker  v2407 lets closest-to-the-pin take the bank even on a hole where the loser picks. Before, a logged pick came first.
  Hammer  (every player for himself) v2407 made a fold cost what the hole was worth when he folded; v2408 made each carried hole its
          own pot. Before: one carried total, a fold paid the hole's final value plus the carry. The old loop is kept whole.
Usage: python3 scripts/patch_v2445_oldrounds_03_wolf_banker_hammer.py   (from the repo root)
"""
EDITS = [
 # ---- Wolf ----
 ("""    const parts = wolfHoleParticipants(g, hole);
    if (!parts || parts.length < 3) return null;
    const hd = g.wolfData && g.wolfData.holes && g.wolfData.holes[hole];""",
  """    const parts = wolfHoleParticipants(g, hole);
    if (!parts || parts.length < 3) return null;
    if (bgRuleOld(g, 2408)) return parts[_bgPlayPos(g, hole) % parts.length] || null;   /* v2445: left as played \u2014 rule before v2408 */
    const hd = g.wolfData && g.wolfData.holes && g.wolfData.holes[hole];""", "Wolf: whose turn"),
 ("""    if (!captain || !_bgWolfPickOk(_wG, h + 1, captain)) continue;""",
  """    if (!captain || (!_wOld && !_bgWolfPickOk(_wG, h + 1, captain))) continue;   /* v2445: left as played \u2014 before v2408 a pick was taken as logged */""", "Wolf: the pick"),
 ("""  const _wParts0 = participants, _wG = Object.assign({}, g, { _noGroupGames: true }), _wTurns = _bgWolfTurns(_wG);""",
  """  const _wParts0 = participants, _wG = Object.assign({}, g, { _noGroupGames: true }), _wOld = bgRuleOld(g, 2408), _wTurns = _wOld ? {} : _bgWolfTurns(_wG);""", "Wolf: the switch"),
 ("""  holeResults.sort((x, y) => _bgPlayPos(g, x.hole) - _bgPlayPos(g, y.hole));   // v2408""",
  """  if (!_wOld) holeResults.sort((x, y) => _bgPlayPos(g, x.hole) - _bgPlayPos(g, y.hole));   // v2408""", "Wolf: hole order"),
 # ---- Banker ----
 ("""  const _ctpB = bgBankerCtpDue(g, hole, participants); if (_ctpB) return _ctpB;   // v2219 / v2407: only that one hole; the rotation resumes after""",
  """  const _bkOld = bgRuleOld(g, 2407), _ctpB = _bkOld ? null : bgBankerCtpDue(g, hole, participants); if (_ctpB) return _ctpB;   // v2219 / v2407: only that one hole; the rotation resumes after""", "Banker: the switch"),
 ("""  // v2017 (Banker full QA A1): the rotation is a TURN, walked in play order - see _bgBankerTurns.
  const _t = _bgBankerTurns(g, cfg)[hole];""",
  """  if (_bkOld) { const _c = bgBankerCtpDue(g, hole, participants); if (_c) return _c; }   /* v2445: left as played \u2014 before v2407 a logged pick came before closest to the pin */
  // v2017 (Banker full QA A1): the rotation is a TURN, walked in play order - see _bgBankerTurns.
  const _t = _bgBankerTurns(g, cfg)[hole];""", "Banker: closest to the pin after the pick"),
 # ---- Hammer ----
 ("""  if (players.length < 2) return null;
  const money = {}; (g.players || []).forEach(p => money[p.id] = 0);   // v1998
  const holeResults = [];
  /* v2408 (Tyler 12/25: "he should be done once he has paid")""",
  """  if (players.length < 2) return null;
  if (bgRuleOld(g, 2408)) return _bgHammerSoloOld(g, cfg, players, base, netFor, roundHoles);
  const money = {}; (g.players || []).forEach(p => money[p.id] = 0);   // v1998
  const holeResults = [];
  /* v2408 (Tyler 12/25: "he should be done once he has paid")""", "Hammer: the switch"),
 ("""function calcHammer(g) {
  if (!g || !g.games || !g.games.hammer) return null;""",
  """/* v2445: left as played \u2014 rule before v2408. Hammer, every player for himself, as the builds up to v2407 settled it: one carried total for the table; a fold
   pays the hole's value plus the carry to whoever is still in (v2407 only: the value when he folded, hd.foldAt). The loop is that build's, with the
   per-hole fields the screens read (carryIn, delta). */
function _bgHammerSoloOld(g, cfg, players, base, netFor, nH) {
  const money = {}; (g.players || []).forEach(p => money[p.id] = 0);
  const holeResults = [], foldAtOn = !bgRuleOld(g, 2407);
  let carry = 0; const carryIn = {}, carryFor = {};
  const _hiSeq = _bgPlaySeqOr(g, nH);
  for (let _hiK = 0; _hiK < _hiSeq.length; _hiK++) {
    const h = _hiSeq[_hiK]; carryIn[h] = carry; carryFor[h] = {}; players.forEach(p => { carryFor[h][p.id] = carry; });
    const hd = (g.hammerData && g.hammerData.holes && g.hammerData.holes[h]) || null;
    const stake = (hd && hd.stake) ? hd.stake : 1;
    const _pidSet = new Set(players.map(p => p.id));
    const foldedIds = new Set(((hd && Array.isArray(hd.folded)) ? hd.folded : []).filter(id => _pidSet.has(id)));
    const active = bgHoleParts(g, players, h).filter(p => !foldedIds.has(p.id));
    const amt = base * (stake + carry), carry0 = carry, delta = {}, pay = (id, v) => { money[id] = (money[id] || 0) + v; delta[id] = (delta[id] || 0) + v; }; let foldSum = 0;
    const foldVal = id => { const f = foldAtOn && hd && hd.foldAt && Number(hd.foldAt[id]); return base * ((f || stake) + carry0); };
    if (foldedIds.size && active.length) {
      foldedIds.forEach(fid => { const v = foldVal(fid); foldSum += v; pay(fid, -v); });
      active.forEach(p => pay(p.id, foldSum / active.length));
    }
    if (!active.length) { holeResults.push({ hole: h, winner: null, allOut: true, amt: 0, stake: stake, carryOut: carry, folded: Array.from(foldedIds) }); continue; }
    if (active.length === 1) {
      carry = 0;
      holeResults.push({ hole: h, winner: displayFirst(active[0]), winnerIds: [active[0].id], amt: foldSum, stake: stake, carryIn: carry0, carryOut: 0, delta: delta, folded: Array.from(foldedIds) });
      continue;
    }
    let best = null, bestIds = [], _hiBlank = false;
    active.forEach(p => {
      const n = netFor(p.id, h);
      if (n == null) { _hiBlank = true; return; }
      if (best == null || n < best) { best = n; bestIds = [p.id]; }
      else if (n === best) { bestIds.push(p.id); }
    });
    if (best == null || _hiBlank) continue;
    if (bestIds.length > 1) {
      if (cfg.carry) carry += stake;
      holeResults.push({ hole: h, winner: null, amt: 0, stake: stake, carryOut: carry, delta: delta, folded: Array.from(foldedIds) });
      continue;
    }
    carry = 0;
    const winnerId = bestIds[0];
    const others = active.filter(p => p.id !== winnerId);
    others.forEach(p => pay(p.id, -amt));
    pay(winnerId, amt * others.length);
    const wp = players.find(p => p.id === winnerId);
    holeResults.push({ hole: h, winner: wp ? displayFirst(wp) : '?', winnerIds: [winnerId], amt: amt * others.length, stake: stake, carryIn: carry0, carryOut: 0, delta: delta, folded: Array.from(foldedIds) });
  }
  return { money: money, holeResults: holeResults, carryIn: carryIn, carryFor: carryFor };
}
function calcHammer(g) {
  if (!g || !g.games || !g.games.hammer) return null;""", "Hammer: the loop of the builds before v2408"),
]
MARK = "function _bgHammerSoloOld(g, cfg, players, base, netFor, nH) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    assert 'function bgRuleOld(g, n) {' in src, (f, 'run patch 01 first')
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
