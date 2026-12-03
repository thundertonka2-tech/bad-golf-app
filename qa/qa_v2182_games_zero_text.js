// qa/qa_v2182_games_zero_text.js -- v2182 Tyler decision Q4: the texted standings carry one line per $0 game under the units,
// e.g. "Quota: Kevin won (by 6) · no stakes" -- every $0 game, group and cross. Staked games get no extra line.
//   node qa/qa_v2182_games_zero_text.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {}; gpsResolveMyId = () => 'P2';
      const out = {};
      const { mk, cat } = window.__G;
      // ---- a plain round: $0 Quota / Skins / Hammer / Low Net Pool, a staked Nassau, a $0 head-to-head Match ----
      const g = mk({ n: 4, finished: true, seed: 11 }); const Z = cat(g, true), S = cat(g, false);
      g.games = { quota: Z.quota, skins: Z.skins, hammer: Z.hammer, lowNetPool: Z.lowNetPool, nassau: S.nassau, match: Z.match };
      state.game = g; out.plain = await bgPlainRoundShareText(g);
      // independent Quota result: points vs quota per player, top two
      const L = g.players.map(x => ({ n: displayFirst(x, g.players), l: bgQuotaLineFor(g, x) })).sort((a, b) => b.l.res - a.l.res);
      out.quotaExpect = L[0].l.res === L[1].l.res ? 'Tied' : (L[0].n + ' won (by ' + (L[0].l.res - L[1].l.res) + ')');
      // independent Skins leader: most skins won in the engine's own result (value 0 still records the holes)
      try { const sr = calcSkins(Object.assign({}, g, { games: { skins: Object.assign({}, Z.skins, { value: 1 }) } })); out.skinsMoney = sr && sr.money; } catch (e) { out.skinsMoney = null; }
      out.names = g.players.map(x => [x.id, displayFirst(x, g.players)]);
      // a fully staked round adds nothing
      const g2 = mk({ n: 4, finished: true, seed: 11 }); g2.games = { quota: S.quota, skins: S.skins, nassau: S.nassau }; out.staked = await bgPlainRoundShareText(g2);
      // ---- the Bad Golf Wednesday event: PINE27's $0 group Quota (Tyler vs Kevin) + two $0 cross bets from the Cross bets step ----
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf';
      const settings = JSON.parse(JSON.stringify(EV.settings));
      settings.crossBets = { 1: { x1: { kind: 'match', names: ['Kevin Wells', 'Rolo Castillo'], value: 0, net: true, savedAt: 1 }, x2: { kind: 'quota', names: ['Tyler OConnor', 'MC Donk'], value: 0, per: true, savedAt: 2 }, x3: { kind: 'match', names: ['Rambo', 'Paul Husebo'], value: 5, net: true, savedAt: 3 } } };
      const T = { id: TID, name: EV.name, num_days: 1, status: 'active', settings: settings, commissioner_id: 'u0' };
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: JSON.parse(JSON.stringify(r.data)), updated_at: r.updated_at }));
      t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      try { _t2RefreshCrossGpsCache = async () => {}; } catch (e) {} try { bgT2EnsureWebLink = async () => 'https://officialbadgolf.com/e/test'; } catch (e) {}
      try { _t2CrossStoredFetch = async () => null; } catch (e) {} try { _t2SaveCrossRecords = async () => true; } catch (e) {} try { t2PersistStandings = async () => true; } catch (e) {}
      gpsResolveMyId = () => 'g1b';
      state.game = rows.find(r => r.code === 'PINE27').data;
      const pay = await t2ComputeCombinedPayouts(T);
      out.event = await buildCombinedSettleUpText(T, pay, { allowProvisional: true });
      out.eventViaRound = await buildSettleUpText();
      return out;
    }, { EV, dark });
    const P = R.plain.split('\n'), iUnits = P.findIndex(l => /transfers? · .* units$|nobody trails anybody/.test(l)), iLink = P.findIndex(l => /Scorecard & every game/.test(l));
    const zl = P.filter(l => / · no stakes$/.test(l));
    ok(zl.length >= 4, tag + ' plain round: a line per $0 game', zl);
    ok(zl.every(l => P.indexOf(l) > iUnits && (iLink < 0 || P.indexOf(l) < iLink)), tag + ' the lines sit under the units, above the link', R.plain);
    const q = zl.find(l => /^Quota: /.test(l));
    ok(q === 'Quota: ' + R.quotaExpect + ' · no stakes', tag + ' Quota line = points vs quota ("Quota: Kevin won (by 6) · no stakes" shape)', [q, R.quotaExpect]);
    const sk = zl.find(l => /^Skins: /.test(l)); const sm = R.skinsMoney || {}; const top = Math.max(...Object.values(sm)); const lead = R.names.filter(([id]) => Math.abs((sm[id] || 0) - top) < 0.005).map(x => x[1]);
    ok(!!sk && (top > 0 ? sk === 'Skins: ' + lead.join(' & ') + ' won · no stakes' : /Tied/.test(sk)), tag + ' Skins line names whoever won the most skins', [sk, sm]);
    ok(zl.some(l => /^Hammer: .*(won|Tied)/.test(l)), tag + ' Hammer line', zl);
    ok(zl.some(l => /^Low Net Pool: .*(won|Tied)/.test(l)), tag + ' Low Net Pool line', zl);
    ok(zl.some(l => /^Match play \(\w+ vs \w+\): .*(won|Tied)/.test(l)), tag + ' a $0 head-to-head names the pair', zl);
    ok(!zl.some(l => /^Nassau/.test(l)), tag + ' the staked Nassau gets no line', zl);
    ok(!/no stakes/.test(R.staked), tag + ' a fully staked round: no extra lines', R.staked);
    ok(!/NaN|undefined|Infinity|\bnull\b/.test(R.plain), tag + ' no NaN/undefined in the text', R.plain);
    // event
    const E = String(R.event || '').split('\n'), ez = E.filter(l => / · no stakes$/.test(l)); const eu = E.findIndex(l => /transfers? · .* units$|nobody trails anybody/.test(l));
    ok(ez.indexOf('Quota (Kevin vs Tyler): Kevin won (by 6) · no stakes') >= 0, tag + ' event: the $0 group Quota (Kevin vs Tyler) reads "Kevin won (by 6)"', ez);
    ok(ez.some(l => /^Match \(Kevin vs Rolo\): .+ · no stakes$/.test(l)), tag + ' event: the $0 cross Match is listed', ez);
    ok(ez.some(l => /^Quota \(Tyler vs MC\): .*(won|Tied|Halved|square).* · no stakes$/i.test(l)), tag + ' event: the $0 cross Quota is listed with its result', ez);
    ok(!ez.some(l => /Rambo|Paul/.test(l)), tag + ' event: the staked cross Match gets no line', ez);
    ok(!ez.some(l => /^(Closest to Pin|Quota):/.test(l)), tag + ' event: the field pools (staked, event-owned) get no line', ez);
    ok(ez.every(l => E.indexOf(l) > eu), tag + ' event: the lines sit under the units', R.event);
    ok(String(R.eventViaRound || '').indexOf('Quota (Kevin vs Tyler): Kevin won (by 6) · no stakes') >= 0, tag + ' the round\'s Send standings text (event) carries them too', R.eventViaRound);
    ok(!errs.length, tag + ' no page errors', errs);
    if (W === 390) console.log(zl.join('\n') + '\n--\n' + ez.join('\n'));
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
