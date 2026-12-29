/* v2459 (Tyler 12/29, the tournament leaderboard's Quota tab): "it only shows me three players for quota not the whole field. Also if I click the Quota (1) button the other buttons disappear."
   On a whole-field card every game tab covers every group of that day: a game the whole field plays ranks every player (tap one for his holes); a team game is a tile per team (v2457);
   a group's own game is a tile per group (tap for its players and card). The leaderboard's Matches and cross-group Quota are tabs of the same row, so one tap never takes the others away. */
const BG_GC_FIELD = { quota: 'quota', 'pt:stableford': 'stableford', 'pt:elevens': 'elevens' };
function bgGcTabs(g, field, extra) {   // the tabs of a card; on the whole field each tab carries rs = [{ g, X }], one per group that has it
  if (!field) return bgGcList(g); const L = [], by = {}, seen = {}, day = Number((g.t2 && g.t2.day) || 1), xm = (extra || []).some(x => x.key === 'x:matches');
  [g].concat(field.map(r => (r && r.data) ? r.data : r)).forEach(rg => { if (!rg || !Array.isArray(rg.players) || !rg.players.length || (rg !== g && (!rg.t2 || Number(rg.t2.day || 1) !== day)) || seen[rg.code]) return; seen[rg.code] = 1; bgGcList(rg).forEach(x => { if (xm && x.key === 'match') return; const t = by[x.key] || (by[x.key] = Object.assign({}, x, { rs: [] })); if (!t.rs.length) L.push(t); t.rs.push({ g: rg, X: x }); }); });
  return L.concat((extra || []).map(x => ({ key: x.key, label: x.label, kind: 'x', html: x.html })));
}
function bgGcFieldTile(o) {   // one line of a whole-field tab: a player or a group
  const E = escapeHtml; return '<button type="button" class="bg-btn bg-fs-row bg-fst-row bg-tst bg-tqpr" data-tq-open="' + E(o.key) + '" aria-expanded="' + !!o.open + '">' + (o.pos ? '<span class="bg-et-pos">' + E(o.pos) + '</span>' : '') + o.av + '<span class="bg-fs-main"><strong' + (o.plain ? '' : ' data-noi18n') + '>' + E(o.name) + '</strong><span class="small-text">' + o.sub + '</span></span>' + (o.big != null ? '<span class="bg-fst-big"><span class="bg-fs-amt" data-noi18n>' + o.big + '</span>' + (o.lab ? '<small><span>' + o.lab + '</span></small>' : '') + '</span>' : '') + '<span class="bg-tqpr-ch" aria-hidden="true">' + (o.open ? '\u25b2' : '\u25bc') + '</span>' + (o.bar || '') + '</button>' + (o.open ? '<div class="bg-tqpr-in">' + o.inner() + '</div>' : '');
}
function bgGcAv(p) { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { return ''; } }
function bgGcFieldPlayers(g, X) {   // every player of the field in this game, best first
  const all = [], pc = v => Math.max(0, Math.min(100, Math.round(v * 1000) / 10)), num = v => { const n = Math.round(v * 10) / 10; return n < 0 ? '\u2212' + (-n) : String(n); };
  X.rs.forEach(z => { const V = _bgGcView(z.g, z.X), of = z.X.m.nH || roundHoles(z.g) || 18; V.rows.forEach(r => { const sc = (z.g.scores && z.g.scores[r.p.id]) || [], q = X.kind === 'quota' ? z.X.m.rows[r.id] : null, n = q ? q.cells.filter(v => v != null).length : sc.filter(v => v != null && v !== '').length, left = !!(q && q.left != null); all.push({ z: z, r: r, q: q, n: n, of: of, left: left, fin: !!z.g.finishedAt || n >= of, v: r.rank == null || !n ? null : r.rank }); }); });
  if (all.some(a => !a.left)) all.forEach(a => { if (a.left) a.out = true; });
  const grp = a => Number(a.z.g.t2 && a.z.g.t2.group) || 0, k = a => a.v == null ? 2 : a.out ? 1 : 0; all.sort((a, b) => k(a) - k(b) || (b.v - a.v) || grp(a) - grp(b));
  return '<div class="bg-fst-list bg-tqpr-list">' + all.map(a => { const on = a.v != null && !a.out, pos = on ? (all.filter(b => b.v === a.v && !b.out).length > 1 ? 'T' : '') + (1 + all.filter(b => b.v != null && !b.out && b.v > a.v).length) : '\u2013', key = String(a.z.g.code || '') + ':' + X.key + ':' + a.r.id, q = a.q, live = !!(q && q.pace != null), w = q && q.quota > 0 ? pc(q.pts / q.quota) : 0;
    const st = !a.n ? '<span>Not started</span>' : a.fin ? '<span>Finished</span>' : '<span>Thru ' + a.n + '</span>';
    return bgGcFieldTile({ key: key, open: !!_bgGc.open[key], pos: pos, av: bgGcAv(a.r.p), name: a.r.p.name || a.r.name, big: a.n ? escapeHtml(String(a.r.tot)) : '\u2013', lab: X.kind === 'low' ? '' : live ? 'vs pace' : 'pts',
      sub: (q ? '<b class="bg-tqpr-of" data-noi18n>' + escapeHtml(_sTf('{0} of {1}', [num(q.pts), num(q.quota)])) + '</b> \u00b7 ' : a.r.small ? '<span data-noi18n>' + escapeHtml(a.r.small) + '</span> \u00b7 ' : '') + st + (grp(a) ? ' \u00b7 <span>Group ' + grp(a) + '</span>' : ''),
      bar: q ? '<span class="bg-tqpr-bar" role="img" aria-label="' + w + '%"><i class="' + (a.v == null || a.v >= 0 ? 'ok' : 'low') + '" style="width:' + w + '%"></i>' + (!a.fin && a.n ? '<em style="left:' + pc(a.n / a.of) + '%"></em>' : '') + '</span>' : '', inner: () => bgGcHtml(a.z.g, a.z.X, { inTile: true, only: a.r.id }) }); }).join('')
    + '</div><p class="bg-gc-cap">' + escapeHtml(bgT('Tap a player for the scorecard')) + '</p>';
}
function bgGcFieldGroups(g, X) {   // a game each group plays on its own: a tile per group, my group open to start
  const code = String(g.code || ''), sd = '_' + code + ':' + X.key; if (!_bgGc.open[sd]) { _bgGc.open[sd] = 1; const m = X.rs.find(z => state.game && z.g.code === state.game.code) || X.rs[0]; _bgGc.open[String(m.g.code || '') + ':' + X.key] = 1; }
  return '<div class="bg-fst-list bg-tqpr-list">' + X.rs.slice().sort((a, b) => (Number(a.g.t2 && a.g.t2.group) || 0) - (Number(b.g.t2 && b.g.t2.group) || 0)).map(z => { const V = _bgGcView(z.g, z.X), key = String(z.g.code || '') + ':' + X.key, ps = V.rows.map(r => r.p).filter((p, i, a) => a.indexOf(p) === i), t = bgTourOf(z.g), gid = z.g.t2 && z.g.t2.groupId, own = bgGroupTeamName(t, gid);
    return !ps.length ? '' : bgGcFieldTile({ key: key, open: !!_bgGc.open[key], av: '<span class="bg-tst-av">' + ps.slice(0, 4).map(bgGcAv).join('') + '</span>', plain: !own, name: own || 'Group ' + ((z.g.t2 && z.g.t2.group) || '?'), sub: '<span data-noi18n>' + ps.map(p => '<span class="bg-tst-n">' + escapeHtml(displayFirst(p, z.g.players)) + '</span>').join(', ') + '</span>', inner: () => bgGcHtml(z.g, z.X) }); }).join('')
    + '</div><p class="bg-gc-cap">' + escapeHtml(bgT('Tap a group for its players and scorecard')) + '</p>';
}
function bgGcPane(g, X, field) {
  if (X.kind === 'x') return X.html; if (!field || !X.rs) return bgGcHtml(g, X); const T = X.kind === 'quota' ? bgGcFieldPane(g, X) : ''; if (T) return T;
  const k = BG_GC_FIELD[X.key], ev = k && X.rs.every(z => { const c = z.g.games && z.g.games[k]; return c && (c._t2field || (z.g.t2 && (z.g.t2.dayGameKeys || []).indexOf(k) >= 0)); });
  if (X.rs.length < 2) return bgGcHtml(X.rs[0].g, X.rs[0].X); return ev || X.kind === 'quota' ? bgGcFieldPlayers(g, X) : bgGcFieldGroups(g, X);
}
