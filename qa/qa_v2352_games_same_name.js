// qa_v2352_games_same_name.js -- two accounts with one name (or a nickname) in a round: units, strokes and the saved history stay
// with the right man, on his phone, the other man's phone and a friend's phone.   node qa/qa_v2352_games_same_name.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}), fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + '  ' + JSON.stringify(d).slice(0, 600)); };
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.route(/supabase|jsdelivr/, r => r.abort()); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(2000);
  const run = (me, names, rosterUid) => p.evaluate(async ([me, names, rosterUid]) => {
    const PARS = [4,4,3,5,4,4,3,5,4,4,4,3,5,4,4,3,5,4], pl = (id, nm, uid, hcp) => ({ id, name: nm, firstName: nm.split(' ')[0], lastName: nm.split(' ').slice(1).join(' '), uid, hcp, rawHcp: hcp, baseHcp: hcp, index: hcp, teeLabel: 'Blue' });
    const players = [pl('a', names[0], 'P1', 0), pl('b', names[1], 'P2', 18), pl('k', 'Kevin Wells', 'K', 9)].filter(x => x.name);
    const over = { a: 0, b: 2, k: 1 }, scores = {}; players.forEach(x => { scores[x.id] = PARS.map(q => q + over[x.id]); });
    const g = { code: 'TWIN' + (window.__c = (window.__c || 10) + 1), players, scores, pars: PARS, sis: PARS.map((_, i) => i + 1), tees: [{ label: 'Blue', rating: 72, slope: 113 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now() - 1e7, updatedAt: Date.now(), finishedAt: Date.now(), games: { stroke: { buyin: 10, net: true } } };
    const P = [['P1', 'Pat Bolander'], ['P2', 'Pat Bolander'], ['K', 'Kevin Wells']].map(x => ({ id: x[0], display_name: x[1], my_player: x[1] })); window._rosterAllProfiles = P; window._rosterAllProfilesAt = Date.now() + 1e9; window.fetchProfiles = async () => P;
    const R = [{ id: 'r1', name: 'Pat Bolander', firstName: 'Pat', lastName: 'Bolander', uid: rosterUid, hcp: 0, scoreHistory: [] }, { id: 'r2', name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', uid: 'K', hcp: 9, scoreHistory: [] }]; if (!rosterUid) delete R[0].uid;
    _authUser = { id: me, email: me + '@x.y' }; const nm = P.find(x => x.id === me).display_name; window.getMeName = async () => nm; localStorage.setItem(KEY_ME, nm); window.bgMeNameTrusted = () => true; window.getPlayerRoster = async () => R; window.savePlayerRoster = async () => {}; window.syncMyStatsToCloud = async () => {}; window.saveGame = async () => true; window.getSharedTombstones = async () => null; const pub = []; window.bgPublishRoundStats = (g, r) => { r.forEach(x => pub.push([x.uid, x.record.gross, x.record.money])); };
    await archiveScoresFromRound(g); const ag = computeAllGameMoney(g);
    return { m: ag.combined, R: R.map(r => [r.name, r.uid || '', r.scoreHistory.map(s => [s.gross, s.money])]), pub, labels: players.map(x => displayFirst(x, players)) }; }, [me, names, rosterUid]);
  const T = 'Pat Bolander', row = (r, nm) => (r.R.find(x => x[0] === nm) || [0, 0, []])[2], j = JSON.stringify; let r;
  for (const nm of [[T, T], [T, 'BigPat'], ['BigPat', T]]) {
    r = await run('P1', nm, 'P1'); ok(j(r.m) === '{"a":20,"b":-10,"k":-10}' , 'units by player, ' + nm, r.m); ok(new Set(r.labels).size === 3 || nm[0] === nm[1], 'labels differ', r.labels);
    ok(j(row(r, T)) === '[[72,20]]', "P1's phone: his own 72 only, " + nm, r); ok(r.pub.some(x => j(x) === '["P2",108,-10]') && !r.pub.some(x => x[0] === 'P1'), "the other Pat's round goes to his account, " + nm, r.pub);
    r = await run('P2', nm, 'P2'); ok(j(row(r, T)) === '[[108,-10]]', "P2's phone: his own 108 only, " + nm, r); ok(r.pub.some(x => j(x) === '["P1",72,20]'), 'P1 is published, ' + nm, r.pub);
    r = await run('P2', nm, ''); ok(j(row(r, T)) === '[[108,-10]]', 'P2, his own row not linked yet, ' + nm, r);
    r = await run('K', nm, 'P1'); ok(j(row(r, T)) === '[[72,20]]' && r.pub.length === 2, "a friend's phone, " + nm, r);
  }
  r = await run('P1', ['', T], 'P1'); ok(j(row(r, T)) === '[]' && r.pub.some(x => x[0] === 'P2'), "a round I am not in, with the other Pat, stays out of my history", r);
  r = await run('K', ['', T], 'P1'); ok(j(row(r, T)) === '[]' && r.pub.some(x => x[0] === 'P2'), 'friend plays only with the other Pat', r);
  r = await run('K', [T, ''], 'P1'); ok(j(row(r, T)) === '[[72,10]]', 'the usual one-Pat round still lands', r);
  r = await run('P1', [T, 'Joe Smith'], 'OLD'); ok(row(r, T).length === 1, 'an old account id on the row (not a second account) still matches by name', r);
  r = await p.evaluate(() => { const mk = (id, name, uid, s) => [{ id, name, uid }, Array(18).fill(s)], A = mk('a', 'Pat Bolander', 'P1', 4), B = mk('b', 'BigPat', 'P2', 6), g = { players: [A[0], B[0]], scores: { a: A[1], b: B[1] }, pars: Array(18).fill(4), sis: [...Array(18)].map((_, i) => i + 1) };
    const h = u => { const x = [{ gameCode: 'C', gross: 108, complete: true, holesScored: 18, holeScores: Array(18).fill(6) }]; healHistoryFromCards(x, { C: g }, 'Pat Bolander', u); return x[0].gross; }; return [h('P2'), (() => { const x = [{ gameCode: 'C', gross: 80, complete: true, holesScored: 18 }]; healHistoryFromCards(x, { C: g }, 'Pat Bolander', 'P1'); return x[0].gross; })()]; });
  ok(j(r) === '[108,72]', "the card heal reads his own line, not the other Pat's", r);
  ok(!errs.length, 'page errors', errs); console.log(fails.length ? 'FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n') : 'PASS ' + n); await b.close(); process.exit(fails.length ? 1 : 0);
})();
