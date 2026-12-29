// qa_v2473: the leaderboard Scorecard and a player's day cards name each day's format. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 500)); };
  for (const [W, dark] of [[390, true], [320, false]]) {
    const x = await U.open(F, W, dark, { H: 900 }), p = x.p;
    const R = await p.evaluate(() => {
      const pars = Array(18).fill(4), sis = pars.map((_, i) => i + 1), P = ['Al Able', 'Bo Baker', 'Cy Cole', 'Di Dunn'].map((nm, i) => ({ id: 'p' + i, name: nm, hcp: 6, index: 6 }));
      const S = { teamA: ['p0', 'p1'], teamB: ['p2', 'p3'] }, own = Object.fromEntries(P.map(q => [q.id, Array(18).fill(5)])), tm = {}; for (let h = 1; h <= 18; h++) tm[h] = { teamA: 4, teamB: 5 };
      const g = (day, group, games, format) => ({ data: { code: 'F' + day + group, players: P, pars, sis, course: 'Test', games, scores: own, scrambleData: tm, ryderCupData: tm, t2: { day, group, format, tournamentId: 'T1' } } });
      const RC = (a, b, c) => ({ ryderCup: Object.assign({ seg1: a, seg2: b, seg3: c }, S) });
      const D = [g(1, 1, { scramble: S }, 'scramble'), g(2, 1, RC('bestball', 'scramble', 'altshot'), 'rydercup'), g(3, 1, {}, 'stroke'), g(4, 1, {}, 'singles'),
        g(5, 1, { scramble: S }, 'scramble'), g(5, 2, RC('altshot', 'altshot', 'altshot'), 'scramble'), g(6, 1, { scramble: { teamMode: '4man', teamSize: 3 } }, 'singles'), g(7, 1, { shamble: S }, 'shamble')];
      const mk = L => { const e = document.createElement('div'); e.style.width = '100%'; e.innerHTML = '<div class="bg-evsc"><h3 id="rb-sc-head">Scorecard</h3><div class="bg-evsc-body">x</div></div>'; document.body.appendChild(e); bgEvScTiles(e, L); return e; };
      const rd = e => { const f = e.querySelectorAll('.bg-evsc-fmt'); return { n: f.length, t: f[0] ? f[0].textContent : '', gh: [...e.querySelectorAll('.bg-evsc-gh')].map(z => z.textContent), over: f[0] ? f[0].scrollWidth > f[0].clientWidth + 1 : false, prev: f[0] ? f[0].previousElementSibling.className : '' }; };
      const e = mk(D), days = {}; for (let d = 1; d <= 7; d++) { e.querySelector('[data-day="' + d + '"]').click(); days[d] = rd(e); } e.remove();
      const o = mk([D[0]]), one = rd(o); o.remove();
      const c = document.createElement('div'); c.innerHTML = _bgEvpPlayerCardsHtml(D.filter(z => z.data.t2.group === 1), 'Al Able');
      return { days, one, pc: [...c.querySelectorAll('.bgpc-day')].map(z => (z.querySelector('.bgpc-fmt') || {}).textContent || '') };
    });
    const d = R.days;
    ok(d[1].n === 1 && d[1].t === '2v2 Scramble' && /bg-evsc-days/.test(d[1].prev) && d[1].gh.join() === 'Group 1', W + ' scramble day named under the day buttons, once', d[1]);
    ok(d[2].t === 'Ryder CupBest Ball, Scramble, Alternate shot · 6 holes each' && !d[2].over, W + ' Ryder Cup says its three formats', d[2]);
    ok(d[3].t === 'Stroke play', W + ' stroke play', d[3]);
    ok(d[4].n === 0, W + ' a day no game describes is not guessed', d[4]);
    ok(d[5].n === 0 && d[5].gh.join() === 'Group 1 · 2v2 Scramble,Group 2 · Alternate shot', W + ' mixed groups say their own', d[5]);
    ok(d[6].t === 'Scramble · Teams of 3', W + ' one team of three', d[6]); ok(d[7].t === '2v2 Shamble', W + ' shamble', d[7]);
    ok(R.one.n === 1 && R.one.t === '2v2 Scramble', W + ' a one-day tourney has it too', R.one);
    ok(R.pc[0] === '2v2 Scramble' && /^Ryder Cup/.test(R.pc[1]) && R.pc[2] === 'Stroke play' && R.pc[3] === '', W + ' player day cards name it', R.pc);
    ok(!x.errs.length, W + ' page errors', x.errs); await x.close();
  }
  bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
