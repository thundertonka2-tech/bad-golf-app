// qa/qa_v2206_multi_quota.js -- more than one Quota bet on a card (Tyler 12/3).
//   node qa/qa_v2206_multi_quota.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 700)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  // ---------- engine ----------
  let S = await p.evaluate(() => {
    const P = ['Tyler', 'Kevin', 'Roland', 'Chris'].map((f, i) => ({ id: 'q' + i, name: f + ' Test', firstName: f, lastName: 'Test', hcp: [4, 15, 10, 12][i], playsGross: false }));
    const sc = { q0: [4,4,5,3,4,5,3,3,4,4,5,2,4,5,4,4,3,5], q1: [5,5,6,4,5,4,5,4,6,5,4,4,5,6,5,6,4,5], q2: [4,5,5,4,5,5,4,3,5,4,5,3,5,5,4,6,3,4], q3: [5,4,6,3,5,5,5,4,5,5,5,4,4,6,5,5,4,6] };
    const g = { code: 'QAQX', players: P, scores: sc, pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], hcpRules: { pct: 100, holes: 18, noPar3Strokes: true },
      games: { quota: { mode: 'perpoint', net: true, basis: 'auto', value: 1, participants: ['q0', 'q1'], participantNames: ['Tyler Test', 'Kevin Test'] },
               quotaMore: [{ mode: 'perpoint', net: true, basis: 'auto', value: 1, participants: ['zz-old-1', 'zz-old-2'], participantNames: ['Kevin Test', 'Roland Test'] },
                           { mode: 'pool', net: true, basis: 'auto', buyin: 5, payout: 'winner', participantNames: ['Tyler Test', 'Roland Test', 'Chris Test'] }] } };
    const m = computeAllGameMoney(g);
    const row = k => m.byGame.find(b => b.key === k);
    return { q: row('quota'), x1: row('quotaX1'), x2: row('quotaX2'), sum: Object.values(m.combined).reduce((a, b) => a + b, 0),
      sums: m.byGame.map(b => Math.round(Object.values(b.money).reduce((a, c) => a + c, 0) * 100) / 100) };
  });
  ok(S.q && S.q.label === 'Quota: Tyler vs Kevin' && S.q.money.q0 === 9 && S.q.money.q1 === -9 && S.q.money.q2 === 0, '1 the main Quota is the Tyler v Kevin head-to-head and is labelled so', S.q);
  ok(S.x1 && S.x1.label === 'Quota: Kevin vs Roland' && S.x1.money.q1 === -4 && S.x1.money.q2 === 4 && S.x1.money.q0 === 0, '2 a second Quota bet settles on its own (found by name even when the saved ids are stale)', S.x1);
  ok(S.x2 && /Quota: Tyler vs Roland vs Chris/.test(S.x2.label) && S.x2.money.q1 === 0, '3 a third, 3-player entry-pool Quota bet works too', S.x2);
  ok(Math.abs(S.sum) < 0.01 && S.sums.every(v => Math.abs(v) < 0.01), '4 every game row and the total add to zero', S);
  // ---------- setup: add another Quota bet ----------
  S = await p.evaluate(async () => {
    try { resetSetupForm && resetSetupForm(); } catch (e) {}
    const list = document.getElementById('players-list'); list.innerHTML = '';
    [['Tyler', 'Test', 4], ['Kevin', 'Test', 15], ['Roland', 'Test', 10], ['Chris', 'Test', 12]].forEach(r => addPlayerRow(r[0], r[1], r[2], false, true));
    document.getElementById('game-quota').checked = true; document.getElementById('game-quota').dispatchEvent(new Event('change', { bubbles: true }));
    state.quotaExtras = []; renderQuotaExtras();
    const add = document.getElementById('quota-extra-add'); add.click();
    const chips = [...document.querySelectorAll('#quota-extra-list .bg-qx-p')].map(x => x.textContent);
    document.querySelector('#quota-extra-list .bg-qx-p[data-n="Kevin Test"]').click();
    document.querySelector('#quota-extra-list .bg-qx-p[data-n="Roland Test"]').click();
    const v = document.querySelector('#quota-extra-list .bg-qx-val'); v.value = '2'; v.dispatchEvent(new Event('change', { bubbles: true }));
    const on = [...document.querySelectorAll('#quota-extra-list .bg-qx-p.active')].map(x => x.dataset.n);
    const players = getCurrentSetupPlayers().map((p, i) => ({ id: 'id' + i, name: p.name }));
    const cfg = bgQuotaExtrasCfg(state.quotaExtras, players, { basis: 'auto' });
    const btnOk = !document.querySelector('#quota-extra-wrap button[style]');
    return { chips, on, cfg, btnOk, state: state.quotaExtras };
  });
  ok(S.chips.length === 4, '5 the extra Quota bet offers every player on the card', S.chips);
  ok(S.on.join() === 'Kevin Test,Roland Test' && S.cfg.length === 1 && S.cfg[0].value === 2 && S.cfg[0].participants.join() === 'id1,id2' && S.cfg[0].participantNames.join() === 'Kevin Test,Roland Test', '6 picking Kevin + Roland at 2 a point saves that bet', S);
  ok(S.btnOk, '7 no inline-styled buttons', S.btnOk);
  S = await p.evaluate(() => { const one = [{ names: ['Kevin Test'], mode: 'perpoint', value: 1 }]; return bgQuotaExtrasCfg(one, [{ id: 'a', name: 'Kevin Test' }], {}).length; });
  ok(S === 0, '8 a bet with fewer than 2 players is not saved', S);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2206_multi_quota ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
