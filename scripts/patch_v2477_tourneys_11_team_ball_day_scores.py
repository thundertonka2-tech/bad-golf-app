#!/usr/bin/env python3
"""v2477 tourneys 11. A day played only as one team ball (Scramble, Alternate shot) has no personal scores, so the TV board and the event page said "No scores yet" all day, also after everyone had finished; the results PDF refused to print.
They now list the teams: place, names, team score, to par, holes played. A day with any personal score is drawn exactly as before."""
NEW = r"""/* v2477: a day played only as one team ball (Scramble, Alternate shot) has team scores and no personal ones. One row a team, in the shape of bgTvModel's rows, for the latest day with a score; net stays empty (a team ball has one score). */
function bgTeamBallRows(rounds, t) {
  const by = {}; let day = 0;
  (rounds || []).forEach(r => { try {
    const g = r && r.data ? r.data : r; if (!g || !Array.isArray(g.players) || !bgTeamBallRound(g)) return; const G = g.games, sc = G.scramble, c = sc || G.ryderCup, one = !!(sc && sc.teamMode === '4man'), nH = roundHoles(g) || 18, d = Number((g.t2 && g.t2.day) || 1);
    (one ? [g.players.map(p => p.id)] : [c.teamA, c.teamB]).forEach(ids => { const ps = (ids || []).map(id => g.players.find(p => p.id === id)).filter(Boolean); if (!ps.length) return; let n = 0, gross = 0, par = 0;
      const card = Array.from({ length: nH }, (_, i) => { const v = bgTeamBallScore(g, ps[0].id, i + 1), s = v == null || v === '' ? null : Number(v), pr = _bgTvPar(g, ps[0].id, i); if (s != null) { n++; gross += s; par += pr; } return { s: s, par: pr }; }); if (!n) return; if (d > day) day = d;
      (by[d] = by[d] || []).push({ name: one ? bgOneTeamName(g, t, null) : ps.map(p => displayFirst(p, g.players)).join(' & '), who: one ? ps.map(p => displayFirst(p, g.players)).join(', ') : '', card: card, todayNet: null, net: null, gross: gross, toPar: gross - par, today: gross - par, thru: g.finishedAt || n >= nH ? 'F' : String(n), holesToday: n, holesTotal: n, hcp: null, flight: 1, team: 1 }); });
  } catch (e) {} });
  return { rows: by[day] || [], curDay: day || 1, flights: 1 };
}
function bgTvModel(rounds, settings) {"""
R = [
 ("function bgTvModel(rounds, settings) {", NEW),
 # TV board
 ("  const M = bgTvModel(data.rounds, data.settings);\n", "  let M = bgTvModel(data.rounds, data.settings); if (!M.rows.length) { const _tb = bgTeamBallRows(data.rounds, { id: (S.opts.t && S.opts.t.id) || S.opts.tid, settings: data.settings || {} }); if (_tb.rows.length) M = _tb; }   // v2477\n"),
 ("'</span> \\u00b7 <span>Net</span> <span data-noi18n>' + r.todayNet + '</span>' : '')", "'</span>' + (r.todayNet != null ? ' \\u00b7 <span>Net</span> <span data-noi18n>' + r.todayNet + '</span>' : '') : '')"),
 # event page
 ("    if (!M.rows.length) h += '<p class=\"help-text\" style=\"padding:20px 0;text-align:center\">No scores yet. Check back once play starts.</p>';\n",
  "    const _tb = M.rows.length ? null : bgTeamBallRows(D.rounds, bgEvpT()), _tbOn = !!(_tb && _tb.rows.length);   // v2477: a team ball day has team scores only\n"
  "    if (_tbOn && _gmH.indexOf('Team standings') < 0) h += '<h3 class=\"bg-sec evp-ghd\"><span>Team scores</span>' + (multi ? ' <small>Day ' + _tb.curDay + '</small>' : '') + '</h3><div class=\"bg-et-list evp-tbs\"><div class=\"bg-et-grp bg-gsc-g\">' + _bgTvSort(_tb.rows).map((r, i, L) => '<div class=\"bg-gsc-r bg-gsc-tm\"><span class=\"bg-gsc-p\" data-noi18n>' + (L.filter(z => z.toPar === r.toPar).length > 1 ? 'T' : '') + (L.filter(z => z.toPar < r.toPar).length + 1) + '</span><div class=\"bg-gsc-m\"><span class=\"bg-gsc-n\" data-noi18n>' + esc(r.name) + '</span><small>' + (r.who ? '<span data-noi18n>' + esc(r.who) + '</span> \\u00b7 ' : '') + (r.thru === 'F' ? '<span>Finished</span>' : '<span>Thru</span>\\u00a0' + esc(r.thru)) + '</small></div><b class=\"bg-gsc-v\" data-noi18n>' + r.gross + ' <small>' + _bgTvToPar(r.toPar) + '</small></b></div>').join('') + '</div></div>';\n"
  "    if (!M.rows.length && !_tbOn) h += '<p class=\"help-text\" style=\"padding:20px 0;text-align:center\">No scores yet. Check back once play starts.</p>';\n"),
 ("    h += '<div class=\"small-text\" style=\"color:var(--text-muted);text-align:center\">Ranked by net to par", "    if (M.rows.length) h += '<div class=\"small-text\" style=\"color:var(--text-muted);text-align:center\">Ranked by net to par"),
 # event page, groups as teams: the Team standings waited for a personal score
 ("on = g => Object.keys(g.scores || {}).some(k => (g.scores[k] || []).some(v => v != null && v !== ''));\n    const all = _bgEvpPrivRows(", "on = g => Object.keys(g.scores || {}).some(k => (g.scores[k] || []).some(v => v != null && v !== '')) || bgTeamBallRows([g], t).rows.length > 0;   /* v2477 */\n    const all = _bgEvpPrivRows("),
 ("' : '') + '<span>Net to par</span></div></div>'", "' : '') + '<span>' + (M.rows.length && M.rows[0].team ? 'Team scores' : 'Net to par') + '</span></div></div>'"),
 # results PDF
 ("  const M = bgTvModel(rounds, t.settings || {});\n", "  let M = bgTvModel(rounds, t.settings || {}), _tb = false; if (!M.rows.length) { const x = bgTeamBallRows(rounds, t); if (x.rows.length) { M = x; _tb = true; } }   // v2477\n"),
 ("('Results - through Day ' + M.curDay), 'Net to par');", "('Results - through Day ' + M.curDay), _tb ? 'Team scores' : 'Net to par');"),
 ("doc.text('PLAYER', x.name, y); doc.text('NET', x.tot, y, { align: 'right' }); doc.text('GROSS', x.gross", "doc.text(_tb ? 'TEAM' : 'PLAYER', x.name, y); doc.text(_tb ? 'TO PAR' : 'NET', x.tot, y, { align: 'right' }); doc.text('GROSS', x.gross"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTeamBallRows(' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
