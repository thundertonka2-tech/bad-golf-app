#!/usr/bin/env python3
"""v2450 02 (Tyler 12/28: "On tournament total we need to see each groups scores as well as individual scoring as well for both quota and regular strokes")
-- Leaderboard > Tourney total gets a "Group and player scores" card: a tile per group with the group's figure and every player under it, with a
Quota / Strokes switch (Quota only when the day plays Quota or Team Quota). Display only. Run after 01; both html files; safe to run twice."""
JS = r'''/* v2450 (Tyler 12/28: "On tournament total we need to see each groups scores as well as individual scoring as well for both quota and regular stokes"): this day's groups,
   best first, each with its own figure and every player's under it. Quota: points against the quota for the holes played (the Team Quota tile's own figures). Strokes: gross and
   to par, net beside it. Nothing here settles anything. */
var _bgGsMode = '', _bgGsLast = null;
function bgGsQuota(g) {   // { rows: [{p, quota, pts, v, n}] } or null when this group plays no quota
  const T = g.games && g.games.teamQuota, q1 = !T && g.games && g.games.quota, cfg = T || q1; if (!cfg) return null;
  const ps = q1 ? getParticipants(g, cfg) : g.players, four = T && T.teamMode === '4man' ? calcTeamQuota4man(g, T) : null, rh = roundHoles(g) || 18, of = g._bgEarly ? (g._bgEarly.n || 18) : rh;
  const rows = ps.map(p => {
    const sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < 18; i++) if (sc[i] != null) n++;
    if (four && four.quotas[p.id] != null) { const F = Number(four.quotas[p.id]) || 0, pts = Number(four.points[p.id]) || 0; return { p: p, n: n, quota: F, pts: pts, v: pts - (g.finishedAt || g._bgEarly || n >= of || bgLeftAfter(g, p.id) != null ? F : Math.round(F * n / of)) }; }
    const pts = Number((computeQuotaPoints(g, cfg, [p]).points || {})[p.id]) || 0, F = Number(_bgQuotaTargetPlayed(g, cfg, p)) || 0, pc = bgQuotaPace(g, cfg, p); return { p: p, n: n, quota: F, pts: pts, v: pc ? pc.over : pts - F };
  });
  return rows.length ? { rows: rows } : null;
}
function bgGsStrokes(g) {
  const sk = g.games && g.games.scramble; if (sk && sk.teamMode === '4man') { const r = bgOneTeam(g, 'scramble', null); return { rows: [], team: r && r.n ? { n: r.n, gross: r.gross, par: r.gross - r.par, net: null } : { n: 0 } }; }
  const T = calcTotals(g); return { rows: g.players.map(p => { const t = T[p.id] || {}, sc = (g.scores && g.scores[p.id]) || []; let par = 0; for (let i = 0; i < 18; i++) if (sc[i] != null) par += Number(parFor(g, p.id, i)) || 0; return { p: p, n: t.count || 0, gross: t.gross || 0, par: (t.gross || 0) - par, net: t.net || 0 }; }) };
}
function bgGroupScoresHtml(t, raw, me) {
  const day = Number((me.t2 && me.t2.day) || 1); let L = (raw || []).map(r => (r && r.data) ? r.data : r).filter(g => g && Array.isArray(g.players) && g.players.length && Number((g.t2 && g.t2.day) || 1) === day && !_t2IsNoShowRound(g)).map(g => g.code === me.code && !g._bgEarly ? me : g);
  try { L = bgT2EarlyTrimRows(L); } catch (e) {}
  const Q = L.map(g => { try { return bgGsQuota(g); } catch (e) { return null; } }), hasQ = Q.some(Boolean), mode = hasQ && _bgGsMode !== 'strokes' ? 'quota' : 'strokes', quota = mode === 'quota';
  const sg = v => v > 0 ? '+' + v : v < 0 ? '\u2212' + (-v) : (quota ? '0' : 'E'), r1 = v => Math.round(v * 10) / 10, by = {}; try { ((window._bgT2PlayersCache || {})[t.id] || []).forEach(p => { if (p && p.id) by[p.id] = p; }); } catch (e) {}
  const G = L.map((g, i) => { const d = quota ? Q[i] : bgGsStrokes(g); if (!d) return null; const on = d.rows.filter(x => x.n), S = (k, l) => r1((l || on).reduce((s, x) => s + (Number(x[k]) || 0), 0)), gn = g.t2 && g.t2.group; let nm = bgOneTeamName(g, t, by); if (gn && nm !== 'Group ' + gn) nm = 'Group ' + gn + ' \u00b7 ' + nm;
    const T = d.team || { n: on.length ? Math.max.apply(null, on.map(x => x.n)) : 0, quota: S('quota', d.rows), pts: S('pts'), v: S('v'), gross: S('gross'), par: S('par'), net: S('net') }; if (d.team) T.one = 1; return { g: g, name: nm, gn: Number(gn) || 0, rows: d.rows, T: T, key: quota ? -(T.v || 0) : (T.par || 0) }; }).filter(Boolean);
  if (!G.length || !G.some(x => x.T.n)) return '';
  const cmp = (a, b) => (a.T.n ? 0 : 1) - (b.T.n ? 0 : 1) || a.key - b.key || a.gn - b.gn; G.sort(cmp);
  const all = []; G.forEach(x => x.rows.forEach(r => { r.k = quota ? -r.v : r.par; if (r.n) all.push(r.k); })); const pos = r => { if (!r.n) return ''; const b = all.filter(k => k < r.k).length + 1; return (all.filter(k => k === r.k).length > 1 ? 'T' : '') + b; };
  const thru = (n, g) => '<span>' + (!n ? 'Not started' : n >= (g._bgEarly ? g._bgEarly.n : roundHoles(g) || 18) ? 'finished' : 'thru ' + n) + '</span>';
  const fig = x => !x.n ? '<b class="bg-gsc-v">\u2013</b>' : quota ? '<b class="bg-gsc-v ' + (x.v > 0 ? 'pos' : x.v < 0 ? 'neg' : '') + '" data-noi18n>' + sg(x.v) + '</b>' : '<b class="bg-gsc-v" data-noi18n>' + x.gross + ' <small>' + sg(x.par) + '</small></b>';
  const sub = x => quota ? '<span>Quota</span> ' + x.quota + ' \u00b7 ' + x.pts + ' <span>pts</span>' : x.one ? '<span>one team score</span>' : x.n ? '<span>Net</span> ' + x.net : '';
  let cl = {}; try { cl = bgScStandColors(me) || {}; } catch (e) {}
  const av = (p, g) => { try { return bgAvCircleHtml(p, 'bg-ss-av', 'bg-ss-av-photo', g.code === me.code ? cl[p.id] || null : null); } catch (e) { return ''; } }, join = a => a.filter(Boolean).join(' \u00b7 ');
  const tab = (k, l) => '<button type="button" class="bg-btn bg-btn--sm" data-gsm="' + k + '" aria-pressed="' + (k === mode) + '"><span>' + l + '</span></button>';
  return '<h2 class="bg-gt-h2"><span>Group and player scores</span>' + ((t && t.num_days) > 1 ? '<small class="bg-gsc-day" data-noi18n>' + escapeHtml(bgT('Day')) + ' ' + day + '</small>' : '') + '</h2>' + (hasQ ? '<div class="bg-gsc-tabs">' + tab('quota', 'Quota') + tab('strokes', 'Strokes') + '</div>' : '')
    + '<div class="bg-et-list">' + G.map(x => '<div class="bg-et-grp bg-gsc-g' + (x.g.code === me.code ? ' mine' : '') + '"><div class="bg-gsc-r bg-gsc-h"><div class="bg-gsc-m"><strong>' + escapeHtml(x.name) + '</strong><small>' + join([thru(x.T.n, x.g), sub(x.T)]) + '</small></div>' + fig(x.T) + '</div>'
      + (x.rows.length ? x.rows.slice().sort((a, b) => (a.n ? 0 : 1) - (b.n ? 0 : 1) || a.k - b.k).map(r => '<div class="bg-gsc-r"><span class="bg-gsc-p" data-noi18n>' + pos(r) + '</span>' + av(r.p, x.g) + '<div class="bg-gsc-m"><span class="bg-gsc-n" data-noi18n>' + escapeHtml(displayFull(r.p) || r.p.name || '') + '</span><small>' + join([sub(r), r.n !== x.T.n ? thru(r.n, x.g) : '']) + '</small></div>' + fig(r) + '</div>').join('') : '<small class="bg-gsc-t" data-noi18n>' + escapeHtml(x.g.players.map(p => displayFirst(p, x.g.players)).join(', ')) + '</small>') + '</div>').join('') + '</div>';
}
function bgPaintGroupScores(t, raw, g) {   // no arguments = nothing to show here (a plain round, or Group total)
  const c = document.getElementById('board-group-scores-card'); if (!c) return; let h = '';
  try { if (t && g) h = bgGroupScoresHtml(t, raw, g); } catch (e) { console.warn('group scores', e); }
  _bgGsLast = h ? [t, raw, g] : null; c.style.display = h ? '' : 'none'; if (c._h !== h) { c._h = h; c.innerHTML = h; }
  c.onclick = ev => { const b = ev.target.closest('[data-gsm]'); if (!b || !_bgGsLast) return; _bgGsMode = b.dataset.gsm; bgPaintGroupScores.apply(null, _bgGsLast); };
}
'''
CSS = "  .bg-gsc-tabs{display:flex;gap:6px;margin:0 0 10px} html .bg-gsc-tabs .bg-btn{flex:1;min-height:44px !important;font-weight:700} html .bg-gsc-tabs .bg-btn[aria-pressed=\"true\"]{background:var(--accent) !important;color:#fff !important;border-color:var(--accent) !important}\n  .bg-gsc-day{white-space:nowrap;font-size:13px;font-weight:600;color:var(--bg-text-muted)} .bg-gsc-g.mine{border-color:var(--bg-brand)} .bg-gsc-r{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 0;border-top:1px solid var(--bg-border)} .bg-gsc-h{border-top:0;padding-top:0}\n  .bg-gsc-m{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.3} .bg-gsc-m strong{font-size:16px;color:var(--bg-text);overflow-wrap:anywhere} .bg-gsc-n{font-size:15px;font-weight:600;color:var(--bg-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .bg-gsc-m small,.bg-gsc-t{font-size:12.5px;color:var(--bg-text-muted)}\n  .bg-gsc-r .bg-ss-av{width:32px;height:32px;font-size:12px;flex:0 0 auto} .bg-gsc-p{flex:0 0 26px;text-align:center;font-size:13px;font-weight:700;color:var(--bg-text-muted)} .bg-gsc-v{flex:0 0 auto;font-size:17px;font-weight:800;white-space:nowrap;color:var(--bg-text);font-variant-numeric:tabular-nums} .bg-gsc-h .bg-gsc-v{font-size:20px} .bg-gsc-v small{font-size:13px;font-weight:700;color:var(--bg-text-muted)} .bg-gsc-v.pos{color:var(--money-pos)} .bg-gsc-v.neg{color:var(--money-neg)}\n"
EDITS = [
 ("  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }\n", "  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }\n" + CSS, 'css'),
 ('      <div class="card" id="board-units-standings-card">\n', '      <!-- v2450: Tourney total: every group\'s score with its players under it (Quota / Strokes) -->\n      <div class="card" id="board-group-scores-card" style="display:none"></div>\n\n      <div class="card" id="board-units-standings-card">\n', 'card'),
 ("let _t2BoardPotsToken = 0;\n", JS + "let _t2BoardPotsToken = 0;\n", 'js'),
 ("  if (!tid || scope === 'group') { card.style.display = 'none'; host.innerHTML = ''; return; }\n  const token = ++_t2BoardPotsToken;\n", "  if (!tid || scope === 'group') { _t2BoardPotsToken++; bgPaintGroupScores(); card.style.display = 'none'; host.innerHTML = ''; return; }\n  const token = ++_t2BoardPotsToken; if (_bgGsLast && !(_bgGsLast[2].t2 && _bgGsLast[2].t2.tournamentId === tid)) bgPaintGroupScores();\n", 'hide'),
 ("    if (token !== _t2BoardPotsToken) return;\n    let h = '';\n", "    if (token !== _t2BoardPotsToken) return;\n    bgPaintGroupScores(t, raw, g);   // v2450\n    let h = '';\n", 'paint'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgGroupScoresHtml(' in s: print('already applied:', f); continue
    for old, new, name in EDITS:
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
