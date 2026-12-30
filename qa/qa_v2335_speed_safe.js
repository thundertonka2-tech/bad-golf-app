'use strict';
// qa/qa_v2335_speed_safe.js -- v2335 speed fixes give the same screens, and new data still shows.
//   node qa/qa_v2335_speed_safe.js golf-app.html      (exit 1 on failure)
const { chromium } = require('playwright'), path = require('path'); const LIB = require('./qa_v2335_speed_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d == null ? null : d).slice(0, 400)); };
  const p = await LIB.open(chromium, FILE, { lat: 60, settle: 12000 });
  await p.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); window.__sleep = ms => new Promise(r => setTimeout(r, ms)); });
  // ---- 1. dark-mode colours: every element gets the class the one-at-a-time pass gives it, without a layout per number
  const COL = await p.evaluate(async () => {
    // the rule, written out again on its own: walk in page order, tag as you go
    const one = root => { const L = []; const f = el => { if (el.classList.contains('bg-dk-red') || el.classList.contains('bg-dk-green') || /^(SCRIPT|STYLE|CANVAS)$/.test(el.tagName)) return;
        if (![...el.childNodes].some(x => x.nodeType === 3 && /\S/.test(x.nodeValue))) return; const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g); if (!m) return; const r = +m[0], g = +m[1], b = +m[2];
        const red = r >= 150 && g < 130 && b < 130 && r - g > 60 && r - b > 60, grn = g >= 100 && g - r > 40 && g - b > 25 && r < 160; if (!red && !grn) return;
        let q = el, i = 0; while (q && q.nodeType === 1 && i < 8) { const c = getComputedStyle(q).backgroundColor.match(/[\d.]+/g); if (c && (c.length < 4 || +c[3] > 0.5)) { if ((+c[0] + +c[1] + +c[2]) / 3 > 200) return; break; } q = q.parentElement; i++; }
        el.classList.add(red ? 'bg-dk-red' : 'bg-dk-green'); };
      f(root); root.querySelectorAll('*').forEach(f); root.querySelectorAll('*').forEach(e => L.push(e.classList.contains('bg-dk-red') ? 'R' : e.classList.contains('bg-dk-green') ? 'G' : '.')); return L.join(''); };
    let s = 11; const rnd = k => (s = (s * 16807) % 2147483647) % k; const cs = ['#c0392b', '#177a31', '#888', '', '', '#b00', 'rgb(20,140,60)', '#1f6feb'];
    const node = d => '<div style="' + (cs[rnd(8)] ? 'color:' + cs[rnd(8)] : '') + (rnd(9) ? '' : ';background:#fff') + '">' + (rnd(3) ? 'x' + rnd(99) : '') + (d ? node(d - 1) + (rnd(2) ? node(d - 1) : '') : '') + (rnd(3) ? '' : 'tail') + '</div>';
    const out = { n: 0, bad: 0, R: 0, G: 0 };
    for (let k = 0; k < 40; k++) { const html = '<div>' + node(6) + node(5) + '</div>';
      const a = document.createElement('div'); a.id = 'qa-col'; a.innerHTML = html; document.body.appendChild(a); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
      const got = [...a.querySelectorAll('*')].map(e => e.classList.contains('bg-dk-red') ? 'R' : e.classList.contains('bg-dk-green') ? 'G' : '.').join(''); a.remove();
      document.documentElement.setAttribute('data-theme', 'dark'); const b = document.createElement('div'); b.innerHTML = html; document.body.appendChild(b); const want = one(b); b.remove(); await new Promise(r => requestAnimationFrame(r));
      out.n += want.length; out.R += (want.match(/R/g) || []).length; out.G += (want.match(/G/g) || []).length; if (got !== want) out.bad++; }
    return out; });
  ok(COL.bad === 0 && COL.R > 100 && COL.G > 50, 'dark colours: 40 random nested blocks tagged exactly as one at a time', COL);
  // ---- 2. event page: layouts per tab, and the one-minute refresh
  await p.evaluate(async () => { await bgEventPageOpen({ tid: __IDS.TID, key: 'k1', inApp: true }); _bgEvp.tab = 'units'; _bgEvpRender(false); await __sleep(2500); });
  const l0 = await p.layouts(); await p.evaluate(async () => { _bgEvp.tab = 'matches'; _bgEvpRender(false); await __sleep(700); }); const l1 = await p.layouts();
  ok(l1 - l0 < 150, 'Matches tab lays the page out a few times, not once per coloured number (was 419)', l1 - l0);
  const REF = await p.evaluate(async () => { const S = _bgEvp; S.tab = 'units'; _bgEvpRender(false); await __sleep(300); const o = {}; const el = () => S.el.querySelector('.bg-eu'); const first = el(); first.open = true; const evr = () => __NET.filter(e => e.k === 'rpc bg_event_page').length, n0 = evr();
    for (let i = 0; i < 3; i++) await _bgEvpRender(true); o.kept = el() === first && first.open; o.reads = evr() - n0; await _bgEvpRender(true); await __sleep(2500); o.fourth = !!el() && el() !== first;
    // a score changes in the cloud -> the very next refresh shows it
    S.tab = 'board'; _bgEvpRender(false); const g = __DB.games.find(x => x.data && x.data.t2 && x.data.t2.day === 5).data, pl = g.players[0]; const grossOf = () => { const r = [...S.el.querySelectorAll('.bg-fst-row[data-pn="' + pl.name + '"]')].find(e => /Gross\s*\d/.test(e.textContent)); /* v2473: his record tile comes first, without a gross */ const m = r && /Gross\s*(\d+)/.exec(r.textContent); return m ? +m[1] : null; };
    o.g0 = grossOf(); g.scores[pl.id][0] += 3; await _bgEvpRender(true); o.g1 = grossOf(); S.tab = 'units'; _bgEvpRender(false); await __sleep(1500); o.units = !!el(); bgEventPageClose(); return o; });
  ok(REF.kept && REF.reads === 3, 'event page: a refresh with nothing new leaves the open tile alone (it still asks the server)', REF);
  ok(REF.fourth, 'event page: every 4th refresh repaints anyway', REF); ok(REF.g0 > 0 && REF.g1 === REF.g0 + 3 && REF.units, 'event page: an edited score shows on the next refresh', REF);
  // ---- 3. event leaderboard: days worked out side by side = the same days one by one; a changed score shows
  const LB = await p.evaluate(async () => { const t = await t2Get(__IDS.TID); _t2InvalidateFieldRounds(); const all = await t2ComputeCombinedPayouts(t); const n0 = __NET.length; const html = await bgEvUnitsTilesHtml(t, all); const par = __NET.slice(n0);
    const d = document.createElement('div'); d.innerHTML = html; const bad = []; let cells = 0; const days = []; for (let k = 1; k <= 5; k++) days.push(await t2ComputeCombinedPayouts(Object.assign({}, t, { _t2DayOnly: k })));
    d.querySelectorAll('.bg-eu').forEach(el => { const nm = el.querySelector('.bg-eu-nm').textContent; const dd = [...el.querySelectorAll('.bg-eu-dh')]; let j = 0; days.forEach((P, i) => { const r = P.rows.find(x => x.name === nm); if (!r) return; const w = {}; P.rows.forEach(x => { w[x.id] = Number(x.net) || 0; }); const W = bgNetsWhole(w, P.rows)[r.id]; const e = dd[j++]; cells++; if (!e || e.querySelector('b').textContent !== 'Day ' + (i + 1) || e.querySelector('.rt-bd-money').textContent !== signed(W)) bad.push([nm, i + 1, e && e.textContent, W]); }); });
    const wave = new Set(par.map(e => Math.round((e.t0 - par[0].t0) / 50))).size; return { cells, bad, wave, reads: par.length }; });
  ok(LB.cells >= 100 && !LB.bad.length, 'Unit totals: every player, every day = that day worked out on its own', LB); ok(LB.wave <= 2, 'Unit totals: the five days ask the server together', LB);
  const EV = await p.evaluate(async () => { const t = await t2Get(__IDS.TID); await openEventLeaderboard(t); const body = () => document.querySelector('#evlb-body'); const o = { cup: /Cup standings/.test(body().textContent), pts0: [...body().querySelectorAll('.bg-cupd-sc b')].map(x => x.textContent).join('|') };
    document.querySelector('#evlb-x').click(); const g = __DB.games.find(x => x.data && x.data.t2 && x.data.t2.day === 1).data; o.code = g.code; const A = g.games.teamMatch.teamA, B = g.games.teamMatch.teamB; const b4 = JSON.stringify(g.scores);
    const flip = JSON.parse(b4); A.concat(B).forEach(id => { flip[id] = g.pars.map(x => x + (A.indexOf(id) >= 0 ? 4 : -1)); }); const flop = JSON.parse(b4); A.concat(B).forEach(id => { flop[id] = g.pars.map(x => x + (A.indexOf(id) >= 0 ? -1 : 4)); });
    const put = s => { g.scores = s; g.updatedAt = Date.now(); const r = __DB.games.find(x => x.code === g.code); r.updated_at = new Date().toISOString(); try { localStorage.removeItem('game:' + g.code); } catch (e) {} _t2InvalidateFieldRounds(); };
    const read = async () => { await openEventLeaderboard(t); const x = [...body().querySelectorAll('.bg-cupd-sc b')].slice(0, 2).map(x => x.textContent).join('|'); document.querySelector('#evlb-x').click(); return x; };
    put(flip); o.bWins = await read(); put(flop); o.aWins = await read(); put(JSON.parse(b4)); return o; });
  ok(EV.cup && EV.bWins !== EV.aWins, 'Event Leaderboard: cup standings drawn, and a changed match changes the day score', EV);
  // ---- 4. trips: dates, sort order, load, and changes that must show
  const TR = await p.evaluate(async () => { const o = {}; const D = ['2026-01-01', '2027-02-28', '2028-02-29', '2026-12-31', '2027-03-14', '2026-11-01', '2027-07-04T10:00:00Z', '', null, 'x'];
    o.date = D.every(y => [0, 1].every(w => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(y || '')); const want = m ? new Date(+m[1], +m[2] - 1, +m[3], 12).toLocaleDateString(undefined, w ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }) : ''; return _bgTxNice(y, w) === want && _bgTxNice(y, w) === want; }));
    o.time = ['07:15', '7:15', '00:00', '12:00', '23:59', '', 'noon', '8:5'].every(h => { const m = /^(\d{1,2}):(\d{2})$/.exec(h); const want = m ? new Date(2000, 0, 1, +m[1], +m[2]).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : h; return _bgTripFmtTime(h) === want && _bgTripFmtTime(h) === want; });
    const nm = ['Zed', 'zed', 'Émile', 'Emil', "O'Brien", 'OBrien', 'ana', 'Ana', 'Åke', '', '李', 'Van Dyke', 'vandyke'].map((x, i) => ({ id: 'm' + i, display_name: x })); const DD = { members: nm };
    o.sort = _bgTxSortIds(DD, nm.map(x => x.id)).join() === nm.slice().sort((a, b) => a.display_name.localeCompare(b.display_name, undefined, { sensitivity: 'base' })).map(x => x.id).join() || _bgTxSortIds(DD, nm.map(x => x.id));
    let n0 = __NET.length; const t0 = performance.now(); await bgTxLoad(true); const L = __NET.slice(n0); const at = k => (L.find(e => e.k === 'select ' + k) || {}).t0; o.together = Math.abs(at('tournaments') - at('trip_expenses')) < 40 && at('trips') < at('trip_members'); o.net = L.length;
    await bgTxOpen(__IDS.TRIP, 'exp'); const tot = () => { const m = /Trip total\s*\$([\d,.]+)/.exec(document.getElementById('bgtrip-ov').textContent); return m ? +m[1].replace(/,/g, '') : null; }; o.t0 = tot();
    __DB.trip_expenses.push({ id: 'new1', trip_id: __IDS.TRIP, kind: 'expense', amount_cents: 12300, title: 'Boat', category: 'Misc', day: '1', paid_by: __DB.trip_members[0].id, split_type: 'equal', split: { members: __DB.trip_members.slice(0, 24).map(m => m.id) }, created_by: __IDS.ME, created_at: new Date().toISOString() });
    await _bgTxRefresh(__IDS.TRIP); await __sleep(200); o.t1 = tot();
    __DB.trip_members[3].display_name = 'Aaron Zz'; __DB.trips[0].start_date = '2026-06-05'; await _bgTxRefresh(__IDS.TRIP); await __sleep(200); const tx = document.getElementById('bgtrip-ov').textContent; o.name = /Aaron/.test(tx); o.when = /Jun 5/.test(tx); bgTxClose(); return o; });
  ok(TR.date && TR.time && TR.sort === true, 'trip dates, times and A-Z order read exactly as before', TR); ok(TR.together, 'trips load: the tourney reads go out with the trip reads', TR);
  ok(TR.t0 > 0 && Math.abs(TR.t1 - TR.t0 - 123) < 0.005 && TR.name && TR.when, 'trip: a new expense, a renamed player and a moved start date all show', TR);
  const RC = await p.evaluate(async () => { const pay = async id => { await __client.from('trip_payments').insert({ id: id, trip_id: __IDS.TRIP, member_id: __DB.trip_members[5].id, amount_cents: 100, method: 'cash', paid_on: '2026-12-01', status: 'confirmed' }); await _bgTxRefresh(__IDS.TRIP); };
    const bad = []; let k = 0; for (const gap of [20, 60, 100, 140, 180, 220, 260, 300]) { const a = pay('zz' + (++k)); await __sleep(gap); const b = pay('zz' + (++k)); await a; await b; const has = (BG_TRIPS.payments[__IDS.TRIP] || []).filter(x => /^zz/.test(x.id)).length; if (has !== k) bad.push([gap, has, k]); }
    await __sleep(600); const n0 = __NET.length; await pay('one'); await __sleep(600); const reads = __NET.slice(n0).filter(e => /^select trip_expenses/.test(e.k)).length; bgTxClose(); return { bad, reads }; });
  ok(!RC.bad.length, 'trip: two quick saves in a row both show, whatever the gap', RC); ok(RC.reads === 1, 'trip: one save reads the trip once', RC);
  // ---- 5. scroll lock still locks and lets go
  const LK = await p.evaluate(async () => { const o = {}, L = () => document.documentElement.classList.contains('bg-modal-lock'); await __sleep(200); o.a = L(); bgTxOpen(__IDS.TRIP, 'exp'); await __sleep(200); o.b = L(); bgTxClose(); await __sleep(200); o.c = L();
    const m = document.createElement('div'); m.className = 'modal-overlay show'; m.innerHTML = '<div class="modal" style="height:700px">x</div>'; document.body.appendChild(m); await __sleep(120); o.d = L(); m.classList.remove('show'); await __sleep(120); o.e = L(); m.remove();
    const s = document.createElement('div'); s.className = 'times-scrim'; document.body.appendChild(s); await __sleep(120); o.f = L(); s.remove(); await __sleep(120); o.g = L();
    const w = document.createElement('div'); w.innerHTML = '<div class="modal-overlay show"><div class="modal" style="height:700px">x</div></div>'; document.body.appendChild(w); await __sleep(120); o.h = L() && w.firstChild.classList.contains('bg-mfull'); w.remove(); await __sleep(120); o.i = L(); return o; });
  ok(!LK.a && LK.b && !LK.c && LK.d && !LK.e && LK.f && !LK.g && LK.h && !LK.i, 'scroll lock: on with a sheet, a pop-up, the times sheet and a nested pop-up; off after each', LK);
  ok(!p.errs.length, 'no page errors', p.errs.slice(0, 5));
  if (fails.length) console.log(fails.map(f => '  \u2717 ' + f).join('\n')); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2335_speed_safe  ' + path.basename(FILE));
  await p.done(); process.exit(fails.length ? 1 : 0);
})();
