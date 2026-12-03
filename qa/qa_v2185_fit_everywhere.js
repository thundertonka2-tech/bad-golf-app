// qa/qa_v2185_fit_everywhere.js -- Tyler 12/3: "the text does not fit on mobile on this screen. Check this everywhere" and
// "the screen moves around like crazy ... make sure they are all locked across the app". At 320 and 390 wide, every main tab and
// the round / event Games sheet: nothing pokes out of its card or sheet, and no page or sheet can scroll sideways.
//   node qa/qa_v2185_fit_everywhere.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const AUDIT = `(root) => {
    const BOX = '.card, .modal, .bg-pot-tile, .bg-et-row, .bg-gt-card, .bg-et-grp, .bg-t2x, .bdg-sheet';
    const bad = [];
    for (const e of root.querySelectorAll('*')) {
      if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const box = e.parentElement && e.parentElement.closest(BOX); if (!box) continue;
      let sc = e.parentElement; let scrolls = false;
      while (sc && sc !== box) { const ox = getComputedStyle(sc).overflowX; if (ox === 'auto' || ox === 'scroll') { scrolls = true; break; } sc = sc.parentElement; }
      if (scrolls) continue;
      const br = box.getBoundingClientRect();
      if (r.right > br.right + 1.5 || r.left < br.left - 1.5) bad.push((e.className || e.tagName) + ' in ' + String(box.className).split(' ')[0] + ': "' + (e.textContent || '').trim().slice(0, 30) + '" ' + Math.round(r.right - br.right) + 'px');
    }
    const sx = [...document.querySelectorAll('.modal, .modal-overlay')].filter(m => m.offsetParent && m.scrollWidth > m.clientWidth + 1).map(m => m.className);
    return { bad: [...new Set(bad)].slice(0, 12), docSX: document.documentElement.scrollWidth > innerWidth + 1, sx };
  }`;
  for (const [W, dark] of [[320, true], [390, false]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    if (dark) await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    for (const tab of ['home', 'rounds', 'friends', 'badges', 'stats', 'bets']) {
      const R = await p.evaluate(async ([tab, A]) => { try { switchTab(tab); } catch (e) {} await new Promise(r => setTimeout(r, 500)); const pn = document.getElementById('panel-' + tab) || document.body; return eval('(' + A + ')')(pn); }, [tab, AUDIT]);
      ok(!R.bad.length && !R.docSX, tag + ' ' + tab + ': everything fits, no sideways page', R);
    }
    const S = await p.evaluate(async ([EV, A]) => {
      const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      gpsResolveMyId = () => 'g1b'; try { _t2FetchFieldSkinMap = async () => ({}); } catch (e) {}
      const out = {};
      for (const code of ['PINE27', rows[1] && rows[1].code].filter(Boolean)) {
        await openRoundBetsSheet(code, 'Buffalo Creek Golf Club', { scope: 'event' }); await new Promise(r => setTimeout(r, 1500));
        const m = document.getElementById('rb-body').closest('.modal');
        for (const t of ['rb-tab-e', 'rb-tab-g']) { const el = document.getElementById(t); if (el) { el.click(); await new Promise(r => setTimeout(r, 500)); }
          m.querySelectorAll('details').forEach(d => d.open = true); await new Promise(r => setTimeout(r, 100));
          out[code + ' ' + t] = eval('(' + A + ')')(m); }
        out[code + ' details'] = m.querySelectorAll('details.bg-pot-more').length;
        document.getElementById('rb-close').click(); await new Promise(r => setTimeout(r, 200));
      }
      return out;
    }, [EV, AUDIT]);
    const SC = await p.evaluate(async ([EV, A]) => {
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = JSON.parse(JSON.stringify(rows.find(r => r.code === 'PINE27').data)); delete g.finishedAt;
      saveGame = async () => true; state.game = g; state.currentHole = 18; state.viewOnlyMode = false;
      switchTab('score'); renderScoreEntry(); try { bgFieldLive(g); } catch (e) {} await new Promise(r => setTimeout(r, 1200)); renderScoreEntry(); await new Promise(r => setTimeout(r, 600));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      document.querySelectorAll('#panel-score details').forEach(d => d.open = true);
      return eval('(' + A + ')')(document.getElementById('panel-score'));
    }, [EV, AUDIT]);
    ok(!SC.bad.length && !SC.docSX, tag + ' Score screen (hole 18, every game open): fits', SC);
    for (const k of Object.keys(S)) if (!/details$/.test(k)) ok(!S[k].bad.length && !S[k].sx.length, tag + ' Games sheet ' + k + ': fits, no sideways scroll', S[k]);
    ok(S['PINE27 details'] > 0, tag + ' prize-pool explanations fold behind Details', S['PINE27 details']);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2185_fit_everywhere ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
