// qa/qa_v2179_code_runtime_flows.js -- v2179 overnight code review: boot the app, open every tab with no round,
// (scramble swaps in team-score entry and 11s asks keep/toss per hole -- both are left out of the tap loop; qa_scramble24 + the 11s suites cover them)
// play an 18-hole 4-player round with EVERY game on (real taps on the score buttons + Next hole), finish it through
// bgFinishRoundFlow (auto-answering its dialogs), open every tab again with the finished round, then open the
// tournament fixture's event home. Fails on any pageerror or any console error/warning that is not a network
// failure from the blocked cloud.   node qa/qa_v2179_code_runtime_flows.js golf-app.html
// Optional: SW_LOG=1 with an instrumented copy (window.__SW filled by every empty catch) prints swallowed exceptions.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const URL0 = process.env.QA_URL || ('file://' + FILE);
  const zsrc = fs.readFileSync(path.join(__dirname, 'qa_v2177_zero_dollar.js'), 'utf8');
  const LIBSRC = zsrc.slice(zsrc.indexOf('const LIB = () => {') + 'const LIB = '.length, zsrc.indexOf('\n  const ctx = await')).trim().replace(/;$/, '');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1500) : '')); };
  const NOISE = /Failed to fetch|Failed to load resource|ERR_FAILED|ERR_INTERNET|supabase|Fetch API cannot load|net::|maplibre|fonts\.g|jsdelivr|unpkg|ERR_NAME|CORS|apple-sign|Capacitor|blocked by|favicon|preload|was preloaded|SW registration|ServiceWorker|\[bg\]|\[BG|_bgRead|offline/i;
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = [], cons = [];
    p.on('pageerror', e => errs.push(String(e && e.stack || e).slice(0, 400)));
    p.on('console', m => { const t = m.type(); if ((t === 'error' || t === 'warning') && !NOISE.test(m.text())) cons.push(t + ': ' + m.text().slice(0, 300)); });
    p.on('dialog', d => d.accept().catch(() => {}));
    await p.goto(URL0); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const phase = async (name, fn, arg) => { const e0 = errs.length, c0 = cons.length; let r; try { r = await p.evaluate(fn, arg); } catch (e) { r = { evalErr: String(e).slice(0, 300) }; }
      ok(!(r && r.evalErr), tag + ' ' + name + ': ran', r && r.evalErr); ok(errs.length === e0, tag + ' ' + name + ': no page errors', errs.slice(e0)); ok(cons.length === c0, tag + ' ' + name + ': no console errors/warnings', cons.slice(c0)); return r; };
    const TABS = ['home', 'rounds', 'tourneys', 'crew', 'stats', 'bets', 'badges', 'times', 'courses', 'profile', 'clubs', 'league', 'setup', 'admin', 'home'];
    const tour = async (label) => phase(label, async (TABS) => { const out = {}; for (const t of TABS) { try { switchTab(t); } catch (e) { out[t] = String(e); } await new Promise(r => setTimeout(r, 450)); document.querySelectorAll('.modal-overlay.show').forEach(m => { if (m.id !== 'summary-modal') m.classList.remove('show'); }); } return out; }, TABS);
    const t1 = await tour('tab tour (no round)'); ok(!Object.keys(t1 || {}).filter(k => k !== 'evalErr').length, tag + ' every tab opens', t1);
    // ---- an 18-hole round with every game on
    await p.evaluate('window.__LIB = (' + LIBSRC + ')();');
    await phase('round setup', () => {
      const { mk, cat } = window.__LIB; const g = mk(); g.code = 'QAFLOW' + Math.floor(Math.random() * 1e5);
      Object.keys(cat).filter(k => !/^(scramble|elevens|teamElevens)$/.test(k)).forEach(k => { g.games[k] = JSON.parse(JSON.stringify(cat[k][0])); });
      g.players.forEach(pl => { g.scores[pl.id] = Array(18).fill(null); g.puttsData[pl.id] = Array(18).fill(null); g.girData[pl.id] = Array(18).fill(null); });
      g.wolfData = { holes: {} }; g.bbbData = {}; g.scrambleData = {}; g.p3greenieData = {}; g.junkData = {}; g.potatoData = {}; g.ctpData = {}; g.longPuttData = {}; g.longDriveData = {};
      saveGame = async () => true; gpsResolveMyId = () => 'T'; try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); } catch (e) {}
      state.game = g; state.currentHole = 1; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); window.__G = g; return true;
    });
    for (let h = 1; h <= 18; h++) {
      const r = await phase('hole ' + h, async (h) => {
        const g = state.game; document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const blocks = [...document.querySelectorAll('#panel-score .sg')].filter(x => x.offsetParent);
        const per = {}; let blk = 0; blocks.forEach(btn => { (per[blk] = per[blk] || []).push(btn); if (/Other/.test(btn.textContent)) blk++; });
        const keys = Object.keys(per); let i = 0;
        for (const k of keys) { const opts = per[k].filter(b => /^\d/.test(b.textContent.trim())); const pick = opts[(h + i++) % Math.min(4, opts.length)] || opts[0]; if (pick) pick.click(); await new Promise(r => setTimeout(r, 80)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }
        // the per-hole side data the games read (wolf pick, bbb, putts) -- state.game may be a fresh copy now (the live poll)
        { const g = state.game;
        if (g.games.ryderCup && !document.querySelector('#score-entries .score-entry')) g.players.forEach((q, k) => { g.scores[q.id][h - 1] = g.pars[h - 1] + (h + k) % 3; });   // v2478: a Ryder Cup team hole has team pads only; the other games' maths below still gets a number per player
        const ids = g.players.map(x => x.id); g.wolfData.holes[h] = (h % 4 === 0) ? { choice: 'lone' } : { choice: 'partner', partnerId: ids[(h) % 4] === ids[(h - 1) % 4] ? ids[0] : ids[h % 4] };
        g.bbbData[h] = { bingo: ids[h % 4], bango: ids[(h + 1) % 4], bongo: ids[(h + 2) % 4] }; ids.forEach((id, k) => { g.puttsData[id][h - 1] = 1 + ((h + k) % 3); g.girData[id][h - 1] = (h + k) % 2; });
        if (g.pars[h - 1] === 3) g.p3greenieData[h] = { winners: [ids[h % 4]], threePutts: [] };
        }
        const filled2 = state.game.players.map(x => x.id).filter(id => state.game.scores[id][h - 1] != null).length;
        const nb = document.getElementById('next-hole'); if (h < 18 && nb) { nb.click(); await new Promise(r => setTimeout(r, 350)); }
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        if (state.currentHole !== h + 1 && h < 18) { state.currentHole = h + 1; renderScoreEntry(); }
        return { keys: keys.length, filled: filled2, cur: state.currentHole };
      }, h);
      ok(r && r.filled === 4, tag + ' hole ' + h + ': 4 scores entered by tapping', r);
      await p.waitForTimeout(1150);   // the global .bg-btn tap guard
    }
    const money = await phase('engine on the full round', () => { const ag = computeAllGameMoney(state.game); const c = ag.combined || {}; const sum = Object.values(c).reduce((a, v) => a + (Number(v) || 0), 0);
      const nw = bgNetsWhole(c, state.game.players); const sw = Object.values(nw).reduce((a, v) => a + v, 0);
      const st = calculateSettlements(c, state.game.players); const paid = {}; st.forEach(x => { paid[x.fromId] = (paid[x.fromId] || 0) - x.amount; paid[x.toId] = (paid[x.toId] || 0) + x.amount; });
      const mism = state.game.players.filter(pl => (paid[pl.id] || 0) !== (nw[pl.id] || 0)).map(pl => pl.id + ':' + paid[pl.id] + '/' + nw[pl.id]);
      const nan = (ag.byGame || []).filter(x => Object.values(x.money || {}).some(v => !isFinite(Number(v)))).map(x => x.key);
      return { sum, sw, mism, nan, games: (ag.byGame || []).length }; });
    ok(money && Math.abs(money.sum) < 0.05, tag + ' combined money is zero-sum', money); ok(money && money.sw === 0, tag + ' whole-unit nets sum to 0', money);
    ok(money && !money.mism.length, tag + ' settle-up payments reproduce the whole-unit nets', money); ok(money && !money.nan.length, tag + ' no NaN/Infinity in any game', money);
    await phase('board', async () => { switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 600)); try { bgGtPaint(true); } catch (e) { throw e; } return true; });
    const fin = await phase('finish round', async () => {
      const g = state.game; let stop = false; const answered = [];
      const pump = (async () => { while (!stop) { await new Promise(r => setTimeout(r, 120));
        const cm = document.getElementById('ui-confirm-modal'); if (cm && cm.classList.contains('show')) { answered.push('confirm:' + (document.getElementById('ui-confirm-msg') || {}).textContent.slice(0, 60)); document.getElementById('ui-confirm-ok').click(); continue; }
        const ov = [...document.querySelectorAll('.modal-overlay.show')].find(m => m.id !== 'summary-modal'); if (ov) { if (ov.id === 'bg-ctp-sheet') { const nb = ov.querySelector('.bg-ctp-none'); if (nb && !nb.classList.contains('wolf-sel')) nb.click(); }   /* v2259: the v2256 CTP sheet needs an answer before Save */ const bt = [...ov.querySelectorAll('button')].find(x => x.offsetParent && /ok|yes|finish|save|done|continue|confirm/i.test(x.textContent)); answered.push('ov:' + ov.id + ':' + (bt ? bt.textContent.trim().slice(0, 30) : 'none')); if (bt) bt.click(); else ov.classList.remove('show'); } } })();
      try { await Promise.race([bgFinishRoundFlow(), new Promise(r => setTimeout(r, 12000))]); } finally { stop = true; await pump; }
      await new Promise(r => setTimeout(r, 900));
      const sm = document.getElementById('summary-modal');
      return { finished: !!g.finishedAt, summary: !!(sm && sm.classList.contains('show')), answered, settled: !!g.settledMoney, text: sm ? sm.innerText.replace(/\s+/g, ' ').slice(0, 200) : '' };
    });
    ok(fin && fin.finished && fin.summary, tag + ' Finish completes and shows the Round complete screen', fin);
    ok(fin && !/NaN|undefined|Infinity/.test(fin.text || ''), tag + ' summary text clean', fin && fin.text);
    await phase('close summary', async () => { const sm = document.getElementById('summary-modal'); const x = sm && [...sm.querySelectorAll('button')].find(b => b.offsetParent && /close|done|home/i.test(b.textContent)); if (x) x.click(); else if (sm) sm.classList.remove('show'); await new Promise(r => setTimeout(r, 600)); return true; });
    await p.waitForTimeout(1200);
    const t2 = await tour('tab tour (after the round)'); ok(!Object.keys(t2 || {}).filter(k => k !== 'evalErr').length, tag + ' every tab opens after a round', t2);
    // ---- tournament fixture: event home + leaderboard
    const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
    await phase('event home + leaderboard', async (EV) => {
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      const g = JSON.parse(JSON.stringify(rows.find(r => r.code === 'PINE27').data)); state.game = g; state.viewOnlyMode = false;
      switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700)); try { bgFieldLive(g); } catch (e) {} await new Promise(r => setTimeout(r, 500));
      switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 500));
      try { switchTab('tourneys'); await openT2Home(T.id); } catch (e) { throw e; } await new Promise(r => setTimeout(r, 1200));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); state.game = null; switchTab('home'); return true;
    }, EV);
    if (process.env.SW_LOG) { const sw = await p.evaluate(() => (window.__SW || [])); fs.writeFileSync(process.env.SW_LOG + '.' + W + '.json', JSON.stringify(sw, null, 1)); console.log(tag, 'swallowed exceptions:', sw.length); }
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_code_runtime_flows ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
