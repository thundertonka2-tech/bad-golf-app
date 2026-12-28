// qa/qa_v2182_tourney_pools.js -- v2182 Tyler decisions (tournaments): Q10 Tournament Summary gross + "+N net",
// Q13 a Pools tile for every field pool in the Summary's order, Q29 Event Leaderboard Quota rows = pool tile rows,
// Q31 no leader pill beside my "You:" line. Synthetic events (qa_v2179_tourney_specs.js) + the Bad Golf Wednesday fixture.
//   node qa/qa_v2182_tourney_pools.js golf-app.html
const L = require('./qa_v2179_tourney_lib.js'); const S = require('./qa_v2179_tourney_specs.js'); const path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const run = async (key, W, dark, fn, shot) => { const { ctx, p, errs } = await L.openPage(b, W, dark, FILE);
    const spec = key === 'fixture' ? { real: EV, id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, me: 'g1b', settings: EV.settings } : L.withGross(S[key](), 1);
    const r = await p.evaluate(`(async () => { const spec = ${JSON.stringify(spec)}; let E;
      if (spec.real) { const rows = spec.real.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at })); const evPlayers = []; rows.forEach(r => r.data.players.forEach(p => { if (!evPlayers.some(x => x.display_name === p.name)) evPlayers.push({ id: 'TP-' + evPlayers.length, display_name: p.name, handicap: p.hcp, team: null }); }));
        E = { T: { id: spec.id, name: spec.name, num_days: 1, status: 'active', settings: spec.settings, commissioner_id: 'u0' }, rows: rows, evPlayers: evPlayers, groupsDb: [], membersDb: [], dayNums: { 1: 1 } }; }
      else E = __qaBuild(spec);
      __qaInstall(E, spec.me); const T = E.T; const raw = E.rows; const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim();
      const myG = () => raw.find(r => r.data.players.some(x => x.id === spec.me)).data; ${fn} })()`);
    if (shot) { try { await p.locator(shot[0]).first().screenshot({ path: shot[1] }); } catch (e) {} }
    await ctx.close(); return { r, errs }; };
  const boardPools = `const g = myG(); state.game = g; state.viewOnlyMode = false; state.currentHole = 18; _t2BoardFilterScope[g.code] = 'total';
    switchTab('board'); renderBoard(); bgFieldLive(g); await wait(600); renderBoard(); await wait(1800); _bgGT.closedBoard = {}; bgGtPaint(true); await wait(300);
    const pc = document.getElementById('board-pools-card'); pc.scrollIntoView();
    const cards = [...pc.querySelectorAll('.bg-gt-card')]; const br = pc.getBoundingClientRect();
    return { keys: cards.map(c => c.dataset.gtKey), names: cards.map(c => N(c.querySelector('.bg-gt-name').textContent)), pills: cards.map(c => N((c.querySelector('.bg-gt-pill, .bg-gt-sum') || {}).textContent)),
      now: N((pc.querySelector('.bg-gt-now') || {}).textContent), txt: cards.map(c => N(c.innerText)), clip: [...pc.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > br.right + 1; }).length };`;
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    // ---- Q10: Tournament Summary pool tiles: gross big, "+N net" under it; Skins = top winner's total won ----
    { const { r, errs } = await run('evA', W, dark, `const rows = bgPotRowsForEvent(T, raw); const host = document.createElement('div'); host.id = 'qa-sum'; host.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;padding:12px;background:var(--bg-page, var(--bg))';
        host.innerHTML = _bgPotTableHtml(rows, 'Tournament Summary'); document.body.appendChild(host); const br = host.getBoundingClientRect();
        const t = [...host.querySelectorAll('.bg-pot-tile')].map(x => ({ nm: N(x.querySelector('.bg-pot-nm').textContent), amt: N(x.querySelector('.bg-pot-amt').textContent), net: N((x.querySelector('.bg-pot-net') || {}).textContent), right: Math.round(x.getBoundingClientRect().right - x.querySelector('.bg-pot-amt').getBoundingClientRect().right) }));
        const sk = (await t2ComputeFieldSkins(raw, T.settings.tourneySkins)).perDay[0];
        return { t, perSkin: sk.skinValue, topPay: Math.max.apply(null, sk.rows.map(x => x.payout)), topNet: Math.max.apply(null, sk.rows.map(x => x.net)), clip: [...host.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > br.right + 1; }).length };`, W === 390 ? ['#qa-sum', SHOT + '/v2182_summary_' + W + '.png'] : null);
      const f = rx => r.t.find(x => rx.test(x.nm)) || {};
      const sk = f(/^Skins/), q = f(/^Quota/), ln = f(/^Low Net/), c4 = f(/#4/), bb = f(/^Birdie Bump/);
      ok(sk.amt === String(Math.round(r.topPay)) && sk.amt !== String(Math.round(r.perSkin)) && sk.net === '+' + Math.round(r.topNet) + ' net', 'Q10 ' + tag + ' Skins: big = the top winner\'s total won (not one skin), "+N net" under it', { sk, perSkin: r.perSkin, topPay: r.topPay });
      ok(q.amt === '128' && q.net === '+108 net', 'Q10 ' + tag + ' Quota pool: 1st place gross 128 (80% of 160) big, +108 net under it', q);
      ok(ln.amt === '80' && ln.net === '+70 net' && c4.amt === '40' && c4.net === '+35 net', 'Q10 ' + tag + ' Low Net 80 / +70 net, CTP #4 40 / +35 net', { ln, c4 });
      ok(bb.amt === '26' && !bb.net, 'Q10 ' + tag + ' Birdie Bump (no pot) keeps its single number', bb);
      ok(r.clip === 0 && r.t.every(x => x.right <= 14), 'Q10 ' + tag + ' amounts pinned right, nothing runs off', r);
      ok(!errs.length, 'Q10 ' + tag + ' no page errors', errs); }
    // ---- Q13 + Q31: Pools has a tile per field pool, Summary order, Quota first; no leader pill beside "You:" ----
    { const { r, errs } = await run('evA', W, dark, boardPools, ['#board-pools-card', SHOT + '/v2182_pools_evA_' + W + (dark ? 'd' : '') + '.png']);
      ok(JSON.stringify(r.names.slice(0, 5)) === JSON.stringify(['Quota pool', 'Skins', 'Closest to Pin', 'Low Net', 'Birdie Bump']), 'Q13 ' + tag + ' evA Pools: Quota, Skins, CTP, Low Net, Birdie Bump (Summary order)', r.names);
      const ctp = r.txt[2] || '', skins = r.txt[1] || '', low = r.txt[3] || '';
      ok(/Heath Stanley/.test(ctp) && /\+35/.test(ctp) && /Nobody logged — no units/.test(ctp) /* v2446 (Tyler 12/28): every group is in, so the unlogged hole no longer reads "Not logged yet" */ && /3 of 4 logged/.test(ctp), 'Q13 ' + tag + ' CTP tile: each hole, winner, units, the unlogged hole', ctp);
      ok(/Kevin Wells 5 skins \+12/.test(skins) && /Tied · 5 skins/.test(skins), 'Q13 ' + tag + ' Skins tile: skins and units per player', skins);
      ok(/MC Donk 65 net \+70/.test(low) && /Tyler OConnor 77 net −10/.test(low), 'Q13 ' + tag + ' Low Net tile: net score and units per player', low);
      ok(/^You:/.test(r.now) && r.pills[0] === '', 'Q31 ' + tag + ' Quota pool: no leader pill beside the "You:" line', [r.now, r.pills[0]]);
      ok(r.clip === 0 && !errs.length, 'Q13 ' + tag + ' fits, no page errors', [r.clip, errs]); }
    { const { r } = await run('evB', W, dark, boardPools);
      ok(JSON.stringify(r.names.slice(0, 5)) === JSON.stringify(['Quota pool', 'Long Putt Pool', 'Par 3 Greenie', 'Low Net', 'Birdie Bump']), 'Q13 ' + tag + ' evB Pools: Quota, Long Putt Pool, Greenie, Low Net, Birdie Bump', r.names); }
    { const { r } = await run('fixture', W, dark, boardPools, W === 320 ? ['#board-pools-card', SHOT + '/v2182_pools_badwed_320d.png'] : null);
      ok(r.names[0] === 'Quota pool' && r.names[1] === 'Closest to Pin' && r.pills[0] === '', 'Q13/Q31 ' + tag + ' Bad Golf Wednesday: CTP pool tile after the Quota pool; no "Tied 0" pill beside You:', { names: r.names, pills: r.pills }); }
    // ---- Q29: Event Leaderboard Quota block = the pool tile's rows ----
    { const { r, errs } = await run('fixture', W, dark, `state.game = myG(); await openEventLeaderboard(T); await wait(2600); const q = document.getElementById('ev-field-quota'); q.scrollIntoView(); const br = q.getBoundingClientRect();
        const rows = [...q.querySelectorAll('.bg-qf-row')];
        return { n: rows.length, fq: q.querySelectorAll('.bg-gt-fq').length, old: q.querySelectorAll('.bg-fs-row, .bg-qf-res').length, me: q.querySelectorAll('.bg-gt-fq.is-me').length, rk: rows.map(x => N(x.querySelector('.bg-gt-rk').textContent)),
          big: rows.map(x => N(x.querySelector('.bg-gt-fqr b').textContent)), sub: rows.map(x => N(x.querySelector('.bg-gt-fqr small').textContent)), first: N(rows[0].innerText), av: q.querySelectorAll('.bg-gt-fq .bg-gt-av').length,
          clip: [...q.querySelectorAll('*')].filter(e => { const z = e.getBoundingClientRect(); return z.width && z.right > br.right + 1; }).length };`, ['#ev-field-quota', SHOT + '/v2182_evlb_quota_' + W + (dark ? 'd' : '') + '.png']);
      ok(r.n === 9 && r.fq === 9 && r.old === 0 && r.av === 9, 'Q29 ' + tag + ' Event Leaderboard Quota: 9 pool-tile rows with bubbles, no old VS QUOTA rows', r);
      ok(r.rk.slice(0, 5).join() === 'T1,T1,T1,T1,5' && r.big[0] === '+25' && r.sub[0] === '0 vs quota' && /21 pts · quota 21/.test(r.first), 'Q29 ' + tag + ' ranks, units big, "+/- vs quota" under it, pts · quota', r);
      ok(r.me === 1 && r.clip === 0 && !errs.length, 'Q29 ' + tag + ' my row highlighted, fits, no page errors', [r.me, r.clip, errs]); }
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_tourney_pools ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
