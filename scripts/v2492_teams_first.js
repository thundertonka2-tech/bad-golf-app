/* ===================== v2492 (Tyler 1/2/2027: "it should be pick the players, pick the teams, then setup the groups. Adding the extra button for teams across groups is confusing. This would only
   apply when we are playing team games") TEAMS, THEN GROUPS =====================
   A tourney made as Teams of 3 / 4 / 5 has a Teams step right after Players. The teams are kept in eventPools.mixTeams { set: true, teams, names, dayTeams: { <day>: teams } (more than one day) }.
   The groups are built from them (each team its own group, or the teams mixed up) and can be changed by hand.
   - each team in its own group: every team game works the way it always did (the group is the team).
   - teams mixed through the groups: Team Quota and Team low ball are handed to the v2480 engine (bgComputeMixTeams), which reads the teams, not the groups. Their saved game sits in
     mixTeams.keep[day] meanwhile and goes back when the teams are together again. bgTeamsSync decides which, whenever the teams, the groups or the games are saved, and once more at the start. */
const BG_TM_MIX = [['quota', 'teamQuota'], ['low', 'teamLowball']], BG_TM_ONE = [['scramble', 'Scramble'], ['shamble', 'Shamble'], ['teamElevens', 'Team 11\u2019s'], ['ryderCup', 'Ryder Cup']];
function bgTeamsSet(t) { try { const c = bgMixCfg(t); return !!(c && c.set && t2IsGroup(t)); } catch (e) { return false; } }
function bgTeamsOf(t, d) {   // the day's teams as lists of player ids, withdrawn players left out
  const c = bgMixCfg(t); if (!c) return []; const wd = new Set(((t.settings || {}).withdrawn) || []), L = (c.dayTeams && c.dayTeams[d]) || c.teams;
  return (L || []).map(x => (x || []).filter(id => !wd.has(id)));
}
function bgTeamsSplit(t, d) { try { return bgTeamsSet(t) && !!((bgMixCfg(t).split || {})[d]); } catch (e) { return false; } }
function bgTeamNm(c, i) { const n = c && c.names && typeof c.names[i] === 'string' ? c.names[i].trim().slice(0, 28) : ''; return n || 'Team ' + (i + 1); }
function bgTeamsShown(t, d) {   // player id -> his team's name, where a screen should say it
  const M = {}; try { if (bgTeamsSet(t) || bgMixOn(t).length) bgTeamsOf(t, d).forEach((L, i) => L.forEach(id => { M[id] = bgTeamNm(bgMixCfg(t), i); })); } catch (e) {} return M;
}
function bgTeamsTogether(T, carts) {   // every group is exactly one whole team
  const tm = {}; T.forEach((L, i) => L.forEach(id => { tm[id] = i; })); const used = {};
  return carts.filter(c => c.length).every(c => { const k = c.map(id => tm[id]).filter(x => x != null); if (!k.length) return true; const i = k[0]; if (used[i] || k.some(x => x !== i) || k.length !== T[i].length) return false; used[i] = 1; return true; });
}
function bgTeamsDeal(T, how, nGroups) {   // teams -> groups: 'own' = each team its own, 'mix' = every group gets some of every team
  const L = T.filter(x => x.length); if (how !== 'mix') return L.slice(); const n = L.reduce((z, x) => z + x.length, 0);
  const G = nGroups >= 2 && n / nGroups <= T2_MAX_GROUP_SIZE && n / nGroups >= 2 ? nGroups : Math.max(2, Math.ceil(n / 4)), out = []; for (let i = 0; i < G; i++) out.push([]);
  let k = 0; L.forEach(x => x.forEach(id => { out[k++ % G].push(id); })); return out.filter(x => x.length);
}
function bgTeamsSettle(s, d, split) {   // pure: where the day's Team Quota / Team low ball live
  const M = s.eventPools && s.eventPools.mixTeams; if (!M) return; M.split = M.split || {}; M.keep = M.keep || {}; d = String(d); if (split == null) split = !!M.split[d]; M.split[d] = !!split; const dg = s.dayGames && s.dayGames[d];
  BG_TM_MIX.forEach(z => { const K = z[1], kd = M.keep[d] || {};
    if (split) { const c = dg && dg[K]; if (c && c.teamMode === '4man') { kd[K] = c; M.keep[d] = kd; delete dg[K]; } }
    else if (kd[K]) { if (s.dayGames) { s.dayGames[d] = s.dayGames[d] || {}; if (!s.dayGames[d][K]) s.dayGames[d][K] = kd[K]; } delete kd[K]; } });
  BG_TM_MIX.forEach(z => { const ds = Object.keys(M.keep).filter(x => M.keep[x] && M.keep[x][z[1]]).sort((a, b) => a - b), o = Object.assign({ payout: 'winner' }, M[z[0]] || {}), v = x => Number(M.keep[x][z[1]].value) || Number(M.keep[x][z[1]].buyin) || 0;
    o.on = ds.length > 0; if (ds.length) { o.value = v(ds[0]); o.dv = {}; ds.forEach(x => { o.dv[x] = v(x); }); if (z[0] === 'low') o.net = M.keep[ds[0]][z[1]].net !== false; } else { delete o.dv; o.value = Number(o.value) || 0; } M[z[0]] = o; });
  M.on = BG_TM_MIX.some(z => M[z[0]].on);
}
function bgTeamsForm(t, d) {   // what the day's Games screen opens with: the handed-over games are still his games
  const dg = (t && t.settings && t.settings.dayGames && t.settings.dayGames[d]) || {}, c = bgMixCfg(t), k = c && c.set && c.keep && c.keep[d]; return k ? Object.assign({}, dg, k) : dg;
}
function bgTeamsClash(t, d) {   // a game that needs the whole team on one hole, with the teams mixed: its name
  if (!bgTeamsSplit(t, d)) return ''; const dg = (t.settings.dayGames && t.settings.dayGames[d]) || {}, x = BG_TM_ONE.find(z => dg[z[0]] && (z[0] === 'ryderCup' || dg[z[0]].teamMode === '4man')); return x ? x[1] : '';
}
async function bgTeamsSync(t, d, dayId) {   // after the teams, the groups or the games were saved, and before the start
  try {
    if (!bgTeamsSet(t)) return true; if (!dayId) { const ds = (await t2GetDays(t.id)) || [], x = ds.find(q => Number(q.day_number) === Number(d)); dayId = x && x.id; } if (!dayId) return true;
    const gs = (await t2GetGroups(dayId, { strict: true })) || []; if (!gs.length || gs.some(g => g.game_code)) return true; const mem = (await t2GetMembersForGroups(gs, { strict: true })) || {};
    const split = !bgTeamsTogether(bgTeamsOf(t, d), gs.map(g => (mem[g.id] || []).map(m => m.tournament_player_id))), z = JSON.parse(JSON.stringify(t.settings || {})), was = JSON.stringify([z.eventPools, z.dayGames]); bgTeamsSettle(z, d, split);
    if (JSON.stringify([z.eventPools, z.dayGames]) === was) return true;
    const ok = await t2MergeSettings(t.id, s => bgTeamsSettle(s, d, split)); if (ok) { t.settings = t.settings || {}; bgTeamsSettle(t.settings, d, split); } return !!ok;
  } catch (e) { console.warn('teams sync', e); return false; }
}
async function bgTeamsBuild(t, d, dayId, how) {   // the two buttons on Groups: build the groups from the teams, tee times kept
  const P = (await t2GetPlayers(t.id)) || [], by = {}; P.forEach(p => { by[p.id] = p; }); const gs = ((await t2GetGroups(dayId)) || []).filter(Boolean), h = id => by[id] && by[id].handicap != null && by[id].handicap !== '' ? Number(by[id].handicap) : 999;
  const T = bgTeamsOf(t, d).map(L => L.filter(id => by[id]).sort((a, b) => h(a) - h(b))), carts = bgTeamsDeal(T, how, gs.length).map(L => L.map(id => by[id])); if (!carts.length) return false;
  if (carts.some(c => c.length > T2_MAX_GROUP_SIZE)) { showToast('A group holds up to ' + T2_MAX_GROUP_SIZE + ' players'); return false; }
  const ok = await _bgT2KeepTimesApply(t, dayId, carts, how === 'mix' ? 'Teams mixed through the groups \u2713' : 'Each team is in its own group \u2713'); await bgTeamsSync(t, d, dayId); return ok;
}
function bgTeamsRow(t, d, real, inGroups) {   // the setup list's Teams row: [line under the name, done, what is missing]
  const c = bgMixCfg(t), set = bgTeamsSet(t), ids = new Set(real.map(p => p.id)), wd = new Set(((t.settings || {}).withdrawn) || []), act = real.filter(p => !wd.has(p.id)), T = c ? bgTeamsOf(t, d).map(L => L.filter(id => ids.has(id))).filter(L => L.length) : [];
  if (!set) return inGroups ? ['Each group is a team', true] : ['Who\u2019s on which team', false];
  const on = new Set([].concat.apply([], T)), un = act.filter(p => !on.has(p.id)).length, w = bgMixWhy(T);
  return un ? [_sTf('{0} not on a team yet', [un]), false] : w ? [w, false] : [_sTf('{0} teams of {1}', [T.length, T[0].length]), true];
}
/* ---- a full group: somebody trades places (Tyler 1/2: "it says that there is no room the group is full, I need to be able to move players around still") ---- */
async function bgT2SwapGroups(t, aMid, toGid, bMid) {   // a goes to b's group and b to his. Nothing is written unless both can move.
  try {
    const mr = await _bgRead(() => supa.from('tournament_group_members').select('*').in('id', [aMid, bMid]), 't2Swap:members'), A = mr.ok && (mr.data || []).find(x => x.id === aMid), B = mr.ok && (mr.data || []).find(x => x.id === bMid);
    if (!A || !B || B.group_id !== toGid || A.group_id === toGid) { showToast('The groups changed \u2014 nothing was moved. Try again.'); return false; }
    const gr = await _bgRead(() => supa.from('tournament_groups').select('*').in('id', [A.group_id, B.group_id]), 't2Swap:groups'), gA = gr.ok && (gr.data || []).find(x => x.id === A.group_id), gB = gr.ok && (gr.data || []).find(x => x.id === B.group_id); if (!gA || !gB) { showToast('Couldn\u2019t read the groups \u2014 nothing was moved'); return false; }
    const pr = await _bgRead(() => supa.from('tournament_players').select('*').in('id', [A.tournament_player_id, B.tournament_player_id]), 't2Swap:players'), pA = pr.ok && (pr.data || []).find(x => x.id === A.tournament_player_id), pB = pr.ok && (pr.data || []).find(x => x.id === B.tournament_player_id); if (!pA || !pB) { showToast('Couldn\u2019t read the players \u2014 nothing was moved'); return false; }
    const f = p => String(p.display_name || 'Player').trim().split(/\s+/)[0], live = !!(gA.game_code || gB.game_code);
    const change = async () => {   // both cards as they will be, or why not
      const cA = gA.game_code ? await loadGame(gA.game_code) : null, cB = gB.game_code ? await loadGame(gB.game_code) : null; if ((gA.game_code && !cA) || (gB.game_code && !cB)) return { why: 'Couldn\u2019t read that card \u2014 nothing was moved' };
      const nA = cA && JSON.parse(JSON.stringify(cA)), nB = cB && JSON.parse(JSON.stringify(cB));
      for (const z of [[nA, pA], [nB, pB]]) if (z[0]) { const r = t2DropFromRound(z[0], z[1]); if (!r.ok) return { why: r.why }; }
      for (const z of [[nA, pB], [nB, pA]]) if (z[0]) { const w = t2LateAddRefusal(z[0]); if (w) return { why: w }; const r = t2LateApplyToRound(t, z[0], z[1]); if (r && bgPlayIdx(z[0], r.hole) <= 0) { try { delete r.p.joinedLate; } catch (e) {} } }
      return { nA, nB };
    };
    if (live) { const c = await change(); if (c.why) { showToast(c.why, 'warn'); return false; } if (!(await uiConfirm(f(pA) + ' goes to Group ' + gB.group_number + ' and ' + f(pB) + ' goes to Group ' + gA.group_number + '. Their cards change too.', { title: 'Trade places?', okLabel: 'Trade places', cancelLabel: 'Cancel' }))) return false; }
    const put = (id, gid, slot) => supa.from('tournament_group_members').update({ group_id: gid, slot: slot }).eq('id', id).select('id');
    if (!_bgWrote(await put(aMid, B.group_id, B.slot))) { showToast('Move failed \u2014 nothing changed'); return false; }
    if (!_bgWrote(await put(bMid, A.group_id, A.slot))) { try { await put(aMid, A.group_id, A.slot); } catch (e) {} showToast('Move failed \u2014 nothing changed'); return false; }
    const nk = x => normalizeNameSegment(String(x || '')); for (const z of [[gA, pA], [gB, pB]]) if (!z[0].game_code && z[0].captain && nk(z[0].captain) === nk(z[1].display_name)) { try { await t2SetGroupCaptain(z[0].id, null); } catch (e) {} }   // a scorekeeper who left his group
    let okAll = true; if (live) { const c = await change(); if (c.why) okAll = false; else for (const g of [c.nA, c.nB]) if (g) okAll = (await saveGame(g)) && okAll;
      try { const dr = await _bgRead(() => supa.from('tournament_days').select('day_number').eq('id', gB.day_id).maybeSingle(), 't2Swap:day'), dn = (dr.ok && dr.data && dr.data.day_number) || 1, tt = _t2Current && _t2Current.id === t.id ? _t2Current : t; for (const g of [gA, gB]) if (g.game_code) await t2ResyncLaunchedGroupsForDay(tt, g.day_id, dn, 'day', g.id); } catch (e) {}
      try { if (typeof _t2InvalidateFieldRounds === 'function') _t2InvalidateFieldRounds(t.id); } catch (e) {} }
    showToast(okAll ? f(pA) + ' and ' + f(pB) + ' traded places \u2713' : 'They traded places \u2014 one card didn\u2019t save; open it once to sync', 4500); return true;
  } catch (e) { console.warn('swap groups', e); showToast('Move failed'); return false; }
}
async function bgT2SwapSheet(t, mid, toGid, opts) {   // resolves true when somebody moved
  let ms = [], gs = [], ps = []; try { const a = await _bgRead(() => supa.from('tournament_group_members').select('*').eq('id', mid).maybeSingle(), 't2SwapSheet:me'); if (!a.ok || !a.data) throw 0; const g = await _bgRead(() => supa.from('tournament_groups').select('*').in('id', [a.data.group_id, toGid]), 't2SwapSheet:groups'); gs = g.data || []; const m = await _bgRead(() => supa.from('tournament_group_members').select('*').eq('group_id', toGid), 't2SwapSheet:them'); if (!g.ok || !m.ok) throw 0; ms = (m.data || []).slice().sort((x, y) => (x.slot || 0) - (y.slot || 0)); ps = (await t2GetPlayers(t.id)) || []; ms.me = a.data; } catch (e) { showToast('Couldn\u2019t read that group \u2014 nothing was moved'); return false; }
  const by = {}; ps.forEach(p => { by[p.id] = p; }); const me = by[ms.me.tournament_player_id], to = gs.find(g => g.id === toGid), from = gs.find(g => g.id === ms.me.group_id); if (!me || !to || !from) return false; const E = escapeHtml, day = (opts && opts.day) || 1, TM = bgTeamsShown(t, day), f = p => String((p && p.display_name) || 'Player').trim().split(/\s+/)[0], gn = g => bgGroupTeamName(t, g.id) || 'Group ' + g.group_number;
  return new Promise(done => {
    const old = document.getElementById('bg-swp-ov'); if (old) old.remove(); const ov = document.createElement('div'); ov.id = 'bg-swp-ov'; ov.className = 'modal-overlay show'; ov.style.zIndex = '100080'; let busy = false; const end = v => { ov.remove(); done(v); };
    ov.innerHTML = '<div class="modal bg-swp" role="dialog" aria-labelledby="bg-swp-h"><div class="bg-evp-top"><h2 id="bg-swp-h">' + E(opts && opts.spare ? _sTf('Move {0} to {1}', [f(me), gn(to)]) : _sTf('{0} is full', [gn(to)])) + '</h2><button type="button" class="bg-btn bg-btn--ghost bg-btn--icon bg-swp-x" aria-label="Close">\u2715</button></div><p class="bg-swp-q">' + E(_sTf('Who trades places with {0}?', [f(me)])) + '</p><div class="bg-swp-l">'
      + ms.map(m => { const p = by[m.tournament_player_id]; return p ? '<button type="button" class="bg-btn bg-swp-p" data-mid="' + E(String(m.id)) + '">' + t2Av(p) + '<span class="bg-swp-n" data-noi18n>' + E(p.display_name || 'Player') + (TM[p.id] ? '<small>' + E(TM[p.id]) + '</small>' : '') + '</span><span class="bg-swp-h" data-noi18n>' + (p.handicap == null || p.handicap === '' ? '' : E(bgHcpTxt(p.handicap))) + '</span></button>' : ''; }).join('') + '</div>'
      + '<div class="actions">' + (opts && opts.spare ? '<button type="button" class="bg-btn bg-swp-just">' + E(_sTf('Just move {0}', [f(me)])) + '</button>' : '') + '<button type="button" class="bg-btn bg-btn--ghost bg-swp-c">Cancel</button></div></div>';
    ov.onclick = e => { if (e.target === ov && !busy) end(false); }; ov.querySelectorAll('.bg-swp-x,.bg-swp-c').forEach(b => { b.onclick = () => { if (!busy) end(false); }; });
    const run = async fn => { if (busy) return; busy = true; ov.querySelectorAll('button').forEach(b => { b.disabled = true; }); let r = false; try { r = await fn(); } catch (e) {} end(!!r); };
    ov.querySelectorAll('.bg-swp-p').forEach(b => { b.onclick = () => run(() => bgT2SwapGroups(t, mid, toGid, b.dataset.mid)); }); { const j = ov.querySelector('.bg-swp-just'); if (j) j.onclick = () => run(() => t2MovePlayerGroup(t, mid, toGid)); }
    document.body.appendChild(ov);
  });
}
/* ===================== end v2492 TEAMS, THEN GROUPS ===================== */
