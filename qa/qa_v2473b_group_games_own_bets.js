// qa_v2473b: the tourney page's Group games list holds the groups' own bets, never the day's tourney game; game names are spelled right. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 600)); };
  const x = await U.open(F, 320, true, { H: 900 }), p = x.p;
  const R = await p.evaluate(() => {
    const P = ['Al Able', 'Bo Baker', 'Cy Cole', 'Di Dunn'].map((nm, i) => ({ id: 'p' + i, name: nm, hcp: 6 })), N = P.map(q => q.name), nas = pr => ({ value: 5, net: true, pair: pr, participantNames: pr });
    const g = (day, group, format, games, groupGames, keys) => ({ players: P, scores: {}, games, groupGames, t2: { day, group, format, dayGameKeys: keys } });
    const L = [g(1, 1, 'scramble', { scramble: {}, ctp: { fieldOnly: true } }, undefined, ['scramble', 'ctp']), g(1, 2, 'scramble', { scramble: {} }, { longPutt: { value: 5, participantNames: N } }, ['scramble']),
      g(6, 1, 'elevens2', { teamElevens: {} }, { nassau: Object.assign({}, nas([N[0], N[2]]), { instances: [nas([N[0], N[2]]), nas([N[1], N[3]])] }) }, undefined), g(6, 2, 'elevens2', { teamElevens: {}, wolf: { value: 2, participantNames: N } }, undefined, ['teamElevens'])];
    const read = D => { const e = document.createElement('div'); e.innerHTML = bgEvpGroupGamesHtml(D); return [...e.querySelectorAll('.bggg-tile')].map(z => z.textContent.replace(/\s+/g, ' ')); };
    return { a: read({ rounds: L, game_settings: { dayGames: { 6: { teamElevens: {} } } } }), none: read({ rounds: [L[0]] }), nm: ['teamElevens', 'elevens', 'highLow', 'hotPotato', 'girPool', 'puttsPool', 'lowNetPool', 'someNewGame'].map(_orGameLabel), rc: BG_EVP_FMT.rydercup };
  });
  ok(R.a.length === 3 && !/Scramble|11's|Closest/.test(R.a.join()), "the day's own games are left out", R.a);
  ok(/^Day 1 · Group 2Long Putt Pool5/.test(R.a[0]), "a group's own long putt shows", R.a[0]);
  ok(/Al A v Cy C.*Bo B v Di D/.test(R.a[1]) && ['Al A', 'Bo B', 'Cy C', 'Di D'].every(z => R.a[1].split(z).length === 3), 'two Nassaus: both pairs, all four players', R.a[1]);
  ok(/Wolf2/.test(R.a[2]), 'a bet added on the round shows', R.a[2]); ok(!R.none.length, 'nothing to show, no list', R.none);
  ok(R.nm.join() === "Team 11's,11's,High & Low,Hot Potato,Most GIRs,Fewest Putts,Low Net Pool,Some New Game", 'names spelled right', R.nm); ok(R.rc === 'Ryder Cup', 'Ryder Cup, not mix', R.rc);
  ok(!x.errs.length, 'page errors', x.errs); await x.close(); bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
