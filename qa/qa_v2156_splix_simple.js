// qa/qa_v2156_splix_simple.js -- Tyler 12/02: Splix 6's tile -- "5/player" read as 5 players, "2 pts -> even" made no
// sense, and his name showed twice. Three players, one row each, plain words.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    saveGame = async () => true;
    const N = s => String(s || '').replace(/\s+/g, ' ').trim();
    const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4];
    const pl = [{ id: 'a', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 4 }, { id: 'b', name: 'Bingo Bongo', firstName: 'Bingo', lastName: 'Bongo', hcp: 10 }, { id: 'c', name: 'Big Bets', firstName: 'Big', lastName: 'Bets', hcp: 8 }];
    const run = async (cfg, upTo) => {
      const scores = { a: PARS.map((x, h) => h < upTo ? x - (h % 2) : null), b: PARS.map((x, h) => h < upTo ? x : null), c: PARS.map((x, h) => h < upTo ? x + 1 : null) };
      state.game = { code: 'QSX' + upTo, course: 'Buffalo Creek', players: pl, createdAt: Date.now(), pars: PARS, sis: PARS.map((_, i) => i + 1), scores, games: { splixSixes: Object.assign({ participants: ['a', 'b', 'c'], net: false }, cfg) } };
      state.currentHole = upTo + 1; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 700));
      try { bgGtPaint(true); } catch (e) {} await new Promise(r => setTimeout(r, 300));
      const t = [...document.querySelectorAll('#game-tiles-list .bg-gt, #game-tiles-list > *')].find(x => /Splix/.test(x.textContent));
      try { t.querySelector('button, summary') && 0; } catch (e) {}
      const src = [...document.querySelectorAll('#game-results-list .game-result')].find(x => /Splix/.test(x.textContent));
      return { head: N(src.querySelector('.head').textContent), subs: [...src.querySelectorAll('.sub')].map(x => N(x.textContent)), tile: t ? N(t.innerText) : '' };
    };
    return { pool: await run({ mode: 'pool', buyin: 5, payout: 'wta' }, 2), done: await run({ mode: 'pool', buyin: 5, payout: 'wta' }, 18), pp: await run({ mode: 'perpoint', value: 2 }, 3) };
  });
  ok(/5 entry each · (?:pot|pool) 15 · winner takes all/.test(R.pool.head) && !/\/player/.test(R.pool.head), 'A stake reads "5 entry each · pot 15 · winner takes all"', R.pool.head);
  const pr = R.pool.subs.filter(s => /pts/.test(s));
  ok(pr.length === 3 && pr.filter(s => /^Tyler/.test(s)).length === 1 && !pr.some(s => /even|·.*:.*·/.test(s)) && /^2 of 18 holes played$/.test(R.pool.subs[0]), 'B one line per player, Tyler once, no "even" while it is being played', R.pool.subs);
  ok(R.pool.subs.some(s => /leading/.test(s)), 'C the top score says leading', R.pool.subs);
  ok(/^Final$/.test(R.done.subs[0]) && R.done.subs.some(s => /\+\d+ units/.test(s)) && R.done.subs.some(s => /−\d+ units/.test(s)), 'D once it is final: units, plus and minus', R.done.subs);
  ok(/2 per point/.test(R.pp.head) && R.pp.subs.filter(s => /pts/.test(s)).every(s => /units/.test(s)), 'E per-point: running units on every line', R.pp);
  console.log('TILE', R.pool.tile.slice(0, 300));
  ok(errs.length === 0, 'Z no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
