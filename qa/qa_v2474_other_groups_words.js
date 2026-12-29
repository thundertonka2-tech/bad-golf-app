// qa_v2474: other groups' games on a round's Board: same day only, never "(your group)"; Animals details add up. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3], bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 700)); };
  for (const [W, dark] of [[390, true], [320, false]]) { const x = await U.open(F, W, dark, { H: 900 }), p = x.p;
  const R = await p.evaluate(async () => {
    const pars = Array(18).fill(4), T = { id: 'T1', name: 'T', num_days: 2, settings: { type: 'team' } };
    const g = (code, day, group, who) => { const P = who.map((nm, i) => ({ id: code + i, name: nm, hcp: 6, index: 6 })), ids = P.map(q => q.id); return { code, players: P, pars, sis: pars.map((_, i) => i + 1), course: 'C', scores: Object.fromEntries(ids.map(i => [i, Array(18).fill(null)])), games: {}, finishedAt: 5, createdAt: 1, groupGames: { animals: { value: 1, animals: ['gorilla', 'snake', 'shark', 'camel'], participants: ids, participantNames: who } }, animalData: { 2: { shark: [ids[1]] }, 10: { gorilla: [ids[3]] }, 13: { camel: [ids[2]] }, 16: { snake: [ids[1]] } }, t2: { tournamentId: 'T1', day, group, dayGameKeys: [] } }; };
    const raw = [g('A', 1, 1, ['Max One', 'Kyle Two', 'Tyler Me', 'Rolo Four']), g('B', 2, 1, ['Tyler Me', 'Al Able', 'Bo Baker', 'Cy Cole']), g('C', 2, 2, ['Di Dunn', 'Ed East', 'Flo Fox', 'Gus Gray'])];
    t2Get = async () => T; loadTourneyRawRounds = async () => raw.map(d => ({ data: d })); bgPotRowsForEvent = () => [];
    const rows = bgPotRowsForRound(raw[0]);
    const nm = _bgPotGrpNm('Animals (your group)', raw[0], false), nmD = _bgPotGrpNm('Animals (your group)', raw[0], true);
    return { row: rows[0], nm, nmD, day: t2DayGamesHtml(T, [{ rd: raw[1] }, { rd: raw[2] }], 2).replace(/<[^>]+>/g, '|') };
  });
  ok(R.nm === 'Animals — Group 1' && R.nmD === 'Animals — Day 1 · Group 1', W + ' names', R); ok(R.row.wins === 7 && R.row.winner === 'Max One', W + ' units as before', R.row);
  ok(R.row.detail === 'Max +7 · Tyler +3 · Rolo −1 · Kyle −9\nHeld at the end — Gorilla: Rolo · Snake: Kyle · Shark: Kyle · Camel: Tyler', W + ' details add up and name the animals', R.row.detail);
  ok(!/your group/.test(R.day) && /Animals — Group 1/.test(R.day) && /Animals — Group 2/.test(R.day), W + ' a day\'s list', R.day.slice(0, 300)); ok(!x.errs.length, W + ' page errors', x.errs); await x.close(); }
  const s = require('fs').readFileSync(F, 'utf8'); ok(/the groups out the same day/.test(s) && !/pr\.pot = pr\.pot \+ ' (—|\\u2014) Group '/.test(s), 'every list goes through the one name');
  bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
