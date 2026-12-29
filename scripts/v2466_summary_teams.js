/* v2466 (Tyler 12/29, the Tournament summary of a three-man Team Quota): "doesn't read right ... it should show the teams and whatever else you think is necessary." It listed the winning
   team's players with their units beside the game's name, the teams folded away. A game where each group is a team now lists every team, best first: place, logo or bubbles, name, players,
   the score, and once it is settled what each of its players won or lost. */
function bgPotTeams(t, L, money) {
  return L.map(T => { const id = T.g.t2 && T.g.t2.groupId, own = bgGroupTeamName(t, id), q = T.qt; let u = null; try { const v = money && money[normalizeNameSegment(T.team[0].name)]; u = v == null ? null : bgWhole(Math.round(Number(v) * 100) / 100); } catch (e) {}
    return { pos: !T.n ? '\u2013' : (L.filter(z => z.n && z.place === T.place).length > 1 ? 'T' : '') + T.place, nm: own || _sTf('Group {0}', [T.group || '?']), own: !!own, logo: bgGroupTeamLogo(t, id, 40) || '', pl: T.team.map(p => ({ id: p.id, name: p.name })),
      big: !T.n ? '\u2013' : T.low ? String(T.total) : T.txt, lab: !T.n ? '' : T.low ? (T.v ? (T.v > 0 ? '+' : '\u2212') + Math.abs(T.v) : 'E') : 'pts', quota: q && T.n ? [q.pts, q.quota] : null, st: !T.n ? 'Not started' : T.fin || T.n >= T.of ? '' : _sTf('Thru {0}', [T.n]), u: u }; });
}
function bgPotTeamsHtml(L) {
  const E = escapeHtml; return '<div class="bg-pot-tms">' + L.map(x => '<div class="bg-pot-tm"><span class="bg-et-pos">' + E(x.pos) + '</span>'
    + (x.logo ? '<span class="bg-tst-lg">' + x.logo + '</span>' : '<span class="bg-tst-av">' + x.pl.slice(0, 4).map(p => { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { return ''; } }).join('') + '</span>')
    + '<div class="bg-pot-tmm"><b' + (x.own ? ' data-noi18n' : '') + '>' + E(x.nm) + '</b><small data-noi18n>' + x.pl.map(p => '<span class="bg-tst-n">' + E(p.name || '') + '</span>').join(', ') + '</small>'
    + (x.quota || x.st ? '<small>' + [x.quota ? '<span data-noi18n>' + E(_sTf('{0} points, quota {1}', x.quota)) + '</span>' : '', x.st ? '<span>' + E(x.st) + '</span>' : ''].filter(Boolean).join(' \u00b7 ') + '</small>' : '')
    + (x.u != null && x.u !== 0 ? '<small class="bg-pot-tmu ' + (x.u > 0 ? 'positive' : 'negative') + '" data-noi18n>' + E(_sTf('{0} units each', [(x.u > 0 ? '+' : '\u2212') + Math.abs(x.u)])) + '</small>' : '') + '</div>'
    + '<span class="bg-pot-tms-n"><b>' + E(x.big) + '</b>' + (x.lab ? '<small>' + E(x.lab) + '</small>' : '') + '</span></div>').join('') + '</div>';
}
