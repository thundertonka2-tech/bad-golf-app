// qa_v2263_league_summary_tiles.js -- v2263 (tourney) 12: the League summary pop-up (the league card's Details button)
// is drawn as tiles -- one per week with that week's fixtures as rows inside it (and one per team in a team league) --
// not a plain text list. Same words, same order.
//   node qa_v2263_league_summary_tiles.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2263_league_summary_tiles');
  for (const [W, dark] of [[390, false], [320, true]]) {
    const o = await L.U.open(FILE, W, dark); const tag = W + (dark ? ' dark' : ' light');
    const grab = () => o.p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const body = document.getElementById('lg-summary-body'); if (!body) return null; const modal = body.closest('.modal'); const mq = modal.getBoundingClientRect();
      const tile = el => { const cs = getComputedStyle(el), q = el.getBoundingClientRect(); return { head: N((el.querySelector('.bg-et-ghd') || {}).textContent), text: N(el.innerText), radius: parseFloat(cs.borderTopLeftRadius), border: parseFloat(cs.borderTopWidth), right: Math.round(q.right), left: Math.round(q.left) }; };
      return { title: N((body.querySelector('h2') || {}).textContent), weeks: [...body.querySelectorAll('.bg-lgsum-week')].map(tile), teams: [...body.querySelectorAll('.bg-lgsum-team')].map(tile), text: N(body.innerText), oldWeek: body.querySelectorAll('div[style*="border-top:1px solid var(--border)"]').length,
        close: !!document.getElementById('lg-sum-x'), mRight: Math.round(mq.right), mLeft: Math.round(mq.left), mScroll: modal.scrollWidth - modal.clientWidth, over: document.documentElement.scrollWidth - innerWidth }; });
    await o.p.evaluate(`(async () => { ${L.CLEAR} const wait = ms => new Promise(r => setTimeout(r, ms)); switchTab('league'); await wait(900); await lgOpenSummary('ls1'); await wait(1500); })()`);
    const r = await grab();
    T.ok(!!r && r.title === 'Tuesday Night QA' && r.close && /Head to head \u00b7 18 holes \u00b7 4 players/.test(r.text), tag + ': Details opens the summary with its title, sub-title and Close button', r && [r.title, r.close]);
    T.ok(!!r && r.weeks.length === 3 && r.oldWeek === 0, tag + ': each of the three weeks is a tile, no hairline-separated blocks left', r && [r.weeks.length, r.oldWeek]);
    T.ok(!!r && r.weeks.length === 3 && /^Week 1 \u00b7 Buffalo Creek Golf Club \u00b7 2026-10-27 final$/.test(r.weeks[0].head) && /Nothing scheduled yet\./.test(r.weeks[0].text) && /^Week 2 .* open$/.test(r.weeks[1].head) && /IDrive Bombs v Kevin Wells/.test(r.weeks[1].text) && /Hoon Park v Britt Kerbo/.test(r.weeks[1].text) && r.weeks[1].text.indexOf('IDrive Bombs v') < r.weeks[1].text.indexOf('Hoon Park v'), tag + ': the week line is the tile title; its fixtures are inside, in the same order', r && r.weeks.map(t => t.text));
    T.ok(!!r && r.weeks.every(t => t.radius >= 12 && t.border >= 1 && t.left >= r.mLeft && t.right <= r.mRight) && r.mScroll <= 0 && r.over <= 0, tag + ': tiles have the rounded tile shape and stay inside the pop-up', r && [r.mScroll, r.over]);
    if (SHOT && W === 390) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    // a team league: each team is a tile too
    const t2 = await o.p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const orig = supa.rpc.bind(supa); const from = supa.from.bind(supa);
      supa.rpc = (fn, a) => fn === 'league_teams_get' ? Promise.resolve({ data: [{ team_id: 't1', name: 'Shanks', players: [{ name: 'IDrive Bombs' }, { name: 'Kevin Wells' }] }, { team_id: 't2', name: 'Hosels', players: [{ name: 'Hoon Park' }, { name: 'Britt Kerbo' }] }], error: null }) : orig(fn, a);
      supa.from = (tbl) => { const qb = from(tbl); if (tbl !== 'league_seasons') return qb; const ms = qb.maybeSingle; let P; const wrap = t => new Proxy(t, { get(x, k) { if (k === 'maybeSingle') return (...a) => Promise.resolve(x.maybeSingle(...a)).then(r => { try { if (r && r.data) r.data = Object.assign({}, r.data, { settings: Object.assign({}, r.data.settings || {}, { type: 'team2' }) }); } catch (e) {} return r; }); const v = x[k]; return typeof v === 'function' ? (...a) => { const out = v.apply(x, a); return out === x ? P : out; } : v; } }); P = wrap(qb); return P; };
      await lgOpenSummary('ls1'); await wait(1500); supa.rpc = orig; supa.from = from; const body = document.getElementById('lg-summary-body');
      return [...body.querySelectorAll('.bg-lgsum-team')].map(el => ({ head: N((el.querySelector('.bg-et-ghd') || {}).textContent), text: N(el.innerText), radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) })); });
    T.ok(t2.length === 2 && t2[0].head === 'Shanks (2)' && /IDrive, Kevin/.test(t2[0].text) && t2[1].head === 'Hosels (2)' && t2.every(x => x.radius >= 12), tag + ': team league: each team is a tile -- name and count as its title, players under it', t2);
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
