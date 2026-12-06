// qa/qa_v2176_h2h_quota.js -- Tyler 12/02: the PINE27 group Quota is Tyler vs Kevin ($0). It stays next to the field pool
// (it is its own bet), and the GPS bubble reads "vs Kevin ..." instead of "3rd of 3".   node qa/qa_v2176_h2h_quota.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf';
      const T = { id: TID, name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; delete g.finishedAt;
      saveGame = async () => true; t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {}
      state.game = g; state.currentHole = 18; state.viewOnlyMode = false;
      switchTab('score'); renderScoreEntry(); bgFieldLive(g); await new Promise(r => setTimeout(r, 400)); bgFieldLiveRepaint(); renderScoreEntry(); await new Promise(r => setTimeout(r, 1400));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const tiles = [...document.querySelectorAll('#score-game-tiles .bg-gt-card')];
      let st = []; try { st = _gpsTourneyStatuses(g, 'g1b').map(s => N(String(s.text).replace(/<[^>]*>/g, ''))); } catch (e) { st = ['ERR ' + e]; }
      const gq = tiles.find(t => !/pool/i.test(t.querySelector('.bg-gt-name').textContent) && /quota/i.test(t.querySelector('.bg-gt-name').textContent));
      return { names: tiles.map(t => N(t.querySelector('.bg-gt-name').textContent)), st,
        gqRows: gq ? [...gq.querySelectorAll('.bg-gt-row,.bg-gt-fq,.bg-gt-p')].map(x => N(x.textContent)).slice(0, 6) : null,
        gqText: gq ? N(gq.textContent).slice(0, 300) : null };
    }, { EV, dark });
    ok(R.names[0] === 'Quota pool', tag + ' field pool still first', R.names);
    ok(!!R.gqText && !/Rambo/.test(R.gqText) && /Quota: Tyler vs Kevin/.test(R.gqText) && /group bet · no stakes/.test(R.gqText) && /Kevin (\+6 pts|won \(by 6 pts\))/.test(R.gqText) && !/your group/.test(R.gqText), tag + ' Tyler vs Kevin quota tile stays, Rambo not in it', R);
    ok(R.st.some(s => /^[−+]\d+ pts? vs Kevin$|^Even vs Kevin$/.test(s))   /* v2228: points wording */ && !R.st.some(s => /of 3/.test(s)), tag + ' GPS bubble reads vs Kevin, no "of 3"', R.st);
    ok(!errs.length, tag + ' no page errors', errs);
    await p.screenshot({ path: SHOT + '/v2176_score_' + W + (dark ? '_dark' : '') + '.png' });
    console.log(tag, JSON.stringify(R).slice(0, 700));
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS ' + n + '/' + n); process.exit(fails.length ? 1 : 0);
})();
