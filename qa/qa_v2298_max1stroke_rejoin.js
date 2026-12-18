// qa/qa_v2298_max1stroke_rejoin.js
// Tyler 12/18: (1) "Max of 1 stroke per hole" under "No strokes on par 3s"; (2) a round a friend started and put me in
// is offered when I come back to the app (it only looked at this phone's last round and events before).
//   node qa/qa_v2298_max1stroke_rejoin.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(async () => {
    const out = {};
    const sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
    const tot = (h, rules) => sis.reduce((a, si, i) => a + strokesOnHole(h, si, pars[i], rules, 18), 0);
    const mx = (h, rules) => Math.max(...sis.map((si, i) => strokesOnHole(h, si, pars[i], rules, 18)));
    out.off24 = [tot(24, {}), mx(24, {})];
    out.on24 = [tot(24, { maxOneStroke: true }), mx(24, { maxOneStroke: true })];
    out.on12 = tot(12, { maxOneStroke: true }); out.off12 = tot(12, {});
    out.on40 = [tot(40, { maxOneStroke: true }), mx(40, { maxOneStroke: true })];
    out.plus = [tot(-4, { maxOneStroke: true }), Math.min(...sis.map((si, i) => strokesOnHole(-22, si, pars[i], { maxOneStroke: true }, 18)))];
    out.both = tot(24, { maxOneStroke: true, noPar3Strokes: true });
    // the setup screen: checkbox exists right under "No strokes on par 3s", and survives a saved config
    const cb = document.getElementById('hcp-max-one-stroke'), p3 = document.getElementById('hcp-no-par3-strokes');
    out.ui = !!cb && !!p3 && p3.closest('label').nextElementSibling === cb.closest('label') && /Max of 1 stroke per hole/.test(cb.closest('label').textContent);
    // event rules form
    const holder = document.createElement('div'); holder.innerHTML = bgHcpRulesFormHtml('qx', { maxOneStroke: true }); document.body.appendChild(holder);
    out.evRead = bgHcpRulesRead('qx').maxOneStroke === true;
    out.evSummary = bgHcpRulesSummary({ maxOneStroke: true });
    out.evNoHcp = bgHcpRulesNorm({ noHandicaps: true, maxOneStroke: true }).maxOneStroke === false;
    // rejoin finder: a friend's live round from today's invites is offered
    const me = 'u-me';
    window._authUser = { id: me }; try { _authUser = { id: me }; } catch (e) {}
    const g = { code: 'ALBA1', course: 'Buffalo Creek', players: [{ id: 'k', name: 'Kevin Wells', uid: 'u-k' }, { id: 't', name: 'Tyler OConnor', uid: me }], scores: { k: [4], t: [] }, createdAt: Date.now() };
    const q = { select() { return q; }, eq() { return q; }, gte() { return q; }, in() { return q; }, order() { return q; }, limit() { return Promise.resolve({ data: [{ game_code: 'ALBA1', status: 'pending' }] }); } };
    try { supa = { from: (t) => { out.table = t; return q; }, rpc: () => Promise.resolve({}) }; } catch (e) { out.supaErr = String(e); }
    try { loadGame = async (code) => code === 'ALBA1' ? g : null; } catch (e) { out.lgErr = String(e); }
    try { getTourneys = async () => []; } catch (e) {}
    out.modal = !!document.querySelector('.modal-overlay.show'); out.modal2 = !!document.querySelector('.modal.show'); out.uip = window._uiPromptOpen; document.querySelectorAll('.modal-overlay.show,.modal.show').forEach(e => e.classList.remove('show')); window._uiPromptOpen = 0;
    let asked = null; try { uiConfirm = async (msg) => { asked = msg; return false; }; } catch (e) {}
    await checkLiveRoundRejoin();
    out.asked = asked; out.table = out.table || null;
    return out;
  });
  const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '   ' + JSON.stringify(d)); };
  ok(R.off24[0] === 24 && R.off24[1] === 2, 'off: a 24 gets 24 strokes, two on the hardest holes', R.off24);
  ok(R.on24[0] === 18 && R.on24[1] === 1, 'on: a 24 gets one stroke on every hole, never two', R.on24);
  ok(R.on12 === 12 && R.off12 === 12, 'on: a 12 is unchanged', [R.on12, R.off12]);
  ok(R.on40[0] === 18 && R.on40[1] === 1, 'on: a 40 is still one a hole', R.on40);
  ok(R.plus[0] === -4 && R.plus[1] === -1, 'on: a plus handicap gives back at most one a hole', R.plus);
  ok(R.both === 14, 'with no par-3 strokes too: 18 holes minus the 4 par 3s', R.both);
  ok(R.ui, 'setup: "Max of 1 stroke per hole" sits right under "No strokes given on par 3s"', R.ui);
  ok(R.evRead && /max 1 stroke a hole/.test(R.evSummary) && R.evNoHcp, 'event rules: saved, summarised, off with no handicaps', R);
  ok(R.table === 'game_invites' && /live right now at Buffalo Creek/.test(String(R.asked)), 'coming back: a friend\'s live round I was put in is offered', { m: [R.modal, R.modal2, R.uip], t: R.table, a: R.asked, e: R.supaErr || R.lgErr });
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
