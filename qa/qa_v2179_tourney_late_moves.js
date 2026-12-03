// qa/qa_v2179_tourney_late_moves.js -- v2179 overnight QA (tourney): a late add and group moves AFTER the start, then the
// whole event settles: Group 1 finished, Group 2 thru 9 (Larry joins it from hole 10 with t2LateAddToLiveGroup), Group 3
// not started (Robert moves Group 3 -> Group 2 before scoring, Paul goes to "+ New group"). Then everyone finishes and the
// units must hold: sums to 0, Larry in every field game from hole 10 at full entry, the cross bet that followed Paul
// settles, a finished group refuses a mover, every surface agrees.   node qa/qa_v2179_tourney_late_moves.js golf-app.html
const L = require('./qa_v2179_tourney_lib.js'); const path = require('path');
const P = (name, hcp) => ({ name, hcp });
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1200) : '')); };
  const g1 = [P('Kevin Wells', 11), P('Tyler OConnor', 6), P('Rambo', 10)], g2 = [P('Rolo Castillo', 21), P('Tim Payne', 8), P('Heath Stanley', 10)], g3 = [P('Paul Husebo', 14), P('Robert Homan', 21)];
  const all = [].concat(g1, g2, g3).map(p => p.name);
  const spec = L.withGross({ id: 'T-F', name: 'QA Late F', numDays: 1, me: 'd1g2b', days: { 1: { groups: [
      { n: 1, players: g1, stage: 'done', ctp: { 4: { name: 'Kevin Wells', ft: 8 } } }, { n: 2, players: g2, stage: 'thru9', ctp: { 8: { name: 'Tim Payne', ft: 5 } } }, { n: 3, players: g3, stage: 'none' }] } },
    settings: { type: 'oneday', hcpRules: { pct: 100, set: true, basis: 'full' },
      dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', participantNames: all.slice() }, ctp: { holes: [4, 8, 12, 17], value: 5, participantNames: all.slice() }, birdiePool: { birdie: 2, eagle: 5, hio: 10, birdieBasis: 'gross', participantNames: all.slice() } } },
      groupGames: { G1_2: { nassau: { value: 5, net: true, format: 'stroke', segments: 'fbo', participantNames: g2.map(p => p.name) } }, G1_3: { skins: { mode: 'perskin', value: 1, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participantNames: g3.map(p => p.name) } } },
      crossBets: { 1: { z1: { kind: 'match', names: ['Tyler OConnor', 'Paul Husebo'], value: 10, net: true, savedAt: 1 }, z2: { kind: 'stroke', names: ['Robert Homan', 'Kevin Wells'], value: 0, net: true, savedAt: 2 } } } } }, 3);
  spec.gross['Late Larry#1'] = L.grossFor('Late Larry', 12, 9);
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  const R = await p.evaluate(async (spec) => {
    const E = __qaBuild(spec); __qaInstall(E, spec.me); const T = E.T; const wait = ms => new Promise(r => setTimeout(r, ms)); const out = {};
    // the cloud: tournament_* tables over E (same mock as qa_v2171)
    E.evPlayers.push({ id: 'TP-larry', display_name: 'Late Larry', handicap: 12, team: null, user_id: null });
    const DB = { tournament_groups: E.groupsDb, tournament_group_members: E.membersDb, tournament_players: E.evPlayers, tournament_days: [{ id: 'D1', day_number: 1 }] };
    const q = (tbl) => { const f = []; let op = 'select', val = null; const api = {
      select() { return api; }, eq(c, v) { f.push(r => String(r[c]) === String(v)); return api; }, in(c, v) { f.push(r => v.map(String).includes(String(r[c]))); return api; }, order() { return api; }, limit() { return api; },
      update(v) { op = 'update'; val = v; return api; }, insert(v) { op = 'insert'; val = v; return api; }, upsert(v) { op = 'insert'; val = v; return api; }, delete() { op = 'delete'; return api; },
      maybeSingle() { return api.then(r => ({ data: (r.data || [])[0] || null, error: null })); }, single() { return api.then(r => ({ data: Array.isArray(r.data) ? r.data[0] : r.data, error: null })); },
      then(res, rej) { const Tb = DB[tbl] || (DB[tbl] = []); let data;
        if (op === 'insert') { const rows = (Array.isArray(val) ? val : [val]).map(v => Object.assign({ id: 'NEW' + tbl.length + '-' + Tb.length }, v)); rows.forEach(r => Tb.push(r)); data = rows; }
        else if (op === 'update') { data = Tb.filter(r => f.every(fn => fn(r))); data.forEach(r => Object.assign(r, val)); }
        else if (op === 'delete') { data = Tb.filter(r => f.every(fn => fn(r))); data.forEach(r => Tb.splice(Tb.indexOf(r), 1)); }
        else data = Tb.filter(r => f.every(fn => fn(r)));
        return Promise.resolve({ data: data, error: null }).then(res, rej); } }; return api; };
    supa = { from: q, rpc: async () => ({ data: null, error: { message: 'x' } }) }; supaOnline = true;
    t2GetGroups = async (d) => DB.tournament_groups.filter(g => g.day_id === d);
    t2GetGroupMembers = async (gid) => DB.tournament_group_members.filter(m => m.group_id === gid);
    t2GetMembersForGroups = async (gs) => { const o = {}; (gs || []).forEach(g => { o[g.id] = DB.tournament_group_members.filter(m => m.group_id === g.id); }); return o; };
    t2MergeSettings = async (id, fn) => { fn(T.settings); return true; };
    t2CanManage = () => true; t2CreateGroup = async (dayId, o) => { const g = { id: 'G1_' + o.groupNumber, day_id: dayId, group_number: o.groupNumber, game_code: null }; DB.tournament_groups.push(g); return g; };
    const cardOf = c => E.rows.find(r => r.code === c).data;
    // 1. Larry joins Group 2 (thru 9) from hole 10
    const ctxL = await t2LateCtx(T); const grp2 = DB.tournament_groups.find(g => g.group_number === 2);
    out.lateOk = await t2LateAddToLiveGroup(T, ctxL, grp2, DB.tournament_players.find(x => x.id === 'TP-larry'));
    const c2 = cardOf(grp2.game_code); const larry = c2.players.find(x => x.name === 'Late Larry');
    out.larry = larry ? { joined: c2.joinedRound && c2.joinedRound.byId && c2.joinedRound.byId[larry.id], late: !!larry.joinedLate } : null;
    out.larryInQuota = (c2.games.quota.participants || []).indexOf(larry && larry.id) >= 0 && T.settings.dayGames[1].quota.participantNames.indexOf('Late Larry') >= 0;
    out.larryInCtp = (c2.games.ctp.fieldNames || []).indexOf('Late Larry') >= 0;
    // 2. a finished group refuses a mover
    const mRobert = DB.tournament_group_members.find(m => m.group_id === 'G1_3' && DB.tournament_players.find(x => x.id === m.tournament_player_id).display_name === 'Robert Homan');
    out.refuseFinished = await t2MovePlayerGroup(T, mRobert.id, 'G1_1');
    // 3. Robert (not scored) Group 3 -> Group 2 (the card has scores thru 9: he joins from hole 10)
    out.moveRobert = await t2MovePlayerGroup(T, mRobert.id, 'G1_2');
    const c3 = cardOf(DB.tournament_groups.find(g => g.group_number === 3).game_code);
    out.c3 = c3.players.map(x => x.name); out.c2 = c2.players.map(x => x.name);
    out.c3skins = (c3.groupGames && c3.groupGames.skins && c3.groupGames.skins.participantNames) || null;
    // 4. Paul -> + New group (Group 4, not launched: his group starts from his phone)
    const mPaul = DB.tournament_group_members.find(m => DB.tournament_players.find(x => x.id === m.tournament_player_id).display_name === 'Paul Husebo');
    out.newGroup = await t2MoveToNewGroup(T, mPaul.id, 'D1');
    out.g4 = DB.tournament_groups.find(g => g.group_number === 4) || null;
    // Group 4 launches with Paul alone (as the app would when he opens it): build a card from the day's games
    const gp4 = [{ id: 'd1g4a', name: 'Paul Husebo', hcp: 14, teeLabel: 'Blue' }];
    const games4 = t2RemapGamesToGroup(T.settings.dayGames[1], gp4, [], [], ['A', 'B']); if (games4.ctp) games4.ctp.fieldOnly = true; if (games4.quota) { games4.quota._t2field = true; }
    const c4 = { code: 'Q1G4X', course: c2.course, courseId: c2.courseId, pars: c2.pars.slice(), sis: c2.sis.slice(), hcpRules: c2.hcpRules, t2: Object.assign({}, c2.t2, { group: 4, dayGameKeys: Object.keys(games4) }), players: gp4, scores: { d1g4a: spec.gross['Paul Husebo#1'].slice() }, games: games4, ctpData: { 17: { ft: 3, in: 0, pid: 'd1g4a' } }, createdAt: Date.now() };
    E.rows.push({ code: 'Q1G4X', data: c4, updated_at: '2026-12-02T21:00:00Z' }); out.g4.game_code = 'Q1G4X';
    // 5. everyone finishes: Group 2 plays 10-18 (Larry and Robert from hole 10); Group 3 is now empty
    c2.players.forEach(pl => { const gr = spec.gross[pl.name + '#1']; for (let h = 9; h < 18; h++) c2.scores[pl.id][h] = gr[h]; });
    c2.ctpData['12'] = { ft: 2, in: 0, pid: larry.id }; c2.finishedAt = Date.now(); c4.finishedAt = Date.now();
    if (!c3.players.length) { E.rows.splice(E.rows.findIndex(r => r.data === c3), 1); }
    window._bgFL = {}; window._t2CrossGps = { tid: T.id, at: Date.now() + 864e5, t: T, rows: E.rows.slice() };
    const pay = await t2ComputeCombinedPayouts(T); out.fin = pay.roundsFinished + '/' + pay.roundsTotal; out.allFinished = pay.allFinished;
    out.sum = pay.rows.reduce((a, r) => a + r.net, 0); out.rows = pay.rows.map(r => [r.name, Math.round(r.net * 100) / 100]);
    const gm = k => (pay.byGame.find(x => x.key === k) || {}).money || {};
    out.larryQuota = gm('Quota (field)')['late larry']; out.larryCtp = gm('Closest to Pin')['late larry']; out.ctpMoney = gm('Closest to Pin');
    out.crossItems = ((pay.byGame.find(x => x.key === 'Cross-group games') || {}).items || []).map(it => it.label + ' ' + JSON.stringify(it.money) + JSON.stringify(it.marks));
    const fq = t2ComputeFieldQuota(E.rows, T, null); out.larryQ = (fq.standings || []).find(s => s.name === 'Late Larry') || null;
    out.text = await buildCombinedSettleUpText(T, pay, { allowProvisional: true });
    // the leaderboard units agree with the engine
    state.game = c2; await openEventLeaderboard(T); await wait(2500); const ov = [...document.querySelectorAll('.modal-overlay.show')].pop();
    out.evlb = {}; [...ov.querySelectorAll('.bg-et-row')].forEach(r => { out.evlb[r.querySelector('.bg-et-nm').textContent.trim()] = parseFloat(r.querySelector('.bg-et-amt').textContent.replace('−', '-')); });
    out.evlbTxt = ov.innerText.replace(/\s+/g, ' ').slice(0, 4000); ov.remove();
    out.whole = {}; bgEventTotalRows(pay).forEach(r => { out.whole[r.name] = r.whole; });
    return out;
  }, spec);
  ok(R.lateOk === true && R.larry && R.larry.joined === 10 && R.larry.late, 'Larry joins Group 2 from hole 10 (joinedRound, joinedLate)', R.larry);
  ok(R.larryInQuota && R.larryInCtp, 'Larry is in the day\'s Quota pool and CTP lists on the card and the event', [R.larryInQuota, R.larryInCtp]);
  ok(R.refuseFinished === false, 'a finished group refuses a mover', R.refuseFinished);
  ok(R.moveRobert === true && R.c2.includes('Robert Homan') && !R.c3.includes('Robert Homan'), 'Robert moves Group 3 -> Group 2 after the start (not scored yet)', [R.c2, R.c3]);
  ok(!R.c3skins || !R.c3skins.includes('Robert Homan'), 'Robert is off Group 3\'s own skins bet', R.c3skins);
  ok(R.newGroup === true && R.g4, '+ New group makes Group 4 with Paul in it', R.g4);
  ok(R.allFinished && Math.abs(R.sum) < 0.02, 'the event settles and sums to 0 (' + R.fin + ')', [R.sum, R.rows]);
  ok(R.larryQuota != null && R.larryQ && R.larryQ.points != null, 'Larry is in the Quota pool (full entry), his quota cut to the holes he played', [R.larryQuota, R.larryQ]);
  ok(R.larryCtp > 0, 'Larry won CTP #12 after he joined, and is paid for it', R.ctpMoney);
  ok(R.crossItems.some(x => /^Match: /.test(x) && /paul husebo/.test(x) && /tyler oconnor/.test(x)), 'the Tyler v Paul cross match followed Paul to his new group and settled', R.crossItems);
  ok(R.crossItems.some(x => /Stroke play/.test(x) && /"W"|"L"|"AS"/.test(x)), 'the $0 Robert v Kevin stroke bet followed Robert and names a result', R.crossItems);
  const bad = Object.keys(R.whole).filter(k => R.evlb[k] == null || Math.abs(R.evlb[k] - R.whole[k]) > 0.5);
  ok(!bad.length, 'Event Leaderboard units == engine for every player (late add + movers included)', { bad, evlb: R.evlb, whole: R.whole });
  const tx = {}; R.text.split('\n').forEach(l => { const m = /^\s+(.+?)\s+([+\-]?\d+)$/.exec(l); if (m) tx[m[1]] = Number(m[2]); });
  ok(Object.keys(R.whole).every(k => tx[k] === R.whole[k]), 'texted standings == engine', { tx, whole: R.whole });
  ok(!/NaN|undefined/.test(R.evlbTxt + R.text), 'no NaN / undefined', R.evlbTxt.match(/.{0,40}(NaN|undefined).{0,40}/));
  ok(!errs.length, 'no page errors', errs);
  if (process.env.QA_DUMP) console.log(JSON.stringify(R, null, 1).slice(0, 6000));
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_tourney_late_moves ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
