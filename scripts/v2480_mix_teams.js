/* ===================== v2480 (Kevin 12/30: "Tried to do a team quota game but the app won't allow. It wants everyone on the same team in the same Group. It won't let me make teams with
   people in different groups") TEAMS ACROSS GROUPS =====================
   Any number of even teams (2 to 8 players each) whose players can be in any group. Only the games where everybody plays his own ball: Team Quota and Team low ball. (Scramble, Shamble,
   Ryder Cup and Team 11's need the team to stand on the same hole.) The groups, tee times and every other game stay as they are.
   settings.eventPools.mixTeams = { on, teams: [[tournament_player_id, ...], ...], quota: { on, value, payout }, low: { on, value, payout, net } }
   Tyler's choices (12/30): uneven teams are not allowed (no units move until they are even); the winning team takes it all, or 2nd (and 3rd) is paid too; teams by hand, by handicap or shuffled.
   Each day is its own pool. Pays once the day is in. */
const BG_MIX_GAMES = [
  { key: 'quota', icon: 'teamQuota', name: 'Team Quota', label: 'Team Quota (across groups)', high: true, desc: 'Points over quota, added up for the team. Highest wins.' },
  { key: 'low', icon: 'teamLowball', name: 'Team low ball', label: 'Team low ball (across groups)', high: false, desc: 'The team\u2019s best score on every hole. Lowest total wins.' }
];
const BG_MIX_PAY = [['winner', 'Winner takes all', [1]], ['8020', '80 / 20', [.8, .2]], ['7030', '70 / 30', [.7, .3]], ['502030', '50 / 30 / 20', [.5, .3, .2]]];
function bgMixCfg(t) { try { const c = (((t && t.settings) || t || {}).eventPools || {}).mixTeams; return c && Array.isArray(c.teams) ? c : null; } catch (e) { return null; } }
function bgMixOn(t) { const c = bgMixCfg(t); return c ? BG_MIX_GAMES.filter(G => c[G.key] && c[G.key].on) : []; }
function bgMixSig(t) {   // what the units were worked out with: the teams, the entries, who is off; '' when no units ride on it
  try { const c = bgMixCfg(t), on = bgMixOn(t).filter(G => Number(c[G.key].value) > 0); if (!on.length) return ''; const x = JSON.stringify([c.teams, on.map(G => [G.key, Number(c[G.key].value), c[G.key].payout || 'winner', c[G.key].net !== false]), (((t.settings || {}).withdrawn) || []).slice().sort()]); let h = 5381; for (let i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return 'm' + h.toString(36); } catch (e) { return ''; }
}
function bgMixWhy(teams) {   // '' when the teams can play, else what is wrong with them
  const L = (teams || []).map(x => x.length).filter(n => n > 0); if (L.length < 2) return 'You need at least two teams.';
  if (Math.min.apply(null, L) !== Math.max.apply(null, L)) return 'The teams aren\u2019t even. Every team needs the same number of players.';
  return L[0] < 2 ? 'A team needs at least 2 players.' : '';
}
function bgMixShares(pay, n) { const s = ((BG_MIX_PAY.find(x => x[0] === pay) || BG_MIX_PAY[0])[2]).slice(0, Math.max(1, n)), z = s.reduce((a, b) => a + b, 0); return s.map(x => x / z); }
function bgComputeMixTeams(rows, t, fieldPlayers, onlyDay) {
  try {
    const on = bgMixOn(t), c = bgMixCfg(t), s = (t && t.settings) || {}; if (!on.length || !Array.isArray(rows) || !rows.length) return null;
    rows = bgT2EarlyTrimRows(_bgEvpPrivRows(rows)); const nmk = x => normalizeNameSegment(String(x || '')), wd = new Set(Array.isArray(s.withdrawn) ? s.withdrawn : []);
    const teamOf = {}, byName = {}, nameOf = {}; c.teams.forEach((L, i) => (L || []).forEach(id => { if (!wd.has(id)) teamOf[id] = i; }));
    (fieldPlayers || []).forEach(p => { if (p && p.id != null && teamOf[p.id] != null && p.display_name) { byName[nmk(p.display_name)] = p.id; nameOf[p.id] = p.display_name; } });
    const sizes = c.teams.map((L, i) => (L || []).filter(id => teamOf[id] === i)), why0 = bgMixWhy(sizes), byDay = {};
    rows.forEach(row => {
      const g = row && row.data ? row.data : row; if (!g || !Array.isArray(g.players) || !g.scores || _t2IsNoShowRound(g)) return;
      const day = Number((g.t2 && g.t2.day) || 1); if (onlyDay && day !== Number(onlyDay)) return; if (bgT2DayOff(s, day) || bgSharedBall(g.games) || bgTeamBallRound(g)) return;
      let nH = (Array.isArray(g.pars) && g.pars.filter(x => x != null).length === 9) ? 9 : 18; const card = nH; if (g._bgEarly && g._bgEarly.n > 0) nH = g._bgEarly.n;
      const D = byDay[day] || (byDay[day] = { nH: nH, rounds: 0, finished: 0, P: {} }); D.nH = Math.min(D.nH, nH); D.rounds++; if (g.finishedAt) D.finished++;
      try { const tm = _t2RoundTouchMs(g); if (tm > (D.lastTouch || 0)) D.lastTouch = tm; } catch (e) {} try { _t2NoteDayCards(D, g); } catch (e) {}
      const mine = g.players.filter(p => p && p.name).map(p => ({ p: p, id: p.t2pid != null && teamOf[p.t2pid] != null ? p.t2pid : byName[nmk(p.name)] })).filter(x => x.id != null); if (!mine.length) return;
      const qc = g.games && g.games.quota; let man = qc && qc.basis === 'manual' ? qc.quotas || {} : null; if (!man && g._bgEarly && g._bgEarly.rh > 0) { man = {}; mine.forEach(x => { man[x.p.id] = Math.round(quotaTargetFor(g, {}, x.p) * g._bgEarly.n / g._bgEarly.rh); }); }   // a day that ended early: the quota is cut to the holes everybody played
      const Q = calcTeamQuota4man(g, { teamMode: '4man', teamA: mine.map(x => x.p.id), basis: man ? 'manual' : 'auto', quotas: man || undefined });   // the same points and quotas as his own Quota game
      mine.forEach(x => {
        const p = x.p, sc = g.scores[p.id] || []; let n = 0; const vals = new Array(18).fill(null), pars = new Array(18).fill(null), net = !(c.low && c.low.net === false), h0 = net ? effectiveHcp(p, g.hcpRules) : 0;
        for (let h = 0; h < 18; h++) { if (sc[h] == null || sc[h] === '') continue; n++; const par = parFor(g, p.id, h); pars[h] = par; vals[h] = net && g.sis ? netHoleScore(Number(sc[h]), h0, siFor(g, p.id, h), par, g.hcpRules || null, card) : Number(sc[h]); }
        if (!n || (D.P[x.id] && D.P[x.id].n >= n)) return; const F = Q ? Number(Q.quotas[p.id]) || 0 : 0, pts = Q ? Number(Q.points[p.id]) || 0 : 0, of = nH, po = Math.max(1, of - (Number(bgMissedBeforeJoin(g, p.id)) || 0)), gone = bgLeftAfter(g, p.id) != null;
        D.P[x.id] = { id: x.id, key: nmk(p.name), name: p.name, first: displayFirst(p), pl: p, n: n, vals: vals, pars: pars, pts: pts, quota: F, diff: pts - (g.finishedAt || g._bgEarly || gone || n >= po ? F : Math.round(F * n / po)) };
      });
    });
    const days = Object.keys(byDay).map(Number).sort((a, b) => a - b); if (!days.length) return null;
    const money = {}, display = {}, perDay = [];
    days.forEach(day => {
      const D = byDay[day], done = _t2DayFieldComplete(D, true), T0 = sizes.map((ids, i) => ({ i: i, ids: ids, ps: ids.map(id => D.P[id]).filter(Boolean) })).filter(x => x.ids.length); if (!T0.some(x => x.ps.length)) return;
      T0.forEach(x => { x.vals = []; for (let h = 0; h < 18; h++) { const L = x.ps.map(p => p.vals[h]).filter(v => v != null), q = x.ps.find(p => p.pars[h] != null); x.vals.push(L.length ? { v: Math.min.apply(null, L), par: q ? q.pars[h] : 4 } : null); } x.holes = x.vals.filter(Boolean).length; });
      const out0 = [].concat.apply([], T0.map(x => x.ids.filter(id => !D.P[id]))), why = why0 || (done && out0.length ? _sTf('{0} has no score, so the teams aren\u2019t even.', [out0.map(id => nameOf[id] || '?').join(', ')]) : ''), games = [];
      on.forEach(G => {
        const cf = c[G.key], val = Math.max(0, Number(cf.value) || 0), N = T0.reduce((z, x) => z + x.ids.length, 0), pot = val * N;
        const L = T0.map(x => { const o = { i: x.i, name: 'Team ' + (x.i + 1), players: x.ps.map(p => ({ key: p.key, name: p.name, first: p.first, pl: p.pl, n: p.n, pts: p.pts, quota: p.quota, diff: p.diff })).concat(x.ids.filter(id => !D.P[id]).map(id => ({ key: nmk(nameOf[id]), name: nameOf[id] || '?', first: String(nameOf[id] || '?').split(/\s+/)[0], n: 0, none: true }))), holes: x.holes, full: x.holes >= D.nH, total: 0, rel: 0 };
          if (G.key === 'quota') { o.total = x.ps.reduce((z, p) => z + p.diff, 0); o.pts = x.ps.reduce((z, p) => z + p.pts, 0); o.quota = x.ps.reduce((z, p) => z + p.quota, 0); o.rel = o.total; o.txt = o.total === 0 ? 'E' : (o.total > 0 ? '+' : '\u2212') + Math.abs(o.total); }
          else { o.total = x.vals.reduce((z, q) => z + (q ? q.v : 0), 0); o.rel = x.vals.reduce((z, q) => z + (q ? q.v - q.par : 0), 0); o.toPar = o.rel === 0 ? 'E' : (o.rel > 0 ? '+' : '\u2212') + Math.abs(o.rel); o.txt = done ? String(o.total) : o.toPar; }
          return o; });
        const v = x => G.high ? -x.rel : (done && x.full ? x.total : x.rel), anyFull = L.some(x => x.full), rank = x => !x.holes ? 2 : done && anyFull && !x.full ? 1 : 0;   // a team that did not finish pays but can not win, like every other pool
        L.sort((a, b) => (rank(a) - rank(b)) || (v(a) - v(b)) || (a.i - b.i)); L.forEach(x => { x.place = 1 + L.findIndex(y => rank(y) === rank(x) && v(y) === v(x)); x.tied = L.filter(y => rank(y) === rank(x) && v(y) === v(x)).length > 1; x.each = 0; });
        const el = L.filter(x => x.holes && rank(x) === 0), paying = done && !why && val > 0 && el.length > 0;
        if (paying) {
          const sh = bgMixShares(cf.payout, el.length); L.forEach(x => { x.each = -val; });
          for (let a = 0; a < el.length;) { let b = a; while (b + 1 < el.length && v(el[b + 1]) === v(el[a])) b++; let z = 0; for (let k = a; k <= b && k < sh.length; k++) z += sh[k]; for (let k = a; k <= b; k++) el[k].each += pot * z / (b - a + 1) / el[k].players.length; a = b + 1; }
          const m = money[G.label] || (money[G.label] = {}); L.forEach(x => x.players.forEach(p => { m[p.key] = (m[p.key] || 0) + x.each; }));
        }
        L.forEach(x => x.players.forEach(p => { if (!display[p.key]) display[p.key] = { name: p.name, first: p.first }; }));
        games.push({ key: G.key, label: G.label, name: G.name, icon: G.icon, high: G.high, value: val, payout: cf.payout || 'winner', N: N, pot: pot, teams: L, done: done, paying: paying, why: why, leaders: el.filter(x => x.place === 1) });
      });
      perDay.push({ day: day, done: done, nH: D.nH, why: why, games: games });
    });
    return perDay.length ? { perDay: perDay, money: money, display: display, labels: on.map(G => G.label) } : null;
  } catch (e) { try { console.warn('mixed teams', e); } catch (x) {} return null; }
}
function bgMixTeamRows(g, nH) {   // -> what bgPotTeamsHtml draws (v2466): place, bubbles, name, players, score, units
  return g.teams.map(x => ({ pos: !x.holes ? '\u2013' : (x.tied ? 'T' : '') + x.place, nm: x.name, own: false, logo: '', pl: x.players.map(p => p.pl || { name: p.name }), big: !x.holes ? '\u2013' : x.txt, lab: !x.holes ? '' : g.high ? 'pts' : g.done ? x.toPar : '', quota: g.high && x.holes ? [x.pts, x.quota] : null,
    st: !x.holes ? 'Not started' : x.players.every(p => p.n >= nH) || g.done ? '' : _sTf('Thru {0}', [Math.min.apply(null, x.players.map(p => p.n))]), u: g.paying ? bgWhole(Math.round(x.each * 100) / 100) : null }));
}
function bgMixPotRows(raw, t, players, out) {
  const M = bgComputeMixTeams(raw, t, players); if (!M) return;
  M.perDay.forEach(d => d.games.forEach(g => { const w = g.leaders.map(x => x.players.map(p => p.name).join(' & ')), top = g.leaders[0], u = g.paying && top ? top.each : 0, dn = M.perDay.length > 1 ? ' \u2014 Day ' + d.day : '';
    const r = _bgPotRow(g.label + dn, g.why && g.done ? '' : g.leaders.length === g.teams.length && g.done ? 'All tied' : w.join(' & '), g.teams.filter(x => x.holes).map(x => x.name + ' ' + x.txt).join(' \u00b7 '), u > .005 ? u : 0, g.why && g.done ? g.why : !g.done ? 'still live' : g.value ? '' : 'no units on this one');
    r.teams = bgMixTeamRows(g, d.nH); r.live = !g.done; r.entry = g.why && g.done ? bgT(g.why) : g.value ? _sTf('{0} units a player, {1} in the pool', [bgWhole(g.value), bgWhole(g.pot)]) : bgT('no units on this one'); out.push(r); }));
}
function bgMixStandingsHtml(M) {
  try {
    if (!M) return ''; const E = escapeHtml, many = M.perDay.length > 1; let h = '<h3 class="bg-sec evp-lbhead"><span>Teams across groups</span></h3><div class="bg-evps bg-mix-lb">';
    M.perDay.slice().reverse().forEach(d => d.games.forEach(g => { let ic = ''; try { ic = bgGameIconImg(g.icon, 34, ''); } catch (e) {}
      h += '<div class="bg-evps-t"><div class="bg-evps-h">' + ic + '<span><b>' + E(g.name) + '</b>' + (many ? '<small>Day ' + d.day + '</small>' : '') + '</span><span class="bg-evps-st' + (g.done ? ' is-final' : '') + '">' + (g.done ? 'Final' : 'Live') + '</span></div>'
        + (g.why ? '<div class="small-text bg-mix-why">' + E(g.why) + '</div>' : '') + bgPotTeamsHtml(bgMixTeamRows(g, d.nH)) + '</div>'; }));
    return h + '</div>';
  } catch (e) { return ''; }
}
function bgMixSummary(t) {   // the checklist / hub line
  const c = bgMixCfg(t), on = bgMixOn(t); if (!on.length) return ''; const wd = new Set(((t.settings || {}).withdrawn) || []), T = c.teams.map(L => L.filter(id => !wd.has(id))).filter(L => L.length), w = bgMixWhy(T);
  return on.map(G => '<span>' + escapeHtml(G.name) + '</span>').join(' &middot; ') + ' &middot; ' + (w ? '<span>' + escapeHtml(w) + '</span>' : '<span>' + T.length + ' teams of ' + T[0].length + '</span>');
}
function bgMixDayHtml(s) {   // the day card's list of games
  try { const c = bgMixCfg(s); return bgMixOn(s).map(G => { let ic = ''; try { ic = bgGameIconTagged(G.icon, 28); } catch (e) {} const T = c.teams.filter(L => L.length), v = Number(c[G.key].value) || 0;
    return '<div class="bg-rd-bet"><span class="bg-rd-bic" aria-hidden="true">' + ic + '</span><span class="bg-rd-bn">' + escapeHtml(G.name) + (T.length ? ' <small>' + T.length + ' teams of ' + T[0].length + '</small>' : '') + '</span><span class="bg-rd-ba">' + (v ? escapeHtml(v + ' u') : '') + '</span></div>'; }).join(''); } catch (e) { return ''; }
}
async function bgMixEditor(t, after) {
  if (!t || !t.id) return; let P = []; try { P = (await t2GetPlayers(t.id, { strict: true })) || []; } catch (e) { try { showToast('Couldn\u2019t load the players. Check your signal and try again.'); } catch (x) {} return; }
  const s = t.settings || {}, wd = new Set(s.withdrawn || []); P = P.filter(p => p && p.id != null && p.display_name && !wd.has(p.id) && !t2IsOpenSlot(p));
  const c0 = JSON.parse(JSON.stringify(bgMixCfg(t) || { teams: [] })), ids = new Set(P.map(p => p.id)), A = {}; c0.teams.forEach((L, i) => L.forEach(id => { if (ids.has(id)) A[id] = i; }));
  const had = Object.keys(A).length > 0; let nT = Math.max(2, c0.teams.length || 0), pick = null, busy = false; const cf = { quota: Object.assign({ on: !had, value: 20, payout: 'winner' }, c0.quota || {}), low: Object.assign({ on: false, value: 20, payout: 'winner', net: true }, c0.low || {}) };
  const hc = p => p.handicap == null || p.handicap === '' ? 999 : Number(p.handicap), playing = () => P.filter(p => A[p.id] !== -1), opts = n => { const o = []; for (let k = 2; k <= n / 2; k++) if (n % k === 0 && n / k >= 2 && n / k <= 12) o.push(n / k); return o.sort((a, b) => a - b); };   // numbers of teams that come out even
  const deal = byH => { const L = byH ? playing().slice().sort((a, b) => hc(a) - hc(b)) : t2Shuffle(playing()); L.forEach((p, i) => { const r = Math.floor(i / nT), k = i % nT; A[p.id] = byH && r % 2 ? nT - 1 - k : k; }); pick = null; };
  const best = () => { const o = opts(playing().length); if (o.length && !o.includes(nT)) nT = o.slice().sort((a, b) => Math.abs(playing().length / a - 4) - Math.abs(playing().length / b - 4))[0]; };
  if (!had) { best(); deal(true); } else P.forEach(p => { if (A[p.id] == null) A[p.id] = -1; });
  const old = document.getElementById('bg-mix-ov'); if (old) old.remove(); const ov = document.createElement('div'); ov.id = 'bg-mix-ov'; ov.className = 'modal-overlay show bg-mfull'; ov.style.zIndex = '100066'; const E = escapeHtml;
  const teams = () => { const L = []; for (let i = 0; i < nT; i++) L.push(P.filter(p => A[p.id] === i)); return L; };
  const read = () => ov.querySelectorAll('.bg-mix-val').forEach(i => { cf[i.dataset.k].value = Math.max(0, parseFloat(i.value) || 0); });
  const chip = p => { let av = ''; try { av = bgAvCircleHtml({ name: p.display_name, uid: p.user_id }, 'bg-ss-av bg-mix-av', 'bg-ss-av-photo'); } catch (e) {} return '<button type="button" class="bg-btn bg-mix-p' + (pick === p.id ? ' is-on' : '') + '" data-id="' + E(String(p.id)) + '" aria-pressed="' + (pick === p.id) + '">' + av + '<span data-noi18n>' + E(p.display_name) + (hc(p) === 999 ? '' : ' <small>' + E(fmtHcp(hc(p))) + '</small>') + '</span></button>'; };
  const box = (k, nm, L) => { const here = pick != null && A[pick] !== k, sum = L.reduce((z, p) => z + (hc(p) === 999 ? 0 : hc(p)), 0); return '<div class="bg-mix-t' + (here ? ' is-to' : '') + '"><div class="bg-mix-th"><b>' + nm + '</b><small>' + (k >= 0 && L.length ? _sTf('{0} players, handicaps {1}', [L.length, Math.round(sum * 10) / 10]) : String(L.length)) + '</small>' + (here ? '<button type="button" class="bg-btn bg-btn--primary bg-btn--sm bg-mix-to" data-k="' + k + '">Move here</button>' : '') + '</div><div class="bg-mix-ps">' + (L.map(chip).join('') || '<small>\u2014</small>') + '</div></div>'; };
  const paint = () => {
    const y = (ov.querySelector('.bg-mix-body') || {}).scrollTop || 0, T = teams(), out = P.filter(p => A[p.id] === -1), n = playing().length, w = bgMixWhy(T) || (T.some(L => !L.length) ? 'The teams aren\u2019t even. Every team needs the same number of players.' : ''), O = opts(n), any = cf.quota.on || cf.low.on;
    ov.innerHTML = '<div class="modal bg-evp-ed bg-mix"><div class="bg-evp-top"><h2>Teams across groups</h2><button type="button" class="bg-btn bg-btn--ghost bg-btn--icon bg-evp-x" aria-label="Close">\u2715</button></div><div class="bg-mix-body">'
      + '<p class="help-text">Teammates can play in different groups. Your groups and tee times stay the way they are.</p>'
      + BG_MIX_GAMES.map(G => { const z = cf[G.key]; let ic = ''; try { ic = bgGameIconImg(G.icon, 40, ''); } catch (e) {}
        return '<div class="bg-evp-tile' + (z.on ? ' is-on' : '') + '"><button type="button" class="bg-btn bg-evp-head bg-mix-g" data-k="' + G.key + '" aria-pressed="' + !!z.on + '"><span class="bg-evp-ic">' + ic + '</span><span class="bg-evp-t"><b>' + G.name + '</b><small>' + G.desc + '</small></span><span class="bg-evp-sw" aria-hidden="true"></span></button>'
          + (z.on ? '<div class="bg-evp-body"><label class="bg-evp-f"><span>Entry per player</span><span class="bg-evp-in"><input type="number" inputmode="decimal" min="0" step="1" class="bg-mix-val" data-k="' + G.key + '" value="' + E(String(z.value)) + '"><small>units</small></span></label><div class="bg-evp-seg">'
            + BG_MIX_PAY.map(o => '<button type="button" class="bg-btn bg-btn--chip bg-btn--sm bg-mix-pay' + (z.payout === o[0] ? ' is-on' : '') + '" data-k="' + G.key + '" data-p="' + o[0] + '" aria-pressed="' + (z.payout === o[0]) + '">' + o[1] + '</button>').join('') + '</div>'
            + (G.key === 'low' ? '<div class="bg-evp-seg bg-mix-net">' + [['1', 'Net'], ['0', 'Gross']].map(o => '<button type="button" class="bg-btn bg-btn--chip bg-btn--sm' + ((z.net !== false) === (o[0] === '1') ? ' is-on' : '') + '" data-n="' + o[0] + '" aria-pressed="' + ((z.net !== false) === (o[0] === '1')) + '">' + o[1] + '</button>').join('') + '</div>' : '') + '</div>' : '') + '</div>'; }).join('')
      + '<h3 class="bg-mix-h">Teams</h3>' + (O.length ? '<div class="bg-mix-n">' + O.map(k => '<button type="button" class="bg-btn bg-btn--chip bg-btn--sm bg-mix-nt' + (k === nT ? ' is-on' : '') + '" data-n="' + k + '" aria-pressed="' + (k === nT) + '">' + k + ' teams of ' + (n / k) + '</button>').join('') + '</div>' : '')
      + (!O.length ? '<div class="small-text bg-mix-why">' + E(_sTf('{0} players can\u2019t make even teams. Move one or more to Not playing.', [n])) + '</div>' : w ? '<div class="small-text bg-mix-why">' + E(w) + '</div>' : '')
      + '<div class="bg-mix-deal"><button type="button" class="bg-btn bg-btn--sm" data-h="1">Even teams by handicap</button><button type="button" class="bg-btn bg-btn--sm" data-h="0">Shuffle</button></div>'
      + '<p class="help-text bg-mix-tip">' + (pick != null ? 'Now tap the team to move to' : 'Tap a player, then tap the team to move to') + '</p>' + T.map((L, i) => box(i, 'Team ' + (i + 1), L)).join('') + box(-1, 'Not playing', out)
      + '</div><div class="actions bg-evp-acts">' + (had ? '<button type="button" class="bg-btn bg-btn--danger bg-mix-off">Turn off</button>' : '<button type="button" class="bg-btn bg-btn--ghost bg-mix-cancel">Cancel</button>') + '<button type="button" class="bg-btn bg-btn--primary primary bg-mix-save"' + (w || !any || !O.length ? ' disabled' : '') + '>Save</button></div></div>';
    const B = ov.querySelector('.bg-mix-body'); if (B) B.scrollTop = y; const on = (q, f) => ov.querySelectorAll(q).forEach(b => { b.onclick = () => { read(); f(b); }; }), again = f => b => { f(b); paint(); };
    on('.bg-mix-g', again(b => { cf[b.dataset.k].on = !cf[b.dataset.k].on; })); on('.bg-mix-pay', again(b => { cf[b.dataset.k].payout = b.dataset.p; })); on('.bg-mix-net button', again(b => { cf.low.net = b.dataset.n === '1'; }));
    on('.bg-mix-nt', again(b => { nT = Number(b.dataset.n); deal(true); })); on('.bg-mix-deal button', again(b => { best(); deal(b.dataset.h === '1'); })); on('.bg-mix-p', again(b => { const id = P.find(p => String(p.id) === b.dataset.id).id; pick = pick === id ? null : id; }));
    on('.bg-mix-to', again(b => { if (pick != null) A[pick] = Number(b.dataset.k); pick = null; })); on('.bg-evp-x,.bg-mix-cancel', () => ov.remove()); on('.bg-mix-save', () => save(true)); on('.bg-mix-off', () => save(false));
  };
  const save = async keep => { if (busy) return; busy = true;
    const mix = { on: keep, teams: teams().map(L => L.map(p => p.id)), quota: { on: keep && !!cf.quota.on, value: cf.quota.value, payout: cf.quota.payout }, low: { on: keep && !!cf.low.on, value: cf.low.value, payout: cf.low.payout, net: cf.low.net !== false } };
    const ok = await t2MergeSettings(t.id, z => { z.eventPools = Object.assign({}, z.eventPools || {}, { mixTeams: mix }); }); busy = false;
    if (!ok) { showToast('Couldn\u2019t save \u2014 try again'); return; } [t, typeof _t2Current !== 'undefined' && _t2Current && _t2Current.id === t.id ? _t2Current : null].forEach(x => { if (x) { x.settings = x.settings || {}; x.settings.eventPools = Object.assign({}, x.settings.eventPools || {}, { mixTeams: mix }); } });
    showToast(keep ? 'Teams saved \u2713' : 'Turned off'); ov.remove(); if (typeof after === 'function') { try { after(); } catch (e) {} } };
  document.body.appendChild(ov); paint();
}
/* ===================== end v2480 TEAMS ACROSS GROUPS ===================== */
