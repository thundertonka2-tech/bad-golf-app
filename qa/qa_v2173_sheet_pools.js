// qa/qa_v2173_sheet_pools.js -- Tyler 12/2: the round Games sheet's Tournament tab leads with the pools (Quota pool with
// my line), then the scorecard. Real cards: qa/fixtures/badwed_1202_event.json.   node qa/qa_v2173_sheet_pools.js golf-app.html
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
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); } catch (e) {}
      try { await openRoundBetsSheet('PINE27', 'Buffalo Creek Golf Club', { scope: 'event' }); } catch (e) { return { err: String(e) }; }
      await new Promise(r => setTimeout(r, 1500));
      const tab = document.getElementById('rb-tab-e'); if (tab) { tab.click(); await new Promise(r => setTimeout(r, 600)); }
      const pools = document.getElementById('rb-pools'), sc = document.getElementById('rb-sc-head');
      const hd = document.querySelector('.bg-rbh-c'); window.__hd = { t: hd && hd.textContent, emoji: /[\u{1F300}-\u{1FAFF}]/u.test((hd && hd.closest('.modal') || document.body).querySelector('.bg-rbh-s') ? hd.parentElement.textContent : ''), pin: !!document.querySelector('.bg-rbh-s use[href="#bn2-pin"]') };
      const _gge = document.getElementById('rb-gg-tiles'); const _xc = document.getElementById('rb-pot-cross'), _tt = [...document.querySelectorAll('#rb-scope-event div')].find(d => /^Tournament total/.test(d.textContent)); const ggEv = !!(_gge && _gge.offsetParent && /Kevin/.test(_gge.textContent) && /^Group games/.test(_gge.textContent) && _gge.closest('#rb-scope-event') && (!_tt || (_gge.compareDocumentPosition(_tt) & 4)) && (!_xc || (_gge.compareDocumentPosition(_xc) & 4))); const gt = document.getElementById('rb-tab-g'); let zq = null; if (gt) { gt.click(); await new Promise(r => setTimeout(r, 500)); const tiles = [...document.querySelectorAll('#rb-gg-tiles .bg-et-grp, #rb-scope-group .bg-et-grp')]; const q = tiles.find(x => /Quota/.test(x.textContent)); zq = q ? q.innerText.replace(/\s+/g, ' ') : null; const et = document.getElementById('rb-tab-e'); if (et) { et.click(); await new Promise(r => setTimeout(r, 500)); } }
      return { ggEv, zq: zq, hd: window.__hd, shown: !!(pools && !pools.hidden), names: pools ? [...pools.querySelectorAll('.bg-gt-name')].map(x => x.textContent) : [], now: pools ? (pools.querySelector('.bg-gt-now') || {}).textContent : '',
        rows: pools ? pools.querySelectorAll('.bg-gt-fq').length : 0, before: !!(pools && sc && (pools.compareDocumentPosition(sc) & Node.DOCUMENT_POSITION_FOLLOWING)) };
    }, { EV, dark });
    ok(R.shown && R.names[0] === 'Quota pool' && R.rows === 9, tag + ' Tournament tab: Quota pool tile with the whole field', R);
    ok(/^You: 24 pts/.test(R.now || ''), tag + ' my line pinned', R.now);
    ok(R.before, tag + ' pools above the scorecard', R);
    ok(R.ggEv, tag + ' Tournament tab: Group games (Tyler vs Kevin) sit above the cross games and the totals (v2179)', R);
    ok(R.zq && /group game/.test(R.zq) && /no units on this game/.test(R.zq) && /Tyler OConnor/.test(R.zq) && /Kevin Wells/.test(R.zq), tag + ' Group tab: the no-stakes group Quota game shows its result (v2175)', R.zq);
    ok(R.hd && R.hd.t && !/Games/.test(R.hd.t) && !R.hd.emoji && R.hd.pin, tag + ' header: the course, no Games word (v2433), outline pin, no emoji (v2174)', R.hd);
    await p.evaluate(() => { const m = document.querySelector('.bg-rbh-c'); if (m) m.scrollIntoView(); }); await p.screenshot({ path: SHOT + '/v2173_sheet_' + W + (dark ? '_dark' : '') + '.png' });
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2173 ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
