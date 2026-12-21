// qa/qa_v2333_event_pools.js -- Tyler 12/21: whole-event pools for multi-day tourneys (Low Net, Quota, Stableford,
// Most GIRs, Fewest Putts): own entry each, winner takes all or 80/20, must play every day to win, pays when every day is done.
//   node qa/qa_v2333_event_pools.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 500)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(1800);
  const R = await p.evaluate(() => {
    document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    const PARS = [4,4,4,4,3,5,4,4,4, 4,4,4,4,3,5,4,4,4], SIS = PARS.map((_, i) => i + 1);
    // gross score per hole = par + over[h]; Tyler scratch, Kevin +1/hole on 6 holes, Hoon even par but misses day 3, Bob bogey golf
    const mk = (day, finished, who) => ({ code: 'D' + day, pars: PARS, sis: SIS, t2: { day: day, group: 1 }, finishedAt: finished ? Date.now() : null, hcpRules: { pct: 100 },
      players: who.map(w => ({ id: w.id, name: w.name, hcp: 0, rawHcp: 0 })),
      scores: Object.fromEntries(who.map(w => [w.id, PARS.map((pp, h) => pp + (w.over[h] || 0))])),
      puttsData: Object.fromEntries(who.map(w => [w.id, PARS.map((pp, h) => w.putts)])) });
    const T = { id: 'T', name: 'Tyler OConnor', over: [], putts: 2 }, K = { id: 'K', name: 'Kevin Wells', over: [1,0,1,0,1,0,1,0,1,0,1,0], putts: 2 },
          H = { id: 'H', name: 'Hoon Choi', over: [-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], putts: 1 }, B = { id: 'B', name: 'Bob Vandyke', over: new Array(18).fill(1), putts: 2 };
    const rounds = [mk(1, true, [T, K, H, B]), mk(2, true, [T, K, H, B]), mk(3, true, [T, K, B])];
    const t = { num_days: 3, settings: { eventPools: { lowNet: { on: true, value: 20, payout: 'winner' }, quota: { on: true, value: 10, payout: '8020' }, stableford: { on: true, value: 10 }, girs: { on: true, value: 5 }, putts: { on: true, value: 5 } } } };
    const EP = bgComputeEventPools(rounds.map(x => ({ data: x })), t);
    const P = k => EP.pools.find(x => x.key === k);
    const sumAll = EP.pools.reduce((s, x) => s + x.rows.reduce((a, r) => a + r.money, 0), 0);
    const live = bgComputeEventPools(rounds.map((x, i) => ({ data: Object.assign({}, x, i === 2 ? { finishedAt: null, scores: Object.fromEntries(Object.keys(x.scores).map(k => [k, x.scores[k].map((v, h) => h < 9 ? v : null)])) } : {}) })), t);
    const one = bgComputeEventPools(rounds.slice(0, 1).map(x => ({ data: x })), { num_days: 1, settings: t.settings });
    return { n: EP.pools.length, done: EP.done, ln: P('lowNet'), q: P('quota'), sf: P('stableford'), gi: P('girs'), pu: P('putts'), sumAll: Math.round(sumAll * 100) / 100,
      livePaying: live.pools.some(x => x.paying), liveLeader: live.pools[0].leader && live.pools[0].leader.name, one: one, html: bgEventPoolsStandingsHtml(EP).length, tot: EP.totalsByKey };
  });
  const names = r => r.rows.filter(x => x.winner).map(x => x.name).join();
  ok(R.n === 5 && R.done, 'five pools, every day done', R.n);
  ok(names(R.ln) === 'Tyler OConnor' && R.ln.pot === 80 && R.ln.rows.find(r => r.name === 'Tyler OConnor').money === 60 && R.ln.rows.find(r => r.name === 'Hoon Choi').money === -20, 'Event Low Net: Tyler (Hoon skipped Day 3 so he cannot win though he is lower) takes 80, everyone pays 20', R.ln.rows);
  ok(R.ln.rows.find(r => r.name === 'Hoon Choi').all === false && R.ln.rows.find(r => r.name === 'Hoon Choi').days === 2, 'Hoon shows with 2 of 3 days', R.ln.rows.find(r => r.name === 'Hoon Choi'));
  ok(R.q.payout === '8020' && R.q.places.length === 2 && R.q.places[0].names[0] === 'Tyler OConnor' && R.q.places[1].names[0] === 'Kevin Wells' && R.q.rows.find(r => r.name === 'Tyler OConnor').money === 22 && R.q.rows.find(r => r.name === 'Kevin Wells').money === -2, 'Event Quota 80/20: Tyler 1st (+22), Kevin 2nd (32 pot x 20% - 10 = -3.6?)', R.q.rows);
  ok(names(R.sf) === 'Tyler OConnor', 'Event Stableford: Tyler', R.sf.rows.map(r => r.name + ':' + r.stat));
  ok(R.gi.rows[0].name === 'Tyler OConnor' || names(R.gi).indexOf('Tyler OConnor') >= 0, 'Event Most GIRs includes Tyler (all greens)', R.gi.rows.map(r => r.name + ':' + r.stat));
  ok(R.pu.rows.filter(r => r.winner).length === 3 && R.pu.rows.find(r => r.name === 'Hoon Choi').money === -5 && !R.pu.rows.find(r => r.name === 'Hoon Choi').winner, 'Event Fewest Putts: a three-way tie at 108 splits the pot; Hoon (fewer, but missed a day) pays his entry', R.pu.rows.map(r => r.name + ':' + r.stat + ':' + r.money));
  ok(Math.abs(R.sumAll) < 0.02, 'zero-sum across all pools', R.sumAll);
  ok(!R.livePaying && R.liveLeader === 'Tyler OConnor', 'mid Day 3: nothing pays yet, Tyler leads', [R.livePaying, R.liveLeader]);
  ok(R.one === null, 'a one-day tourney has no event pools', R.one);
  ok(R.html > 500, 'standings tiles render', R.html);
  // the editor
  const E = await p.evaluate(async () => { window.__s = null; t2MergeSettings = async (id, fn) => { const s = {}; fn(s); window.__s = s; return true; };
    const t = { id: 'E1', num_days: 3, settings: {} }; bgEventPoolsEditor(t, () => {}); await new Promise(r => setTimeout(r, 200));
    document.querySelector('.bg-evp-head[data-k="quota"]').click(); await new Promise(r => setTimeout(r, 100));
    document.querySelector('.bg-evp-po[data-k="quota"][data-p="8020"]').click(); await new Promise(r => setTimeout(r, 100));
    const v = document.querySelector('.bg-evp-val[data-k="quota"]'); v.value = '25';
    document.querySelector('.bg-evp-head[data-k="girs"]').click(); await new Promise(r => setTimeout(r, 100));
    return { tiles: document.querySelectorAll('.bg-evp-tile').length };
  });
  await p.screenshot({ path: SHOT + '/v2333_event_pools_editor.png' });
  const E2 = await p.evaluate(async () => { document.querySelector('.bg-evp-save').click(); await new Promise(r => setTimeout(r, 300)); return window.__s; });
  ok(E.tiles === 5 && E2 && E2.eventPools.quota.on && E2.eventPools.quota.value === 25 && E2.eventPools.quota.payout === '8020' && E2.eventPools.girs.on && E2.eventPools.girs.value === 20, 'editor: turn Quota on at 25 u, 80/20; GIRs on at the default 20; Save writes settings.eventPools', E2);
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
