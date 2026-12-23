// qa/qa_v2182_tourney_misc.js -- v2182 Tyler decisions (tournaments): Q11 "Unit totals" heading, Q12 rank by the event's
// format, Q14 GPS "Group · Event" bubble, Q15 tied cup label, Q16 a-e, Q32 TV columns at 1280, Q34 wizard dots,
// Q35 Configure Day Save blue, Known: breakdown Total == Unit totals (evB Rambo +51).
//   node qa/qa_v2182_tourney_misc.js golf-app.html
const L = require('./qa_v2179_tourney_lib.js'); const S = require('./qa_v2179_tourney_specs.js'); const path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const run = async (key, W, dark, fn, opt) => { const { ctx, p, errs } = await L.openPage(b, W, dark, FILE);
    if (opt && opt.vp) await p.setViewportSize(opt.vp);
    const spec = key === 'fixture' ? { real: EV, id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, me: 'g1b', settings: EV.settings } : L.withGross(S[key](), 1);
    if (opt && opt.mut) opt.mut(spec);
    const r = await p.evaluate(`(async () => { const spec = ${JSON.stringify(spec)}; let E;
      if (spec.real) { const rows = spec.real.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at })); const evPlayers = []; rows.forEach(r => r.data.players.forEach(p => { if (!evPlayers.some(x => x.display_name === p.name)) evPlayers.push({ id: 'TP-' + evPlayers.length, display_name: p.name, handicap: p.hcp, team: null }); }));
        E = { T: { id: spec.id, name: spec.name, num_days: 1, status: 'active', settings: spec.settings, commissioner_id: 'u0' }, rows: rows, evPlayers: evPlayers, groupsDb: [], membersDb: [], dayNums: { 1: 1 } }; }
      else E = __qaBuild(spec);
      __qaInstall(E, spec.me); const T = E.T; const raw = E.rows; const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim();
      const myG = () => raw.find(r => r.data.players.some(x => x.id === spec.me)).data; ${fn} })()`);
    await ctx.close(); return { r, errs }; };
  const tag = '390';
  // Q11
  { const { r, errs } = await run('evA', 390, false, `state.game = myG(); await openEventLeaderboard(T); await wait(2600); const ov = [...document.querySelectorAll('.modal-overlay.show')].pop(); return [...ov.querySelectorAll('h3')].map(h => N(h.textContent));`);
    ok(r.includes('Unit totals') && !r.includes('Awards'), 'Q11 Event Leaderboard heading reads "Unit totals" (not "Awards")', r); ok(!errs.length, 'Q11 no page errors', errs); }
  // Q12: a net event ranks by net on Score / Board / Round complete / Games sheet; a gross event by gross
  const rankFn = `const g = myG(); state.game = g; state.viewOnlyMode = false; bgFieldLive(g); await wait(700);
      const net = bgEvRankNet(g); const ord = M => M.rows.filter(r => r.thru).map(r => [r.name, r.netPar, r.grossPar, r.rank]);
      const F0 = bgScFieldModel(g); const F = { rows: F0.rows.slice().sort((a, b) => ((a.thru ? 0 : 1) - (b.thru ? 0 : 1)) || ((a.place || 999) - (b.place || 999))) }; /* v2311: the Score field shows my group first -- rank order is checked on the places */ const mineFirst = F0.split > 0 && F0.rows.slice(0, F0.split).every(r => !r.ro) && F0.rows.slice(F0.split).every(r => r.ro); const own = bgScStandModel(g); bgBoardFieldSet(g, raw.map(r => r.data)); _t2BoardFilterScope[g.code] = 'total'; const B = bgBoardFieldModel(g);
      const rb = bgRbFieldModel(g, raw); if (net === false) bgScRankBy(g, rb); else bgScStandRankNet(rb);
      return { net, mineFirst, F: ord(F), own: ord(own), B: ord(B), rb: ord(rb) };`;
  const sortedBy = (L2, i) => L2.every((x, k) => !k || L2[k - 1][i] <= x[i]);
  { const { r, errs } = await run('fixture', 390, false, rankFn);
    ok(r.net === true && ['F', 'own', 'B', 'rb'].every(k => r[k].length && sortedBy(r[k], 1)), 'Q12 Bad Golf Wednesday (stroke, handicaps) is a net event: Score field, own card, Board field, Games sheet all rank by net', r);
    ok(r.F[0][3] === '1' || r.F[0][3] === 'T1', 'Q12 the place follows the net order', r.F.slice(0, 3)); ok(r.mineFirst, 'v2311 Score field: my group first, then everyone else', r.mineFirst); ok(!errs.length, 'Q12 no page errors', errs); }
  { const { r } = await run('evA', 390, false, rankFn, { mut: s => { s.settings.hcpRules = { pct: 100, set: true, basis: 'full', noHandicaps: true }; s.days[1].groups.forEach(G => { G.extra = Object.assign({}, G.extra || {}, { hcpRules: { pct: 100, set: true, basis: 'full', noHandicaps: true } }); }); } });
    ok(r.net === false && ['F', 'own', 'B', 'rb'].every(k => r[k].length && sortedBy(r[k], 2)), 'Q12 a no-handicap event is a gross event: every screen ranks by gross', r); }
  // Q14
  { const { r, errs } = await run('evA', 390, false, `const g = myG(); state.game = g; updateGpsMoneyMatch(); const a = N(document.getElementById('gps-mm-money').innerText); await wait(1500); updateGpsMoneyMatch(); return { a, b: N(document.getElementById('gps-mm-money').innerText), cls: document.getElementById('gps-mm-money').className };`);
    ok(/^−15$/.test(r.a) && /^−102$/.test(r.b) && /neg/.test(r.cls), 'Q14 GPS bubble (v2239: one number): group −15 until the event reads, then event −102', r); ok(!errs.length, 'Q14 no page errors', errs); }
  { const { r } = await run('fixture', 390, false, `const g = myG(); state.game = g; updateGpsMoneyMatch(); await wait(1500); updateGpsMoneyMatch(); return N(document.getElementById('gps-mm-money').innerText);`);
    ok(/^\+10$/.test(r), 'Q14 a cart with no group games shows the event total (v2239: +10)', r); }
  // Q15 + Known
  const bdFn = `const g = myG(); state.game = g; state.viewOnlyMode = false; _t2BoardFilterScope[g.code] = 'total'; switchTab('board'); renderBoard(); await wait(2600); try { bgBdTilesPaint(); } catch (e) {} await wait(200);
      const bd = document.getElementById('money-breakdown'); const tb = [...bd.querySelectorAll('table')].pop(); return { rows: [...tb.querySelectorAll('tbody tr')].map(tr => [...tr.cells].map(c => N(c.textContent))), tiles: N((bd.querySelector('.bg-bd-tiles') || {}).innerText) };`;
  { const { r } = await run('evD', 390, false, bdFn);
    ok(r.rows.length === 8 && r.rows.every(x => x.includes('Tied — entries returned')) && /Tournament prize pool Tied — entries returned/.test(r.tiles), 'Q15 tied cup: the Tournament prize pool reads "Tied — entries returned" (table and tiles)', r); }
  { const { r } = await run('evB', 390, false, bdFn);
    const ram = r.rows.find(x => x[0] === 'Rambo') || [];
    ok(ram[ram.length - 1] === '+40', 'Known: evB Per-game breakdown Total for Rambo = +40 (Unit totals; +51 before v2260, when the Quota pool never settled on a past day with a cart stuck at 9)', ram); }
  // Q16a
  { const { r } = await run('evA', 390, false, `_t2Current = T; t2CanManage = () => true; const st = showToast; showToast = () => {}; await openT2DayConfig(1); await wait(1500); let s = null; try { s = gatherSetup(); } catch (e) {} showToast = st;
      return { holes: s && s.games && s.games.ctp && s.games.ctp.holes, shown: [...document.querySelectorAll('#ctp-holes-row .junk-chip')].filter(c => c.style.display !== 'none').length };`);
    ok(JSON.stringify(r.holes) === '[4,8,12,17]' && r.shown === 18, 'Q16a Configure Day with no course keeps CTP holes 4, 8, 12, 17 (all 18 chips shown)', r); }
  // Q16b
  { const { r } = await run('evB', 390, false, `const g = myG(); state.game = g; switchTab('board'); renderBoard(); bgFieldLive(g); await wait(600); renderBoard(); await wait(1500); return bgGtAll(g).filter(T => T.cross).map(T => [T.name, T.terms]);`);
    const q3 = r.find(x => /Kevin, Tim, Paul/.test(x[0])) || [], s2 = r.find(x => /Rambo vs Rolo/.test(x[0])) || [];
    ok(q3[1] === 'cross game · 5 from each player' && /per stroke/.test(s2[1] || ''), 'Q16b 3-player cross Quota: "5 from each player"; 2-player games unchanged', r); }
  // Q16c
  { const { r } = await run('evE', 390, false, `E.rows.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); /* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */ const pay = await t2ComputeCombinedPayouts(T); const sc = pay.byGame.find(x => x.key === 'Scramble (field)'); return { sc: sc ? { pending: sc.pending } : null, html: N(_t2BreakdownTableHtml(pay.byGame, pay.rows)) };`, { mut: s => { s.days[2].groups[1].stage = 'thru9'; } });
    ok(r.sc && r.sc.pending === true && /Scramble \(field\)(<[^>]+>)*still live/.test(r.html), 'Q16c an unfinished Scramble pool shows as "still live"', r.sc); }
  // Q16d
  { const { r } = await run('evB', 390, false, `E.rows.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); /* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */ const pay = await t2ComputeCombinedPayouts(T); return (await buildCombinedSettleUpText(T, pay, { allowProvisional: true })).split('\\n').filter(l => /STANDINGS/.test(l));`);
    ok(JSON.stringify(r) === '["STANDINGS (PROVISIONAL)"]', 'Q16d provisional text heading: STANDINGS (PROVISIONAL)', r); }
  { const { r } = await run('evA', 390, false, `const pay = await t2ComputeCombinedPayouts(T); return (await buildCombinedSettleUpText(T, pay, { allowProvisional: true })).split('\\n').filter(l => /STANDINGS/.test(l));`);
    ok(JSON.stringify(r) === '["FINAL STANDINGS"]', 'Q16d a finished event still says FINAL STANDINGS', r); }
  // Q16e
  { const { r } = await run('evA', 390, false, `const g = myG(); const o = { kind: 'stroke', names: ['Kevin Wells', 'Tim Payne'], value: 1001 };
      return [bgXbetBuildMany(g, Object.assign({}, o, { names: ['Tyler OConnor', 'Tim Payne'] })), bgXbetBuild(g, { kind: 'stroke', mine: 'Tyler OConnor', opp: 'Tim Payne', value: 2000 }), bgT2CrossBetsBuild({ kind: 'match', names: ['Kevin Wells', 'Tim Payne'], value: 5000 }),
        typeof bgT2CrossBetsBuild({ kind: 'match', names: ['Kevin Wells', 'Tim Payne'], value: 1000 }), typeof bgXbetBuild(g, { kind: 'stroke', mine: 'Tyler OConnor', opp: 'Tim Payne', value: 1000 })];`);
    ok(r[0] === r[1] && r[1] === r[2] && /1000/.test(r[0]) && r[3] === 'object' && r[4] === 'object', 'Q16e cross-bet stakes capped at 1000 (1000 allowed, 1001+ refused)', r); }
  // Q32 (v2358: the big-screen board is rows/cards with .nm since v2335; .bgtv-tile .n is the phone layout)
  { const { r } = await run('evA', 1280, false, `await bgTvOpen({ t: T }); await wait(1500); const tv = document.getElementById('bgtv'); return [...tv.querySelectorAll('.bgtv-main .nm, .bgtv-tile .n')].map(x => [N(x.textContent), x.scrollWidth > x.clientWidth + 1]);`, { vp: { width: 1280, height: 900 } });
    ok(r.length >= 8 /* the event's 8 players, each once: the old board listed them twice */ && r.every(x => !x[1]), 'Q32 TV board 1280x900: every full name fits (no "Kevin W…")', [r.length, r.filter(x => x[1])]); }
  // Q34
  { const { r } = await run('evA', 320, true, `const d = document.createElement('div'); d.className = 't2-wiz-dots'; d.style.cssText = 'position:fixed;top:120px;left:16px;right:16px;z-index:999999'; d.innerHTML = Array.from({ length: 16 }, (_, i) => '<button type="button" class="bg-btn t2-wiz-dot' + (i === 3 ? ' cur' : '') + '">' + (i + 1) + '</button>').join(''); document.body.appendChild(d); await wait(80);
      const x = d.children[3], q = x.getBoundingClientRect(), a = getComputedStyle(x, '::after'); const hit = document.elementFromPoint(q.left + q.width / 2, q.top - 6);
      return { w: q.width, h: q.height, br: getComputedStyle(x).borderRadius, aw: a.width, ah: a.height, above: !!(hit && hit.closest('.t2-wiz-dot') === x) };`);
    ok(r.w === 28 && r.h === 28 && r.br === '50%' && !r.above, 'Q34 wizard dots: 28px circles, no tap area around them on a phone (v2263, Tyler decision 13: display-only on phones -- qa_v2263_step_dots_display_only covers the tap behaviour)', r); }
  // Q35
  { const { r } = await run('evA', 390, false, `document.body.classList.add('t2-day-config'); const s = document.getElementById('btn-save-day'); s.style.display = ''; const p = document.createElement('button'); p.className = 'bg-btn bg-btn--primary primary'; s.parentNode.appendChild(p);
      const red = getComputedStyle(document.body).getPropertyValue('--bg-danger'); return { save: getComputedStyle(s).backgroundColor, prim: getComputedStyle(p).backgroundColor, frame: getComputedStyle(document.querySelector('#setup-card-bets')).borderTopColor };`);
    ok(r.save === r.prim && r.save !== r.frame, 'Q35 Configure Day Save is the normal primary blue (frame stays red)', r); }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2182_tourney_misc ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
