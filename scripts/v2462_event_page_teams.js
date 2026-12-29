/* v2462 (Tyler 12/29, the tourney's own page): "the teams are wrong and it says scramble. there is no quota card of anything here showing the team scores in quota or the individuals".
   The page's Leaderboard opens with the day's team game (a tile per team; Team Quota with its progress bar, tap for the players and scorecard) and, on a Quota day, every player's own quota. */
function bgEvpT() { const S = _bgEvp, D = S && S.data; return D ? { id: S.tid, name: D.name, num_days: D.num_days, status: D.status, settings: Object.assign({}, D.game_settings || {}, D.settings || {}) } : null; }
function bgEvpDayFmt(D, d) {   // the Format line: what the day's game is, not the label a tourney without two sides is saved with
  const was = BG_EVP_FMT[d.mtype || d.format] || '', st = (D && D.settings) || {}; if (st.type === 'team' || !st.type) return was;
  const G = (((D.game_settings || {}).dayGames) || {})[d.day] || {}, one = Object.keys(BG_ONE_TEAM).concat('comboScore').find(k => G[k] && G[k].teamMode === '4man');
  if (one) return (one === 'comboScore' ? 'Combo Score' : BG_ONE_TEAM[one]) + ' \u00b7 ' + (Number(G[one].teamSize) === 3 ? 'Teams of 3' : 'Teams of 4');
  for (const k of [['quota', 'Quota'], ['stableford', 'Stableford']]) if (G[k[0]]) return k[1]; return st.type === 'group' ? '' : was;
}
function bgEvpPrivIn(D, d, g) { try { const r = ((D && D.rounds) || []).find(x => x && x.t2 && Number(x.t2.day || 1) === Number(d.day || 1) && Number(x.t2.group) === Number(g.n)); return ((r && r.privatePlayers) || []).map(p => p && p.name).filter(Boolean); } catch (e) { return []; } }
function bgEvpGamesHtml(D) {
  try {
    if (bgEvpIsCup(D)) return ''; const t = bgEvpT(), dn = g => Number((g.t2 && g.t2.day) || 1), on = g => Object.keys(g.scores || {}).some(k => (g.scores[k] || []).some(v => v != null && v !== ''));
    const all = _bgEvpPrivRows((D.rounds || []).map(x => ({ data: x }))).filter(r => r.data && r.data.t2 && Array.isArray(r.data.players) && r.data.players.length), days = all.filter(r => on(r.data)).map(r => dn(r.data)); if (!days.length) return '';
    const day = Math.max.apply(null, days), rows = all.filter(r => dn(r.data) === day), g = (rows.find(r => on(r.data)) || rows[0]).data, multi = (Number(D.num_days) || 1) > 1, hd = s => '<h3 class="bg-sec evp-ghd"><span>' + s + '</span>' + (multi ? ' <small>Day ' + day + '</small>' : '') + '</h3>';
    const X = bgGcTabs(g, rows).find(x => x.kind === 'quota'), team = X && X.rs.some(z => z.X.m.teams && z.X.m.teams.length); let h = '';
    if (X) { _bgGc.raw[String(g.code || '')] = rows; if (team) { const f = bgGcFieldPane(g, X), one = f ? '' : X.rs.map(z => _bgTqTeams(z.g, z.X.m).map(q => bgTqTile(q)).join('')).join(''); h += hd('Team Quota') + (f || '<div class="bg-fst-list bg-tqpr-list">' + one + '</div>'); } h += hd(team ? 'Quota by player' : 'Quota') + bgGcFieldPlayers(g, X); }
    if (!team) { const S = bgTeamStandingsOf(t, rows); if (S) h += _t2TeamDayStandingsHtml(S); }
    return h ? '<div class="evp-games">' + h + '</div>' : '';
  } catch (e) { try { console.warn('event page games', e); } catch (x) {} return ''; }
}
