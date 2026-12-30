#!/usr/bin/env python3
"""v2478, part 2 (Tyler 12/30, questions 9 to 13).
 9. TV board on a later team-ball day (Scramble, Alternate shot): the main screen shows that day's team scores, not the standings of the earlier day.
10. Score screen on a Ryder Cup Scramble / Alternate shot hole: the four greyed-out player pads are gone, only the team pads show.
11. Cart signs and the pairings sheet print the group's own team name.
12. A player who taps a tourney he is in, once it has started, goes straight to the Leaderboard. Organizers and tourneys not started yet open as before.
13. Match tiles: holes played after the match was won no longer count as holes won ("2&1" beside 7 and 8). Safe to run twice."""
R = [
 # 9
 ("  let M = bgTvModel(data.rounds, data.settings); if (!M.rows.length) { const _tb = bgTeamBallRows(data.rounds, { id: (S.opts.t && S.opts.t.id) || S.opts.tid, settings: data.settings || {} }); if (_tb.rows.length) M = _tb; }   // v2477",
  "  let M = bgTvModel(data.rounds, data.settings); { const _tb = bgTeamBallRows(data.rounds, { id: (S.opts.t && S.opts.t.id) || S.opts.tid, settings: data.settings || {} }); if (_tb.rows.length && (!M.rows.length || _tb.curDay > M.curDay)) M = _tb; }   // v2477; v2478: also on a later day than the own-ball scores"),
 # 10
 ("""      Par 3 Greenie logged below ↓
    </div>`;
  } else {""", """      Par 3 Greenie logged below ↓
    </div>`;
  } else if (ryderCupTeamHole) {   // v2478: one ball a team -- no player pads, only the team pads below
    container.innerHTML = '<div style="text-align:center;padding:10px 0;font-size:12px;color:var(--text-muted)">' + (ryderCupHoleFmt === 'scramble' ? 'Ryder Cup Scramble segment \\u2014 enter team score below' : 'Ryder Cup Alternate Shot segment \\u2014 enter team score below') + '</div>';
  } else {"""),
 ("""    // Ryder Cup: dim individual scores on scramble/altshot segments
    if (ryderCupTeamHole) {
      const fmtLabel = ryderCupHoleFmt === 'scramble' ? 'Scramble' : 'Alternate Shot';
      const note = document.createElement('div');
      note.style.cssText = 'font-size:12px;color:var(--text-muted);text-align:center;padding:4px 0 6px;';
      note.textContent = `Ryder Cup ${fmtLabel} segment — enter team score below`;
      container.prepend(note);
      container.style.opacity = '0.4';
      container.style.pointerEvents = 'none';
    }
""", ""),
 # 11
 ("    return { n: g.group_number || 0, time: _bgTripFmtTime(", "    return { n: g.group_number || 0, team: bgGroupTeamName(t, g.id), time: _bgTripFmtTime("),
 ("    doc.text('Group ' + g.n, W / 2, top + 130, { align: 'center' });\n    const start = D.shotgun ? ('Start: Hole ' + (g.hole || '?')) : (g.time ? ('Tee time ' + g.time) : '');",
  "    const tnm = _bgPdfTxt(g.team);   // v2478: the group's own team name, sized to fit; its number moves to the line below\n    if (tnm) { let fz = 44; while (fz > 20 && doc.getTextWidth(tnm) > W - 80) { fz -= 2; doc.setFontSize(fz); } }\n    doc.text(tnm || ('Group ' + g.n), W / 2, top + 130, { align: 'center' });\n    const start = [tnm ? 'Group ' + g.n : '', D.shotgun ? ('Start: Hole ' + (g.hole || '?')) : (g.time ? ('Tee time ' + g.time) : '')].filter(Boolean).join('  -  ');"),
 ("    const need = lines.length * 16 + 14;\n    if (y + need > H - 50)", "    const tnm = _bgPdfTxt(g.team), top = tnm ? 16 : 0, need = lines.length * 16 + 14 + top;   // v2478: the team name above its players\n    if (y + need > H - 50)"),
 ("    doc.setFont('helvetica', 'normal'); doc.setFontSize(11);\n    lines.forEach((ln, i) => doc.text(_bgPdfTxt(ln), colX[2], y + i * 16,",
  "    if (tnm) { doc.setFontSize(12); doc.text(tnm, colX[2], y, { maxWidth: W - colX[2] - 40 }); }\n    doc.setFont('helvetica', 'normal'); doc.setFontSize(11);\n    lines.forEach((ln, i) => doc.text(_bgPdfTxt(ln), colX[2], y + top + i * 16,"),
 # 12
 ("""      '<button class="bg-btn bg-btn--full full t2-row bg-t2x-hd" data-id="' + escAttr(t.id) + '">' + _hdD +""",
  """      '<button class="bg-btn bg-btn--full full t2-row bg-t2x-hd" data-id="' + escAttr(t.id) + '"' + ((!bgT2IsOff(t) && infoArr.some(i => i && i.isMine) && infoArr.some(i => i && (i.started || i.finished))) ? ' data-lb="1"' : '') + '>' + _hdD +   /* v2478: data-lb = a player's tap opens the Leaderboard */"""),
 ("_t2Current = tf; return renderT2SettingsHub(tf); } return openT2Home(b.dataset.id); });   // v1301: opens instantly",
  "_t2Current = tf; return renderT2SettingsHub(tf); } if (tf && b.dataset.lb) { _t2Current = tf; return openEventLeaderboard(tf); }   /* v2478 */ return openT2Home(b.dataset.id); });   // v1301: opens instantly"),
 # 13
 ("function bgTeamState(g, key, raw) {\n", """/* v2478 (Tyler 12/30): the holes won and tied that made the match -- a match won 2&1 is over, whatever is scored on 18. r = calcTeamMatch's result or calcScramble's. */
function bgMatchHoles(g, r) {
  const out = { a: r.aHolesWon, b: r.bHolesWon, h: r.halved != null ? r.halved : r.holesHalved || 0 };
  try {
    const seq = Array.isArray(r.holes) ? r.holes.map(x => x.res === 'a' ? 'a' : x.res === 'b' ? 'b' : 'h') : bgPlaySorted(g, r.holeResults).filter(x => x.result != null).map(x => x.result === 'A' ? 'a' : x.result === 'B' ? 'b' : 'h');
    const m = bgMpFromSeq(seq, roundHoles(g) || 18); if (!m.closed || m.thru >= seq.length) return out;
    const S = seq.slice(0, m.thru), n = k => S.filter(x => x === k).length; return { a: n('a'), b: n('b'), h: n('h') };
  } catch (e) { return out; }
}
function bgTeamState(g, key, raw) {
"""),
 ("S.match = true; S.a = r.aHolesWon; S.b = r.bHolesWon; S.n = r.played;", "S.match = true; { const w = bgMatchHoles(g, r); S.a = w.a; S.b = w.b; } S.n = r.played;"),
 ("S.match = true; S.a = r.aHolesWon; S.b = r.bHolesWon; S.seq = bgPlaySorted(", "S.match = true; { const w = bgMatchHoles(g, r); S.a = w.a; S.b = w.b; } S.seq = bgPlaySorted("),
 ("bgHolesTied(r.halved), c.nextBall", "bgHolesTied(bgMatchHoles(g, r).h), c.nextBall"),
 ("bgHolesTied(scramble.holesHalved) : ''", "bgHolesTied(bgMatchHoles(g, scramble).h) : ''"),
 ("              const margin = Math.abs(r.aHolesWon - r.bHolesWon);\n              statusText = r.leftSide ? _sTf('{0} won ({1})', [winnerTeam, _sT('forfeit')]) : `${winnerTeam} won (${r.aHolesWon}–${r.bHolesWon},",
  "              const _w = bgMatchHoles(g, r), margin = Math.abs(_w.a - _w.b);   // v2478\n              statusText = r.leftSide ? _sTf('{0} won ({1})', [winnerTeam, _sT('forfeit')]) : `${winnerTeam} won (${_w.a}–${_w.b},"),
 ("teamLine(R.teamMatch && R.teamMatch.result, 'aHolesWon', 'bHolesWon', 'holes');", "teamLine(_mw(R.teamMatch && R.teamMatch.result), 'aHolesWon', 'bHolesWon', 'holes');"),
 ("teamLine(R.scramble, 'aHolesWon', 'bHolesWon', 'holes') : teamLine(R.scramble, 'aTotal'", "teamLine(_mw(R.scramble), 'aHolesWon', 'bHolesWon', 'holes') : teamLine(R.scramble, 'aTotal'"),
 ("        const teamLine = (r, aK, bK, unit, signedNums) => {", "        const _mw = r => { if (!r) return r; const w = bgMatchHoles(g, r); return Object.assign({}, r, { aHolesWon: w.a, bHolesWon: w.b }); };   // v2478\n        const teamLine = (r, aK, bK, unit, signedNums) => {"),
 ("R = g.games.scramble ? calcScramble(g) : calcRyderCup(g); } catch (e) { R = null; }\n    const sd = g.scrambleData", "R = g.games.scramble ? calcScramble(g) : calcRyderCup(g); if (R && g.games.scramble && g.games.scramble.scoring === 'match') { const w = bgMatchHoles(g, R); R = Object.assign({}, R, { aHolesWon: w.a, bHolesWon: w.b }); } /* v2478 */ } catch (e) { R = null; }\n    const sd = g.scrambleData"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'function bgMatchHoles' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:120], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
