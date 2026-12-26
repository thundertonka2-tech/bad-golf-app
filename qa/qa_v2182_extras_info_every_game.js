// qa/qa_v2182_extras_info_every_game.js -- Tyler 12/03: "check that every game the app offers has an entry in the Info tab
// and each entry's wording matches how the engine actually plays/pays it". Every setup checkbox input[id^="game-"], the
// tournament day pools, group bets and cross bets each have an Info tile; the corrected paragraphs agree with calc*.
//   node qa/qa_v2182_extras_info_every_game.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      switchTab('bets'); await new Promise(r => setTimeout(r, 700));
      const secs = {}; [...document.querySelectorAll('#bg-bets-tiles details.bg-info-sec')].forEach(s => { secs[N((s.querySelector('.t2-crow-ttl') || s.querySelector('summary') || {}).textContent)] = [...s.querySelectorAll('.bg-info-tile .lbl')].map(x => N(x.textContent)); });
      const tiles = [].concat(...Object.values(secs));
      const body = {}; document.querySelectorAll('.bet-explainer').forEach(ex => { const s = N((ex.querySelector(':scope > summary') || {}).textContent).replace(/^[^A-Za-z0-9]+\s*/u, ''); const _k = s.replace(/\s*\(.*$/, '').toLowerCase(); if (body[_k] == null) body[_k] = N((ex.querySelector('.bet-body') || {}).textContent); });
      // every setup checkbox -> the game's name on its tile
      const boxes = [...document.querySelectorAll('input[type="checkbox"][id^="game-"]')].map(cb => { const lab = cb.closest('label'); return { id: cb.id, name: N(((lab && lab.querySelector('.name')) || {}).textContent), retired: !!(lab && lab.dataset.ggRetired) }; });
      // engine facts the corrected paragraphs rest on
      const P = ['A', 'B', 'C', 'D'].map((id, i) => ({ id, name: id + 'x Test', firstName: id + 'x', hcp: 0, rawHcp: 0, baseHcp: 0 }));
      const base = () => ({ code: 'Q' + Math.random(), players: JSON.parse(JSON.stringify(P)), scores: {}, pars: Array(18).fill(4), sis: Array.from({ length: 18 }, (_, i) => i + 1), hcpRules: { pct: 100, basis: 'full', holes: 18, noHandicaps: true }, games: {}, createdAt: Date.now() });
      const ids = P.map(x => x.id), names = P.map(x => x.name), part = { participants: ids, participantNames: names };
      const eng = {};
      try { const g = base(); ids.forEach(id => g.scores[id] = Array(18).fill(4)); g.scores.A[0] = 3; g.games.sixes = Object.assign({ value: 5, net: false }, part); g.finishedAt = Date.now(); const r = calcSixes(g); eng.sixes = { A: r.money.A, B: r.money.B, C: r.money.C, D: r.money.D, segs: r.segments.length }; } catch (e) { eng.sixes = String(e); }
      try { const g = base(); ids.forEach(id => g.scores[id] = Array(18).fill(4)); g.games.bingoBangoBongo = Object.assign({ value: 1 }, part); g.bbbData = { 1: { bingo: 'A', bango: 'B', bongo: 'A' } }; const r = calcBBB(g); eng.bbb = r.money; } catch (e) { eng.bbb = String(e); }
      try { const g = base(); ids.forEach(id => g.scores[id] = Array(18).fill(4)); g.scores.A[0] = 3; g.scores.B[0] = 3; g.games.stroke = Object.assign({ buyin: 10, net: false }, part); const r = calcStroke(g); eng.stroke = r.money; } catch (e) { eng.stroke = String(e); }
      try { const g = base(); g.players = g.players.slice(0, 3); ['A', 'B', 'C'].forEach(id => g.scores[id] = Array(18).fill(null)); g.scores.A[0] = 3; g.scores.B[0] = 4; g.scores.C[0] = 5; g.games.hammer = { mode: 'individual', value: 2, net: false, participants: ['A', 'B', 'C'], participantNames: names.slice(0, 3) }; g.hammerData = { holes: {} }; const r = calcHammer(g); eng.hammer = r && r.money; } catch (e) { eng.hammer = String(e); }
      try { eng.need = [bgElevensNeed({ holes: 18 }), (function () { const g = base(); g.holes = 9; g.pars = g.pars.slice(0, 9); g.nine = 'front'; try { return bgElevensNeed(g); } catch (e) { return null; } })()]; } catch (e) { eng.need = String(e); }
      try { const mk = (k, v) => ({ key: k, first: k, fin: true, net: v, gross: v, thru: 18, holes: 18, byHole: Object.fromEntries(v.map((x, i) => [i + 1, { g: x, n: x, slot: i }])), planned: Array.from({ length: 18 }, (_, i) => i + 1), active: Object.fromEntries(Array.from({ length: 18 }, (_, i) => [i + 1, true])), forgot: {} });
        const r = _t2SettleCrossGroupTotal([mk('a', Array(18).fill(4)), mk('b', Array(18).fill(5)), mk('c', Array(18).fill(5))], { value: 5, net: true, xkind: 'stroke' }); eng.cross3 = r && r.money; } catch (e) { eng.cross3 = String(e); }
      eng.snakeDefault = (document.getElementById('snake-value') || {}).value;
      eng.sixesLabel = N((document.querySelector('label[for="sixes-value"]') || {}).textContent);
      return { secs, tiles, body, boxes, eng };
    }, dark);
    const T = R.tiles.map(x => x.toLowerCase());
    const has = nm => T.indexOf(nm.toLowerCase()) >= 0 || T.some(t => t.indexOf(nm.toLowerCase()) === 0);
    // ---- every setup checkbox has a tile ----
    const alias = { 'Captain': 'Wolf / Captain', 'Wolf / Captain': 'Wolf', 'Junk': 'GIR' };   // setup says "Captain (Wolf)"; the first Snake explainer is the junk one (Hydration has its own)
    const missing = R.boxes.filter(x => !x.retired && x.name).filter(x => {
      const nm = x.name.replace(/\s*\(.*$/, '');
      if (x.id === 'game-junk') return !['GIR', 'Sandy', 'Barkie', 'Polie', 'Arnie', 'Chip-In', 'Rolo'].every(has);
      return !(has(nm) || has(alias[nm] || nm) || (nm === 'Stroke play prize pool' && has('Stroke play')) || (nm === 'Wolf / Captain' && has('Wolf')));
    });
    ok(R.boxes.length >= 40 && missing.length === 0, tag + ' every setup game checkbox has an Info tile', { n: R.boxes.length, missing });
    const dv = R.boxes.find(x => x.id === 'game-dvegas');
    ok(dv && dv.retired && /dynamic — partners reshuffle every hole/i.test(R.body['vegas'] || ''), tag + ' Dynamic Vegas (retired tile) is explained inside Vegas', dv);
    ok((R.secs['Single games'] || []).indexOf("11's") >= 0 && (R.secs['Team games'] || []).indexOf("Team 11's") >= 0, tag + " v2423 (Tyler 12/26): 11's is a single game, Team 11's a team game", R.secs);
    ok(['Field pools', 'Group games', 'Cross games'].every(x => (R.secs['Tournaments'] || []).indexOf(x) >= 0), tag + ' Tournaments: Field pools, Group games, Cross games', R.secs['Tournaments']);
    const fp = R.body['field pools'] || '';
    ok(['Quota pool', 'Stableford pool', 'Skins', 'Low Net', 'Most GIRs', 'Fewest Putts', 'Long Putt', 'Closest to the Pin', 'Par 3 Greenie', 'Long Drive', 'Birdie Bump', "11's", 'Scramble', 'Shamble', 'Team Quota'].every(x => fp.indexOf(x) >= 0), tag + ' Field pools names every day pool', fp.slice(0, 300));
    const cb = R.body['cross games'] || '';
    ok(['Match play', 'Nassau', 'Stroke play', 'Quota'].every(x => cb.indexOf(x) >= 0), tag + ' Cross games names all four kinds', cb.slice(0, 200));
    // ---- wording == engine ----
    ok(R.eng.sixes && R.eng.sixes.A === 5 && R.eng.sixes.B === 5 && R.eng.sixes.C === -5 && R.eng.sixes.segs === 3 && /Units per segment/.test(R.eng.sixesLabel) && /Each winner takes the segment value/.test(R.body["6's / round robin"] || '') && !/each hole's game/.test(R.body["6's / round robin"] || ''), tag + " 6's: paid per segment (engine +5/+5/−5/−5 for one won segment), Info says so", { eng: R.eng.sixes, info: (R.body["6's / round robin"] || '').slice(0, 200) });
    ok(R.eng.bbb && R.eng.bbb.A === 5 && R.eng.bbb.B === 1 && R.eng.bbb.C === -3 && /\+5 for the hole/.test(R.body['bingo bango bongo'] || '') && /: \+1/.test(R.body['bingo bango bongo'] || ''), tag + ' Bingo Bango Bongo example matches the engine (+5 / +1 / −3 / −3)', R.eng.bbb);
    ok(R.eng.stroke && R.eng.stroke.A === 10 && R.eng.stroke.B === 10 && R.eng.stroke.C === -10 && /tie for low splits it/.test(R.body['stroke play'] || ''), tag + ' Stroke play: a tie splits the pool (engine and Info)', R.eng.stroke);
    ok(R.eng.hammer && R.eng.hammer.A === 4 && R.eng.hammer.B === -2 && /Individual/.test(R.body['hammer'] || ''), tag + ' Hammer: Individual mode (any number, low score takes from each) is explained', R.eng.hammer);
    ok(!/Per point<\/em>|Per point —/.test(R.body['team quota'] || '') && /prize pool game/.test(R.body['team quota'] || ''), tag + ' Team Quota: no stale per-point paragraph', (R.body['team quota'] || '').slice(0, 200));
    ok(R.eng.snakeDefault === '1' && /Defaults to 1/.test(R.body['snake'] || ''), tag + ' Snake default matches setup (1)', [R.eng.snakeDefault]);
    ok(R.eng.need[0] === 11 && /best 11 holes count \(6 on a nine\)/.test(R.body["11's"] || '') && /7 tosses \(3 on a nine\)/.test(R.body["11's"] || ''), tag + " 11's: 11 holes (6 on a nine), 7 tosses", { need: R.eng.need });
    ok(R.eng.cross3 && R.eng.cross3.a === 10 && R.eng.cross3.b === -5 && /each loser gives the units/.test(cb), tag + ' Cross game with 3+ players: each loser gives the units (engine +10/−5/−5)', R.eng.cross3);
    ok(/Score each hole/.test(R.body['closest to the pin'] || '') && /One pool for the round/.test(R.body['closest to the pin'] || '') && /Hero Tax/.test(R.body['closest to the pin'] || ''), tag + ' Closest to the Pin: both pay modes, par-or-better and Hero Tax', (R.body['closest to the pin'] || '').slice(0, 120));
    ok(/Birdies count on/.test(R.body['birdie bump'] || '') && /Must birdie to be in/.test(R.body['birdie bump'] || ''), tag + ' Birdie Bump: gross/net and Must birdie to be in (v2185 rename)', '');
    ok(/Next lowest score wins the hole/.test(R.body['team match play'] || '') && /Next lowest scores break the tie/.test(R.body['team low ball'] || ''), tag + ' Team match / low ball: tie options', '');
    ok(/Greenie always counts/.test(R.body['par 3 greenie'] || ''), tag + ' Par 3 Greenie: always-pays option', '');
    ok(['low net pool', 'wolf / captain', 'vegas'].every(k => (R.body[k] || '').length > 100), tag + ' Low Net, Wolf and Vegas entries are still there (games2 rewrites them)', Object.keys(R.body).filter(k => /low net|wolf|vegas/.test(k)));
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
