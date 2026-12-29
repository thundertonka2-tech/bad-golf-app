#!/usr/bin/env python3
"""v2471 (Tyler 12/29, a Rats v Coach trip: "Day 4 stroke play, Day 5 Shamble"): a two-team tourney could not play a Shamble for a point (Shamble was only a pool of whole foursomes), and Stroke play
read "Not a match day". Both are now match types: Shamble 2 v 2 (best drive, own ball, the better net ball counts, lower total wins the point); Stroke play 1 v 1 (lower net wins, as those days already scored).
Safe to run twice."""
import re
R = [
 ("['elevens2',\"Team 11's (2v2)\"],", "['elevens2',\"Team 11's (2v2)\"],['shamble','Shamble (2v2)'],"),
 ("    if (two('scramble')) return 'scramble';\n    if (two('teamMatch')", "    if (two('scramble')) return 'scramble';\n    if (two('shamble')) return 'shamble';   // v2471\n    if (two('teamMatch')"),
 ("&& !_fk.some(k => games[k])) { _bgMtBase = games;", "&& !_fk.some(k => games[k] && !(k === 'shamble' && games[k].teamMode === '4man'))) { _bgMtBase = games;"),
 ("      } else if (fmt === 'elevens2') {\n", "      } else if (fmt === 'shamble') {\n        games.shamble = { value: 0, net: true, balls: 1, hcpPct: 50, minDrives: 0, teamA: Aids, teamB: Bids, teamAKey: _kA, teamBKey: _kB };   // v2471\n      } else if (fmt === 'elevens2') {\n"),
 ("elevens2: ['teamElevens'], stableford: ['stableford']", "elevens2: ['teamElevens'], shamble: ['shamble'], stableford: ['stableford']"),
 ("    if (games.comboScore && games.comboScore.teamMode !== '4man' && typeof calcComboScore === 'function') {\n      const r = calcComboScore(g); const rr = r && r.result;\n",
  """    if (games.shamble && games.shamble.teamMode !== '4man' && (games.shamble.teamB || []).length) {   // v2471
      const c = games.shamble, r = calcShamble(g), rr = r && r.result;
      if (rr && rr.played > 0) { const dec = !!(rr.complete || finished); push(sw(c, _sideLeft(c, split(rr.aTotal < rr.bTotal, rr.bTotal < rr.aTotal))), dec, 'Shamble ' + (dec ? 'final ' : 'thru ' + rr.played + ' \\u00b7 ') + rr.aTotal + '\\u2013' + rr.bTotal, 'shamble', _pidsOfIds((c.teamA || []).concat(c.teamB || [])), _cupX(c, 'shamble', rr.aTotal < rr.bTotal ? 'a' : (rr.bTotal < rr.aTotal ? 'b' : ''))); }
    }
    if (games.comboScore && games.comboScore.teamMode !== '4man' && typeof calcComboScore === 'function') {
      const r = calcComboScore(g); const rr = r && r.result;
"""),
 ("const _h2h = ['teamMatch', 'teamLowball', 'comboScore', 'scramble', 'teamQuota'].some(", "const _h2h = ['teamMatch', 'teamLowball', 'comboScore', 'scramble', 'shamble', 'teamQuota'].some("),
 ("|| fmt === 'elevens2') && A.length > 1", "|| fmt === 'elevens2' || fmt === 'shamble') && A.length > 1"),
 ("|| fmt === 'elevens2' || fmt === 'stableford' || fmt === 'teamstableford');", "|| fmt === 'elevens2' || fmt === 'shamble' || fmt === 'stableford' || fmt === 'teamstableford');"),
 ("  ['teamstableford', '2v2 Stableford', '2 v 2 \\u00b7 partners add their Stableford points']   // v2311\n];",
  "  ['teamstableford', '2v2 Stableford', '2 v 2 \\u00b7 partners add their Stableford points'],   // v2311\n  ['shamble', 'Shamble', '2 v 2 \\u00b7 play the better drive, then your own ball; the better net ball counts'],   // v2471\n  ['stroke', 'Stroke play', '1 v 1 \\u00b7 lower net score wins, two matches share a group']   // v2471\n];"),
 ("elevens2: 'teamElevens', teamstableford: 'stableford' };", "elevens2: 'teamElevens', teamstableford: 'stableford', shamble: 'shamble' };"),
 ("return (fmt === 'singles' || fmt === 'stableford') ? 1 : 2; }", "return (fmt === 'singles' || fmt === 'stableford' || fmt === 'stroke') ? 1 : 2; }"),
 ("    if (BG_MT_KEYS.indexOf(nf) < 0) return true;\n", "    if (BG_MT_KEYS.indexOf(nf) < 0 || nf === 'stroke') return true;   // v2471: a Stroke pool in Games is still only a pool\n"),
 ("['match', 'teamMatch', 'ryderCup', 'scramble', 'teamQuota'].forEach(g => { if (g !== keep && dg[g]", "['match', 'teamMatch', 'ryderCup', 'scramble', 'teamQuota', 'shamble'].forEach(g => { if (g !== keep && dg[g]"),
 ("elevens2: \"2v2 Team 11's\", quota: 'Quota', stroke:", "elevens2: \"2v2 Team 11's\", shamble: '2v2 Shamble', quota: 'Quota', stroke:"),
 ("!/^(teamquota|stroke|vegas2|elevens2|quota|", "!/^(teamquota|stroke|shamble|vegas2|elevens2|quota|"),
 ("/^(?:Scramble|Team match|Ryder Cup|Combo Score|Low ball) (?:final", "/^(?:Scramble|Team match|Ryder Cup|Combo Score|Low ball|Shamble) (?:final"),
 ("lbl.replace(/^(Scramble|Team match|Team quota|Low ball|Ryder Cup|Combo Score) (final )?/i", "lbl.replace(/^(Scramble|Team match|Team quota|Low ball|Ryder Cup|Combo Score|Shamble) (final )?/i"),
 ("const BG_CUP_GAME_LBL = { scramble: 'Scramble',", "const BG_CUP_GAME_LBL = { scramble: 'Scramble', shamble: 'Shamble',"),
 ("      C.A.ps = pRows(ia, useNet); C.B.ps = pRows(ib, useNet); C.teamLabel = 'Best ball';\n    } else if (game === 'match') {",
  """      C.A.ps = pRows(ia, useNet); C.B.ps = pRows(ib, useNet); C.teamLabel = 'Best ball';
    } else if (game === 'shamble') {   // v2471: the game's own handicap share, its own best ball
      const cf = games.shamble || {}, R = calcShamble(g), nv = id => { const o = {}; C.holes.forEach(h => { const s = raw(id, h); o[h] = s == null ? null : netHoleScore(s, bgShambleHcp(g, cf, byId[id]), siFor(g, id, h - 1), parFor(g, id, h - 1), g.hcpRules, n); }); return o; };
      const ps = ids => pRows(ids, false).map((x, i) => (cf.net && g.sis) ? Object.assign(x, { nv: nv(ids[i]) }) : x);
      ((R && R.result && R.result.holes) || []).forEach((x, i) => { if (x) put(i + 1, x.a, x.b, null); }); C.A.ps = ps(ia); C.B.ps = ps(ib); C.teamLabel = 'Best ball'; C.noStatus = true;
    } else if (game === 'match') {"""),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2471' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:90], s.count(a)); s = s.replace(a, b)
    assert s.count('2026.11.2470') == 2; s = s.replace('2026.11.2470', '2026.11.2471')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
