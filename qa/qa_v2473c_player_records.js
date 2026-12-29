// qa_v2473c: a player's record on the leaderboard tiles, and Player records as tiles. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 600)); };
  const x = await U.open(F, 320, true, { H: 900 }), p = x.p;
  const R = await p.evaluate(() => {
    const M = { records: [{ id: 1, name: 'Al Able', team: 'A', w: 3, l: 1, h: 1, pts: 3.5 }, { id: 2, name: 'Bo Baker', team: 'B', w: 3, l: 1, h: 1, pts: 3.5 }, { id: 3, name: 'Cy Cole', team: 'A', w: 0, l: 5, h: 0, pts: 0 }] }, T = z => z.textContent.replace(/\s+/g, ' ').trim();
    const mk = h => { const e = document.createElement('div'); e.style.cssText = 'width:290px'; e.innerHTML = h; document.body.appendChild(e); return e; };
    const a = mk(bgEvpRecTilesHtml(M.records, k => 'Team ' + k)), rows = [{ name: 'Al Able', toPar: -2, net: 70, gross: 80, holesTotal: 18, thru: 'F' }, { name: 'Zed New', toPar: 1, net: 73, gross: 80, holesTotal: 18, thru: 'F' }];
    const b = mk(bgEvpLbTilesHtml(rows, false, bgRecMap(M))), c = mk(bgEvpLbTilesHtml(rows, false)), d = mk(_t2FieldStandingsHtml([{ name: 'Al Able', thru: 18, gross: 80, net: 70, toPar: 8 }], [], { id: 'T' }, bgRecMap(M)));
    const o = { rec: [...a.querySelectorAll('.bg-fst-row')].map(T), av: a.querySelectorAll('.bg-gt-av').length, tap: a.querySelectorAll('.evp-lbt [data-pn]').length, over: a.scrollWidth > a.clientWidth, lb: [...b.querySelectorAll('.bg-fst-row')].map(T), none: c.querySelectorAll('.bg-rec').length, inapp: T(d.querySelector('.bg-rec')), sum: _bgEvpMoreSum('match', 'Every match', 7), noTeams: Object.keys(bgRecMap(bgEvpCupModel({ settings: { type: 'multiday' } }))).length };
    [a, b, c, d].forEach(e => e.remove()); return o;
  });
  ok(R.rec.length === 3 && R.av === 3 && R.tap === 3 && !R.over, 'a tile and a bubble per player, tappable', R); ok(/^T1Al AbleTeam A3 won · 1 lost · 1 halved3½Pts$/.test(R.rec[0]) && /^T1Bo/.test(R.rec[1]) && /^3Cy/.test(R.rec[2]), 'places, ties, record, points', R.rec);
  ok(/Record 3-1-1 · 3½ pts/.test(R.lb[0]) && !/Record/.test(R.lb[1]) && !R.none, 'record on the leaderboard tile, only for those with one', R.lb); ok(R.inapp === 'Record 3-1-1 · 3½ pts', 'the in-app leaderboard too', R.inapp);
  ok(/evp-ms-t">Every match</.test(R.sum) && />7</.test(R.sum) && !R.noTeams, 'opening tiles; no records without two teams', R.sum); ok(!x.errs.length, 'page errors', x.errs);
  await x.close(); bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
