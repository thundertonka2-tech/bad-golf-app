// qa/qa_v2097_elevens_score_strip_crossbets_order_match_two_only.js -- real Chromium, phone sizes, real taps.
// Tyler 11/28: (1) 11's keep-or-toss sheet shows each player's score (sample C: this hole / 11's total / kept / round);
// (2) Cross bets: game, then players, then amount, then the rest; (3) Match play is two players only -- 3+ ticked never
// fans out into pair matches; (4) removing a bet leaves the list at once (not after the server answers).
//   node qa/qa_v2097_elevens_score_strip_crossbets_order_match_two_only.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const mk = async (W, H) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, geolocation: { latitude: 32.93, longitude: -96.46 }, permissions: ['geolocation'] }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); return p; };

  // ================= A. the 11's sheet =================
  for (const [W, H] of [[390, 844], [320, 568]]) {
    const p = await mk(W, H), tag = W + 'px';
    await p.evaluate(() => {
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const players = ['Tyler','Larry','Steve','Gregory'].map((nm,i)=>({id:'p'+i,name:nm+' Q',firstName:nm,lastName:'Q',hcp:0,rawHcp:0,baseHcp:0,teeLabel:'Blue'}));
      const scores = {}; players.forEach(pl => { scores[pl.id] = new Array(18).fill(null); });
      // holes 1-2 already played: Tyler par+par (both kept), Larry bogey(tossed)+par(kept), Steve birdie+bogey (both kept), Gregory double+double (both tossed)
      scores.p0[0] = 4; scores.p0[1] = 4; scores.p1[0] = 5; scores.p1[1] = 4; scores.p2[0] = 3; scores.p2[1] = 5; scores.p3[0] = 6; scores.p3[1] = 6;
      const K = v => ({ v: v, at: 1 });
      const g = { code: 'SC' + Math.floor(Math.random() * 1e6), players, scores, pars: PARS, sis: SIS, tees:[{label:'Blue',rating:72.2,slope:127,yards:6499}], hcpRules:{pct:100,basis:'full',holes:18}, course:'QA', courseId:'qa', createdAt: Date.now(), updatedAt: Date.now(),
        games: { elevens: { value: 5, mode: 'pool', net: true, hcpPct: 100, payout: 'winner', participants: players.map(x=>x.id) } },
        elevensData: { p0: { 1: K('k'), 2: K('k') }, p1: { 1: K('x'), 2: K('k') }, p2: { 1: K('k'), 2: K('k') }, p3: { 1: K('x'), 2: K('x') } } };
      saveGame = async () => true;
      try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      state.game = g; state.currentHole = 3; state.viewOnlyMode = false;
      try { switchTab('score'); } catch (e) {} try { renderGameBanners(); } catch (e) {}
      // hole 3 (par 5): Tyler 5 (par), Larry 6 (bogey), Steve 4 (birdie), Gregory 5 (par)
      scores.p0[2] = 5; scores.p1[2] = 6; scores.p2[2] = 4; scores.p3[2] = 5;
      bgElevensSheetOpen(3);
    });
    await p.waitForTimeout(400);
    const read = () => p.evaluate(() => { const ov = document.getElementById('bg-el-sheet'); if (!ov) return null; const m = ov.querySelector('.modal').getBoundingClientRect();
      const rows = [...ov.querySelectorAll('.bg-el-sh-row')].map(r => { const st = c => { const e = r.querySelector('.' + c); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; };
        const boxes = [...r.querySelectorAll('.bg-el-sh-st')].map(x => x.getBoundingClientRect()); const rr = r.getBoundingClientRect();
        return { who: r.querySelector('strong').innerText, hole: st('bg-el-sh-st-hole'), tot: st('bg-el-sh-st-tot'), kept: st('bg-el-sh-st-kept'), toss: st('bg-el-sh-st-toss'), sel: (r.querySelector('.bg-el-sh-btn.wolf-sel') || { dataset: {} }).dataset.elV,
          inside: boxes.every(x => x.left >= rr.left - 0.5 && x.right <= rr.right + 0.5 && x.width > 40), clip: [...r.querySelectorAll('.bg-el-sh-st b, .bg-el-sh-st > span')].some(x => x.scrollWidth > x.clientWidth + 1) }; });
      return { rows, over: document.documentElement.scrollWidth > innerWidth, left: m.left >= 0, right: m.right <= innerWidth + 0.5, tall: m.height <= innerHeight, scroll: ov.querySelector('.modal').scrollHeight > ov.querySelector('.modal').clientHeight + 1 }; });
    let S = await read();
    ok(S && S.rows.length === 4, 'A1 ' + tag + ' a row for every player', S);
    const R = k => S.rows.find(r => r.who.indexOf(k) === 0);
    ok(R('Tyler').hole === 'E this hole' && R('Tyler').tot === 'E 11’s total' && R('Tyler').kept === '3/11 kept' && R('Tyler').toss === '7 tosses left' && R('Tyler').sel === 'k', 'A2 ' + tag + ' Tyler (par, Keep lit): E this hole, total E, 3/11, round 13 E thru 3', R('Tyler'));
    ok(R('Larry').hole === '+1 this hole' && R('Larry').tot === 'E 11’s total' && R('Larry').kept === '1/11 kept' && R('Larry').toss === '5 tosses left' && R('Larry').sel === 'x', 'A3 ' + tag + ' Larry (bogey, Toss lit): the total and kept do not move; round 15 +2', R('Larry'));
    ok(R('Steve').hole === '−1 this hole' && R('Steve').tot === '−1 11’s total' && R('Steve').kept === '3/11 kept' && R('Steve').toss === '7 tosses left', 'A4 ' + tag + ' Steve (birdie kept on E): total −1, 3/11, round 12 −1', R('Steve'));
    ok(R('Gregory').tot === 'E 11’s total' && R('Gregory').kept === '1/11 kept' && R('Gregory').toss === '5 tosses left', 'A5 ' + tag + ' Gregory (two tossed, par kept): total E, 1/11, round 17 +4', R('Gregory'));
    ok(!S.over && S.left && S.right && S.rows.every(r => r.inside && !r.clip), 'A6 ' + tag + ' nothing runs off the side, every box inside its row, no clipped text', S);
    ok(S.tall, 'A7 ' + tag + ' the sheet fits the screen height (scrolls inside if it must)', S);
    // flip Larry to Keep with a real tap: his total and kept move, nobody else's
    await p.locator('#bg-el-sheet .bg-el-sh-row').nth(1).locator('.bg-el-sh-btn[data-el-v="k"]').scrollIntoViewIfNeeded(); await p.locator('#bg-el-sheet .bg-el-sh-row').nth(1).locator('.bg-el-sh-btn[data-el-v="k"]').tap(); await p.waitForTimeout(200);
    S = await read();
    ok(R('Larry').tot === '+1 11’s total' && R('Larry').kept === '2/11 kept' && R('Larry').toss === '6 tosses left' && R('Larry').sel === 'k' && R('Tyler').tot === 'E 11’s total' && R('Steve').tot === '−1 11’s total', 'A8 ' + tag + ' tap Keep on Larry: his total goes to +1 and 2/11; the others stay', S.rows);
    await p.waitForTimeout(400);
    await p.locator('#bg-el-sheet .bg-el-sh-row').nth(1).locator('.bg-el-sh-btn[data-el-v="x"]').tap(); await p.waitForTimeout(200);
    S = await read();
    ok(R('Larry').tot === 'E 11’s total' && R('Larry').kept === '1/11 kept' && R('Larry').toss === '5 tosses left', 'A9 ' + tag + ' tap Toss again: back to E and 1/11', R('Larry'));
    // the footer buttons are reachable with a real tap
    const foot = p.locator('#bg-el-sheet .bg-el-sh-foot .bg-btn').first(); await foot.scrollIntoViewIfNeeded(); const fb = await foot.boundingBox();
    ok(fb && fb.y >= 0 && fb.y + fb.height <= H + 0.5 && fb.height >= 44, 'A10 ' + tag + ' the bottom button can be scrolled into view and is a full tap target', fb);
    if (W === 390) await p.screenshot({ path: '/tmp/v2097_sheet_390.png' }); else await p.screenshot({ path: '/tmp/v2097_sheet_320.png' });
    await foot.tap(); await p.waitForTimeout(600);
    const saved = await p.evaluate(() => ({ open: !!document.getElementById('bg-el-sheet'), d: state.game.elevensData }));
    ok(!saved.open && saved.d.p0[3].v === 'k' && saved.d.p1[3].v === 'x' && saved.d.p2[3].v === 'k' && saved.d.p3[3].v === 'k', 'A11 ' + tag + ' the answers save exactly as lit and the sheet closes', saved);
    ok(p._errs.length === 0, 'A12 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  }

  // ================= B. the event's Cross bets screen =================
  const openXb = (p, slow) => p.evaluate(async (slow) => {
    const names = ['Tyler OConnor','Gregory Jackson','Hunter Montgomery','Christopher Wellington','Kevin Wells','Bo Peterson','Britt Hogland','Kevin Brewer'];
    const pl = names.map((nm, i) => ({ id: 'p' + i, display_name: nm, handicap: 8 + i, user_id: 'u' + i }));
    t2GetPlayers = async () => pl; t2GetDays = async () => [{ id: 'd1', day_number: 1 }]; t2GetGroups = async () => [{ id: 'g1', group_number: 1 }, { id: 'g2', group_number: 2 }];
    t2GetMembersForGroups = async () => ({ g1: pl.slice(0, 4).map(x => ({ tournament_player_id: x.id })), g2: pl.slice(4).map(x => ({ tournament_player_id: x.id })) });
    t2CanManage = () => true; _authUser = { id: 'u0' };
    window.__rpc = []; let seq = 0; window.__rmOk = true;
    supa = { rpc: async (fn, args) => { window.__rpc.push([fn, JSON.parse(JSON.stringify(args || {}))]);
      if (fn === 'bg_t2_crossbets_add') { const bets = {}; (args.p_bets || []).forEach(bt => { bets['nb' + (++seq)] = Object.assign({ byUid: 'u0' }, bt); }); return { data: { ok: true, bets, skipped: [] }, error: null }; }
      if (fn === 'bg_t2_crossbets_remove') { await new Promise(r => setTimeout(r, slow || 0)); return window.__rmOk ? { data: { ok: true }, error: null } : { data: { ok: false, reason: 'not_yours' }, error: null }; }
      return { data: { ok: true }, error: null }; } };
    uiConfirm = async () => true;
    window.__t = { id: 't1', name: 'QA', num_days: 1, status: 'setup', settings: { crossBets: { 1: { xb1: { kind: 'match', names: ['Tyler OConnor', 'Britt Hogland'], value: 5, net: true, by: 'Tyler OConnor', byUid: 'u0' }, xb2: { kind: 'stroke', names: ['Gregory Jackson', 'Kevin Wells'], value: 2, net: true, by: 'Gregory Jackson', byUid: 'u1' } } } } };
    await openT2CrossBetsEditor(window.__t, 1, null, { from: 'hub' }); await new Promise(r => setTimeout(r, 450));
    return !!document.getElementById('t2-xbets-ov');
  }, slow);
  for (const W of [390, 320]) {
    const p = await mk(W, 844), tag = W + 'px';
    ok(await openXb(p, 2500), 'B0 ' + tag + ' the screen opens');
    const st = () => p.evaluate(() => { const ov = document.getElementById('t2-xbets-ov'), q = s => ov.querySelector(s); const top = e => e ? e.getBoundingClientRect().top + ov.querySelector('#t2xb-scroll').scrollTop : null;
      const opt = v => ov.querySelector('.bg-xb-opts[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="' + v + '"]');
      return { game: top(q('.bg-xb-opts[data-xb-for="t2xb-kind"]')), players: top(q('.bg-xb-pls')), lastPl: top([...ov.querySelectorAll('.bg-xb-pls')].pop()), units: top(q('#t2xb-val')), net: top(q('.bg-xb-opts[data-xb-for="t2xb-net"]')),
        kind: q('#t2xb-kind').value, matchOff: opt('match').classList.contains('off'), matchTxt: opt('match').innerText.replace(/\s+/g, ' ').trim(), sum: q('#t2xb-count').innerText, btn: q('#t2xb-save').innerText, dis: q('#t2xb-save').disabled,
        list: [...ov.querySelectorAll('#t2xb-list .t2xb-rm')].length, over: document.documentElement.scrollWidth > innerWidth }; });
    let S = await st();
    ok(S.game < S.players && S.lastPl < S.units && S.units < S.net, 'B1 ' + tag + ' order on screen: game, then players, then units, then the other details', S);
    ok(!S.over, 'B2 ' + tag + ' nothing runs off the side', S);
    const tick = async nm => { const l = p.locator('#t2-xbets-ov .bg-xb-pl', { hasText: nm }).first(); await l.scrollIntoViewIfNeeded(); await l.tap(); await p.waitForTimeout(120); };
    await tick('Kevin Wells');   // Tyler (me) starts ticked
    S = await st();
    ok(S.kind === 'match' && !S.matchOff && /^1 game: Tyler v Kevin/.test(S.sum) && !S.dis, 'B3 ' + tag + ' two ticked on Match play: one match, can be added', S);
    await tick('Bo Peterson');
    S = await st();
    ok(S.kind === 'match' && /two players/i.test(S.sum) && S.dis && /two players only/i.test(S.matchTxt), 'B4 ' + tag + ' a third tick while Match play is lit: no games, the screen says Match play is for two players, Add is off', S);
    await p.evaluate(() => document.querySelector('#t2-xbets-ov #t2xb-save').click()); await p.waitForTimeout(200);
    ok((await p.evaluate(() => window.__rpc.filter(r => r[0] === 'bg_t2_crossbets_add').length)) === 0, 'B5 ' + tag + ' and nothing is sent to the server');
    // pick Stroke play: three pairs offered; Match play is now greyed and a tap on it does nothing
    const optTap = async v => { const o = p.locator('#t2-xbets-ov .bg-xb-opts[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="' + v + '"]'); await o.scrollIntoViewIfNeeded(); await o.tap(); await p.waitForTimeout(450); };
    await optTap('stroke'); S = await st();
    ok(S.kind === 'stroke' && /^One Stroke play game, winner takes: Tyler v Bo v Kevin/.test(S.sum) && /^Add 1 game/.test(S.btn) && S.matchOff, 'B6 ' + tag + ' Stroke play with three ticked: ONE game (v2098); Match play is greyed out', S);
    await p.evaluate(() => { const o = document.querySelector('#t2-xbets-ov .bg-xb-opts[data-xb-for="t2xb-kind"] .bg-xb-opt[data-v="match"]'); const r = o.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); (e || o).click(); }); await p.waitForTimeout(300); S = await st();
    ok(S.kind === 'stroke' && /^One Stroke play game/.test(S.sum), 'B7 ' + tag + ' tapping the greyed Match play changes nothing', S);
    await tick('Bo Peterson'); S = await st();
    ok(!S.matchOff && /holes up and down/i.test(S.matchTxt), 'B8 ' + tag + ' back to two players: Match play is offered again', S);
    await optTap('match'); S = await st();
    ok(S.kind === 'match' && /^1 game/.test(S.sum) && !S.dis, 'B9 ' + tag + ' and it can be picked', S);
    // remove: the row leaves at once although the server takes 2.5 s
    await p.evaluate(() => { document.querySelector('#t2-xbets-ov #t2xb-scroll').scrollTop = 0; });
    const before = S.list; const t0 = Date.now();
    await p.locator('#t2-xbets-ov #t2xb-list .t2xb-rm').first().tap(); await p.waitForTimeout(350);
    S = await st();
    ok(before === 2 && S.list === 1 && Date.now() - t0 < 1500, 'B10 ' + tag + ' remove: the game is off the list right away (server still answering)', { before, now: S.list, ms: Date.now() - t0 });
    await p.waitForTimeout(2600); S = await st();
    ok(S.list === 1 && (await p.evaluate(() => window.__rpc.filter(r => r[0] === 'bg_t2_crossbets_remove').length)) === 1, 'B11 ' + tag + ' it stays gone once the server says yes; one call sent', S);
    // the server refuses the next one: it comes back
    await p.evaluate(() => { window.__rmOk = false; });
    await p.locator('#t2-xbets-ov #t2xb-list .t2xb-rm').first().tap(); await p.waitForTimeout(350);
    const mid = (await st()).list; await p.waitForTimeout(2700); S = await st();
    ok(mid === 0 && S.list === 1, 'B12 ' + tag + ' if the server refuses, the game comes back on the list', { mid, after: S.list });
    if (W === 390) { await p.evaluate(() => { document.querySelector('#t2-xbets-ov #t2xb-scroll').scrollTop = 150; }); await p.screenshot({ path: '/tmp/v2097_xb_390.png' }); }
    const M = await p.evaluate(() => { const m = document.querySelector('#t2-xbets-ov .modal'), sc = document.querySelector('#t2xb-scroll'), f = document.querySelector('#t2-xbets-ov .bg-xb-foot').getBoundingClientRect(), mr = m.getBoundingClientRect(); return { one: m.scrollHeight <= m.clientHeight + 1, inner: sc.scrollHeight > sc.clientHeight, gap: Math.round(mr.bottom - f.bottom), done: document.querySelector('#t2xb-close').innerText.trim(), inView: mr.bottom <= innerHeight && mr.top >= 0 }; });
    ok(M.one && M.inner && M.gap <= 24 && M.inView, 'B14 ' + tag + ' one scroll bar only (the list); the buttons sit at the bottom of the sheet, no dead space under them', M);
    ok(M.done === 'Done', 'B15 ' + tag + ' the bottom-left button reads Done', M);
    await p.locator('#t2xb-close').tap(); await p.waitForTimeout(300);
    ok(!(await p.evaluate(() => !!document.getElementById('t2-xbets-ov'))), 'B16 ' + tag + ' Done closes the screen');
    ok(p._errs.length === 0, 'B13 ' + tag + ' no page errors', p._errs);
    await p.context().close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
