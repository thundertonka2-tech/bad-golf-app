// qa/qa_v2213_t2_details_start.js -- tournament on Home: details card with Start tourney / Start group.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.SHOT;
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const out = {}; showToast = () => {};
    const mk = (st, manage) => ({ kind: 'evSched', evKind: 't2', tid: 'ev1', course: 'Buffalo Creek Golf Club',
      t2Tile: { name: 'Senior Sunday', tee: '7:00 AM', grp: 1, who: 'Josh Varnado, Steve M, Frank L, Larry P, Tyler OConnor' },
      t2Det: { ev: { id: 'ev1', name: 'Senior Sunday', status: st, _manage: manage, settings: { dayGames: { 1: { skins: { value: 1 }, lownet: { buyin: 5 } } } } }, dayId: 'd1', dayNum: 1, date: '2026-12-06', myGid: 'g1', grp: 1 } });
    t2CanManage = ev => !!(ev && ev._manage);
    const calls = []; t2GetX = async id => ({ ok: true, data: { id, name: 'Senior Sunday' } });
    t2StartEventNow = async () => { calls.push('event:' + (_t2Current && _t2Current.id)); };
    t2StartDay = async (dayId, n, o) => { calls.push('day:' + dayId + ':' + n + ':' + ((o && o.onlyGroupId) || 'all')); };
    let opened = null; openT2Home = async (id, o) => { opened = id + ':' + !!(o && o.view); };
    // organizer, not started
    bgOpenT2Details(mk('scheduled', true));
    const ov = document.getElementById('bg-rd-ov');
    out.a = { btn: (ov.querySelector('.bg-rd-start') || {}).textContent, txt: ov.textContent, bets: ov.querySelectorAll('.bg-rd-bet').length, h: (ov.querySelector('.bg-rd-h') || {}).textContent, ppl: ov.querySelectorAll('.bg-rd-p').length };
    window.__shot = 1;
    return out;
  });
  if (SHOT) await p.screenshot({ path: SHOT + '/v2213.png' });
  const R2 = await p.evaluate(async () => {
    const out = {}; const calls = []; showToast = () => {};
    const mk = (st, manage) => ({ kind: 'evSched', evKind: 't2', tid: 'ev1', course: 'Buffalo Creek Golf Club', t2Tile: { name: 'Senior Sunday', tee: '7:00 AM', grp: 1, who: 'Tyler OConnor' },
      t2Det: { ev: { id: 'ev1', name: 'Senior Sunday', status: st, _manage: manage, settings: {} }, dayId: 'd1', dayNum: 1, date: '2026-12-06', myGid: 'g1', grp: 1 } });
    t2StartEventNow = async () => { calls.push('event'); }; t2StartDay = async (dayId, n, o) => { calls.push('day:' + ((o && o.onlyGroupId) || 'all')); };
    let opened = null; openT2Home = async (id, o) => { opened = id + ':' + !!(o && o.view); };
    document.querySelector('#bg-rd-ov .bg-rd-start').click(); await new Promise(r => setTimeout(r, 300)); out.c1 = calls.slice();
    bgOpenT2Details(mk('live', false)); out.liveBtn = document.querySelector('#bg-rd-ov .bg-rd-start').textContent;
    document.querySelector('#bg-rd-ov .bg-rd-start').click(); await new Promise(r => setTimeout(r, 300)); out.c2 = calls.slice();
    bgOpenT2Details(mk('scheduled', false)); out.noBtn = !document.querySelector('#bg-rd-ov .bg-rd-start'); out.note = (document.querySelector('#bg-rd-ov .bg-rd-note') || {}).textContent;
    document.querySelector('#bg-rd-ov .bg-rd-more').click(); out.opened = opened;
    return out;
  });
  const R3 = await p.evaluate(async () => {
    const mk = { kind: 'evSched', evKind: 't2', tid: 'ev1', course: 'X', t2Tile: { name: 'S', tee: '7:00 AM', grp: 1, who: 'A' }, t2Det: { ev: { id: 'ev1', status: 'scheduled', _manage: true, settings: {} }, dayId: 'd1', dayNum: 1, date: '2026-12-06', myGid: 'g1', grp: 1 } };
    let ed = null; bgOpenT2Event = async id => { ed = id; };
    bgOpenT2Details(mk); const lbl = document.querySelector('#bg-rd-ov .bg-rd-more').textContent;
    document.querySelector('#bg-rd-ov .bg-rd-more').click(); await new Promise(r => setTimeout(r, 200));
    return { lbl, ed };
  });
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(R.a.btn === 'Start tourney', '1 organizer sees Start tourney', R.a);
  ok(/Sunday, December 6/.test(R.a.txt) && /7:00 AM/.test(R.a.txt) && R.a.bets === 2 && R.a.ppl === 5 && /Group 1 \(5\)/.test(R.a.h), '2 date, tee, group players, bets', R.a);
  ok(R2.c1.join() === 'event', '3 Start tourney starts the event (which lands my scorer group in its round)', R2.c1);
  ok(R2.liveBtn === 'Start group 1' && R2.c2[1] === 'day:g1', '4 once started: Start group starts only my group', R2);
  ok(R2.noBtn && /organizer starts/.test(R2.note), '5 a player before the start sees a note, no button', R2);
  ok(R2.opened === 'ev1:true', '6 a player: Tournament page opens the event in view mode', R2.opened);
  ok(R3.lbl === 'Edit tourney' && R3.ed === 'ev1', '6b organizer: Edit tourney opens that tourney\'s edit screen', R3);
  ok(/!_t2ForceEdit && !\(_opts && _opts\.view\)\)/.test(src), '7 view mode skips the setup hub');
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2213_t2_details_start ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
