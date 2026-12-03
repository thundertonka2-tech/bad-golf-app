// qa/qa_v2179_speed_scapply.js -- v2179 overnight QA (speed), patcher 01.
// bgScApplyMode rewrote every score cell on every paint (~500 HTML re-parses per tap on a 24-player card). It now
// writes only cells whose content changes. Proves: every view (Strokes / Units / Match / Quota / points tabs) still
// shows exactly the cell content it did, switching views back and forth round-trips, and re-applying the view the
// card already shows touches nothing.   node qa/qa_v2179_speed_scapply.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const FXSRC = '(' + require('./qa_v2179_speed_lib.js').toString() + ')();';
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const sc of ['round4', 'badwed', 'big']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.addInitScript(FXSRC);
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(ev => { window.__EV = ev; document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); try { sessionStorage.setItem('bg_sc_view', 'classic'); } catch (e) {} }, EV);
    const R = await p.evaluate(async (sc) => {
      let X; if (sc === 'big') X = __FX.bigEvent(24, 6, 30); else if (sc === 'badwed') X = __FX.loadFixture(window.__EV, 'PINE27', 'g1b'); else { X = { g: __FX.round4() }; __FX.stub('T'); }
      state.game = X.g; state.currentHole = 13; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); try { bgFieldLive(X.g); } catch (e) {} await new Promise(r => setTimeout(r, 1500));
      switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 900));
      const tables = [document.getElementById('scorecard-score-tab'), document.getElementById('scorecard')].filter(t => t && t.querySelector('td[data-sc-orig]'));
      const norm = h => { const d = document.createElement('td'); d.innerHTML = h; return d.innerHTML; };
      const want = (td, mode) => { const pd = String(mode).indexOf('pt:') === 0 ? _bgPtDs(String(mode).slice(3)) : null;
        return mode === 'match' ? (td.dataset.scMatch || '') : mode === 'units' ? (td.dataset.scUnits || '') : mode === 'quota' ? (td.dataset.scQuota != null ? td.dataset.scQuota : td.dataset.scOrig) : pd ? (td.dataset[pd] != null ? td.dataset[pd] : td.dataset.scOrig) : td.dataset.scOrig; };
      const out = { tables: tables.length, modes: [], wrong: [], reapplyMuts: [], roundTrip: [] };
      for (const t of tables) {
        const m0 = t.dataset.scMode || 'gross'; const clean = h => h.replace(/ style=""/g, ''); const start = clean(t.innerHTML);
        const modes = Array.from(new Set([m0, 'gross'].concat([...t.querySelectorAll('.sc-tab')].map(x => x.dataset.mode).filter(Boolean)).concat(['units', 'match'])));
        for (const m of modes.concat([m0])) {
          bgScApplyMode(t, m); out.modes.push(t.id + ':' + m);
          const bad = [...t.querySelectorAll('td[data-sc-orig]')].filter(td => td.innerHTML !== norm(want(td, m)));
          if (bad.length) out.wrong.push([t.id, m, bad.length, bad[0].innerHTML, norm(want(bad[0], m))]);
          let muts = 0; const mo = new MutationObserver(r => { r.forEach(x => { const el = x.target.nodeType === 1 ? x.target : x.target.parentElement; if (el && el.closest && el.closest('td')) muts++; }); }); mo.observe(t, { subtree: true, childList: true, characterData: true });
          bgScApplyMode(t, m); await new Promise(r => setTimeout(r, 0)); mo.disconnect(); out.reapplyMuts.push(muts);
        }
        out.roundTrip.push(clean(t.innerHTML) === start);
      }
      return out; }, sc);
    ok(R.tables >= 1 && R.modes.length >= 4, sc + ': the scorecards were drawn and every view was tried', R);
    ok(R.wrong.length === 0, sc + ': every score cell shows exactly its view\'s content in every view', R.wrong);
    ok(R.roundTrip.every(Boolean), sc + ': switching views and back leaves the card exactly as it was', R.roundTrip);
    ok(R.reapplyMuts.every(m => m === 0), sc + ': re-applying the view already on screen rewrites no score cells', R.reapplyMuts);
    ok(!errs.length, sc + ': no page errors', errs);
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_speed_scapply ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
