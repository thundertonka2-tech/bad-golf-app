// qa_v2474b (Tyler 12/29): match play tiles read as match play; each group game once in the breakdown; Text final standings under Copy to GHIN, no Unit totals button;
// two-team tourney = Team scores + Player scores; groups in order; when a friend's round finished. node qa/<this> golf-app.html
const U = require('./qa_v2260_ui.js'), path = require('path');
(async () => {
  const F = path.resolve(process.argv[2] || 'golf-app.html'), bad = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 700)); };
  for (const [W, dark] of [[390, true], [320, false]]) { const x = await U.open(F, W, dark, { H: 900 }), p = x.p;
  const R = await p.evaluate(async () => {
    const T = z => z ? z.textContent.replace(/\s+/g, ' ').trim() : '', nm = [['Al Able', 'Bo Baker', 'Cy Cole', 'Di Dunn'], ['Ed East', 'Flo Fox', 'Gus Gray', 'Hal Hunt']], pars = Array(18).fill(4);
    const t = { id: 'T9', name: 'T', num_days: 2, settings: { type: 'team', team_names: { A: 'Rats', B: 'Coach' } }, team_a_name: 'Rats', team_b_name: 'Coach' };
    window._bgT2PlayersCache = { T9: nm.flat().map((z, i) => ({ id: 'tp' + i, display_name: z, team: i % 4 < 2 ? 'A' : 'B' })) };
    const g = (day, grp, games, o) => { const P = nm[grp - 1].map((z, i) => ({ id: 'g' + grp + i, name: z, firstName: z.split(' ')[0], lastName: z.split(' ')[1], hcp: 0, index: 0, t2pid: 'tp' + ((grp - 1) * 4 + i) })); return Object.assign({ code: 'R' + day + grp, type: 'game', players: P, pars, sis: pars.map((_, i) => i + 1), course: 'C', holes: 18, createdAt: Date.now() - 5 * 36e5, finishedAt: Date.now() - 6e5, scores: Object.fromEntries(P.map((q, i) => [q.id, Array(18).fill(4 + (i > 1 ? 1 : 0) + (grp - 1))])), games, t2: { tournamentId: 'T9', day, group: grp, dayGameKeys: Object.keys(games) } }, o || {}); };
    const S = grp => ({ teamA: ['g' + grp + 0, 'g' + grp + 1], teamB: ['g' + grp + 2, 'g' + grp + 3], value: 0 }), sd = (a, b) => { const o = {}; for (let h = 1; h <= 18; h++) o[h] = { teamA: h <= a ? 3 : 4, teamB: h > a && h <= a + b ? 3 : 4 }; return o; }, none = grp => Object.fromEntries([0, 1, 2, 3].map(i => ['g' + grp + i, Array(18).fill(null)]));
    const sc = m => Object.assign({ scoring: m, teamHcp: false }, S(1)), mk = (gg, k) => bgTeamTile(gg, k, computeAllGameMoney(Object.assign({}, gg, { _noGroupGames: true })).results[k], 'Scramble', ['match play', bgHolesTied(3)]);
    const side = d => [...d.querySelectorAll('.bg-scrr-s')].map(z => T(z.querySelector('.bg-scrr-v')) + '|' + T(z.querySelector('.bg-scrr-u')));
    const m1 = mk(g(1, 1, { scramble: sc('match') }, { scores: none(1), scrambleData: sd(4, 2) }), 'scramble'), m2 = mk(g(1, 1, { scramble: sc('total') }, { scores: none(1), scrambleData: sd(4, 2) }), 'scramble'), m3 = mk(g(1, 1, { scramble: sc('match') }, { scores: none(1), scrambleData: sd(3, 3) }), 'scramble');
    const o = { m1: side(m1), t1: T(m1), line: bgTeamLine({ players: g(1, 1, {}).players }, m1._S, 'Scramble'), m2: side(m2), m3: side(m3), tied: [bgHolesTied(0), bgHolesTied(1), bgHolesTied(12)] };
    // Tourney total: rounds handed over out of order
    const box = document.createElement('div'); box.style.width = '100%'; document.body.appendChild(box); const show = L => { box.innerHTML = bgGroupScoresHtml(t, L, L[0]); return { h: [...box.querySelectorAll('h2 > span')].map(T), tm: [...box.querySelectorAll('.bg-gsc-tm')].map(T), pl: [...box.querySelectorAll('.bg-gsc-r:not(.bg-gsc-tm)')].map(T), over: box.scrollWidth > box.clientWidth }; };
    o.scr = show([g(1, 2, { scramble: Object.assign({ scoring: 'match' }, S(2)) }, { scores: none(2), scrambleData: sd(1, 0) }), g(1, 1, { scramble: sc('match') }, { scores: none(1), scrambleData: sd(4, 2) })]);
    o.sh = show([g(2, 2, { shamble: Object.assign({ balls: 1, net: false }, S(2)) }), g(2, 1, { shamble: Object.assign({ balls: 1, net: false }, S(1)) })]);
    o.str = show([g(2, 2, {}), g(2, 1, {})]); t.settings.type = 'group'; o.grp = (() => { box.innerHTML = bgGroupScoresHtml(t, [g(2, 2, {}), g(2, 1, {})], g(2, 1, {})); return [...box.querySelectorAll('.bg-gsc-h strong')].map(T); })(); t.settings.type = 'team'; box.remove();
    // the Board of a round with a group's own Hot Potato
    const ids = [0, 1, 2, 3].map(i => 'g1' + i), G = g(1, 1, {}, { groupGames: { hotPotato: { value: 3, trigger: '3-putt', participants: ids, participantNames: nm[0] }, animals: { value: 1, animals: ['gorilla'], participants: ids, participantNames: nm[0] } }, potatoData: { 3: { holder: [ids[1]] } }, animalData: { 5: { gorilla: [ids[2]] } } });
    t2Get = async () => t; loadTourneyRawRounds = async () => [{ data: G }]; saveGame = async () => true; state.game = G; state.viewOnlyMode = false; switchTab('board'); renderBoard(); const br = document.getElementById('money-breakdown');
    o.th = [...br.querySelectorAll('th')].map(T); o.brTxt = T(br); const a = document.getElementById('board-ghin'), b = document.getElementById('btn-text-settle'); o.btn = { gone: !document.getElementById('btn-bets-breakdown'), next: a.nextElementSibling === b, vis: b.offsetHeight >= 44, below: b.getBoundingClientRect().top >= a.getBoundingClientRect().bottom };
    const N = Date.now(); o.end = [bgRoundEndAt({ createdAt: N - 5 * 36e5, finishedAt: N - 6e5 }) === N - 6e5, bgRoundEndAt({ createdAt: N - 30 * 36e5, finishedAt: N - 6e5 }), bgRoundEndAt({ createdAt: N - 36e5 })];
    return o;
  });
  const K = W + ' ';
  ok(R.m1.join() === '2 up|4 holes won,–|2 holes won' || /^\d&\d\|4 holes won,–\|2 holes won$/.test(R.m1.join()), K + 'match play shows the match score and the holes won', R.m1); ok(!/no units|halved/.test(R.t1) && /3 holes tied/.test(R.t1), K + 'words', R.t1);
  ok(/^Scramble — Al & Bo v Cy & Di · Al & Bo win .* · holes won 4–2$/.test(R.line), K + 'result line', R.line); ok(R.m2.join() === '68|strokes,70|strokes', K + 'stroke play shows the scores', R.m2); ok(R.m3.join() === 'Tied|3 holes won,Tied|3 holes won', K + 'a tie', R.m3); ok(R.tied.join() === ',1 hole tied,12 holes tied', K + 'holes tied', R.tied);
  ok(R.scr.h.join() === 'Team scores' && R.scr.tm.length === 4 && /^1Al & BoRats68 −4$/.test(R.scr.tm[0]) && /^2Cy & DiCoach70 −2$/.test(R.scr.tm[1]) && !R.scr.pl.length, K + 'scramble day: team scores only', R.scr);
  ok(R.sh.h.join() === 'Team scores,Player scores' && /^1Al & BoRats72 E$/.test(R.sh.tm[0]) && R.sh.pl.length === 8 && /^T1Al Able/.test(R.sh.pl[0]) && !/Group/.test(R.sh.pl.join()), K + 'shamble day: teams, then one list of players', R.sh); ok(R.str.h.join() === 'Player scores' && !R.str.tm.length && R.str.pl.length === 8, K + 'stroke play day: players only', R.str); ok(!R.scr.over && !R.sh.over, K + 'fits');
  ok(R.grp.join() === 'Group 1,Group 2', K + 'groups in number order', R.grp); ok(R.th.filter(z => /Hot Potato/.test(z)).length === 1 && R.th.filter(z => /Animals/.test(z)).length === 1 && !/your group/.test(R.brTxt), K + 'each group game once', R.th);
  ok(R.btn.gone && R.btn.next && R.btn.vis && R.btn.below, K + 'the button sits under Copy to GHIN', R.btn); ok(R.end.join() === 'true,0,0', K + 'finish time', R.end); ok(!x.errs.length, K + 'page errors', x.errs); await x.close(); }
  bad.forEach(z => console.log('  x', z)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
