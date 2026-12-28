// qa/qa_v2358_screens_bubbles_text.js -- v2358: player bubbles in league / tourney lists, 48 px tile buttons at 320,
// one ring on the trip amount box, badge names left in English, no literal <br> in the game help, score-row labels that fit.
//   node qa/qa_v2358_screens_bubbles_text.js golf-app.html       (fake Supabase, nothing live)
const L = require('./lib_mobile.js'), { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js');
const S = {}; SURFACES.forEach(s => { S[s.name] = 'await (' + s.open.toString() + ')();'; });
const T = 'aaaaaaaa-0000-4000-8000-000000000001';
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 300)); };
(async () => {
  const { srv, base } = await L.startServer(process.argv[2] || 'golf-app.html'); const b = await L.launch();
  const page = async (w, o) => { const p = await L.newPage(b, base, { width: w, height: w < 360 ? 568 : 844 }, o || {}); await L.boot(p, base); await p.evaluate(MARK_BOOT); return p; };
  const go = async (p, body) => { await p.evaluate('(' + RESET.toString() + ')()').catch(() => {}); await p.evaluate('(async()=>{' + PRE + body + '})()'); await p.waitForTimeout(250); };
  const bub = p => p.evaluate(() => ({ n: [...document.querySelectorAll('.bg-nma')].filter(e => e.getClientRects().length).length, over: document.documentElement.scrollWidth - innerWidth }));
  for (const [w, dark] of [[390, false], [320, true]]) {
    const p = await page(w, { dark });
    for (const [name, body, min] of [['league standings', S['league: standings'], 4], ['league week', S['league: week'], 4], ['league schedule', S['league: schedule'], 4], ['league season', S['league: season'], 4],
      ['tourney handicaps', `await openT2HcpEditor(await t2Get('${T}'));await W(900);`, 12], ['tourney check-in', `await openT2PaidSheet(await t2Get('${T}'));await W(800);`, 12], ['tourney carts', `await openT2Home('${T}',{edit:true});await W(900);await openT2Carts(2,'dddddddd-0000-4000-8000-000000000002');await W(900);`, 4]]) {
      let e = ''; await go(p, body).catch(x => { e = x.message.slice(0, 120); }); const r = await bub(p); ok(!e && r.n >= min && r.over <= 0, w + ' ' + name + ': bubbles, no side scroll', [r, e]);
    }
    await go(p, S['tourneys']); /* v2427 (Tyler 12/26: "all tournaments should start off collapsed"): tap them open first */ await p.evaluate(async () => { for (let i = 0; i < 6; i++) { const row = document.querySelector('#t2-list .t2-collapsed-row'); if (!row) break; row.click(); await new Promise(r => setTimeout(r, 800)); } });
    const bt = await p.evaluate(() => [...document.querySelectorAll('#t2-list .bg-evseg button')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().width)));
    if (w === 320) ok(bt.length && bt.every(x => x >= 44), '320 tourney tile buttons >= 44', bt);   // the house rule is a 44px tap target; on a 320px phone Chat / Edit are 44px wide now (this said 48)
    ok(p.__errs.length === 0, w + ' no page errors', p.__errs.slice(0, 3)); await p.context().close();
  }
  { const p = await page(390); const r = await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div class="bgtx-amtwrap"><span>$</span><input class="bgtx-amt" id="qa-amt"></div>'); const i = document.getElementById('qa-amt'); i.focus(); const c = getComputedStyle(i), d = getComputedStyle(i.parentElement); return [c.outlineStyle, c.boxShadow, d.boxShadow !== 'none']; });
    ok(r[0] === 'none' && r[1] === 'none' && r[2], 'trip amount: only the box around it shows the ring', r); await p.context().close(); }
  for (const lg of ['es', 'ko', 'ja', 'zh']) {
    const p = await page(390, { ls: { bg_lang: lg } }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ['Par Bandits', 'Sultans of Slice', 'Week Winner', 'Team Coach', '14 of 77', 'HCP 2.5 · Plays 4 · Blue tees'].map(x => bgT(x)));
    ok(r[0] === 'Par Bandits' && r[1] === 'Sultans of Slice' && r[2] === 'Week Winner' && r[3] === 'Team Coach', lg + ' names stay as they are', r);
    ok(lg === 'es' || r[4] === '14/77', lg + ' a count of things is not a count of people', r[4]); ok(!/Plays|Blue/.test(r[5]), lg + ' handicap line translated', r[5]);
    await go(p, S['badges']); const nm = await p.evaluate(() => [...document.querySelectorAll('.bgb-rc-nm')].map(e => e.textContent)); ok(nm.length && nm.every(x => /^[\x20-\x7e’]+$/.test(x)), lg + ' badge names in English', nm);
    await go(p, S['league: week']); const wk = await p.evaluate(() => [...document.querySelectorAll('.bg-pill[data-tc="week"]')].filter(e => e.offsetParent).map(e => e.textContent)); ok(wk.length && !wk.some(x => /open|空き|空位|빈자리|libres/.test(x)), lg + ' an open week does not read as an empty seat', wk);
    if (lg === 'ja' || lg === 'zh') { await go(p, S['board: live leaderboard']); const cut = await p.evaluate(() => [...document.querySelectorAll('#board-sc-tiles .bg-ss-line > .bg-ss-lab')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)); ok(!cut.length, lg + ' score row labels are not cut', cut); }
    await go(p, `const h=document.createElement('button');document.body.appendChild(h);openGameHelpPopover('skins',h);await W(500);`).catch(() => {}); const raw = await p.evaluate(() => /<br>|<strong>/.test(document.body.innerText)); ok(!raw, lg + ' game help shows no code');
    await p.context().close();
  }
  await b.close(); srv.close(); console.log(fails.length ? 'FAIL ' + (n - fails.length) + '/' + n : 'PASS  qa_v2358_screens_bubbles_text ' + n + '/' + n); fails.forEach(f => console.log('  ✗ ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FATAL', e.message); process.exit(1); });
