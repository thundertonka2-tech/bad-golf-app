#!/usr/bin/env python3
"""v2445 (old rounds keep the units they were settled with) -- patch 02: the games whose rule changed in v2403-v2443.

Each change gets the v2352 treatment: a round settled before that build keeps the rule it was settled with (bgRuleOld, patch 01).
The old rule is the code of the build before each change, marked "v2445: left as played -- rule before vNNNN". No current rule changes.
  Marks (v2426 head to head)            Par 3 Greenie (v2422 3 putts read off the card, a winner logged after he left)
  High & Low (v2420 partner who left)   Hot Potato (v2422 a holder logged after he left)        Niners (v2423 "needs 3 players" row)
  Closest to the Pin pool (v2425)       6's (v2414 early finish counted by holes)               Pot of Gold (v2409 void carry reads 0)
  Scramble (v2419 won before a side left, v2437 3 v 3)   Umbrella (v2419 nine, v2443 dropped row)   Wolf (v2443 dropped row)
  one-team Shamble (v2438), one-team Team Quota (v2439) and one-team Scramble strokes (v2403)      team handicap on an "off the lowest" round (v2403)
Usage: python3 scripts/patch_v2445_oldrounds_02_games.py   (from the repo root)
"""
EDITS = [
 # ---- Marks, v2426 ----
 ("""    const tot = on.reduce((s, p) => s + hp[p.id], 0);
    on.forEach(p => { money[p.id] += (on.length * hp[p.id] - tot) * value; });
  }
  return { money, points, holePoints, headToHead: true };""",
  """    const tot = on.reduce((s, p) => s + hp[p.id], 0);
    if (_mkOld) { const avg = tot / on.length; on.forEach(p => { money[p.id] += (hp[p.id] - avg) * value; }); continue; }   /* v2445: left as played \u2014 rule before v2426 (against the hole's average) */
    on.forEach(p => { money[p.id] += (on.length * hp[p.id] - tot) * value; });
  }
  return { money, points, holePoints, headToHead: !_mkOld };""", "Marks: against the average"),
 ("""  const _useNetMK = (cfg.birdieBasis === 'net') && !!g.sis;   // net-or-gross birds per game (Tyler, Jul 2026)
  if (!g.marksData) g.marksData = {};""",
  """  const _useNetMK = (cfg.birdieBasis === 'net') && !!g.sis;   // net-or-gross birds per game (Tyler, Jul 2026)
  const _mkOld = bgRuleOld(g, 2426);
  if (!g.marksData) g.marksData = {};""", "Marks: the switch"),
 # ---- High & Low, v2419 / v2420 ----
 ("""  const _hlN = roundHoles(g) || 18, holeRows = [];   // v2419: a nine is done after nine holes""",
  """  const _hlOld = bgRuleOld(g, 2420), _hlN = bgRuleOld(g, 2419) ? 18 : (roundHoles(g) || 18), holeRows = [];   // v2419: a nine is done after nine holes""", "High & Low: the switch"),
 ("""  const _gone = (p, h) => { try { return bgLeftAfter(g, p.id) != null && !bgActiveOnHole(g, p.id, h + 1); } catch (e) { return false; } };
  const _ndbRaw = (p, h) => { const _pp = parFor(g, p.id, h); if (_pp == null) return null; return _pp + 2 + ((g.sis) ? strokesOnHole(effectiveHcp(p, g.hcpRules), siFor(g, p.id, h), _pp, g.hcpRules) : 0); };
  const _rawOf = (p, h) => { const v = (g.scores[p.id] && g.scores[p.id][h] != null) ? g.scores[p.id][h] : null; return v != null ? v : (_gone(p, h) ? _ndbRaw(p, h) : null); };""",
  """  const _gone = (p, h) => { if (_hlOld) return false;   /* v2445: left as played \u2014 rule before v2420 (the hole stops counting when a partner has left) */
    try { return bgLeftAfter(g, p.id) != null && !bgActiveOnHole(g, p.id, h + 1); } catch (e) { return false; } };
  const _ndbRaw = (p, h) => { const _pp = parFor(g, p.id, h); if (_pp == null) return null; return _pp + 2 + ((g.sis) ? strokesOnHole(effectiveHcp(p, g.hcpRules), siFor(g, p.id, h), _pp, g.hcpRules) : 0); };
  const _rawOf = (p, h) => { const v = (g.scores[p.id] && g.scores[p.id][h] != null) ? g.scores[p.id][h] : null; return v != null ? v : (_gone(p, h) ? _ndbRaw(p, h) : null); };""", "High & Low: a partner who left"),
 # ---- Par 3 Greenie, v2422 ----
 ("""    const winners = (Array.isArray(hd.winners) ? hd.winners : []).filter(id => partIds.has(id) && bgActiveOnHole(g, id, h));   // v2422: not after he left""",
  """    const winners = (Array.isArray(hd.winners) ? hd.winners : []).filter(id => partIds.has(id) && (bgRuleOld(g, 2422) || bgActiveOnHole(g, id, h)));   // v2422: not after he left   /* v2445: left as played \u2014 rule before v2422 */""", "Par 3 Greenie: winner after he left"),
 ("""  try { const d = (g.p3greenieData || {})[h] || {}; if (Array.isArray(d.threePutts) && d.threePutts.indexOf(id) >= 0) return true; const a = g.trackPutts""",
  """  try { const d = (g.p3greenieData || {})[h] || {}; if (Array.isArray(d.threePutts) && d.threePutts.indexOf(id) >= 0) return true; if (bgRuleOld(g, 2422)) return false;   /* v2445: left as played \u2014 rule before v2422 (only a tapped 3-putt) */
    const a = g.trackPutts""", "Par 3 Greenie: 3 putts off the card"),
 # ---- Hot Potato, v2422 ----
 ("""    const onHole = Array.isArray(e) ? e.filter(id => partIds.has(id) && bgActiveOnHole(g, id, h)) : [];   // v2422: not after he left""",
  """    const onHole = Array.isArray(e) ? e.filter(id => partIds.has(id) && (bgRuleOld(g, 2422) || bgActiveOnHole(g, id, h))) : [];   // v2422: not after he left   /* v2445: left as played \u2014 rule before v2422 */""", "Hot Potato"),
 # ---- Niners, v2423 ----
 ("""  if (participants.length !== 3) { if (participants.length) _bgDropBet('niners', 'Niners needs exactly 3 players'); return null; }""",
  """  if (participants.length !== 3) { if (participants.length && !bgRuleOld(g, 2423)) _bgDropBet('niners', 'Niners needs exactly 3 players'); return null; }   /* v2445: left as played \u2014 before v2423 it had no row */""", "Niners: dropped row"),
 # ---- Closest to the Pin pool, v2425 ----
 ("""      const _tw = bgPrizeTieIds(hd).filter(id => partIds.has(id) && bgActiveOnHole(g, id, Number(h)));   // v2425: not on a hole after he left""",
  """      const _tw = bgPrizeTieIds(hd).filter(id => partIds.has(id) && (bgRuleOld(g, 2425) || bgActiveOnHole(g, id, Number(h))));   // v2425: not on a hole after he left   /* v2445: left as played \u2014 rule before v2425 */""", "CTP pool: a win after he left"),
 ("""    const _stay = bgStayIds(g, participants.map(p => p.id), true), _elig = participants.filter(p => _stay.indexOf(p.id) >= 0);""",
  """    const _ctOld = bgRuleOld(g, 2425), _stay = _ctOld ? participants.map(p => p.id) : bgStayIds(g, participants.map(p => p.id), true), _elig = participants.filter(p => _stay.indexOf(p.id) >= 0);   /* v2445: left as played \u2014 rule before v2425 (who left could still win the pool) */""", "CTP pool: who can win"),
 ("""    const winners = _elig.filter(p => Math.abs((wins[p.id] || 0) - best) < 1e-9);""",
  """    const winners = _elig.filter(p => _ctOld ? (wins[p.id] || 0) === best : Math.abs((wins[p.id] || 0) - best) < 1e-9);""", "CTP pool: the tie test"),
 # ---- 6's, v2414 ----
 ("""    if (!complete && g.finishedAt && played > 0) complete = true;   // v2414: counted by holes, not by strokes (net best balls can add up to 0)""",
  """    if (!complete && g.finishedAt && (bgRuleOld(g, 2414) ? (aScore > 0 || bScore > 0) : played > 0)) complete = true;   // v2414: counted by holes, not by strokes (net best balls can add up to 0)   /* v2445: left as played \u2014 rule before v2414 */""", "6's: early finish"),
 # ---- Scramble, v2419 / v2437 ----
 ("""  if (teamA.length !== teamB.length || teamA.length < 2 || teamA.length > 3) return _bgDropBet('scramble',""",
  """  if (teamA.length !== teamB.length || teamA.length < 2 || teamA.length > (bgRuleOld(g, 2437) ? 2 : 3)) return _bgDropBet('scramble',""", "Scramble: 2 v 2 only before v2437"),
 ("""    if (allComplete && _scLeftSide && Math.abs(aHolesWon - bHolesWon) > _bgPlaySeqOr(g, _scNH)""",
  """    if (!bgRuleOld(g, 2419) && allComplete && _scLeftSide && Math.abs(aHolesWon - bHolesWon) > _bgPlaySeqOr(g, _scNH)""", "Scramble: a side that left"),
 # ---- one-team Shamble, v2438 ----
 ("""    if (vals.length < balls) {
      const out = team.filter(p => !(g.scores[p.id] && g.scores[p.id][h] != null));""",
  """    if (vals.length < balls && !bgRuleOld(g, 2438)) {   /* v2445: left as played \u2014 before v2438 the balls that were in counted */
      const out = team.filter(p => !(g.scores[p.id] && g.scores[p.id][h] != null));""", "one-team Shamble"),
 # ---- one-team Team Quota, v2439 ----
 ("""      if (bgLeftAfter(g, p.id) != null) { const of = g._bgEarly ? (g._bgEarly.n || 18) : (roundHoles(g) || 18), sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < 18; i++) if (sc[i] != null) n++; if (n < of) q = Math.round(F * n / of); }
      else if (!g._bgEarly && bgMissedBeforeJoin(g, p.id) > 0) q = _bgQuotaTargetPlayed(g, cfg, p);
    } catch (e) { q = F; }
    quotas[p.id] = q; result[p.id] = points[p.id] - q;""",
  """      if (bgRuleOld(g, 2439)) q = F;   /* v2445: left as played \u2014 rule before v2439 (the whole quota) */
      else if (bgLeftAfter(g, p.id) != null) { const of = g._bgEarly ? (g._bgEarly.n || 18) : (roundHoles(g) || 18), sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < 18; i++) if (sc[i] != null) n++; if (n < of) q = Math.round(F * n / of); }
      else if (!g._bgEarly && bgMissedBeforeJoin(g, p.id) > 0) q = _bgQuotaTargetPlayed(g, cfg, p);
    } catch (e) { q = F; }
    quotas[p.id] = q; result[p.id] = points[p.id] - q;""", "one-team Team Quota"),
 # ---- Umbrella, v2419 / v2443 ----
 ("""  if (cfg.teamA.length !== 2 || cfg.teamB.length !== 2) return _bgDropBet('umbrella', 'uneven teams \u2014 a player was probably removed mid-round');   // v2443""",
  """  if (cfg.teamA.length !== 2 || cfg.teamB.length !== 2) return bgRuleOld(g, 2443) ? null : _bgDropBet('umbrella', 'uneven teams \u2014 a player was probably removed mid-round');   // v2443""", "Umbrella: dropped row"),
 ("""  const holeRows = [], _umN = roundHoles(g) || 18;   // v2419: a nine is done after nine holes""",
  """  const holeRows = [], _umN = bgRuleOld(g, 2419) ? 18 : (roundHoles(g) || 18);   // v2419: a nine is done after nine holes""", "Umbrella: a nine"),
 # ---- Pot of Gold, v2409 ----
 ("""          carry = 0;   // v2409: it is void, so the round no longer reads "10 carrying\"""",
  """          if (!bgRuleOld(g, 2409)) carry = 0;   // v2409: it is void, so the round no longer reads "10 carrying\"""", "Pot of Gold: void carry"),
 # ---- team handicap, v2403 ----
 ("""    if (r.basis === 'lowest' && !r.noHandicaps && p && p.playsGross !== true) {
      if (p.index != null && isFinite(Number(p.index)) && !(g.t2 && g.t2.tournamentId)) return _t2CourseHcpAtLaunch(""",
  """    if (r.basis === 'lowest' && !r.noHandicaps && p && p.playsGross !== true && !bgRuleOld(g, 2403)) {   /* v2445: left as played \u2014 before v2403 the team allowance came off the handicap less the low man */
      if (p.index != null && isFinite(Number(p.index)) && !(g.t2 && g.t2.tournamentId)) return _t2CourseHcpAtLaunch(""", "team handicap off the lowest"),
 # ---- one-team Scramble, v2403 (strokes for a team on its own) ----
 ("""  const holeResults = [], _st = bgScrStrokes(g, cfg);""",
  """  const holeResults = [], _st = bgRuleOld(g, 2403) ? { on: false, a: 0, b: 0 } : bgScrStrokes(g, cfg);   /* v2445: left as played \u2014 before v2403 a team on its own had no strokes */""", "one-team Scramble"),
 # ---- Wolf, v2443 dropped row ----
 ("""  if (participants.length < 3) { if (participants.length) _bgDropBet('wolf', 'Wolf needs 3 or more players'); return null; }""",
  """  if (participants.length < 3) { if (participants.length && !bgRuleOld(g, 2443)) _bgDropBet('wolf', 'Wolf needs 3 or more players'); return null; }""", "Wolf: dropped row"),
]
MARK = "const _mkOld = bgRuleOld(g, 2426);"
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
