// qa/qa_v2253_field_low_quota_bets.js -- Tyler 12/11 (Bad Golf Friday at Buffalo Creek, the real field):
//   1. "Off the low" is measured against the lowest course handicap in the WHOLE FIELD, every cart, each off his own tee
//      (Group 2 used to play off its own low man, so Rich (White) and Rolo (Blue) were 11 strokes apart, not 4).
//   2. A live-edit save / auto-save of an event card never rewrites the event's handicap INDEX with the card's course
//      handicap, and a handicap pushed into a live card keeps the tee, the allowance and the field's low man.
//   3. A cart's own group games saved mid-round reach the card (the save is a settings edit, so the card's old copy
//      can't win the merge) -- Kevin's second Quota bet.
//   4. No duplicate 11's tile; the cart's own Quota head-to-heads get GPS chips in points; a cross-group Quota chip reads
//      in points, not "▲ 3".
//   5. Late joiner plays his tee's course handicap off the field low.
//   node qa/qa_v2253_field_low_quota_bets.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 1000 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {};
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const tees = [{ label: 'Gold', slope: 132, rating: 74.9 }, { label: 'Blue', slope: 127, rating: 72.2 }, { label: 'White', slope: 124, rating: 68.8 }, { label: 'Green', slope: 113, rating: 66.1 }];
    // ---- unit: basis + course handicap
    out.basis = bgApplyHcpBasis([23, 11, 6], 'lowest', 100, false, { ch: 6 }).map(x => x.hcp).concat(bgApplyHcpBasis([14, 19, 7], 'lowest', 100, false, { ch: 6 }).map(x => x.hcp));
    out.basisOld = bgApplyHcpBasis([14, 19, 7], 'lowest', 100, false).map(x => x.hcp);
    out.basisPct = bgApplyHcpBasis([14, 19, 7], 'lowest', 80, false, { ch: 6 }).map(x => x.hcp);
    out.ch = [[19, 'Blue'], [9, 'Blue'], [4, 'Blue'], [15, 'White'], [19, 'White'], [8, 'White']].map(a => _t2CourseHcpAtLaunch(a[0], a[1], tees, pars, 'X'));
    out.inv = [23, 25, 11, 13].map(c => { const ix = _t2IndexForCourseHcp(c, 'Blue', tees, pars, 'X'); return [ix, _t2CourseHcpAtLaunch(ix, 'Blue', tees, pars, 'X')]; });
    // ---- launch the real field with stubs
    const field = [['Rolo Castillo', 19, 'Blue', 'g1'], ['Kevin Wells', 9, 'Blue', 'g1'], ['Tyler OConnor', 4, 'Blue', 'g1'], ['Paul Copioli', 15, 'White', 'g2'], ['Rich Lemieux', 19, 'White', 'g2'], ['Tar Heel Boy', 8, 'White', 'g2']];
    const tps = field.map((f, i) => ({ id: 'tp' + i, display_name: f[0], handicap: String(f[1]), user_id: null, team: 'A' }));
    const playerTees = {}; field.forEach((f, i) => { playerTees['tp' + i] = f[2]; });
    const groups = [{ id: 'g1', group_number: 1, game_code: null }, { id: 'g2', group_number: 2, game_code: null }];
    const mem = { g1: [], g2: [] }; field.forEach((f, i) => mem[f[3]].push({ group_id: f[3], tournament_player_id: 'tp' + i, slot: mem[f[3]].length + 1, team: 'A' }));
    const t = { id: 'T1', name: 'Bad Golf Friday', settings: { type: 'individual', playerTees: { 'buffalo-creek': playerTees }, dayHcpRules: { 1: { pct: 100, basis: 'lowest', noHandicaps: false, noPar3Strokes: true } }, dayGames: { 1: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020' } } } } };
    const made = [];
    getCourseSaves = async () => ({ 'buffalo-creek': { name: 'Buffalo Creek Golf Club', pars: pars, sis: sis, tees: tees } });
    t2GetDays = async () => [{ id: 'D1', day_number: 1, format: 'stroke' }];
    t2GetGroups = async () => groups.map(g => Object.assign({}, g));
    t2GetPlayers = async () => tps.map(x => Object.assign({}, x));
    t2GetMembersForGroups = async (gs) => { const o = {}; (gs || []).forEach(g => { o[g.id] = mem[g.id].slice(); }); return o; };
    t2ResolveUserIdByName = async () => null;
    _bgRead = async () => ({ ok: true, data: mem.g1.concat(mem.g2) });
    ensureUniqueGameCode = async (c) => c;
    t2SetGroupCode = async () => true; t2ReleaseGroupCode = async () => true; t2SetDayStatus = async () => true;
    saveGame = async (g) => { made.push(JSON.parse(JSON.stringify(g))); return true; };
    uiConfirm = async () => true;
    try { supa = { from: () => ({ update: () => ({ eq: () => Promise.resolve({}) }) }) }; } catch (e) {}
    _t2Current = t; _t2StartCtx = { dayId: 'D1', dayNumber: 1 };
    try { document.getElementById('t2-course-modal') || document.body.insertAdjacentHTML('beforeend', '<div id="t2-course-modal"></div>'); } catch (e) {}
    try { await t2LaunchDayRounds('buffalo-creek'); } catch (e) { out.launchErr = String(e); }
    out.made = made.map(g => ({ fl: g.hcpRules && g.hcpRules.fieldLow, ps: g.players.map(p => [p.name.split(' ')[0], p.rawHcp, p.hcp, p.teeLabel]) }));
    // ---- live edit write-back: the form shows the card's course handicap back -> no index write
    const writes = [];
    const card = made[0] ? JSON.parse(JSON.stringify(made[0])) : null;
    t2SetPlayerHcp = async (id, v) => { writes.push([id, v]); return true; };
    t2GetPlayers = async () => tps.map(x => Object.assign({}, x));
    if (card) {
      const same = card.players.map(p => ({ id: p.id, name: p.name, rawHcp: p.rawHcp, hcp: p.rawHcp }));
      await t2SyncSetupHcpsToEvent('T1', same, card);
      out.sameWrites = writes.slice();
      const changed = card.players.map(p => ({ id: p.id, name: p.name, rawHcp: p.name === 'Rolo Castillo' ? 25 : p.rawHcp, hcp: p.rawHcp }));
      writes.length = 0; await t2SyncSetupHcpsToEvent('T1', changed, card);
      out.changedWrites = writes.slice();
      // group-games form (no card) shows the index rounded -> no write; a real change -> write
      writes.length = 0; await t2SyncSetupHcpsToEvent('T1', [{ name: 'Rolo Castillo', rawHcp: 19 }, { name: 'Kevin Wells', rawHcp: 9 }]);
      out.grpWrites = writes.slice();
    }
    // ---- index pushed into a live card: course handicap off his tee, then field low across the card
    if (card) {
      const live = JSON.parse(JSON.stringify(card));
      loadGame = async () => live;
      supa = { from: (tb) => ({ select: () => ({ eq: () => Promise.resolve({ data: tb === 'tournament_group_members' ? [{ group_id: 'g1' }] : [] }), in: () => Promise.resolve({ data: [{ game_code: 'C1' }] }) }) }) };
      bgT2SaveRoundPatch = async () => true;
      await t2PushHcpToLiveRounds('tp0', 21.4);
      out.pushed = live.players.map(p => [p.name.split(' ')[0], p.eventIndex, p.rawHcp, p.hcp]);
    }
    // ---- late joiner on Group 2's card: his tee's course handicap off the field low
    if (made[1]) {
      const g2 = JSON.parse(JSON.stringify(made[1]));
      const tl = t2LateBuildPlayer({ settings: { playerTees: { 'buffalo-creek': { tpX: 'White' } } } }, g2, { id: 'tpX', display_name: 'Late Guy', handicap: '12' });
      out.late = [tl.rawHcp, tl.hcp, tl.teeLabel, tl.eventIndex];
    }
    // ---- resync marks a settings edit before saving
    try {
      const g3 = JSON.parse(JSON.stringify(made[0])); g3.code = 'C1'; let fresh = null;
      t2GetGroups = async () => [{ id: 'g1', group_number: 1, game_code: 'C1' }];
      t2GetGroupMembers = async () => mem.g1.slice();
      loadGame = async () => g3; state._configEditedAt = 0;
      saveGame = async () => { fresh = state._configEditedAt; return true; };
      const tt = { id: 'T1', settings: { groupGames: { g1: { quotaMore: [{ net: true, mode: 'pool', buyin: 0, value: 0, payout: 'winner', participantNames: ['Tyler OConnor', 'Kevin Wells'] }] } } } };
      const r = await t2ResyncLaunchedGroupsForDay(tt, 'D1', 1, 'group', 'g1');
      out.resync = { updated: r.updated, fresh: fresh && (Date.now() - fresh < 5000), qm: !!(g3.groupGames && g3.groupGames.quotaMore && g3.groupGames.quotaMore.length) };
    } catch (e) { out.resyncErr = String(e); }
    // ---- cross-group quota chip wording
    try {
      window._t2CrossGps = { tid: 'T1', t: { id: 'T1' } };
      _t2CrossFromCache = () => ({ labels: { first: (k, f) => f }, matches: [], nassauGroups: [], nassaus: [
        { day: 1, aKey: _t2SKey('Kevin Wells'), bKey: _t2SKey('Rolo Castillo'), aFirst: 'Kevin', bFirst: 'Rolo', xkind: 'quota', segments: [{ played: 9, gap: 3, leaderKey: _t2SKey('Kevin Wells') }] },
        { day: 1, aKey: _t2SKey('Kevin Wells'), bKey: _t2SKey('Tim Payne'), aFirst: 'Kevin', bFirst: 'Tim', xkind: 'quota', segments: [{ played: 9, gap: 2, leaderKey: _t2SKey('Tim Payne') }] },
        { day: 1, aKey: _t2SKey('Kevin Wells'), bKey: _t2SKey('Al B'), aFirst: 'Kevin', bFirst: 'Al', xkind: 'quota', segments: [{ played: 9, gap: 0, leaderKey: null }] },
        { day: 1, aKey: _t2SKey('Kevin Wells'), bKey: _t2SKey('Sam S'), aFirst: 'Kevin', bFirst: 'Sam', xkind: 'stroke', segments: [{ played: 9, gap: 2, leaderKey: _t2SKey('Kevin Wells') }] }] });
      const g4 = { t2: { tournamentId: 'T1', day: 1 }, players: [{ id: 'k', name: 'Kevin Wells' }, { id: 'x', name: 'Other Guy' }] };
      out.cross = _t2MyCrossGroupStatuses(g4, 'k').map(s => s.text);
    } catch (e) { out.crossErr = String(e); }
    return out;
  });
  // field: Tyler's 6 on Blue is the low course handicap
  ok(JSON.stringify(R.basis) === JSON.stringify([17, 5, 0, 8, 13, 1]), 'off the field low: Rolo 17, Kevin 5, Tyler 0 / Paul 8, Rich 13, Tar Heel 1', R.basis);
  ok(JSON.stringify(R.basisOld) === JSON.stringify([7, 12, 0]), 'without a field low a cart still plays off its own low (old rounds unchanged)', R.basisOld);
  ok(R.basisPct.every(v => v >= 0), 'an allowance with the field low never goes negative', R.basisPct);
  ok(JSON.stringify(R.ch) === JSON.stringify([23, 11, 6, 14, 19, 7]), 'course handicaps off each tee (WHS): 23 11 6 on Blue, 14 19 7 on White', R.ch);
  ok(R.inv.every(([ix, c], i) => c === [23, 25, 11, 13][i]), 'a typed course handicap turns into the index that plays to it on his tee', R.inv);
  ok(!R.launchErr && R.made && R.made.length === 2, 'the day launches both groups', { err: R.launchErr, n: R.made && R.made.length });
  if (R.made && R.made.length === 2) {
    const all = R.made[0].ps.concat(R.made[1].ps);
    const by = Object.fromEntries(all.map(x => [x[0], x]));
    ok(R.made.every(m => m.fl && m.fl.ch === 6), 'every card carries the field low (6, Tyler on Blue)', R.made.map(m => m.fl));
    ok(by.Rolo[2] === 17 && by.Kevin[2] === 5 && by.Tyler[2] === 0 && by.Paul[2] === 8 && by.Rich[2] === 13 && by.Tar[2] === 1, 'playing handicaps across both carts: 17 5 0 / 8 13 1', all);
    ok(by.Rolo[2] - by.Rich[2] === 4, 'Rolo (Blue) and Rich (White), both 19 index, are 4 strokes apart -- the tee difference only', [by.Rolo, by.Rich]);
  }
  ok(R.sameWrites && R.sameWrites.length === 0, 'live edit showing the card\'s own course handicaps back writes nothing to the event', R.sameWrites);
  ok(R.changedWrites && R.changedWrites.length === 1 && R.changedWrites[0][0] === 'tp0' && Math.abs(R.changedWrites[0][1] - 20.6) < 0.6, 'a changed course handicap on the card becomes his index (25 on Blue = about 20.6)', R.changedWrites);
  ok(R.grpWrites && R.grpWrites.length === 0, 'the group-games form showing the index back writes nothing', R.grpWrites);
  ok(R.pushed && R.pushed[0][1] === 21.4 && R.pushed[0][2] === _ch(21.4) && R.pushed[0][3] === R.pushed[0][2] - 6 && R.pushed[2][3] === 0, 'an index pushed into a live card: course handicap off his tee, field low kept, others unchanged', R.pushed);
  ok(R.late && R.late[0] === 11 && R.late[1] === 5 && R.late[2] === 'White' && R.late[3] === 12, 'a late joiner (12 index, White) plays 11 course, 5 off the field low', R.late);
  ok(R.resync && R.resync.updated === 1 && R.resync.fresh && R.resync.qm, 'a group bet saved mid-round reaches the card and wins the merge (Kevin\'s second Quota bet)', R.resync || R.resyncErr);
  ok(R.cross && R.cross[0] === '+3 pts vs Rolo' && R.cross[1] === '−2 pts vs Tim' && R.cross[2] === 'Even vs Al' && /^▲ 2/.test(R.cross[3]), 'cross-group Quota chips read in points; Stroke bets unchanged', R.cross || R.crossErr);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  function _ch(ix) { return Math.round(ix * 127 / 113 + (72.2 - 71)); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2253_field_low_quota_bets on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2253_field_low_quota_bets on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
