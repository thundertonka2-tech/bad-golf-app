/* v2453 (Tyler 12/28, on an opened group: "we should see our team scores here as well on it own tile, for quota it would show our score then what our quota was. For other games it
   could be different but you get the point, we need to see our teams final score here"). One tile per team of the group, above its players: Team Quota (points, quota, over or
   under), Scramble, Shamble, Team low ball and Combo Score for a whole-group team; both sides for Team Quota, Team low ball, Shamble and Combo Score played two on two. */
function bgGrpTeamTiles(g, info) {
  try {
    const G = g.games || {}, t = (typeof _t2Current !== 'undefined' && _t2Current && g.t2 && _t2Current.id === g.t2.tournamentId) ? _t2Current : null, code = String((info && info.gameCode) || g.code || ''), of = roundHoles(g) || 18, sg = v => v > 0 ? '+' + v : v < 0 ? '\u2212' + (-v) : '0', tp = v => v === 0 ? 'E' : sg(v);
    const byId = ids => (ids || []).map(id => g.players.find(p => p && p.id === id)).filter(Boolean), out = [];
    const tile = (o) => { const av = o.logo || '<span class="t2-grp-team-av">' + o.ps.map(p => { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { return ''; } }).join('') + '</span>';
      return '<div class="t2-grp-tt">' + av + '<span class="t2-grp-pt-m"><b' + (o.own ? ' data-noi18n' : '') + '>' + escapeHtml(o.name) + '</b><small><span>' + o.game + '</span></small><small>' + o.sub.filter(Boolean).join(' \u00b7 ') + '</small></span><span class="t2-grp-pt-big' + (o.good ? ' is-under' : '') + '"><b data-noi18n>' + o.big + '</b><small>' + o.lab + '</small></span></div>'; };
    const thru = n => n >= of || g.finishedAt ? '' : '<span>thru ' + n + '</span>';
    Object.keys(BG_ONE_TEAM).concat('comboScore').forEach(k => {
      const cfg = G[k]; if (!cfg) return; const lab = k === 'comboScore' ? 'Combo Score' : BG_ONE_TEAM[k];
      if (cfg.teamMode === '4man') {
        const gid = g.t2 && g.t2.groupId, own = bgGroupTeamName(t, gid), l = bgGroupTeamLogo(t, gid, 44), base = { own: !!own, name: own || 'Your team', logo: l ? '<span class="bg-1t-lg">' + l + '</span>' : '', game: lab }; if (!own) base.name = 'Team score';
        if (k === 'comboScore') { const r = calcComboScore4man(g, cfg), z = r && r.result; if (!z || !z.played) return; out.push(tile(Object.assign(base, { ps: byId(cfg.teamA), big: z.teamTotal, lab: tp(z.teamTotal - z.parTotal), good: z.teamTotal < z.parTotal, sub: [thru(z.played)] }))); return; }
        const T = bgOneTeam(g, k, t); if (!T || !T.n) return;
        if (k === 'teamQuota') out.push(tile(Object.assign(base, { ps: T.team, big: T.qt ? T.qt.pts : T.total, lab: '<span>pts</span>', good: T.total > 0, sub: [T.qt ? '<span>Team quota</span> ' + T.qt.quota : '', '<b class="t2-grp-tt-d ' + (T.total > 0 ? 'up' : T.total < 0 ? 'dn' : '') + '">' + sg(T.total) + '</b>', thru(T.n)] })));
        else out.push(tile(Object.assign(base, { ps: T.team, big: T.total, lab: tp(T.v), good: T.v < 0, sub: [T.gets ? '<span>gross ' + T.gross + '</span>' : '', thru(T.n)] })));
        return;
      }
      if (k === 'scramble') return;   // its own two team tiles already
      if (k === 'teamQuota') { const m = bgQuotaCardModel(g); ((m && m.teams) || []).forEach(z => { if (!z.any) return; const ps = byId(z.ids), n = z.cells.filter(v => v != null).length, live = !g.finishedAt && n < of, d = live ? z.ids.reduce((s, id) => { const q = m.rows[id]; return s + (q ? (q.pace != null ? q.pace : q.diff) : 0); }, 0) : z.diff; out.push(tile({ own: true, ps: ps, name: ps.map(p => displayFirst(p, g.players)).join(' & '), game: lab, big: z.pts, lab: '<span>pts</span>', good: d > 0, sub: ['<span>Team quota</span> ' + z.quota, '<b class="t2-grp-tt-d ' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + sg(d) + '</b>', thru(n)] })); }); return; }
      const r = (k === 'teamLowball' ? calcTeamLowball : k === 'shamble' ? calcShamble : calcComboScore)(g), z = r && r.result; if (!z || !z.played || z.aTotal == null || z.bTotal == null) return;
      [['teamAPlayers', 'teamA', z.aTotal, z.bTotal], ['teamBPlayers', 'teamB', z.bTotal, z.aTotal]].forEach(x => { const ps = (z[x[0]] && z[x[0]].length) ? z[x[0]] : byId(cfg[x[1]]); if (!ps.length) return; out.push(tile({ own: true, ps: ps, name: ps.map(p => displayFirst(p, g.players)).join(' & '), game: lab, big: x[2], lab: z.parTotal != null ? tp(x[2] - z.parTotal) : '<span>total</span>', good: x[2] < x[3], sub: [thru(z.played)] })); });
    });
    return out.join('');
  } catch (e) { try { console.warn('group team tile', e); } catch (x) {} return ''; }
}
