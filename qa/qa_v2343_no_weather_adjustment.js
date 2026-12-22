// qa_v2343_no_weather_adjustment.js -- the weather handicap adjustment is gone: one differential per round, old saved rounds put right,
// a friend's round shows his own account's figure. node qa/qa_v2343_no_weather_adjustment.js golf-app.html [old|new]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const b = await chromium.launch(); const bad = []; let n = 0;
  const ok = (c, m, d) => { n++; if (!c) bad.push(m + ' ' + JSON.stringify(d === undefined ? '' : d).slice(0, 500)); };
  const src = fs.readFileSync(FILE, 'utf8');
  ok(!/pref-weather-ca|caBuildForGame|bg_ca_enabled/.test(src), 'switch and estimate are out of the app'); ok(!/[Ww]eather (handicap )?adjustment(?! if it)/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), 'no help text about it left');
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.route(/supabase\.co|jsdelivr|open-meteo/, r => r.abort());
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + FILE); await p.waitForTimeout(2200);
  const R = await p.evaluate(async () => {
    const o = {}, day = 864e5, t0 = Date.UTC(2026, 11, 20, 15);
    // the real shapes: DEC 20 / 15 / 12 as a friend's phone had them
    const F = [['PINE23', 80, 10.2, 9.3, 1, 68.8, 124], ['TEE48', 82, 8.7, 7.8, 1, 72.2, 127], ['DIVOT68', 78, 5.2, 4.3, 1, 72.2, 127], ['SKINS80', 80, 9.3, 9.3, 0, 68.8, 124]].map((x, i) => ({ gameCode: x[0], date: t0 - i * day, course: 'Cedar Ridge', gross: x[1], differentialRaw: x[2], differential: x[3], ca: x[4], rating: x[5], slope: x[6], complete: true, holesScored: 18 }));
    const cl = x => JSON.parse(JSON.stringify(x)); const idx0 = calcHandicapIndex(cl(F)).index;
    const m = mergeRosters([{ id: 'a', name: 'Casey Rivers', scoreHistory: cl(F) }], [{ id: 'a', name: 'Casey Rivers', scoreHistory: cl(F) }]);
    o.merge = m[0].scoreHistory.map(s => [s.differential, s.differentialRaw, s.ca].join()); o.same = calcHandicapIndex(m[0].scoreHistory).index === idx0;
    const v = [{ differential: 9.3, ca: 1, slope: 113 }, { differential: null, differentialRaw: null, ca: 2 }, { differential: 13.9, differentialRaw: 8.9, ca: 0 }, { hcpOff: true, differential: null, differentialRaw: null, hcpOffDiff: 7, hcpOffDiffRaw: 8, ca: 1 }]; o.ch = bgNoWeather(v); o.again = bgNoWeather(v); o.v = v.map(s => [s.differential, s.differentialRaw, s.ca, s.hcpOffDiff].join());
    // a friend's phone, still holding an old copy
    const own = cl(F).map(s => Object.assign(s, { ca: 0, differential: s.differentialRaw })); own[3].differential = own[3].differentialRaw = 10.2; own[3].gross = 80;
    getMeName = async () => 'Jordan Blake'; getSharedTombstones = async () => null; fetchPlayerCloudStats = async () => cl(own); BG_USE_ALIASES_ = 0;
    const src = { id: 'a', name: 'Casey Rivers', scoreHistory: m[0].scoreHistory }; const h = await mergedPlayerHistory(src); o.friend = h.map(s => s.gameCode + ':' + s.differential); o.kept = src.scoreHistory[3].differential;
    getMeName = async () => 'Casey Rivers'; o.me = (await mergedPlayerHistory(src))[3].differential;
    // finish a round with a windy, cold reading saved on the game: the differential is the plain one
    const pars = [4,4,3,5,4,4,3,4,5,4,3,4,5,4,4,3,4,4], sis = [7,3,17,1,11,5,15,13,9,8,16,4,2,12,6,18,14,10]; let saved = null;
    getPlayerRoster = async () => [{ id: 'a', name: 'Casey Rivers', scoreHistory: [] }]; savePlayerRoster = async r => { saved = r; return true; };
    const g = { code: 'WINDY1', date: t0, finishedAt: t0, course: 'Cedar Ridge', holes: 18, pars, sis, players: [{ id: 'p1', name: 'Casey Rivers', hcp: 9, index: 8.4, teeLabel: 'Blue' }], scores: { p1: pars.map((x, i) => x + (i % 2)) }, tees: [{ label: 'Blue', rating: 72.2, slope: 127 }], bets: {}, conditions: { ca: 3, caApplied: true, ver: 1 } };
    try { await archiveScoresFromRound(g); } catch (e) { o.err = e.message; } const r = saved && saved[0].scoreHistory[0]; o.arch = r && [r.gross, r.differential, r.differentialRaw, r.ca].join(); o.want = Math.round((80 - 72.2) * 113 / 127 * 10) / 10;
    // a card corrected later: both follow, capped at net double bogey; same gross leaves the figure alone
    const sc = pars.slice(); sc[0] = 12; const lg = { X1: Object.assign({}, g, { code: 'X1', scores: { p1: sc } }) }; const hh = [{ gameCode: 'X1', gross: 75, differential: 2.5, differentialRaw: 2.5, rating: 72.2, slope: 127, complete: true, holesScored: 18, holeScores: pars }];
    healHistoryFromCards(hh, lg, 'Casey Rivers'); o.heal = [hh[0].gross, hh[0].adjGross, hh[0].differential, hh[0].differentialRaw].join(); const g2 = [{ gameCode: 'X1', gross: hh[0].gross, differential: 1.1, differentialRaw: 1.1, rating: 72.2, slope: 127, complete: true, holesScored: 18 }]; healHistoryFromCards(g2, lg, 'Casey Rivers'); o.keep = g2[0].differential;
    return o; });
  ok(R.merge.join('|') === '10.2,10.2,0|8.7,8.7,0|5.2,5.2,0|9.3,9.3,0', 'old copies: 10.2 / 8.7 / 5.2, no weather', R.merge); ok(R.same, 'the index does not move', R);
  ok(R.ch && !R.again && R.v[0] === '10.3,10.3,0,' && R.v[2] === '13.9,13.9,0,' && R.v[3] === ',,0,8', 'record rules, and a second pass changes nothing', R.v);
  ok(R.friend.join() === 'PINE23:10.2,TEE48:8.7,DIVOT68:5.2,SKINS80:10.2' && R.kept === 9.3, "a friend sees the player's own figures; the saved copy is not touched", R); ok(R.me === 9.3, 'my own list stays mine', R.me);
  ok(!R.err && R.arch === [80, R.want, R.want, 0].join(), 'finishing in bad weather gives the plain differential', R); ok(R.heal === '81,76,3.4,3.4' || /^\d+,\d+,([\d.]+),\1$/.test(R.heal), 'corrected card: both figures follow, capped', R.heal); ok(R.keep === 1.1, 'same gross keeps its figure', R.keep);
  ok(!errs.length, 'no page errors', errs); await b.close(); console.log(JSON.stringify([R.arch, R.want, R.heal])); bad.forEach(x => console.log('  x', x)); console.log(bad.length ? 'FAIL' : 'PASS', (n - bad.length) + '/' + n); process.exit(bad.length ? 1 : 0);
})();
