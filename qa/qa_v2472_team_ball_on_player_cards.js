// qa_v2472: a player's day cards show the team's score on scramble / alternate shot holes; his own gross and net leave them out. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3], bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 500)); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const x = await U.open(F, W, dark, { H: 900 }), p = x.p;
    const R = await p.evaluate(() => {
      const pars = Array(18).fill(4), sis = pars.map((_, i) => i + 1), P = ['Al Able', 'Bo Baker', 'Cy Cole', 'Di Dunn'].map((nm, i) => ({ id: 'p' + i, name: nm, hcp: 6, index: 6 }));
      const team = (a, b, from, to) => { const o = {}; for (let h = from; h <= to; h++) o[h] = { teamA: a, teamB: b }; return o; }, own = (v, k) => Object.fromEntries(P.map(q => [q.id, Array.from({ length: 18 }, (_, i) => i < k ? v : null)]));
      const g = (day, o) => ({ data: Object.assign({ players: P, pars, sis, course: 'Test', t2: { day, group: 1 } }, o) }), S = { teamA: ['p0', 'p1'], teamB: ['p2', 'p3'] };
      const days = [
        g(1, { games: { scramble: S }, scores: own(null, 0), scrambleData: team(3, 5, 1, 18) }),
        g(2, { games: { ryderCup: Object.assign({ seg1: 'bestball', seg2: 'scramble', seg3: 'altshot' }, S) }, scores: own(5, 6), ryderCupData: team(4, 3, 7, 18) }),
        g(3, { games: {}, scores: own(5, 18) }), g(4, { games: { scramble: { teamMode: '4man' } }, scores: own(null, 0), scrambleData: team(3, null, 1, 5) }),
        g(5, { games: { scramble: S }, scores: own(null, 0), scrambleData: {} }), g(6, { games: {}, scores: own(null, 0) })];
      const read = nm => { const e = document.createElement('div'); e.innerHTML = _bgEvpPlayerCardsHtml(days, nm); document.body.appendChild(e); const o = { top: [...e.querySelectorAll('.bgpc-tot')].map(z => z.textContent), d: [...e.querySelectorAll('.bgpc-day')].map(D => ({ s: [...D.querySelectorAll('.bgpc-dsum')].map(z => z.textContent.trim()), c: [...D.querySelectorAll('.bgpc-s')].map(z => z.textContent), t: D.querySelectorAll('.is-team').length, dots: D.querySelectorAll('.is-team .bgpc-dot').length, sum: [...D.querySelectorAll('td.bgpc-sum b')].map(z => z.textContent) })) }; e.remove(); return o; };
      return { a: read('Al Able'), c: read('Cy Cole') };
    });
    const A = R.a.d, C = R.c.d;
    ok(A[0].t === 18 && A[0].sum.join() === '27,27' && A[0].s.length === 1 && /Team ball 54 · −18 · 18 holes · with Bo$/.test(A[0].s[0]), W + ' scramble day: team score, partner, no "No scores yet"', A[0]);
    ok(C[0].sum.join() === '45,45' && /90 · \+18 .*with Di$/.test(C[0].s[0]), W + ' the other side gets its own score', C[0]);
    ok(A[1].t === 12 && A[1].dots === 0 && A[1].sum.join() === '42,36' && /^Own ball · Course HCP 6 · Gross 30 · Net 24 · E net$/.test(A[1].s[0]) && /Team ball 48 · E · 12 holes · with Bo/.test(A[1].s[1]), W + ' mixed day: own six, then the team\'s twelve, not "thru 6"', A[1]);
    ok(A[2].t === 0 && A[2].s.length === 1 && /^Course HCP 6 · Gross 90 · Net 84/.test(A[2].s[0]), W + ' an ordinary day is as before', A[2]);
    ok(/with Bo, Cy, Di · thru 5$/.test(A[3].s[0]), W + ' four-man scramble, five holes in', A[3]);
    ok(A[4].s.join() === 'No scores yet' && A[5].s.join() === 'No scores yet', W + ' days with nothing in still say so', [A[4], A[5]]);
    ok(/Gross 120 · Net 108/.test(R.a.top[0]) && R.a.top[1] === 'Gross and net count only own-ball holes.', W + ' totals leave the team ball out and say so', R.a.top);
    ok(!x.errs.length, W + ' page errors', x.errs); await x.close();
  }
  bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
