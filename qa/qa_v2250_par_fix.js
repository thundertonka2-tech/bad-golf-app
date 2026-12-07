// qa/qa_v2250_par_fix.js -- Tyler 12/07: "do the same thing to allow them to change par as well". Par + Hole HCP tabs in
// one sheet, one Save, per-tee par cards, Kevin's review + approve writes the course. Real Chromium, phone widths, real taps.
//   node qa/qa_v2250_par_fix.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const start = (o) => p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      const red = o.PARS.slice(); red[4] = 5;   // the ladies' card legitimately plays 5 as a par 5
      const players = [['A','Steve','Miller',6,'Blue'],['B','Kevin','Wells',14,'Blue'],['C','Amy','Lee',20,'Red']].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3], teeLabel: a[4] }));
      const scores = {}; players.forEach(pl => scores[pl.id] = o.PARS.map((v, i) => i < 4 ? v : null));
      const g = { code: 'PARFIX' + (o.k || ''), players, scores, pars: o.PARS.slice(), sis: o.SIS.slice(), teePars: o.noTee ? {} : { Blue: o.PARS.slice(), Red: red }, hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'Buffalo Creek Golf Club', courseId: 'buffalo-creek', createdAt: Date.now() - 3e6, games: {}, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }, { label: 'Red', rating: 70, slope: 120 }] };
      if (o.finished) g.finishedAt = Date.now();
      window.__saved = 0; window.__req = null;
      saveGame = async () => { window.__saved++; return true; }; gpsResolveMyId = () => 'A'; getMeName = async () => 'Steve Miller'; _authUser = { id: 'steve-uid' };
      crCreate = async (type, payload) => { window.__req = { type, payload }; return { id: 'req1' }; };
      try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      state.game = g; state.currentHole = 5; state.viewOnlyMode = !!o.view; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      window.__g = g; return true;
    }, Object.assign({ PARS, SIS }, o));
    const rd = () => p.evaluate(() => {
      const ov = document.getElementById('bg-si-ov'); if (!ov) return null; const sh = ov.querySelector('.bg-si-sheet'); const r = sh.getBoundingClientRect();
      const cells = [...ov.querySelectorAll('.bg-si-cell')];
      return { tab: (ov.querySelector('.bg-si-tab.bg-si-tabon') || {}).dataset ? ov.querySelector('.bg-si-tab.bg-si-tabon').dataset.tab : null, tabs: ov.querySelectorAll('.bg-si-tab').length,
        badges: [...ov.querySelectorAll('.bg-si-tab')].map(t => (t.querySelector('.bg-si-badge') || {}).textContent || ''), vals: cells.map(c => Number(c.querySelector('.bg-si-v').textContent)),
        chg: cells.filter(c => c.classList.contains('bg-si-chg')).map(c => Number(c.dataset.i) + 1), pads: [...ov.querySelectorAll('.bg-si-num')].map(e => e.textContent).join(','),
        on: (ov.querySelector('.bg-si-num.bg-si-on') || {}).textContent || '', tot: (ov.querySelector('.bg-si-tot') || {}).textContent || '', nlab: [...ov.querySelectorAll('.bg-si-nlab')].map(e => e.textContent).join('|'),
        save: ov.querySelector('.bg-si-save').disabled, saveTxt: ov.querySelector('.bg-si-save').textContent, title: ov.querySelector('.bg-si-title').textContent,
        minPad: Math.min(...[...ov.querySelectorAll('.bg-si-num, .bg-si-tab')].map(e => e.getBoundingClientRect().height)),
        bad: [...ov.querySelectorAll('.bg-si-cell, .bg-si-num, .bg-si-tab, .bg-si-tot, .bg-si-ft .bg-btn')].filter(e => { const q = e.getBoundingClientRect(); return q.right > r.right + 1 || q.left < r.left - 1; }).length, over: document.documentElement.scrollWidth > innerWidth };
    });
    await start({ dark });
    let C = await p.locator('#cur-par-fix').evaluate(e => ({ ro: e.classList.contains('bg-si-ro'), txt: e.textContent.trim(), si: document.getElementById('cur-si-fix').textContent.trim(), w: document.querySelector('.par').scrollWidth <= document.querySelector('.par').clientWidth + 1 }));
    ok(!C.ro && /^Par\s*4 \/ 5\s*✎$/.test(C.txt) && /SI\s*13/.test(C.si), tag + ': the Score screen shows "Par 4 / 5 ✎ · SI 13 ✎" (Red card plays 5 as a par 5), both tappable', C);
    await p.locator('#cur-par-fix').tap(); await p.waitForTimeout(300);
    let R = await rd();
    ok(R && R.title === 'Fix the card' && R.tab === 'par' && R.tabs === 2 && R.pads === '3,4,5,6' && R.on === '4', tag + ': tapping Par opens the sheet on the Par tab, hole 5 on 4, a 3-4-5-6 pad', R);
    ok(R && /Total par\s*71$/.test(R.tot) && /Front · Par 35/.test(R.nlab) && /Back · Par 36/.test(R.nlab), tag + ': it shows Front 35, Back 36, Total 71', { tot: R.tot, nlab: R.nlab });
    ok(R && R.save && R.minPad >= 40 && R.bad === 0 && !R.over, tag + ': Save off until a change; thumb-sized; nothing off the sheet', R);
    await p.locator('#bg-si-ov .bg-si-pnum[data-p="5"]').tap(); await p.waitForTimeout(120);
    R = await rd();
    ok(R.vals[4] === 5 && R.chg.join() === '5' && /72\s*71$/.test(R.tot) && /Front · Par 36/.test(R.nlab) && R.badges[0] === '1' && !R.save && /\(1\)/.test(R.saveTxt), tag + ': hole 5 -> par 5: marked, total 72 (was 71), Par tab badge 1, Save (1)', R);
    await p.screenshot({ path: '/tmp/v2250_par_' + W + '.png' });
    await p.locator('#bg-si-ov .bg-si-tab[data-tab="si"]').tap(); await p.waitForTimeout(120);
    R = await rd(); ok(R.tab === 'si' && R.vals[4] === 13 && R.pads.split(',').length === 18, tag + ': the Hole HCP tab keeps working beside it', { tab: R.tab, v: R.vals[4] });
    await p.locator('#bg-si-ov .bg-si-num[data-v="7"]').tap(); await p.waitForTimeout(120);
    R = await rd(); ok(R.badges.join() === '1,2' && /\(3\)/.test(R.saveTxt), tag + ': both tabs count their changes; one Save for all 3', { b: R.badges, s: R.saveTxt });
    await p.fill('#bg-si-note', 'Card says 5 is a par 5');
    await p.locator('#bg-si-ov .bg-si-save').tap(); await p.waitForTimeout(700);
    const S = await p.evaluate(() => { const g = window.__g; return { pars5: g.pars[4], blue5: g.teePars.Blue[4], red5: g.teePars.Red[4], red4: g.teePars.Red[3], sis5: g.sis[4], pe: g.parEdit && { ch: g.parEdit.changed, by: g.parEdit.byName, prev5: g.parEdit.prev.pars[4] }, si: g.siEdit && g.siEdit.changed, saved: window.__saved, req: window.__req, ov: !!document.getElementById('bg-si-ov'),
      chip: document.getElementById('cur-par-fix').className, par: document.getElementById('cur-par').textContent, totA: parTotalFor(g, 'A'), totC: parTotalFor(g, 'C') }; });
    ok(S.pars5 === 5 && S.blue5 === 5 && S.red5 === 5 && S.red4 === 3 && S.pe && S.pe.ch.join() === '5' && S.pe.prev5 === 4 && S.pe.by === 'Steve Miller', tag + ': the round\'s par and the Blue card are fixed, the log keeps the old card', S);
    ok(S.sis5 === 7 && S.si && S.si.join() === '5,7' && S.saved >= 1 && !S.ov, tag + ': the handicap swap saved in the same go', S);
    ok(/bg-si-edited/.test(S.chip) && S.par === '5' && S.totA === 72 && S.totC === 72, tag + ': the chip reads Par 5 and shows it was fixed; Blue total follows (72), Red stays 72', S);
    const q = S.req && S.req.payload;
    ok(S.req && S.req.type === 'si' && q.details.parChanged.join() === '5' && q.details.parTo[4] === 5 && q.details.parFrom[4] === 4 && q.details.changed.join() === '5,7' && q.note === 'Card says 5 is a par 5', tag + ': one request to Kevin carries the par and the handicap change', q && q.details);
    // a ladies' card that legitimately differs is left alone: Steve (Blue) fixes hole 5 4->5 while Red already says 5... and fixes hole 4 3->4 while Red says 3 -> Red follows
    // par-only fix, no tee cards
    await start({ dark, k: 'P', noTee: true });
    await p.locator('#cur-par-fix').tap(); await p.waitForTimeout(200);
    await p.locator('#bg-si-ov .bg-si-cell[data-i="13"]').tap(); await p.locator('#bg-si-ov .bg-si-pnum[data-p="4"]').tap(); await p.waitForTimeout(100);
    await p.locator('#bg-si-ov .bg-si-save').tap(); await p.waitForTimeout(600);
    const P = await p.evaluate(() => ({ p14: window.__g.pars[13], si: window.__g.siEdit, req: window.__req && window.__req.payload.details }));
    ok(P.p14 === 4 && !P.si && P.req && P.req.parChanged.join() === '14' && P.req.changed.length === 0 && P.req.to[0] === 9, tag + ': a par-only fix leaves the handicaps alone and still sends the card', P);
    // finished / view-only
    await start({ dark, k: 'F', finished: true });
    C = await p.locator('#cur-par-fix').evaluate(e => e.classList.contains('bg-si-ro'));
    await p.locator('#cur-par-fix').tap({ force: true }); await p.waitForTimeout(200);
    ok(C && !(await p.evaluate(() => !!document.getElementById('bg-si-ov'))), tag + ': finished round -> plain "Par", nothing opens');
    // ---- commissioner only in tournament + league play ----
    const lock = (o) => p.evaluate(async (o) => {
      const g = window.__g; delete g.finishedAt; state.viewOnlyMode = false; _authRole = 'user'; _authUser = { id: o.me };
      delete g.t2; delete g.lg;
      if (o.t2) g.t2 = { tournamentId: 't1', groupId: 'g1', managerIds: ['commish-uid', 'admin2-uid'] };
      if (o.lg) { g.lg = { sid: o.sid, wid: 'w1' }; window.__rpc = 0; supa = { rpc: async (name, args) => { window.__rpc++; return { data: [{ user_id: 'commish-uid', role: 'commissioner' }, { user_id: 'co-uid', role: 'co_commissioner' }, { user_id: 'steve-uid', role: 'player' }] }; } }; }
      state.game = g; renderScoreEntry(); await new Promise(r => setTimeout(r, 250)); renderScoreEntry();
      window.__toast = ''; const _st = showToast; showToast = (m) => { window.__toast = m; };
      document.getElementById('cur-par-fix').click(); await new Promise(r => setTimeout(r, 150));
      const open = !!document.getElementById('bg-si-ov'); try { document.getElementById('bg-si-ov').remove(); } catch (e) {}
      showToast = _st;
      return { par: document.getElementById('cur-par-fix').classList.contains('bg-si-ro'), si: document.getElementById('cur-si-fix').classList.contains('bg-si-ro'), open, toast: window.__toast, rpc: window.__rpc };
    }, o);
    await start({ dark, k: 'L' });
    let L = await lock({ t2: true, me: 'steve-uid' });
    ok(L.par && L.si && !L.open && /tournament play only the commissioner/.test(L.toast), tag + ': tournament round, a player: both chips plain, a tap explains only the commissioner can change it', L);
    L = await lock({ t2: true, me: 'commish-uid' });
    ok(!L.par && !L.si && L.open, tag + ': tournament round, the commissioner: the sheet opens', L);
    L = await lock({ t2: true, me: 'admin2-uid' });
    ok(L.open, tag + ': tournament round, an admin the commissioner named: allowed (same rights as the director)', L);
    L = await lock({ lg: true, sid: 's-' + W + '-a', me: 'steve-uid' });
    ok(L.par && !L.open && /league play only the commissioner/.test(L.toast) && L.rpc >= 1, tag + ': league round, a player: locked after checking the league roster', L);
    L = await lock({ lg: true, sid: 's-' + W + '-b', me: 'commish-uid' });
    ok(!L.par && L.open, tag + ': league round, the commissioner: the sheet opens', L);
    L = await lock({ lg: true, sid: 's-' + W + '-c', me: 'co-uid' });
    ok(L.open, tag + ': league round, a co-commissioner: allowed', L);
    L = await lock({ me: 'steve-uid' });
    ok(L.open, tag + ': casual round: anyone in it, as before', L);
    // ---- Kevin ----
    const kevin = async (details) => p.evaluate(async ({ details, PARS, SIS }) => {
      document.querySelectorAll('#cr-queue-ov').forEach(e => e.remove());
      _authUser = { id: BG_CR_REVIEWER };
      const red = PARS.slice(); red[4] = 5;
      const row = { id: 'req1', type: 'si', status: 'mapped', course_name: 'Buffalo Creek Golf Club', requester_name: 'Steve Miller', requester_id: 'steve-uid', created_at: new Date().toISOString(), note: 'Card says 5 is a par 5', replies: [], details };
      window.__row = row; window.__persist = null; window.__reply = null; window.__resolved = null;
      crFetchAll = async () => [window.__row]; crFetchEmails = async () => ({});
      invalidateCourseSavesCache = () => {}; getCourseSaves = async () => ({ 'buffalo-creek': { name: 'Buffalo Creek Golf Club', pars: PARS.slice(), sis: SIS.slice(), tees: [{ label: 'Blue', rating: 72.2, slope: 127, pars: PARS.slice(), sis: SIS.slice() }, { label: 'Red', rating: 70, slope: 120, pars: red }] } });
      persistCourseScorecard = async (id, name, pars, sis, tees, opts) => { window.__persist = { id, pars, sis, tees, opts }; return true; };
      uiPrompt = async (m, o) => (o && o.value) || '';
      crSendReply = async (row, text, st) => { window.__reply = { text, st }; return true; };
      crResolveRequest = async (id, st) => { window.__resolved = st; window.__row.status = st; return true; };
      sendPush = () => {};
      openCourseRequestQueue('mapped'); await new Promise(r => setTimeout(r, 600));
      const card = [...document.querySelectorAll('#cr-q-list .card')][0]; const r = card.getBoundingClientRect();
      return { txt: card.textContent, labs: [...card.querySelectorAll('.bg-si-dlab')].map(e => e.textContent), chips: [...card.querySelectorAll('.bg-si-dchip')].map(x => x.textContent.replace(/\s+/g, ' ').trim()), bad: [...card.querySelectorAll('.bg-si-dc, .bg-si-dchip')].filter(e => e.getBoundingClientRect().right > r.right + 1).length };
    }, { details, PARS, SIS });
    const both = q.details;
    let K = await kevin(both);
    ok(/Par \+ HCP fix/.test(K.txt) && /Pars · 1 hole changed · par 71 → 72/.test(K.labs[0]) && /Hole handicaps · 2 holes changed/.test(K.labs[1]) && K.chips.join('|') === '5 4 → 5|5 13 → 7|7 7 → 13' && K.bad === 0, tag + ': Kevin\'s card says "Par + HCP fix" and shows both changes', K);
    await p.screenshot({ path: '/tmp/v2250_kevin_' + W + '.png' });
    await p.locator('#cr-q-list .cr-q-approve').first().tap(); await p.waitForTimeout(700);
    let A = await p.evaluate(() => ({ persist: window.__persist, reply: window.__reply }));
    ok(A.persist && A.persist.pars[4] === 5 && A.persist.sis[4] === 7 && A.persist.tees[0].pars[4] === 5 && A.persist.tees[0].sis[4] === 7 && A.persist.tees[1].pars[4] === 5 && A.persist.tees[1].pars[3] === 3 && !(A.persist.opts && A.persist.opts.auto), tag + ': Approve writes the par and handicaps to the course and the Blue card; the Red card is untouched', A.persist);
    ok(A.reply && /par \+ handicap fix is approved/.test(A.reply.text), tag + ': Steve is told the par + handicap fix was approved', A.reply);
    K = await kevin(P.req);
    ok(/Par fix/.test(K.txt) && !/HCP/.test(K.txt.replace('Hole HCP', '')) && K.labs.length === 1, tag + ': a par-only request reads "Par fix" with just the pars', K);
    await p.locator('#cr-q-list .cr-q-approve').first().tap(); await p.waitForTimeout(700);
    A = await p.evaluate(() => window.__persist);
    ok(A && A.pars[13] === 4 && A.sis.join() === SIS_J(), tag + ': approving a par-only fix leaves the course handicaps as they were', A);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  function SIS_J() { return SIS.join(); }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2250_par_fix on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2250_par_fix on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f));
  process.exit(fails.length ? 1 : 0);
})();
