// qa/qa_v2182_games_nassau_ties.js -- v2182 Tyler decision Q2: Group Nassau (3+) "Ties: Push | Carry", default Push.
// Push: a side tied for low pays nobody. Carry: tied front -> back, tied back -> overall, tied overall = push.
// A group Nassau saved before the switch (no `carry`) keeps carrying -- old totals unchanged, also after reopening it.
//   node qa/qa_v2182_games_nassau_ties.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {};
      const out = {};
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const mk = (fA, fB, bA, bB, carry) => {
        const players = [{ id: 'a', name: 'Al Ace', hcp: 0 }, { id: 'b', name: 'Bo Bee', hcp: 0 }, { id: 'c', name: 'Cy Cee', hcp: 0 }];
        const sc = { a: PARS.slice(), b: PARS.slice(), c: PARS.map(x => x + 1) };
        sc.a[0] += fA; sc.b[0] += fB; sc.a[9] += bA; sc.b[9] += bB;
        const inst = { value: 10, format: 'stroke', net: false, segments: 'fbo', participants: ['a', 'b', 'c'], participantNames: players.map(x => x.name) };
        if (carry !== undefined) inst.carry = carry;
        return { code: 'NT1', players, scores: sc, pars: PARS, sis: SIS, hcpRules: { pct: 100, holes: 18 }, finishedAt: Date.now(), games: { nassau: Object.assign({}, inst, { instances: [inst] }) } };
      };
      const money = g => { const r = calcNassau(g); return [r.money.a, r.money.b, r.money.c]; };
      const lbl = g => { const m = calcNassau(g).matches[0]; return [m.front, m.back, m.overall]; };
      // front tied (A = B), back + overall to A
      out.push = money(mk(0, 0, 0, 1, false)); out.pushLbl = lbl(mk(0, 0, 0, 1, false));
      out.carry = money(mk(0, 0, 0, 1, true)); out.carryLbl = lbl(mk(0, 0, 0, 1, true));
      out.legacy = money(mk(0, 0, 0, 1, undefined));
      // everything tied: a tied overall is a push even with Carry on
      out.allTieCarry = money(mk(0, 0, 0, 0, true)); out.allTieCarryLbl = lbl(mk(0, 0, 0, 0, true));
      out.allTiePush = money(mk(0, 0, 0, 0, false));
      // tied back carries to the overall: A wins front, back tied, A wins overall
      out.backCarry = money(mk(0, 1, 0, 0, true)); out.backPush = money(mk(0, 1, 0, 0, false));
      // two players: untouched by the decision (still "Carry overs", off by default)
      // ---- setup screen ----
      const tick = (el, v) => { el.checked = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
      const _t = []; window.showToast = m => { _t.push(String(m)); };
      ['Al', 'Bo', 'Cy'].forEach((nm, i) => { try { addPlayerRow(nm, 'Q' + i, 0, false, true); } catch (e) {} });
      document.querySelectorAll('input[type=checkbox][id^="game-"]').forEach(x => { if (x.checked) tick(x, false); });
      tick(document.getElementById('game-nassau'), true);
      const names = getCurrentSetupPlayers().map(x => x.name);
      state.nassauInstances[0].pair = names.slice(0, 3); renderNassauInstances();
      const card = () => document.querySelector('#nassau-instances .nassau-carry');
      const lab = () => card().closest('.field').querySelector('label').textContent.trim();
      out.ui3 = { label: lab(), opts: [...card().options].map(o => o.value + '=' + o.textContent.trim()), val: card().value, note: (document.querySelector('#nassau-instances .help-text') || {}).textContent || '' };
      let s = gatherSetup(); out.save3 = s && s.games && s.games.nassau ? s.games.nassau.carry : 'none';
      card().value = 'on'; card().dispatchEvent(new Event('change', { bubbles: true }));
      out.note3on = (document.querySelector('#nassau-instances .help-text') || {}).textContent || '';
      s = gatherSetup(); out.save3on = s && s.games && s.games.nassau ? s.games.nassau.carry : 'none';
      state.nassauInstances[0].pair = names.slice(0, 2); state.nassauInstances[0].carry = false; renderNassauInstances();
      out.ui2 = { label: lab(), opts: [...card().options].map(o => o.textContent.trim()) };
      // reopening saved games
      const cfgOf = (parts, carry) => { const inst = { value: 5, format: 'stroke', net: true, segments: 'fbo', participants: parts.map((x, i) => 'p' + i), participantNames: parts }; if (carry !== undefined) inst.carry = carry; return { players: parts.map((x, i) => ({ id: 'p' + i, name: x, hcp: 0 })), games: { nassau: Object.assign({}, inst, { instances: [inst] }) } }; };
      applySavedConfig(cfgOf(names.slice(0, 3))); out.re3legacy = state.nassauInstances[0].carry;
      applySavedConfig(cfgOf(names.slice(0, 3), false)); out.re3push = state.nassauInstances[0].carry;
      applySavedConfig(cfgOf(names.slice(0, 3), true)); out.re3carry = state.nassauInstances[0].carry;
      applySavedConfig(cfgOf(names.slice(0, 2))); out.re2legacy = state.nassauInstances[0].carry;
      out.blurb = (GAME_BLURBS.nassau || {}).body || '';
      return out;
    }, dark);
    ok(JSON.stringify(R.push) === '[40,-20,-20]', tag + ' Push (default): tied front pays nobody -> A +40, B -20, C -20', R.push);
    ok(/no winner/.test(R.pushLbl[0]), tag + ' Push: front reads "no winner"', R.pushLbl);
    ok(JSON.stringify(R.carry) === '[60,-30,-30]', tag + ' Carry: tied front rides on the back -> A +60', R.carry);
    ok(/carries$/.test(R.carryLbl[0]) && /incl\. 1 carried/.test(R.carryLbl[1]), tag + ' Carry: front "carries", back includes it', R.carryLbl);
    ok(JSON.stringify(R.legacy) === JSON.stringify(R.carry), tag + ' saved before the switch: keeps carrying (old totals unchanged)', R.legacy);
    ok(JSON.stringify(R.allTieCarry) === '[0,0,0]' && JSON.stringify(R.allTiePush) === '[0,0,0]', tag + ' a tied overall is a push even with Carry', [R.allTieCarry, R.allTiePush]);
    ok(/no winner/.test(R.allTieCarryLbl[2]), tag + ' tied overall reads "no winner"', R.allTieCarryLbl);
    ok(JSON.stringify(R.backCarry) === '[60,-30,-30]', tag + ' Carry: tied back carries to the overall -> A +60', R.backCarry);
    ok(JSON.stringify(R.backPush) === '[40,-20,-20]', tag + ' Push: tied back pays nobody -> A +40', R.backPush);
    ok(R.ui3.label === 'Ties', tag + ' 3-player Nassau: the option is "Ties"', R.ui3);
    ok(/^off=Push/.test(R.ui3.opts[0]) && /^on=Carry/.test(R.ui3.opts[1]) && /tied overall is a push/.test(R.ui3.opts[1]), tag + ' Ties: Push | Carry', R.ui3.opts);
    ok(R.ui3.val === 'off' && R.save3 === false, tag + ' default Push, saved carry:false', [R.ui3.val, R.save3]);
    ok(/push/i.test(R.ui3.note) && !/carries to the next/.test(R.ui3.note), tag + ' group note says a tie is a push on Push', R.ui3.note);
    ok(R.save3on === true && /carries/.test(R.note3on), tag + ' Carry saves carry:true and the note says so', [R.save3on, R.note3on]);
    ok(R.ui2.label === 'Carry overs', tag + ' 2-player Nassau keeps "Carry overs"', R.ui2);
    ok(R.re3legacy === true && R.re3push === false && R.re3carry === true && R.re2legacy === false, tag + ' reopening: legacy 3+ = Carry, saved Push/Carry kept, legacy 2-player off', [R.re3legacy, R.re3push, R.re3carry, R.re2legacy]);
    ok(/Push/.test(R.blurb) && /tied overall is a push/.test(R.blurb), tag + ' "?" help explains Push / Carry', R.blurb);
    ok(!errs.length, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
