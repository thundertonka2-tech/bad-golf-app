// qa/qa_v2256_ctp_ask.js -- Tyler 12/11 (Charlie's two CTPs never logged):
//   1. the last score on a CTP hole opens "Who was closest?" (players + Nobody on the green), once, on the scoring phone;
//      a non-CTP hole never does; 11's waits for it
//   2. Next hole on a CTP hole with no answer asks first ("Save · next hole" moves on)
//   3. GPS: a CTP chip on CTP holes (winner + distance / Nobody / Who's closest?), none on other holes; a tap opens the sheet
//   4. Finish: "No closest-to-the-pin winner on holes 12 and 17. Pick one or mark nobody." and it won't finish without
//   5. the score screen's picker has Nobody on the green too
//   node qa/qa_v2256_ctp_ask.js golf-app.html [shotsPrefix]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SH = process.argv[3] || '';
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures_v2253_bunker86.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: SH ? 3 : 1 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (o) => {
      if (o.dark) document.documentElement.setAttribute('data-theme', 'dark');
      const g = JSON.parse(JSON.stringify(o.G)); g.code = 'CTPQA' + Math.floor(Math.random() * 1e6); g.ctpData = {}; delete g.groupGames;
      g.scores = Object.fromEntries(Object.entries(g.scores).map(([k, v]) => [k, v.map((x, i) => i < 7 ? x : null)]));   // through 7 (hole 4 played, no CTP logged)
      window.__saves = 0; saveGame = async () => { window.__saves++; return true; }; gpsResolveMyId = () => 't2p1-1797015294758-ze9s';
      window.__adv = []; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      state.game = g; state.currentHole = 8; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    }, { G, dark });
    const scoreHole = (h, vals) => p.evaluate(async ([h, vals]) => {
      const g = state.game; state.currentHole = h; renderScoreEntry();
      const ids = g.players.map(x => x.id);
      for (let i = 0; i < ids.length; i++) { let cur = g.scores[ids[i]][h - 1]; if (cur == null) { await handleScoreChange(ids[i], 'inc'); cur = g.scores[ids[i]][h - 1]; } let guard = 0; while (cur !== vals[i] && guard++ < 12) { await handleScoreChange(ids[i], cur < vals[i] ? 'inc' : 'dec'); cur = g.scores[ids[i]][h - 1]; } }
      return ids.map(id => g.scores[id][h - 1]);
    }, [h, vals]);
    const sheet = () => p.evaluate(() => { const ov = document.getElementById('bg-ctp-sheet'); if (!ov) return null; const m = ov.querySelector('.modal').getBoundingClientRect(); return { h: ov.querySelector('h2').textContent, rows: [...ov.querySelectorAll('.bg-ctp-p')].map(b => b.textContent.trim()), save: ov.querySelector('#bg-ctp-save').textContent, dis: ov.querySelector('#bg-ctp-save').disabled, fits: m.width <= innerWidth && m.top >= 0 && m.bottom <= innerHeight + 1, over: document.documentElement.scrollWidth > innerWidth, el: !!document.getElementById('bg-el-sheet') }; });
    // ---- 1. the last score on hole 8 opens the sheet
    await scoreHole(8, [5, 4, 3]); await p.waitForTimeout(1800);
    const S1 = await sheet();
    ok(S1 && /Hole 8/.test(S1.h) && /closest/.test(S1.h), tag + ': last score on a CTP hole opens "Who was closest?"', S1);
    if (S1) {
      ok(S1.rows.length === 4 && /Rolo/.test(S1.rows[0]) && S1.rows[3] === 'Nobody on the green', tag + ': every player plus Nobody on the green', S1.rows);
      ok(S1.dis && S1.fits && !S1.over, tag + ': Save waits for a pick; fits the phone', S1);
      ok(!S1.el, tag + ': the 11\'s sheet waits until the CTP is answered', S1.el);
      await p.locator('#bg-ctp-sheet .bg-ctp-p').nth(2).tap(); await p.waitForTimeout(150);
      await p.fill('#bg-ctp-ft', '12'); await p.fill('#bg-ctp-in', '4');
      if (SH) await p.locator('#bg-ctp-sheet .modal').screenshot({ path: SH + '_sheet_' + W + (dark ? '_dark' : '') + '.png' });
      await p.locator('#bg-ctp-save').tap(); await p.waitForTimeout(500);
      const S2 = await p.evaluate(() => ({ d: state.game.ctpData[8], open: !!document.getElementById('bg-ctp-sheet'), full: bgHoleFullyEntered(state.game, 8, true) }));
      ok(S2.d && S2.d.pid === 't2p2-1797015294759-w0ri' && S2.d.ft === 12 && S2.d.in === 4 && S2.d.at && !S2.open && S2.full, tag + ': Save logs Tyler at 12\' 4" and closes; the hole is complete', S2);
    }
    // a non-CTP hole never asks
    await scoreHole(9, [4, 6, 5]); await p.waitForTimeout(1700);
    ok(!(await sheet()), tag + ': a hole without CTP never asks');
    // ---- 2. Next hole on hole 4 (played, no answer) asks; Nobody + Save moves on
    await p.evaluate(() => { document.querySelectorAll('#bg-el-sheet').forEach(x => x.remove()); state.currentHole = 4; window._bgAdvanceNextHole = (gps) => { window.__adv.push(gps ? 'gps' : 'score'); }; window.__gate = bgCtpNextGate(true); });
    await p.waitForTimeout(200);
    const N1 = await sheet();
    ok(N1 && /Hole 4/.test(N1.h) && /next hole/.test(N1.save), tag + ': Next hole on an unanswered CTP hole asks first (Save · next hole)', N1);
    if (N1) {
      await p.locator('#bg-ctp-sheet .bg-ctp-none').tap(); await p.waitForTimeout(150);
      const N1b = await p.evaluate(() => !document.getElementById('bg-ctp-ft'));
      ok(N1b, tag + ': Nobody on the green has no distance boxes');
      await p.locator('#bg-ctp-save').tap(); await p.waitForTimeout(400);
      const N2 = await p.evaluate(() => ({ d: state.game.ctpData[4], adv: window.__adv.slice(), full: bgHoleFullyEntered(state.game, 4, true) }));
      ok(N2.d && N2.d.none === true && N2.d.pid === null && N2.adv.join() === 'gps' && N2.full, tag + ': Nobody is saved as an answer and the round moves on to the GPS', N2);
    }
    // ---- 3. GPS chip
    const C = await p.evaluate(() => {
      const g = state.game, res = _liveMoneyView(g, computeAllGameMoney(g)), me = 't2p1-1797015294758-ze9s';
      const at = (h) => { state.currentHole = h; const sp = bgGpsSplitChips(g, res, me, []); return sp.left.concat(sp.right).filter(s => s.gk === 'ctp').map(s => s.text + '|' + s.side + '|' + (s.ctpHole || '')); };
      return { h8: at(8), h4: at(4), h17: at(17), h5: at(5) };
    });
    ok(C.h8.length === 1 && /^Tyler 12/.test(C.h8[0]) && /\|left\|8$/.test(C.h8[0]), tag + ': GPS on hole 8: the winner and distance, left side', C.h8);
    ok(C.h4.length === 1 && /^Nobody\|left/.test(C.h4[0]), tag + ': GPS on hole 4: Nobody', C.h4);
    ok(C.h17.length === 1 && /^Who.s closest\?\|left\|17$/.test(C.h17[0]), tag + ': GPS on hole 17 (not played yet): Who\'s closest?', C.h17);
    ok(C.h5.length === 0, tag + ': no CTP chip off a CTP hole', C.h5);
    // the chip's tap opens the sheet (the GPS stack's own click handler)
    const T = await p.evaluate(async () => {
      state.currentHole = 17; let el = document.getElementById('gps-mm-matches'); if (!el) return 'no stack';
      document.getElementById('gps-moneymatch').style.display = 'flex'; updateGpsMoneyMatch();
      const chip = [...el.querySelectorAll('[data-mm-i]')].find(c => /closest/i.test(c.textContent)); if (!chip) return 'no chip: ' + el.textContent;
      chip.click(); await new Promise(r => setTimeout(r, 200)); const ov = document.getElementById('bg-ctp-sheet'); const h = ov ? ov.querySelector('h2').textContent : ''; if (ov) ov.querySelector('#bg-ctp-x').click(); return h;
    });
    ok(/Hole 17/.test(String(T)), tag + ': tapping the GPS chip opens the sheet for that hole', T);
    // ---- 4. Finish asks
    const F = await p.evaluate(async () => {
      const g = state.game; g.players.forEach(pl => { for (let i = 0; i < 18; i++) if (g.scores[pl.id][i] == null) g.scores[pl.id][i] = 4; });
      delete g.ctpData[17]; g.ctpData[12] = { pid: null, ft: null, in: null, at: 1 };   // the old "tapped, never picked"
      let msg = null; uiConfirm = async (m, o) => { msg = (o && o.title) + ' :: ' + m; return null; };
      try { await bgFinishRoundFlow(); } catch (e) { return 'err ' + e; }
      return { msg, fin: !!g.finishedAt, missing: bgCtpMissingHoles(g) };
    });
    ok(F && F.msg === 'Closest to the pin :: No closest-to-the-pin winner on holes 12 and 17. Pick one or mark nobody.' && !F.fin && F.missing.join() === '12,17', tag + ': Finish asks for 12 and 17 and does not finish without them', F);
    // ---- 5. the score screen picker has Nobody too
    const P5 = await p.evaluate(async () => { state.currentHole = 12; renderScoreEntry(); await new Promise(r => setTimeout(r, 300)); const c = document.querySelector('#ctp-entry-section .junk-chip[data-ctp-none]'); if (!c) return null; c.click(); await new Promise(r => setTimeout(r, 300)); return { d: state.game.ctpData[12], active: !!document.querySelector('#ctp-entry-section .junk-chip[data-ctp-none].active') }; });
    ok(P5 && P5.d && P5.d.none === true && P5.active, tag + ': score screen: Nobody on the green saves and lights up', P5);
    ok(!errs.length, tag + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2256_ctp_ask on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2256_ctp_ask on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
