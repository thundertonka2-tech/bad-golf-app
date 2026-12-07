// qa/qa_v2249_hole_hcp_fix.js -- Tyler 12/07: fix a hole's handicap (stroke index) during a round -> this round only,
// then Kevin approves (course updated for everyone) or rejects. Real Chromium, phone widths, light + dark, real taps.
//   node qa/qa_v2249_hole_hcp_fix.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const start = (o) => p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const players = [['A','Steve','Miller',6],['B','Kevin','Wells',14]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3], teeLabel: 'Blue' }));
      const scores = { A: pars.map((v, i) => i < 4 ? v : null), B: pars.map((v, i) => i < 4 ? v + 1 : null) };
      const g = { code: 'SIFIX' + (o.k || ''), players, scores, pars, sis: o.sis || sis.slice(), hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', createdAt: Date.now() - 3e6, games: { skins: { value: 2, net: true, participants: ['A', 'B'] } }, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }] };
      if (o.finished) g.finishedAt = Date.now();
      window.__saved = 0; window.__req = null;
      saveGame = async () => { window.__saved++; return true; }; gpsResolveMyId = () => 'A'; getMeName = async () => 'Steve Miller'; _authUser = { id: 'steve-uid' };
      crCreate = async (type, payload) => { window.__req = { type, payload }; return { id: 'req1' }; };
      try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      state.game = g; state.currentHole = 5; state.viewOnlyMode = !!o.view; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      window.__g = g; return true;
    }, o);
    await start({ dark });
    const chip = p.locator('#cur-si-fix');
    let C = await chip.evaluate(e => ({ ro: e.classList.contains('bg-si-ro'), txt: e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height), pen: getComputedStyle(e.querySelector('.bg-si-pen')).display !== 'none' }));
    ok(!C.ro && /SI\s*13/.test(C.txt) && C.pen, tag + ': the Score screen shows "SI 13 ✎" on hole 5, tappable', C);
    await chip.tap(); await p.waitForTimeout(300);
    const rd = () => p.evaluate(() => {
      const ov = document.getElementById('bg-si-ov'); if (!ov) return null; const sh = ov.querySelector('.bg-si-sheet'); const r = sh.getBoundingClientRect();
      const cells = [...ov.querySelectorAll('.bg-si-cell')]; const bad = [...ov.querySelectorAll('.bg-si-cell, .bg-si-num, .bg-si-note, .bg-si-ft .bg-btn')].filter(e => { const q = e.getBoundingClientRect(); return q.right > r.right + 1 || q.left < r.left - 1; }).length;
      return { n: cells.length, sel: cells.findIndex(c => c.classList.contains('bg-si-sel')) + 1, vals: cells.map(c => Number(c.querySelector('.bg-si-v').textContent)), chg: cells.filter(c => c.classList.contains('bg-si-chg')).map(c => Number(c.dataset.i) + 1),
        dup: cells.filter(c => c.classList.contains('bg-si-dup')).length, pads: ov.querySelectorAll('.bg-si-num').length, on: (ov.querySelector('.bg-si-num.bg-si-on') || {}).textContent || '', msg: (ov.querySelector('.bg-si-msg') || {}).textContent || '',
        save: ov.querySelector('.bg-si-save').disabled, saveTxt: ov.querySelector('.bg-si-save').textContent, minPad: Math.min(...[...ov.querySelectorAll('.bg-si-num')].map(e => e.getBoundingClientRect().height)), minCell: Math.min(...cells.map(e => e.getBoundingClientRect().height)), bad, over: document.documentElement.scrollWidth > innerWidth, sheetW: Math.round(r.width) };
    });
    let R = await rd();
    ok(R && R.n === 18 && R.sel === 5 && R.on === '13' && R.pads === 18, tag + ': the sheet opens on hole 5 with all 18 holes and a 1-18 pad', R);
    ok(R && R.save === true, tag + ': Save is off until something changes', R && R.save);
    ok(R && R.minPad >= 44 && R.minCell >= 44 && R.bad === 0 && !R.over, tag + ': thumb-sized buttons, nothing off the sheet', R && { pad: R.minPad, cell: R.minCell, bad: R.bad, over: R.over });
    // hole 5: 13 -> 7. 7 is hole 7's number, so hole 7 takes 13.
    await p.locator('#bg-si-ov .bg-si-num[data-v="7"]').tap(); await p.waitForTimeout(150);
    R = await rd();
    ok(R.vals[4] === 7 && R.vals[6] === 13 && R.chg.join() === '5,7' && /hole 7/.test(R.msg) && R.dup === 0, tag + ': tapping 7 on hole 5 swaps with hole 7 (now 13) -- the card stays 1..18', { v5: R.vals[4], v7: R.vals[6], chg: R.chg, msg: R.msg });
    ok(R.save === false && /\(2\)/.test(R.saveTxt), tag + ': Save is on and counts 2 changes', R.saveTxt);
    await p.screenshot({ path: '/tmp/v2249_sheet_' + W + '.png' });
    await p.fill('#bg-si-note', 'Cart card says 7 on 5');
    // strokes before vs after for Kevin (14 strokes -> gets one on SI 1-14): hole 5 was SI 13 (stroke), hole 7 was SI 7 (stroke) -> after: 5 = 7 (stroke), 7 = 13 (stroke). Use Steve (6): hole 5 SI 13 no stroke -> SI 7 still no; hole 9 unchanged.
    await p.locator('#bg-si-ov .bg-si-save').tap(); await p.waitForTimeout(700);
    const S = await p.evaluate(() => { const g = window.__g; return { sis5: g.sis[4], sis7: g.sis[6], edit: g.siEdit && { changed: g.siEdit.changed, from5: g.siEdit.from[4], by: g.siEdit.byName }, saved: window.__saved, req: window.__req, ov: !!document.getElementById('bg-si-ov'), chip: document.getElementById('cur-si-fix').className, si: document.getElementById('cur-si').textContent, cfg: Date.now() - (state._configEditedAt || 0) < 5000, stroke5A: strokesOnHole(effectiveHcp(g.players[0], g.hcpRules), siFor(g, 'A', 4), 4, g.hcpRules) }; });
    ok(S.sis5 === 7 && S.sis7 === 13 && S.edit && S.edit.changed.join() === '5,7' && S.edit.from5 === 13 && S.edit.by === 'Steve Miller', tag + ': the round\'s card is fixed and the change is logged (who, from what)', S);
    ok(S.saved >= 1 && S.cfg && !S.ov, tag + ': saved for every phone (local wins the merge), sheet closed', S);
    ok(/bg-si-edited/.test(S.chip) && S.si === '7', tag + ': the chip now reads SI 7 and shows it was fixed', { chip: S.chip, si: S.si });
    ok(S.stroke5A === 0, tag + ': strokes follow the new card at once (Steve, 6, gets none on an SI-7 hole)', S.stroke5A);
    const q = S.req;
    ok(q && q.type === 'si' && q.payload.status === 'mapped' && q.payload.details.courseId === 'buffalo-creek' && q.payload.details.changed.join() === '5,7' && q.payload.details.to[4] === 7 && q.payload.details.tee === 'Blue' && q.payload.note === 'Cart card says 7 on 5', tag + ': a Hole HCP fix goes straight to Kevin\'s Review step with the old card, new card, tee and note', q);
    // duplicates on a bad course card: two 5s -> both red, Save off until fixed
    await start({ dark, k: 'D', sis: [9,11,3,15,13,1,7,17,5,8,10,5,14,12,6,4,16,2] });
    await p.locator('#cur-si-fix').tap(); await p.waitForTimeout(250);
    R = await rd(); ok(R.dup === 2 && R.save === true, tag + ': a card with a number used twice shows both holes red and Save stays off', { dup: R.dup, save: R.save });
    await p.locator('#bg-si-ov .bg-si-cell[data-i="11"]').tap(); await p.locator('#bg-si-ov .bg-si-num[data-v="18"]').tap(); await p.waitForTimeout(150);
    R = await rd(); ok(R.dup === 0 && R.save === false, tag + ': fixing hole 12 to 18 clears it and Save comes on', { dup: R.dup, save: R.save });
    await p.locator('#bg-si-ov .bg-si-cancel').tap(); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !document.getElementById('bg-si-ov') && window.__g.sis[11] === 5), tag + ': Cancel closes without changing the round');
    // view-only and finished rounds: read-only
    await start({ dark, k: 'V', view: true });
    C = await p.locator('#cur-si-fix').evaluate(e => ({ ro: e.classList.contains('bg-si-ro') }));
    await p.locator('#cur-si-fix').tap({ force: true }); await p.waitForTimeout(200);
    ok(C.ro && !(await p.evaluate(() => !!document.getElementById('bg-si-ov'))), tag + ': view-only -> plain "SI", nothing opens');
    // ---- Kevin's review ----
    await p.evaluate(async () => {
      _authUser = { id: BG_CR_REVIEWER };
      const row = { id: 'req1', type: 'si', status: 'mapped', course_name: 'Buffalo Creek Golf Club', requester_name: 'Steve Miller', requester_id: 'steve-uid', created_at: new Date().toISOString(), note: 'Cart card says 7 on 5', replies: [],
        details: { courseId: 'buffalo-creek', courseName: 'Buffalo Creek Golf Club', tee: 'Blue', holes: 18, from: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], to: [9,11,3,15,7,1,13,17,5,8,10,18,14,12,6,4,16,2], changed: [5, 7], round: 'SIFIX' } };
      window.__row = row; window.__persist = null; window.__reply = null; window.__resolved = null;
      crFetchAll = async () => [window.__row]; crFetchEmails = async () => ({});
      invalidateCourseSavesCache = () => {}; getCourseSaves = async () => ({ 'buffalo-creek': { name: 'Buffalo Creek Golf Club', pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], tees: [{ label: 'Blue', rating: 72.2, slope: 127, sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2] }, { label: 'White', rating: 70.1, slope: 122 }] } });
      persistCourseScorecard = async (id, name, pars, sis, tees, opts) => { window.__persist = { id, name, sis, tees, opts }; return true; };
      uiPrompt = async (m, o) => (o && o.value) || '';
      crSendReply = async (row, text, st) => { window.__reply = { text, st }; return true; };
      crResolveRequest = async (id, st) => { window.__resolved = st; window.__row.status = st; return true; };
      sendPush = () => {};
      openCourseRequestQueue('mapped'); await new Promise(r => setTimeout(r, 600));
    });
    const K = await p.evaluate(() => { const card = [...document.querySelectorAll('#cr-q-list .card')][0]; const r = card ? card.getBoundingClientRect() : null;
      return card && { txt: card.textContent, chips: [...card.querySelectorAll('.bg-si-dchip')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), chg: card.querySelectorAll('.bg-si-dc.bg-si-dchg').length, approve: !!card.querySelector('.cr-q-approve'), reject: !!card.querySelector('.cr-q-reject'), bad: [...card.querySelectorAll('.bg-si-dc, .bg-si-dchip')].filter(e => { const q = e.getBoundingClientRect(); return q.right > r.right + 1; }).length }; });
    ok(K && /Hole HCP fix/.test(K.txt) && K.chips.join('|') === '5 13 → 7|7 7 → 13' && K.chg === 2 && K.approve && K.reject && K.bad === 0, tag + ': Kevin\'s Review card shows the fix (5: 13→7, 7: 7→13) with Approve / Reject', K);
    await p.screenshot({ path: '/tmp/v2249_kevin_' + W + '.png' });
    await p.locator('#cr-q-list .cr-q-approve').first().tap(); await p.waitForTimeout(700);
    const A = await p.evaluate(() => ({ persist: window.__persist, reply: window.__reply, resolved: window.__resolved }));
    ok(A.persist && A.persist.id === 'buffalo-creek' && A.persist.sis[4] === 7 && A.persist.sis[6] === 13 && !(A.persist.opts && A.persist.opts.auto), tag + ': Approve writes the course card for everyone (a deliberate save, not an auto one)', A.persist);
    ok(A.persist && A.persist.tees[0].sis[4] === 7 && A.persist.tees[1].sis === undefined, tag + ': the Blue tee\'s own card is fixed too, White left alone', A.persist && A.persist.tees);
    ok(A.reply && /approved/.test(A.reply.text) && A.reply.st === 'resolved' && A.resolved === 'resolved', tag + ': Steve is told it was approved', A);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2249_hole_hcp_fix on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2249_hole_hcp_fix on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
