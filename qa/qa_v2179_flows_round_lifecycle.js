// qa/qa_v2179_flows_round_lifecycle.js -- overnight QA (flows): a whole casual round through the REAL UI, as a guest,
// on a dead connection (every http request aborted = weak/no signal):
//   New round -> course search -> 3 guests via "Add a player" (one +2 handicap) -> remove one -> reorder -> Front 9 ->
//   putts + fairways on -> Start (unranked prompt) -> score 9 holes with the grid (incl. OTHER = 9) -> Finish ->
//   Round complete -> Close -> Rounds tab -> reload.
// Regression checks for patches 01 02 03 04 05 07 10.      node qa/qa_v2179_flows_round_lifecycle.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/supabase\.co/, r => r.abort()); await ctx.route(/^https?:/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  p.on('dialog', d => d.accept().catch(() => {}));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const tap = async (sel, w = 500) => { await p.locator(sel).first().click({ timeout: 5000 }); await p.waitForTimeout(w); };
  const bad = async () => p.evaluate(() => { const pn = document.querySelector('.panel.active'); const t = (pn ? pn.innerText : '') + ' ' + [...document.querySelectorAll('.modal-overlay.show')].map(e => e.innerText).join(' '); return t.match(/.{0,30}(NaN|undefined|\[object Object\]|Infinity).{0,20}/g) || []; });
  const badSeen = [];
  // ---- setup
  await p.evaluate(() => switchTab('setup')); await tap('#btn-new-game', 1200);
  await p.fill('#course-search', 'Buffalo'); await p.waitForTimeout(900); await tap('.course-list-row', 2200);
  await p.fill('#players-list .first-name', 'Tyler'); await p.fill('#players-list .last-name', 'OConnor'); await p.fill('#players-list .player-hcp', '5.4');
  let firstSaveMs = null;
  for (const [f, l, h] of [['Kevin', 'Wells', '+2'], ['Greg', 'Jackson', '12'], ['Zed', 'Drop', '3']]) {
    await tap('#btn-pick-roster', 900); await tap('#roster-add-new', 400);
    await p.locator('#roster-add-first').click(); await p.waitForTimeout(150);
    await p.keyboard.type(f); await p.locator('#roster-add-last').click(); await p.waitForTimeout(150); await p.keyboard.type(l);
    await p.locator('#roster-add-hcp').click(); await p.keyboard.type(h);
    const t0 = Date.now(); await tap('#roster-add-save', 50);
    await p.waitForFunction(() => document.getElementById('roster-add-save').textContent === 'Save player', null, { timeout: 30000 }).catch(() => {});
    if (firstSaveMs == null) firstSaveMs = Date.now() - t0;
    await p.waitForTimeout(400);
    if (f === 'Kevin') { const rl = await p.evaluate(() => document.getElementById('roster-list').innerText.replace(/\s+/g, ' ')); ok(/Kevin Wells HCP \+2/.test(rl) && !/HCP -2/.test(rl), 'P02 Bad Golf Users list shows the plus handicap as +2', rl.slice(0, 200)); }
    await tap('#roster-done-top', 700);
  }
  ok(firstSaveMs < 3000, 'P01 guest first "Save player" finishes fast offline (<3 s)', firstSaveMs);
  const names = await p.evaluate(() => [...document.querySelectorAll('#players-list .player-row')].map(r => r.querySelector('.first-name').value + ' ' + r.querySelector('.last-name').value));
  ok(names.join('|') === 'Tyler OConnor|Kevin Wells|Greg Jackson|Zed Drop', 'P04 each guest keeps its own name (no "Greg WellsJackson")', names);
  await tap('[data-preset="standard"]', 300); await tap('#btn-default-si', 300);
  await p.locator('#players-list .player-row').nth(3).locator('.player-remove-top').click(); await p.waitForTimeout(700);
  await p.locator('#players-list .player-row').nth(1).locator('.reorder-up').click(); await p.waitForTimeout(500);
  const order = await p.evaluate(() => [...document.querySelectorAll('#players-list .player-row')].map(r => r.querySelector('.first-name').value));
  ok(order.join('|') === 'Kevin|Tyler|Greg', 'remove Zed + move Kevin up', order);
  await p.locator('#setup-holes-field button', { hasText: 'Front 9' }).click(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.getElementById('nine-mode').value) === 'front9', 'Front 9 picked');
  await p.locator('label.track-row:has(#track-putts)').click(); await p.waitForTimeout(250);
  await p.locator('label.track-row:has(#track-fairways)').click(); await p.waitForTimeout(250);
  await tap('#btn-start-round', 1500);
  const conf = await p.evaluate(() => { const o = [...document.querySelectorAll('.modal-overlay.show, [class*=confirm], [class*=dialog]')].find(o => /unranked/i.test(o.innerText)); return o ? o.innerText.replace(/\s+/g, ' ') : ''; });
  ok(/unranked/i.test(conf) && !/no stroke indexes/.test(conf), 'P03 unranked prompt does not claim stroke indexes are missing when they are set', conf.slice(0, 260));
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Start anyway'); if (b) b.click(); });
  await p.waitForFunction(() => document.querySelector('.panel.active').id === 'panel-score' && !/Prepping your round/.test(document.body.innerText), null, { timeout: 40000 }).catch(() => {});
  await p.waitForTimeout(3000);
  const G = await p.evaluate(() => state.game && { n: state.game.players.length, h: state.game.players.map(x => x.hcp), holes: state.game.pars.length });
  ok(G && G.n === 3 && G.holes === 9 && G.h.join(',') === '-1,3,6', '9-hole course handicaps (+2 -> +1, 5.4 -> 3, 12 -> 6)', G);
  const meta = await p.evaluate(() => [...document.querySelectorAll('#panel-score .score-entry .meta')].map(m => m.textContent.replace(/\s+/g, ' ').trim()));
  ok(/^HCP \+1/.test(meta[0] || ''), 'P02 score row shows HCP +1 for the plus player', meta);
  // ---- score 9 holes
  await p.evaluate(() => { window.__lsw = []; const o = bgLsSet; bgLsSet = function (k, v) { try { if (String(k).indexOf('game:') === 0) { const g = JSON.parse(v); window.__lsw.push(Object.values(g.scores || {}).reduce((a, arr) => a + (arr || []).filter(x => x != null).length, 0) + (g.finishedAt ? 1000 : 0)); } } catch (e) {} return o.apply(this, arguments); }; });
  const ids = await p.evaluate(() => state.game.players.map(x => x.id));
  const plan = [[0, 1, 2], [1, 0, 0], [-1, 2, 'O9'], [0, 0, 0], [0, 1, 1], [2, 0, -1], [0, 0, 0], [1, 1, 1], [0, -1, 3]];
  for (let h = 1; h <= 9; h++) {
    ok(await p.evaluate(() => state.currentHole) === h, 'on hole ' + h);
    for (let k = 0; k < 3; k++) {
      const d = plan[h - 1][k], pid = ids[k];
      if (typeof d === 'string') {
        await p.locator(`#panel-score [data-other="${pid}"]`).click(); await p.waitForTimeout(500);
        await p.locator('input[placeholder="e.g. 9"]:visible').fill('9'); await p.waitForTimeout(200);
        await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Save' && b.closest('[class*=modal],[class*=overlay],[class*=dialog]')); if (b) b.click(); });
        await p.waitForTimeout(600);
      } else {
        const par = await p.evaluate(() => state.game.pars[state.currentHole - 1]);
        await p.locator(`#panel-score .sg[data-set="${par + d}"][data-pid="${pid}"]`).click(); await p.waitForTimeout(250);
      }
    }
    (await bad()).forEach(x => badSeen.push('hole ' + h + ': ' + x));
    if (h < 9) { await p.locator('#next-hole').click(); await p.waitForTimeout(500); }
  }
  const S = await p.evaluate(() => Object.values(state.game.scores).map(a => a.slice(0, 9).reduce((x, y) => x + (y || 0), 0)));
  ok(S.join(',') === '39,40,48', 'gross totals after 9 holes (OTHER = 9 counted)', S);
  await p.locator('#btn-end-early').click(); await p.waitForTimeout(3000);
  for (let k = 0; k < 3 && !(await p.evaluate(() => document.getElementById('summary-modal').classList.contains('show'))); k++) {
    await p.evaluate(() => { const o = [...document.querySelectorAll('.modal-overlay.show, [class*=confirm], [class*=dialog]')].filter(e => e.id !== 'summary-modal').find(o => [...o.querySelectorAll('button')].some(b => b.offsetParent)); if (!o) return; const bt = [...o.querySelectorAll('button')].filter(b => b.offsetParent); (bt.find(b => /finish|yes|end|ok/i.test(b.textContent)) || bt[bt.length - 1]).click(); });
    await p.waitForTimeout(2500);
  }
  const SUM = await p.evaluate(() => { const m = document.getElementById('summary-modal'); return { show: m.classList.contains('show'), fs: [...m.querySelectorAll('.bg-fs-row strong')].map(x => x.textContent.trim()), txt: m.innerText.replace(/\s+/g, ' ') }; });
  ok(SUM.show, 'Round complete opens after Finish');
  ok(/^1\. Tyler/.test(SUM.fs[0] || '') && /^2\. Kevin/.test(SUM.fs[1] || ''), 'P05 Final standings: equal units rank by net (Tyler net 37 first)', SUM.fs);
  ok(!/NaN|undefined|\[object Object\]/.test(SUM.txt), 'Round complete has no NaN/undefined', SUM.txt.slice(0, 300));
  await p.screenshot({ path: SHOT + '/v2179_flows_summary.png' });
  await p.waitForTimeout(9000);   // let every in-flight save (slow merge-reads) come back
  const LS = await p.evaluate(() => { const k = Object.keys(localStorage).find(k => k.indexOf('game:') === 0); const g = JSON.parse(localStorage.getItem(k)); return { n: Object.values(g.scores).reduce((a, arr) => a + arr.filter(x => x != null).length, 0), fin: !!g.finishedAt, trace: window.__lsw }; });
  const regress = LS.trace.findIndex((v, i) => i && v < LS.trace[i - 1]);
  ok(LS.n === 27 && LS.fin, 'P10 the saved round on this phone keeps all 27 scores and the Finish', LS);
  ok(regress < 0, 'P10 no older save ever wrote over a newer one', LS.trace.slice(Math.max(0, regress - 3), regress + 3));
  // ---- Reopen round & edit: fix Greg's hole 3 (9 -> 6), finish again
  await p.locator('#summary-reopen').click(); await p.waitForTimeout(2500);
  for (let k = 0; k < 3; k++) { const c = await p.evaluate(() => { const o = [...document.querySelectorAll('.modal-overlay.show, [class*=confirm], [class*=dialog]')].filter(e => e.id !== 'summary-modal').find(o => [...o.querySelectorAll('button')].some(b => b.offsetParent)); if (!o) return null; const t = o.innerText.replace(/\s+/g, ' ').slice(0, 120); const bt = [...o.querySelectorAll('button')].filter(b => b.offsetParent); (bt.find(b => /reopen|yes|ok|edit|continue/i.test(b.textContent)) || bt[bt.length - 1]).click(); return t; }); if (!c) break; await p.waitForTimeout(2000); }
  await p.evaluate(() => { try { if (window.bgGps && bgGps.close) bgGps.close(); } catch (e) {} document.querySelectorAll('#gps-overlay.open').forEach(o => o.classList.remove('open')); document.body.classList.remove('gps-open'); });
  const RO = await p.evaluate(() => ({ tab: document.querySelector('.panel.active').id, fin: state.game && state.game.finishedAt, re: state.game && state.game.reopenedAt, view: state.viewOnlyMode, hole: state.currentHole }));
  ok(RO.tab === 'panel-score' && !RO.fin && RO.re && !RO.view, 'Reopen round & edit lands on an editable Score screen', RO);
  for (let k = 0; k < 12 && (await p.evaluate(() => state.currentHole)) !== 3; k++) { const h = await p.evaluate(() => state.currentHole); await p.locator(h > 3 ? '#prev-hole' : '#next-hole').click(); await p.waitForTimeout(450); }
  await p.locator(`#panel-score [data-other="${ids[2]}"]`).click(); await p.waitForTimeout(500);
  await p.locator('input[placeholder="e.g. 9"]:visible').fill('6'); await p.waitForTimeout(200);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Save' && b.closest('[class*=modal],[class*=overlay],[class*=dialog]')); if (b) b.click(); });
  await p.waitForTimeout(800);
  ok(await p.evaluate((pid) => state.game.scores[pid][2], ids[2]) === 6, 'edited hole 3 after reopening');
  await p.evaluate(() => { const b = document.getElementById('btn-end-early'); b.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300);
  await p.locator('#btn-end-early').click(); await p.waitForTimeout(3000);
  for (let k = 0; k < 3 && !(await p.evaluate(() => document.getElementById('summary-modal').classList.contains('show'))); k++) {
    await p.evaluate(() => { const o = [...document.querySelectorAll('.modal-overlay.show, [class*=confirm], [class*=dialog]')].filter(e => e.id !== 'summary-modal').find(o => [...o.querySelectorAll('button')].some(b => b.offsetParent)); if (!o) return; const bt = [...o.querySelectorAll('button')].filter(b => b.offsetParent); (bt.find(b => /finish|yes|end|ok/i.test(b.textContent)) || bt[bt.length - 1]).click(); });
    await p.waitForTimeout(2500);
  }
  const SUM2 = await p.evaluate(() => document.getElementById('summary-modal').innerText.replace(/\s+/g, ' '));
  ok(/Greg Jackson Gross 45/.test(SUM2), 'Round complete after the re-finish shows Greg 45', SUM2.slice(0, 300));
  await p.waitForTimeout(9000);
  const LS2 = await p.evaluate((pid) => { const k = Object.keys(localStorage).find(k => k.indexOf('game:') === 0); const g = JSON.parse(localStorage.getItem(k)); return { h3: g.scores[pid][2], fin: !!g.finishedAt }; }, ids[2]);
  ok(LS2.h3 === 6 && LS2.fin, 'the edit and the re-finish are both saved on this phone', LS2);
  await p.locator('#summary-confirm').click().catch(() => {});
  const _c0 = Date.now(); await p.waitForFunction(() => !document.getElementById('summary-modal').classList.contains('show'), null, { timeout: 20000 }).catch(() => {});
  ok(!(await p.evaluate(() => document.getElementById('summary-modal').classList.contains('show'))), 'Close closes Round complete (bounded saves on a dead connection)', Date.now() - _c0);
  // ---- Rounds tab (twice at once, like the tab + a live-round discovery re-run)
  await p.evaluate(() => switchTab('rounds')); await p.waitForTimeout(500);
  const R = await p.evaluate(async () => { await Promise.all([loadRounds(), loadRounds()]); await new Promise(r => setTimeout(r, 500)); const L = document.getElementById('rounds-list'); return { rows: L.querySelectorAll('.rounds-row').length, txt: L.innerText.replace(/\s+/g, ' ').slice(0, 200), empty: getComputedStyle(document.getElementById('rounds-empty-card')).display }; });
  ok(R.rows === 1 && R.empty === 'none' && /Greg 45/.test(R.txt), 'P07 Rounds shows the finished round exactly once', R);
  await p.reload(); await p.waitForTimeout(2600); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R2 = await p.evaluate(async () => { switchTab('rounds'); await loadRounds(); const L = document.getElementById('rounds-list'); return { rows: L.querySelectorAll('.rounds-row').length, txt: L.innerText.replace(/\s+/g, ' ').slice(0, 200) }; });
  ok(R2.rows === 1 && /COMPLETE/i.test(R2.txt), 'after reload the round is still listed, complete', R2);
  ok(!badSeen.length, 'no NaN/undefined on the score screen', badSeen);
  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_flows_round_lifecycle ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
