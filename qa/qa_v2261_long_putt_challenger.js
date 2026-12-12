// qa_v2261_long_putt_challenger.js -- v2261 (Tyler 12/12): "I held the long putt at 34 ft but when Kevin measured his at
// 31 ft it said we split the pool. It should have told him I was still leading."  A putt by anyone but the standing leader
// only changes the Long Putt box when it is longer (new leader) or exactly equal (tie).
//   node qa_v2261_long_putt_challenger.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const toasts = []; showToast = (m) => { toasts.push(String(m)); };
    let saves = 0; saveGame = async () => { saves++; };
    try { t2ChatPost = () => {}; } catch (e) {}
    const ids = ['T', 'G', 'K', 'L'], nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins'];
    const mk = () => ({ code: 'LP1', players: ids.map((id, i) => ({ id: id, name: nm[i], firstName: nm[i].split(' ')[0], lastName: nm[i].split(' ')[1], hcp: 5 })),
      pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18], scores: { T: [], G: [], K: [], L: [] },
      games: { longPutt: { enabled: true, value: 5, participants: ids.slice() } }, createdAt: Date.now() });
    let sec = document.getElementById('longputt-entry-section'); if (!sec) { sec = document.createElement('div'); sec.id = 'longputt-entry-section'; document.body.appendChild(sec); }
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const chip = id => sec.querySelector('.junk-chip[data-lp-pid="' + id + '"]');
    const type = async (ft, inch) => { const f = sec.querySelector('#lp-ft'), i = sec.querySelector('#lp-in'); f.value = ft; if (i) i.value = inch; await f.onchange({}); await wait(20); };
    const snap = () => { const d = state.game.longPuttData; return { pid: d.pid, ft: d.ft, in: d.in, co: d.co || null, hint: (sec.querySelector('.bg-lp-hint') || { textContent: '' }).textContent, lbl: (sec.querySelector('.bg-dist-row span') || { textContent: '' }).textContent, ftBox: (sec.querySelector('#lp-ft') || {}).value, chal: [...sec.querySelectorAll('.bg-lp-chal')].map(x => x.dataset.lpPid), active: [...sec.querySelectorAll('.junk-chip.active[data-lp-pid]')].map(x => x.dataset.lpPid), tieRow: !!sec.querySelector('[data-lp-tie]'), toast: toasts[toasts.length - 1] || '', saves: saves }; };
    const out = {};
    const start = async () => { state.game = mk(); _bgLpAsk = null; toasts.length = 0; saves = 0; renderLongPuttEntry(); await chip('T').onclick(); await wait(20); await type('34', '0'); };
    // 1. Tyler holds 34'. Kevin is tapped -> a challenge, nothing changes yet
    await start(); out.base = snap();
    await chip('K').onclick(); await wait(20); out.picked = snap();
    await type('30', '6'); out.shorter = snap();
    // 2. Kevin longer -> new leader
    await chip('K').onclick(); await wait(20); await type('36', '2'); out.longer = snap();
    // 3. exact tie
    await start(); await chip('K').onclick(); await wait(20); await type('34', '0'); out.tie = snap();
    // 4. camera measurement with a distance standing asks for a name; then a shorter putt changes nothing
    await start(); { const f = sec.querySelector('#lp-ft'), i = sec.querySelector('#lp-in'); f.value = '30'; i.value = '6'; }
    const sd = sec.querySelector('#lp-ft').onchange; out.arRet = await sd('ar'); await wait(20); out.arAsk = snap();
    await chip('K').onclick(); await wait(30); out.arShort = snap();
    // 5. measured, longer, named Kevin -> leader
    { const f = sec.querySelector('#lp-ft'), i = sec.querySelector('#lp-in'); f.value = '40'; i.value = '0'; } await sec.querySelector('#lp-ft').onchange('ar'); await wait(20);
    await chip('K').onclick(); await wait(30); out.arLong = snap();
    // 6. tapping the leader backs out of a challenge; the leader's own typed correction still works; un-picking still works
    await start(); await chip('K').onclick(); await wait(20); await chip('T').onclick(); await wait(20); out.backOut = snap();
    await type('33', '0'); out.correct = snap();
    await chip('T').onclick(); await wait(20); out.unpick = snap();
    // 7. first pick + first distance unchanged (no standing distance -> no challenge)
    state.game = mk(); _bgLpAsk = null; renderLongPuttEntry(); await chip('K').onclick(); await wait(20); out.first = snap(); await chip('G').onclick(); await wait(20); out.repick = snap();
    return out;
  });
  ok(R.base.pid === 'T' && R.base.ft === 34, 'Tyler holds at 34 ft', R.base);
  ok(R.picked.pid === 'T' && R.picked.ft === 34 && R.picked.chal[0] === 'K' && R.picked.active[0] === 'T' && /Kevin.s putt/.test(R.picked.lbl) && R.picked.ftBox === '' && /Tyler leads at 34/.test(R.picked.hint) && !R.picked.tieRow, 'tapping Kevin starts a challenge: Tyler still the leader, empty box for Kevin, hint shown', R.picked);
  ok(R.shorter.pid === 'T' && R.shorter.ft === 34 && R.shorter.in === 0 && !R.shorter.co && /Tyler still leads at 34/.test(R.shorter.toast) && /Kevin/.test(R.shorter.toast) && !/splits/.test(R.shorter.toast) && R.shorter.saves === R.picked.saves, 'Kevin 30\' 6": Tyler still leads, nothing saved, no split', R.shorter);
  ok(R.shorter.chal.length === 0 && R.shorter.ftBox === '34', 'the box goes back to the leader\'s 34', R.shorter);
  ok(R.longer.pid === 'K' && R.longer.ft === 36 && R.longer.in === 2 && !R.longer.co && /Kevin takes the long putt lead/.test(R.longer.toast) && R.longer.saves > R.shorter.saves, 'Kevin 36\' 2": Kevin leads and it is saved', R.longer);
  ok(R.tie.pid === 'T' && R.tie.ft === 34 && JSON.stringify(R.tie.co) === '["K"]' && /ties Tyler/.test(R.tie.toast), 'exactly 34: tied, pool splits', R.tie);
  ok(R.arRet === false && R.arAsk.pid === 'T' && R.arAsk.ft === 34 && /Tap who made the 30/.test(R.arAsk.hint) && /Tap who made/.test(R.arAsk.toast), 'a camera measurement with a distance standing asks whose putt it was and changes nothing', [R.arRet, R.arAsk]);
  ok(R.arShort.pid === 'T' && R.arShort.ft === 34 && !R.arShort.co && /Tyler still leads/.test(R.arShort.toast), 'measured 30\' 6" named Kevin: Tyler still leads (the 12/12 bug)', R.arShort);
  ok(R.arLong.pid === 'K' && R.arLong.ft === 40, 'measured 40 named Kevin: Kevin leads', R.arLong);
  ok(R.backOut.pid === 'T' && R.backOut.ft === 34 && R.backOut.chal.length === 0 && R.backOut.tieRow, 'tapping the leader backs out of the challenge', R.backOut);
  ok(R.correct.pid === 'T' && R.correct.ft === 33, 'the leader\'s own typed correction still saves', R.correct);
  ok(R.unpick.pid === null && R.unpick.ft === null, 'tapping the leader again still clears the pick', R.unpick);
  ok(R.first.pid === 'K' && R.repick.pid === 'G', 'with no distance yet, picking and re-picking a name works as before', [R.first, R.repick]);
  ok(!errs.length, 'no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2261_long_putt_challenger ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
