// qa/qa_v2179_tourney_invariants.js -- v2179 overnight QA (tourney): every units surface agrees, event by event.
// Six synthetic events (qa_v2179_tourney_specs.js) + the real Bad Golf Wednesday fixture. For each one:
//   engine (t2ComputeCombinedPayouts) == texted standings == Event Leaderboard units tiles == its Final units ==
//   Board (Tournament total) per-game breakdown == Round complete Unit totals == its Final units == Games sheet total;
//   the event sums to 0; provisional notes while a group is out; no NaN/undefined; ordinals read right.
//   node qa/qa_v2179_tourney_invariants.js golf-app.html          (QA_ONLY=evA,evB to run a subset)
const L = require('./qa_v2179_tourney_lib.js'); const S = require('./qa_v2179_tourney_specs.js');
const path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 1200) : '')); };
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const fixture = () => { const pl = {}; const days = { 1: { groups: [] } };
    // the real cards are used as-is (see below); the spec only carries the settings + ids
    return { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, numDays: 1, me: 'g1b', real: EV, days: days, settings: EV.settings }; };
  const all = Object.assign({}, S, { fixture });
  const only = (process.env.QA_ONLY || 'evA,evB,evC,evD,evE,evG,fixture').split(',');
  for (const key of only) {
    for (const [W, dark] of (key === 'evA' || key === 'fixture') ? [[390, false], [320, true]] : [[390, false]]) {
      const tag = key + ' ' + W + (dark ? ' dark' : '');
      const { ctx, p, errs } = await L.openPage(b, W, dark, FILE);
      const spec = all[key]().real ? all[key]() : L.withGross(all[key](), 1);
      const R = await p.evaluate(async (spec) => {
        let E;
        if (spec.real) {   // the real fixture: its own cards, roster from the cards
          const rows = spec.real.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at }));
          const evPlayers = []; rows.forEach(r => r.data.players.forEach(p => { if (!evPlayers.some(x => x.display_name === p.name)) evPlayers.push({ id: 'TP-' + evPlayers.length, display_name: p.name, handicap: p.hcp, team: null }); }));
          E = { T: { id: spec.id, name: spec.name, num_days: 1, status: 'active', settings: spec.settings, commissioner_id: 'u0' }, rows: rows, evPlayers: evPlayers, groupsDb: [], membersDb: [], dayNums: { 1: 1 } };
        } else E = __qaBuild(spec);
        __qaInstall(E, spec.me);
        const T = E.T; const wait = ms => new Promise(r => setTimeout(r, ms));
        const N = s => String(s || '').replace(/\s+/g, ' ').trim();
        const num = s => { const t = String(s || '').replace(/−/g, '-').replace(/[^\d.\-+]/g, ''); const v = parseFloat(t); return isNaN(v) ? null : v; };
        const out = { surfaces: {}, flows: {}, texts: {}, notes: {} };
        const pay = await t2ComputeCombinedPayouts(T);
        out.allFinished = !!(pay && pay.allFinished); out.fin = pay ? pay.roundsFinished + '/' + pay.roundsTotal : '';
        const tot = bgEventTotalRows(pay); const whole = {}; tot.forEach(r => { whole[r.name] = r.whole; }); out.whole = whole;
        out.rawSum = (pay ? pay.rows : []).reduce((a, r) => a + (Number(r.net) || 0), 0);
        out.nan = (pay ? pay.rows : []).filter(r => !isFinite(r.net)).map(r => r.name);
        // byGame columns add up to each player's total
        out.colMismatch = []; try { const sumBy = {}; pay.byGame.forEach(gm => Object.keys(gm.money || {}).forEach(k => { sumBy[k] = (sumBy[k] || 0) + (Number(gm.money[k]) || 0); }));
          pay.rows.forEach(r => { if (Math.abs((sumBy[r.id] || 0) - r.net) > 0.02) out.colMismatch.push([r.name, r.net, sumBy[r.id] || 0]); }); } catch (e) { out.colMismatch.push(String(e)); }
        // 1. texted standings
        const text = await buildCombinedSettleUpText(T, pay, { allowProvisional: true }); out.texts.text = text;
        const tx = {}; const ti = text.indexOf('RESULTS'); if (ti >= 0) text.slice(ti).split('\n').slice(1).every(l => { const m = /^\s+(.+?)\s+([+\-]?\d+(?:\.\d+)?)$/.exec(l); if (!m) return false; tx[m[1]] = Number(m[2]); return true; });
        out.surfaces.text = tx; out.notes.textProv = /PROVISIONAL|(The day|Play) is over \u2014 \d+ of \d+ groups? never finished/.test(text);   // v2263 (Tyler decision 2): a past day says what is true instead of PROVISIONAL
        const flowsOf = (root) => { const f = {}; [...root.querySelectorAll('.settle-row')].forEach(r => { const a = N((r.querySelector('.from') || {}).title || (r.querySelector('.from') || {}).textContent), z = N((r.querySelector('.to') || {}).title || (r.querySelector('.to') || {}).textContent), v = num((r.querySelector('.amt') || {}).textContent); if (v == null) return; f[a] = (f[a] || 0) - v; f[z] = (f[z] || 0) + v; }); return f; };
        const etRows = (root) => { const m = {}; [...root.querySelectorAll('.bg-et-row')].forEach(r => { const nm = N((r.querySelector('.bg-et-nm') || {}).textContent); const v = num((r.querySelector('.bg-et-amt') || {}).textContent); if (nm) m[nm] = v; }); return m; };
        // 2. Event Leaderboard -- Tournament tab
        state.game = E.rows.find(r => r.data.players.some(x => x.id === spec.me)).data;
        await openEventLeaderboard(T); await wait(2600);
        const ov = [...document.querySelectorAll('.modal-overlay.show')].pop(); const body = ov.querySelector('#evlb-body');
        out.surfaces.evlb = etRows(body); out.flows.evlb = flowsOf(body); out.texts.evlb = N(body.innerText);
        out.notes.evlbProv = /Provisional/.test(body.textContent);
        out.evlbHeads = [...body.querySelectorAll('h3')].map(h => N(h.textContent));
        // group tabs: each opens and paints its card
        const tabs = [...body.querySelectorAll('.evlb-tab')].map(x => x.dataset.code); out.groupTabs = [];
        for (const c of tabs.filter(Boolean)) { const bt = body.querySelector('.evlb-tab[data-code="' + c + '"]'); bt.click(); await wait(900);
          out.groupTabs.push({ c: c, sc: !!body.querySelector('.bg-evgrp-sc, .bg-ss-card') /* v2358: a day tab shows the tile card */, txt: N(body.innerText).slice(0, 400), units: etRows(body) }); }
        const tt = body.querySelector('.evlb-tab[data-code=""]'); if (tt) { tt.click(); await wait(900); }
        // Matches / Quota tabs of the field card + Standard/Tiles switch
        try { out.evlbSegs = [...body.querySelectorAll('button')].map(x => N(x.textContent)).filter(t => /^(Matches|Quota|Strokes|Units|Standard|Tiles)/.test(t)); } catch (e) {}
        ov.remove();
        // 3. TV board
        try { await bgTvOpen({ t: T }); await wait(1200); const tv = document.getElementById('bgtv'); out.texts.tv = N(tv ? tv.innerText : ''); bgTvClose(); } catch (e) { out.texts.tv = 'ERR ' + e; }
        // 4. Board, Tournament total
        const g = state.game; state.viewOnlyMode = false; try { _t2BoardFilterScope[g.code] = 'total'; } catch (e) {}
        switchTab('board'); try { renderBoard(); } catch (e) {} await wait(2200); try { bgGtPaint(true); } catch (e) {} await wait(300);
        const bd = document.getElementById('money-breakdown'); const bm = {};
        [...(bd ? bd.querySelectorAll('.bg-bd-card') : [])].forEach(c => { const nm = N((c.querySelector('.bg-bd-nm, .bg-bd-name, .bg-gt-pn') || {}).textContent); const v = num((c.querySelector('.bg-bd-tot, .bg-bd-total, .bg-bd-big') || {}).textContent); if (nm) bm[nm] = v; });
        out.boardBdRaw = bd ? N(bd.innerText).slice(0, 300) : null; out.surfaces.boardBd = bm;
        out.flows.board = flowsOf(document.getElementById('settle-up-card') || document.body);
        out.texts.board = N(document.getElementById('panel-board').innerText);
        // 5. Round complete
        try { const el = document.getElementById('summary-content'), md = document.getElementById('summary-modal');
          el.innerHTML = buildRoundSummary(g); bgSumTiles(g); bgSumGamesPaint(g); md.classList.add('show'); await fillSummaryPayoutBoard(g); await wait(1400); try { bgFieldLiveRepaint(); } catch (e) {}
          out.surfaces.summary = etRows(document.getElementById('summary-payout-board') || md); out.flows.summary = flowsOf(md);
          out.sumHeads = [...el.querySelectorAll('h3')].filter(h => h.offsetParent).map(h => N(h.textContent)); out.texts.summary = N(md.innerText); out.notes.sumProv = /provisional|PROVISIONAL|still out|not final/i.test(md.textContent);
          md.classList.remove('show'); } catch (e) { out.sumErr = String(e); }
        // 6. Games sheet, Tournament tab
        try { await openRoundBetsSheet(g.code, g.course, { scope: 'event' }); await wait(1600); const te = document.getElementById('rb-tab-e'); if (te) { te.click(); await wait(900); }
          const sv = [...document.querySelectorAll('.modal-overlay.show')].pop(); out.surfaces.sheet = etRows(sv.querySelector('#bg-et-total') || sv); out.texts.sheet = N(sv.innerText);
          const tg = document.getElementById('rb-tab-g'); if (tg) { tg.click(); await wait(800); out.texts.sheetG = N(sv.innerText); }
          sv.remove(); } catch (e) { out.sheetErr = String(e); }
        return out;
      }, spec);
      // ---------- invariants ----------
      const W0 = R.whole; const names = Object.keys(W0);
      ok(Math.abs(R.rawSum) < 0.02 && !R.nan.length, tag + ' engine: the event sums to 0, no NaN', [R.rawSum, R.nan]);
      ok(names.reduce((a, k) => a + W0[k], 0) === 0, tag + ' whole units sum to 0', W0);
      ok(!R.colMismatch.length, tag + ' engine: every player\'s per-game columns add up to his total', R.colMismatch);
      const same = (m, label, opt) => { const bad = names.filter(k => (m[k] == null ? (opt ? false : true) : Math.abs(m[k] - W0[k]) > 0.5)); ok(Object.keys(m).length && !bad.length, tag + ' ' + label + ' == engine for every player', { bad: bad.map(k => [k, W0[k], m[k]]), have: m }); };
      same(R.surfaces.text, 'texted standings');
      same(R.surfaces.evlb, 'Event Leaderboard units');
      if (R.surfaces.summary) same(R.surfaces.summary, 'Round complete Unit totals');
      { const bf = {}; names.forEach(k => { const f = k.split(/\s+/)[0]; bf[f] = (bf[f] == null) ? W0[k] : NaN; });   // the breakdown cards carry first names
        const bad = Object.keys(bf).filter(f => !isNaN(bf[f]) && (R.surfaces.boardBd[f] == null || Math.abs(R.surfaces.boardBd[f] - bf[f]) > 0.5));
        ok(Object.keys(R.surfaces.boardBd).length && !bad.length, tag + ' Board Per-game breakdown totals == engine', { bad: bad.map(f => [f, bf[f], R.surfaces.boardBd[f]]), raw: R.boardBdRaw }); }
      if (R.surfaces.sheet && Object.keys(R.surfaces.sheet).length) same(R.surfaces.sheet, 'Games sheet Tournament total');
      const flowOk = (f, label) => { const bad = names.filter(k => Math.abs((f[k] || 0) - W0[k]) > 0.5); ok(!bad.length, tag + ' ' + label + ': Final units nets to each player\'s units', bad.map(k => [k, W0[k], f[k] || 0])); };
      flowOk(R.flows.evlb, 'Event Leaderboard'); flowOk(R.flows.board, 'Board'); if (R.flows.summary) flowOk(R.flows.summary, 'Round complete');
      const prov = !R.allFinished;
      ok(R.notes.textProv === prov && R.notes.evlbProv === prov, tag + ' provisional notes ' + (prov ? 'shown' : 'absent') + ' (text, leaderboard) -- ' + R.fin, R.notes);
      for (const [k, t] of Object.entries(R.texts)) {
        ok(!/\bNaN\b|undefined|Infinity|\[object/.test(t || ''), tag + ' ' + k + ': no NaN / undefined', (t || '').match(/.{0,60}(NaN|undefined|Infinity|\[object).{0,60}/));
        const badOrd = (t || '').match(/\b(T?\d*[02-9]?1th|T?\d*[02-9]?2th|T?\d*[02-9]?3th|T?\d*[4-9]st|T?\d*[4-9]nd|T?\d*[4-9]rd|\d+th of \d+)\b/g);
        ok(!badOrd, tag + ' ' + k + ': ordinals read right', badOrd);
      }
      ok(R.groupTabs.every(gt => gt.sc), tag + ' every group tab on the leaderboard opens to its card', R.groupTabs.map(g => [g.c, g.sc, g.txt.slice(0, 80)]));
      if (R.sumHeads) { const dup = R.sumHeads.filter((h, i) => R.sumHeads.indexOf(h) !== i); ok(!dup.length, tag + ' Round complete: no duplicate sections', R.sumHeads);
        const order = ['Pools', 'Scorecard', 'Games', 'Unit totals', 'Final units', 'Per-game breakdown'].map(h => R.sumHeads.findIndex(x => x.indexOf(h) === 0)).filter(i => i >= 0);
        ok(order.every((v, i) => !i || v > order[i - 1]), tag + ' Round complete: sections in the leaderboard order', R.sumHeads); }
      ok(!errs.length, tag + ' no page errors', errs);
      if (process.env.QA_DUMP) console.log(tag, JSON.stringify({ W0, s: R.surfaces, heads: R.evlbHeads, sum: R.sumHeads, segs: R.evlbSegs }).slice(0, 3000));
      await ctx.close();
    }
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_tourney_invariants ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
