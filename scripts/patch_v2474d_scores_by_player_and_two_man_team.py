#!/usr/bin/env python3
"""v2474, part 4 (Tyler 12/29). Tourney total on the Board, a two-team tourney: "we don't need group and player scores here just player scores and team scores for the events where there were two man team totals": one list of players, and above it the day's two-man teams when the game has a team total (scramble, shamble, low ball, combo, team quota, Team 11's). Tourneys where the groups themselves compete keep their group scores. "And always put the groups in order on all pages": the rounds of a tourney always load in day and group order, and the group scores list Group 1, 2, 3. Run after part 3. Safe to run twice."""
JS = r"""// v2474: the two-man teams of one round and their total, or [] when the day's game has none
function bgTwoManTeams(g) {
  const out = []; try {
    const G = g.games || {}, k = ['scramble', 'shamble', 'teamLowball', 'comboScore', 'teamQuota', 'teamElevens'].find(x => G[x] && G[x].teamMode !== '4man' && Array.isArray(G[x].teamA) && G[x].teamA.length === 2 && Array.isArray(G[x].teamB) && G[x].teamB.length === 2); if (!k) return out;
    const cfg = G[k], P = ids => ids.map(id => g.players.find(p => p.id === id)).filter(Boolean), of = roundHoles(g) || 18, fin = !!g.finishedAt, S = [P(cfg.teamA), P(cfg.teamB)]; if (S.some(x => x.length !== 2)) return out;
    const sg = v => v > 0 ? '+' + v : v < 0 ? '\u2212' + (-v) : 'E';
    if (k === 'teamElevens') { bgElevensSides(g, cfg, true).forEach(s => { const c = bgElevensCard(g, cfg, s, fin); let n = 0; for (let i = 0; i < 18; i++) if (s.players.every(p => (g.scores[p.id] || [])[i] != null)) n++; out.push({ g: g, ps: s.players, n: n, of: of, k: c.total, big: bgElevensToPar(c.total), small: '', sub: '' }); }); return out; }
    const raw = (computeAllGameMoney(Object.assign({}, g, { _noGroupGames: true })).results || {})[k]; if (!raw) return out;
    if (k === 'teamQuota') { const st = bgTeamState(g, k, raw); if (!st) return out; [[st.A, st.a], [st.B, st.b]].forEach(x => { const q = bgTqTotals(x[0], raw) || {}; out.push({ g: g, ps: x[0], n: st.n, of: of, k: -x[1], big: x[1] ? sg(x[1]) : '0', small: '', sub: q.quota != null ? '<span>Quota</span> ' + q.quota + ' \u00b7 ' + q.pts + ' <span>pts</span>' : '' }); }); return out; }
    const r = raw.result && raw.result.aTotal != null ? raw.result : raw, on = []; for (let h = 1; h <= 18; h++) { if (k === 'scramble' ? ((g.scrambleData || {})[h] || {}).teamA != null && ((g.scrambleData || {})[h] || {}).teamB != null : g.players.every(p => (g.scores[p.id] || [])[h - 1] != null)) on.push(h); }
    const n = k === 'scramble' ? r.holesComplete : r.played, par = on.length === n ? on.reduce((s, h) => s + (Number(parFor(g, cfg.teamA[0], h - 1)) || 0), 0) * (k === 'shamble' ? r.balls || 1 : k === 'comboScore' ? 2 : 1) : null;
    [[S[0], r.aTotal], [S[1], r.bTotal]].forEach(x => out.push({ g: g, ps: x[0], n: n, of: of, k: par == null ? x[1] : x[1] - par, big: String(x[1]), small: par == null ? '' : sg(x[1] - par), sub: '' }));
  } catch (e) {} return out;
}
"""
R = [
 ("  if (!G.length || !G.some(x => x.T.n)) return '';\n  const cmp", "  if (!G.length || (!G.some(x => x.T.n) && !(t && t.settings && t.settings.type === 'team'))) return '';   // v2474: a scramble day has team scores only\n  const cmp"),
 ("function bgGroupScoresHtml(t, raw, me) {\n", JS + "function bgGroupScoresHtml(t, raw, me) {\n"),
 ("const cmp = (a, b) => (a.T.n ? 0 : 1) - (b.T.n ? 0 : 1) || a.key - b.key || a.gn - b.gn; G.sort(cmp);", "G.sort((a, b) => a.gn - b.gn);   // v2474: Group 1, 2, 3"),
 ("  return '<h2 class=\"bg-gt-h2\"><span>Group and player scores</span>'",
  "  if (t && t.settings && t.settings.type === 'team' && !G.some(x => x.T.one)) {   // v2474: two teams\n"
  "    const dayT = (t.num_days > 1 ? '<small class=\"bg-gsc-day\" data-noi18n>' + escapeHtml(bgT('Day')) + ' ' + day + '</small>' : ''), H = s => '<h2 class=\"bg-gt-h2\"><span>' + s + '</span>' + dayT + '</h2>', box = s => '<div class=\"bg-et-list\"><div class=\"bg-et-grp bg-gsc-g\">' + s + '</div></div>';\n"
  "    const TM = L.reduce((a, g) => a.concat(bgTwoManTeams(g)), []).filter(x => x.n).sort((a, b) => a.k - b.k), place = x => (TM.filter(z => z.k === x.k).length > 1 ? 'T' : '') + (TM.filter(z => z.k < x.k).length + 1), side = p => { const q = p && p.t2pid && by[p.t2pid]; return q && q.team ? '<span class=\"evp-t' + (q.team === 'B' ? 'b' : 'a') + '\" data-noi18n>' + escapeHtml(t2TeamName(t, q.team)) + '</span>' : ''; };\n"
  "    const PL = G.reduce((a, x) => a.concat(x.rows.map(r => Object.assign({ g: x.g }, r))), []).filter(r => r.n).sort((a, b) => a.k - b.k || String(a.p.name).localeCompare(String(b.p.name))), left = r => r.n >= (r.g._bgEarly ? r.g._bgEarly.n : roundHoles(r.g) || 18) && !(r.g._bgEarly && r.n < (roundHoles(r.g) || 18)) ? '' : r.g.finishedAt ? r.n + ' <span>holes</span>' : '<span>thru ' + r.n + '</span>';\n"
  "    return (TM.length ? H('Team scores') + box(TM.map(x => '<div class=\"bg-gsc-r bg-gsc-tm\"><span class=\"bg-gsc-p\" data-noi18n>' + place(x) + '</span><span class=\"bg-gsc-2\">' + x.ps.map(p => av(p, x.g)).join('') + '</span><div class=\"bg-gsc-m\"><span class=\"bg-gsc-n\" data-noi18n>' + escapeHtml(x.ps.map(p => displayFirst(p, x.g.players)).join(' & ')) + '</span><small>' + join([side(x.ps[0]), x.sub, x.n >= x.of ? '' : '<span>thru ' + x.n + '</span>']) + '</small></div><b class=\"bg-gsc-v\" data-noi18n>' + x.big + (x.small ? ' <small>' + x.small + '</small>' : '') + '</b></div>').join('')) : '')\n"
  "      + (PL.length ? '<div class=\"' + (TM.length ? 'bg-gsc-pl' : '') + '\">' + H('Player scores') + (hasQ ? '<div class=\"bg-gsc-tabs\">' + tab('quota', 'Quota') + tab('strokes', 'Strokes') + '</div>' : '') + box(PL.map(r => '<div class=\"bg-gsc-r\"><span class=\"bg-gsc-p\" data-noi18n>' + pos(r) + '</span>' + av(r.p, r.g) + '<div class=\"bg-gsc-m\"><span class=\"bg-gsc-n\" data-noi18n>' + escapeHtml(displayFull(r.p) || r.p.name || '') + '</span><small>' + join([sub(r), left(r)]) + '</small></div>' + fig(r) + '</div>').join('')) + '</div>' : '');\n"
  "  }\n  return '<h2 class=\"bg-gt-h2\"><span>Group and player scores</span>'"),
 ("    const _rows = _t2DedupeRawRounds(data);\n    try { await bgScBackfillTeeYards(_rows);", "    const _rows = _t2DedupeRawRounds(data);\n    try { const _o = r => { const x = ((r && r.data) || {}).t2 || {}; return (Number(x.day) || 1) * 1000 + (Number(x.group) || 0); }; _rows.sort((a, b) => _o(a) - _o(b)); } catch (e) {}   // v2474 (Tyler): the groups in order on every page\n    try { await bgScBackfillTeeYards(_rows);"),
 ("    const raw = (infos || []).map(i => i && i.rd).filter(Boolean).map(g => ({ data: g }));\n    if (!raw.length) return '';\n    let rows = [];", "    const raw = (infos || []).map(i => i && i.rd).filter(Boolean).map(g => ({ data: g })).sort((a, b) => (Number((a.data.t2 || {}).group) || 0) - (Number((b.data.t2 || {}).group) || 0));\n    if (!raw.length) return '';\n    let rows = [];"),
 ("  .bg-gsc-tabs{display:flex;", "  .bg-gsc-2{display:flex;flex:0 0 auto} .bg-gsc-2>*+*{margin-left:-10px} .bg-gsc-pl{margin-top:18px} .bg-gsc-g>.bg-gsc-r:first-child{border-top:0}\n  .bg-gsc-tabs{display:flex;"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgTwoManTeams' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
