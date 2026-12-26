// qa/qa_v2335_display_rounds.js -- v2335 QA: what a round's screens show agrees with what it settles (390 wide).
//   node qa/qa_v2335_display_rounds.js golf-app.html
const path = require('path'), fs = require('fs'); const find = n => [path.join(__dirname, n), '/home/claude/bad-golf-app/qa/' + n].find(p => fs.existsSync(p));
const L = require(find('qa_v2179_tourney_lib.js')), LIB = require(find('qa_v2179_games_lib.js'));
(async () => {
  const b = await L.chromium.launch(); const { p, errs } = await L.openPage(b, 390, false, path.resolve(process.argv[2] || 'golf-app.html')); await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const fails = []; let n = 0; const ok = (c, w, d) => { n++; if (!c) fails.push(w + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  const run = (k, o, x) => p.evaluate(async ([k, o, x]) => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(), W = ms => new Promise(r => setTimeout(r, ms));
    const g = __G.mk(Object.assign({ seed: 11 }, o)), c = __G.cat(g, x === 'zero'); Object.keys(g.girData).forEach(i => { g.girData[i] = g.girData[i].map(v => v == null ? null : !!v); }); g.games = {};
    if (k === 'snake') g.games.junk = { snake: 2, snakeParticipants: g.players.map(q => q.id), participants: g.players.map(q => q.id) }; else g.games[k] = c[k];
    saveGame = async () => true; gpsResolveMyId = () => 'P2'; const ag = computeAllGameMoney(g); _bgGT.openScore = {}; state.game = g; state.currentHole = 9; switchTab('score'); renderScoreEntry(); await W(850); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    for (const key of [...document.querySelectorAll('#score-game-tiles .bg-gt-card:not(.bg-gt-open)')].map(t => t.dataset.gtKey)) [...document.querySelectorAll('#score-game-tiles .bg-gt-card')].find(t => t.dataset.gtKey === key).querySelector('.bg-gt-row').click();
    const tile = N(document.getElementById('score-game-tiles').innerText); const live = _liveMoneyView(g, ag); const sp = bgGpsSplitChips(g, live, 'P2', gpsMyStatuses(g, live, 'P2')); const chips = sp.left.concat(sp.right).map(s => s.gk + ':' + s.text);
    const div = document.createElement('div'); div.innerHTML = buildRoundScorecardHtml(g); document.body.appendChild(div); const cap = [...div.querySelectorAll('.bg-sc-wide .sc-tab, .sc-tab')].map(t => t.dataset.mode);
    const cell = m => { const t = div.querySelector('.bg-sc-wide table') || div.querySelector('table'); bgScApplyMode(t, m); return [...t.querySelectorAll('tbody tr')].filter(r => r.dataset.pid && !r.dataset.scExtra).map(r => N(r.children[0].textContent) + '|' + N(r.lastElementChild.textContent)); };
    const out = { tile, chips, card: N(div.textContent), money: ag.combined, match: cap.indexOf('match') >= 0 ? cell('match') : null, units: cap.indexOf('units') >= 0 ? cell('units') : null }; div.remove(); return out; }, [k, o, x || '']);
  const F = { finished: true }, T = { thru: 9 }, F9 = { finished: true, holes: 9 }; let r;
  r = await run('potofgold', F); ok(/low total takes the leftover \+1[23]/.test(r.tile) && !/null/.test(r.tile), 'Pot of Gold: the leftover pot has a readable row', r.tile);
  for (const [k, re] of [['splixSixes', /Final/], ['stableford', /Final/], ['bingoBangoBongo', /Complete/], ['sixes', /Holes 1–3.*Holes 4–6.*Holes 7–9/], ['scramble', /Gregory & Steve \+10.*Final/]]) { r = await run(k, F9); ok(re.test(r.tile) && !/18 holes/.test(r.tile), 'finished nine: ' + k, r.tile); }
  r = await run('nassau', F9); ok(!/in progress/.test(r.tile) && /Overall/.test(r.tile), 'finished nine: Nassau shows its one side only', r.tile);
  r = await run('skins', F9); ok(!/undefined|null/.test(r.card) && !/\b18\b/.test(r.card.split('HCP')[0]), 'finished nine: the results scorecard has nine holes, no "undefined"', r.card.slice(0, 200));
  r = await run('scramble', F); ok(r.match && r.match.every(x => /[WL] /.test(x)) && r.units.join() === 'Gregory & Steve|+20,Tyler & Larry|−20', 'scramble results card: Match and Units tabs carry each team\'s result', [r.match, r.units]);
  r = await run('teamQuota', Object.assign({ leaver: true }, F)); { const u = {}; r.units.forEach(x => { u[x.split(' ')[0]] = Number(x.split('|')[1].replace('−', '-').replace('+', '')); }); ok(u.Gregory === r.money.P0 && u.Tyler === r.money.P2, 'Team Quota: the Units tab total is what the game settles', [r.units, r.money]); }
  r = await run('girPool', T); ok(r.chips.indexOf('girPool:Tied 1st') >= 0, 'GPS: three tied on greens read "Tied 1st"', r.chips);
  r = await run('shamble', T); ok(r.chips.indexOf('shamble:2 DN') >= 0, 'GPS: Shamble shows how it stands', r.chips); r = await run('scramble', T); ok(r.chips.indexOf('scramble:6 DN') >= 0, 'GPS: Scramble shows how it stands', r.chips); r = await run('stroke', T); ok(r.chips.indexOf('stroke:4th') >= 0, 'GPS: stroke pool shows my place', r.chips);
  r = await run('snake', T); ok(r.chips.some(x => /^snake:−22/.test(x)) && !r.chips.some(x => /^junk/.test(x)) && !/Junk/.test(r.tile), 'Snake alone: its own chip and tile, no empty Junk', [r.chips, r.tile]);
  for (const k of ['vegas', 'dvegas', 'umbrella']) { r = await run(k, F, 'zero'); ok(!/0\/pt/.test(r.tile) && /no units/.test(r.tile), 'no stakes: ' + k + ' says "no units", not "0/pt"', r.tile.slice(0, 120)); }
  r = await run('dvegas', F); ok(!/→ Tie/.test(r.tile), 'Dynamic Vegas: every tied hole is drawn as a row', r.tile);
  r = await run('niners', F); ok(!/Larry/.test(r.tile.slice(r.tile.indexOf('Niners'))), 'Niners: only its three players', r.tile); r = await run('stroke', F); ok(/Larry \+15.*Larry Perkins .*64 net \+15/.test(r.tile), 'stroke pool: the winner\'s net units', r.tile);
  r = await run('ryderCup', F); ok(/BEST BALL 2.5–3.5 H1–6/i.test(r.tile), 'Ryder Cup: the session rows name their holes', r.tile);
  ok(!errs.length, 'no page errors', errs.slice(0, 3)); await b.close(); fails.forEach(f => console.log('  ✗ ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2335_display_rounds ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
