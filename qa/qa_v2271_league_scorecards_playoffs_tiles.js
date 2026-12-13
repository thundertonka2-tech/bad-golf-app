// qa_v2271_league_scorecards_playoffs_tiles.js -- v2271 (tourney 21), Tyler 12/12 decision 6: on the League standings
// screen the "Scorecards by week" matches and the Playoffs fixtures are tile rows (the League schedule's row), not
// hairline rows. Same matches, order and words; the team picker still filters; Scorecard buttons still there.
//   node qa_v2271_league_scorecards_playoffs_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2271_league_scorecards_playoffs_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    const r = await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\\s+/g, ' ').trim();
      // the fake league gets a playoff final (week 4) between the top two, already decided, and playoffs switched on
      const st = await supa.rpc('league_standings_get', { p_season_id: 'ls1', p_segment: 'full' }); const ents = (st.data || []).map(x => x.entrant_id); const from = supa.from.bind(supa);
      const deco = (tbl, fn) => { const qb = from(tbl); let P; const fix = r => { try { fn(r); } catch (e) {} return r; };
        P = new Proxy(qb, { get(x, k) { if (k === 'then') return (res, rej) => Promise.resolve(x).then(fix).then(res, rej); if (k === 'maybeSingle') return (...a) => Promise.resolve(x.maybeSingle(...a)).then(fix); const v = x[k]; return typeof v === 'function' ? (...a) => { const out = v.apply(x, a); return out === x ? P : out; } : v; } }); return P; };
      supa.from = (tbl) => tbl === 'league_weeks' ? deco(tbl, r => { if (Array.isArray(r.data) && r.data.length && !r.data.some(w => w.id === 'pw1')) r.data.push(Object.assign({}, r.data[0], { id: 'pw1', week_number: 4, status: 'final', is_playoff: true, format_config: { label: 'Final', playoff_round: 1 } })); })
        : tbl === 'league_matchups' ? deco(tbl, r => { if (Array.isArray(r.data) && !r.data.some(m => m.id === 'pm1')) r.data.push({ id: 'pm1', week_id: 'pw1', entrant_kind: 'member', a_entrant_id: ents[0], b_entrant_id: ents[1], kind: 'h2h', status: 'final', a_points: 2, b_points: 1 }); })
        : tbl === 'league_seasons' ? deco(tbl, r => { if (r && r.data && !Array.isArray(r.data)) r.data = Object.assign({}, r.data, { settings: Object.assign({}, r.data.settings || {}, { playoffs: { enabled: true, qualifiers: 2 } }) }); }) : from(tbl);
      switchTab('league'); await wait(1000); await lgOpenStandings('ls1'); await wait(2200); supa.from = from;
      const body = document.getElementById('league-body'); const row = el => { const cs = getComputedStyle(el), q = el.getBoundingClientRect(); const btn = el.querySelector('button'); return { left: N((el.querySelector('.bg-lg-fxm') || {}).textContent), right: N((el.querySelector('.bg-lg-fxr') || {}).textContent), btn: btn ? N(btn.textContent) : '', btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0, radius: parseFloat(cs.borderTopLeftRadius), border: parseFloat(cs.borderTopWidth), h: Math.round(q.height), right2: Math.round(q.right), shown: q.height > 0 }; };
      const cardOf = re => [...body.querySelectorAll('.card')].find(c => re.test(N((c.querySelector('.bg-sec') || {}).textContent)));
      const po = cardOf(/^Playoffs/), sc = cardOf(/^Scorecards by week/); const out = { po: !!po, sc: !!sc, vw: innerWidth };
      const hair = c => c ? [...c.querySelectorAll('div[style*="border-top:1px solid"]')].length : -1;
      if (po) { out.poRows = [...po.querySelectorAll('.bg-lg-po')].map(row); out.poHair = hair(po); out.poText = N(po.innerText); }
      if (sc) { out.scRows = [...sc.querySelectorAll('.lg-sc-row')].map(row); out.scTile = [...sc.querySelectorAll('.lg-sc-row')].every(x => x.classList.contains('bg-et-row')); out.scHair = hair(sc); out.weeks = [...sc.querySelectorAll('.lg-sc-week')].map(w => N(w.firstElementChild.textContent));
        const sel = sc.querySelector('#lg-sc-team'); const opt = [...sel.options].find(x => /Hoon/.test(x.textContent)); sel.value = opt.value; lgScorecardsFilter(opt.value); await wait(100); out.filtered = [...sc.querySelectorAll('.lg-sc-row')].filter(x => x.getBoundingClientRect().height > 0).map(x => N((x.querySelector('.bg-lg-fxm') || x).textContent)); sel.value = ''; lgScorecardsFilter(''); await wait(100); out.unfiltered = [...sc.querySelectorAll('.lg-sc-row')].filter(x => x.getBoundingClientRect().height > 0).length; sc.scrollIntoView({ block: 'start' }); window.scrollBy(0, -260); }
      out.over = document.documentElement.scrollWidth - innerWidth; return out; })()`);
    T.ok(r.po && r.sc, tag + ': the standings screen shows the Playoffs card and Scorecards by week', [r.po, r.sc]);
    T.ok(r.po && r.poRows.length === 1 && r.poHair === 0 && r.poRows[0].radius >= 12 && r.poRows[0].border >= 1 && r.poRows[0].h >= 44, tag + ': Playoffs: the fixture is a tile row, no hairline rows left', r.po && [r.poRows, r.poHair]);
    T.ok(r.po && r.poRows[0] && r.poRows[0].left === 'IDrive Bombs v Kevin Wells' && r.poRows[0].right === 'IDrive Bombs won' && /Week 4 · Final/.test(r.poText) && /Week 4 results/.test(r.poText), tag + ': Playoffs: who v who, "IDrive Bombs won", the week line and its button are unchanged', r.po && [r.poRows[0], r.poText.slice(0, 160)]);
    T.ok(r.sc && r.scRows.length >= 3 && r.scTile && r.scHair === 0 && r.scRows.every(x => x.radius >= 12 && x.border >= 1 && x.h >= 44 && x.right2 <= r.vw), tag + ': Scorecards by week: every match is a tile row that fits the screen, no hairline rows left', r.sc && [r.scRows.length, r.scTile, r.scHair, r.scRows[0]]);
    T.ok(r.sc && r.scRows.some(x => /^IDrive Bombs — v Kevin Wells —$/.test(x.left)) && r.scRows.some(x => /^Hoon Park — v Britt Kerbo —$/.test(x.left)) && r.weeks.some(w => /^Week 2/.test(w)), tag + ': Scorecards by week: same matches and words under the same week headings', r.sc && [r.scRows.map(x => x.left), r.weeks]);
    T.ok(r.sc && r.scRows.some(x => /won · 2–1/.test(x.left)), tag + ': a decided match keeps its result line ("... won · 2–1")', r.sc && r.scRows.map(x => x.left));
    T.ok(r.sc && r.filtered.length >= 1 && r.filtered.every(x => /Hoon Park/.test(x)) && r.unfiltered === r.scRows.length, tag + ': the team picker still filters the rows (and "All teams" brings them back)', r.sc && [r.filtered, r.unfiltered]);
    T.ok(r.over <= 0, tag + ': nothing sideways', r.over);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
