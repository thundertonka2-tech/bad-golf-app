// qa/qa_v2211_details_start.js -- Start round button above Players on the round details sheet.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.SHOT;
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {}; showToast = () => {};
    const mk = (o) => Object.assign({ id: 'tn-s1', name: 'Buffalo Creek Golf Club', type: 'teetime', course: 'Buffalo Creek Golf Club', date: '2026-12-04', time: '07:00', status: 'scheduled', players: 'Tyler OConnor, Kevin Wells', playersList: [{ name: 'Tyler OConnor' }, { name: 'Kevin Wells' }], savedConfig: { games: { skins: { value: 1 } } } }, o || {});
    bgOpenRoundDetails(mk());
    const ov = document.getElementById('bg-rd-ov'); const st = ov.querySelector('.bg-rd-start');
    out.has = !!st; out.txt = st && st.textContent;
    out.beforePlayers = !!(st && st.nextElementSibling && st.nextElementSibling.classList.contains('bg-rd-h') && /Players/.test(st.nextElementSibling.textContent));
    let called = null; timesStartRound = async id => { called = 'times:' + id; };
    st.click(); await new Promise(r => setTimeout(r, 200)); out.called = called; out.closed = getComputedStyle(ov).display;
    // non tee-time: goes through the round actions start
    bgOpenRoundDetails(mk({ id: 'tn-s2', type: 'tourney' })); let a = null; const _h = document.getElementById('tam-start').onclick; document.getElementById('tam-start').onclick = async () => { a = state.activeTourneyForActions && state.activeTourneyForActions.id; };
    document.querySelector('#bg-rd-ov .bg-rd-start').click(); await new Promise(r => setTimeout(r, 200)); out.a = a; document.getElementById('tam-start').onclick = _h;
    bgOpenRoundDetails(mk({ status: 'live', activeCode: 'ABC' })); out.live = document.querySelector('#bg-rd-ov .bg-rd-start').textContent;
    bgOpenRoundDetails(mk({ status: 'complete' })); out.done = !!document.querySelector('#bg-rd-ov .bg-rd-start');
    bgOpenRoundDetails(mk());
    return out;
  });
  if (SHOT) await p.screenshot({ path: SHOT + '/v2211.png' });
  ok(R.has && R.txt === 'Start round', '1 Start round button', R);
  ok(R.beforePlayers, '2 sits right above Players', R);
  ok(R.called === 'times:tn-s1' && R.closed === 'none', '3 tee time starts through the tee-time start', R);
  ok(R.a === 'tn-s2', '4 other rounds start through the round actions start', R);
  ok(R.live === 'Join round now' && R.done === false, '5 live says Join; finished rounds have no button', R);
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2211_details_start ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
