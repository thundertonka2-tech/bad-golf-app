// qa/qa_v2179_flows_offline_rounds_stats.js -- overnight QA (flows): a phone with NO network (context offline,
// navigator.onLine false) and one finished 9-hole round on it (fixture from the lifecycle run).
//   P06 a database read fails at once offline (no ~7 s retry), and Rounds shows the round within 2 s (no false
//       "No saved rounds yet"); P07 overlapping refreshes draw it once, and deleting it leaves no stale "1 round";
//   P08 Stats "How You Stack Up" leaves the 9-hole 48 out of Avg Score; P09 Units (was Lifetime units) 0 reads "0", not green "+0";
//   + a signed-in "Enter a Past Round" adds an 18-hole card with the right differential.
//   node qa/qa_v2179_flows_offline_rounds_stats.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const LS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/v2179_flows_finished_9hole_ls.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.route(/supabase\.co/, r => r.abort()); await ctx.route(/^https?:/, r => r.abort());
    await ctx.addInitScript(ls => { if (!sessionStorage.getItem('__seeded')) { for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('__seeded', '1'); } }, LS);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.accept().catch(() => {}));
    await p.goto('file://' + FILE); await ctx.setOffline(true); await p.waitForTimeout(2400);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const rd = await p.evaluate(async () => { const t = Date.now(); const r = await supa.from('games').select('code').limit(1); return { ms: Date.now() - t, err: !!(r && r.error) }; });
    ok(rd.err && rd.ms < 800, tag + ' P06 an offline read fails at once (no retry wait)', rd);
    await p.evaluate(() => switchTab('rounds')); await p.waitForTimeout(2000);
    const R1 = await p.evaluate(() => ({ rows: document.querySelectorAll('#rounds-list .rounds-row').length, empty: getComputedStyle(document.getElementById('rounds-empty-card')).display }));
    ok(R1.rows === 1 && R1.empty === 'none', tag + ' P06 Rounds shows the round within 2 s offline (no false "No saved rounds yet")', R1);
    const R2 = await p.evaluate(async () => { await Promise.all([loadRounds(), loadRounds(), loadRounds()]); return { rows: document.querySelectorAll('#rounds-list .rounds-row').length, grp: document.querySelectorAll('#rounds-list .rounds-grp[data-grp="done"]').length, cnt: document.getElementById('rounds-filter-count').textContent }; });
    ok(R2.rows === 1 && R2.grp === 1 && R2.cnt === '1 round', tag + ' P07 three overlapping refreshes draw the round once', R2);
    // Stats (signed in as Tyler)
    const S = await p.evaluate(async () => {
      _authUser = { id: 'qa-uid', email: 'qa@x' }; isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; bgMyNames = () => ['Tyler OConnor'];
      switchTab('stats'); await new Promise(r => setTimeout(r, 2500));
      const pn = document.getElementById('panel-stats'); const t = pn.innerText.replace(/\s+/g, ' ');
      const tiles = [...pn.querySelectorAll('.bg-hk-t *')].filter(e => e.children.length === 0 && /^Units$/.test(e.textContent.trim()));   // v2182 Tyler 12/03 home card B: "Lifetime units" -> "Units"
      const lt = tiles.length ? tiles[0].parentElement.innerText.replace(/\s+/g, ' ').trim() : '';
      const ltVal = tiles.length ? [...tiles[0].parentElement.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() !== 'Units') : null;
      return { stack: /How You Stack Up/i.test(t), avgTrack: !!pn.querySelector('[data-bench="score"]'), lt, ltColor: ltVal ? getComputedStyle(ltVal).color : '', ltStyle: ltVal ? (ltVal.getAttribute('style') || '') + '|' + ((ltVal.parentElement.getAttribute('style')) || '') : '', bad: t.match(/.{0,20}(NaN|undefined|\[object Object\]).{0,10}/g) || [] };
    });
    ok(!S.avgTrack, tag + ' P08 a 9-hole card is not plotted on the Avg Score stack-up track', S);
    ok(/^0\s*Units$/.test(S.lt) && !/money-pos/.test(S.ltStyle), tag + ' P09 the Units tile (was Lifetime units) reads a plain "0"', S);
    ok(!S.bad.length, tag + ' Stats has no NaN/undefined', S.bad);
    // Enter a Past Round (18 holes, 88 on 71.2 / 128)
    await p.evaluate(() => switchTab('rounds')); await p.waitForTimeout(1200);
    await p.locator('text=Enter a Past Round').first().click(); await p.waitForTimeout(1200);
    await p.fill('#past-course-search', 'Buffalo'); await p.waitForTimeout(1000);
    await p.locator('#past-round-modal .course-list-row').first().click(); await p.waitForTimeout(1000);
    await p.fill('#past-rating', '71.2'); await p.fill('#past-slope', '128'); await p.fill('#past-total', '88');
    await p.locator('#past-save').click(); await p.waitForTimeout(3500);
    const PR = await p.evaluate(async () => { const r = await getPlayerRoster(); let s = null; (r || []).forEach(x => (x.scoreHistory || []).forEach(h => { if (h && h.gross === 88) s = { who: x.name, d: h.differential, h: h.holesScored }; })); return s; });
    ok(PR && Math.abs(PR.d - 14.8) < 0.05 && PR.h === 18, tag + ' past round saved with differential 14.8', PR);
    const S2 = await p.evaluate(async () => { switchTab('stats'); await new Promise(r => setTimeout(r, 2500)); const tr = document.querySelector('#panel-stats [data-bench="score"]'); return { track: !!tr, txt: tr ? tr.parentElement.innerText.replace(/\s+/g, ' ') : '' }; });
    ok(S2.track && /You: 88\.0/.test(S2.txt), tag + ' P08 the 18-hole 88 is what the Avg Score track shows', S2);
    // delete the 9-hole round from Rounds -> empty state with no stale count
    const CODE = Object.keys(LS).find(k => k.indexOf('game:') === 0).slice(5);
    const D = await p.evaluate(async (code) => { await removeRoundForMe(code); switchTab('rounds'); await loadRounds(); await new Promise(r => setTimeout(r, 300)); return { code, cnt: document.getElementById('rounds-filter-count').textContent, rows: [...document.querySelectorAll('#rounds-list .rounds-row')].map(r => r.innerText.replace(/\s+/g, ' ').slice(0, 60)) }; }, CODE);
    ok(!D.rows.some(r => /Kevin 39/.test(r)) && D.cnt === (D.rows.length ? D.rows.length + ' round' + (D.rows.length === 1 ? '' : 's') : ''), tag + ' P07 the removed round is gone and the count matches the list', D);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_flows_offline_rounds_stats ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
