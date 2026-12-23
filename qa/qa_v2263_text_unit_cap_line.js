// qa_v2263_text_unit_cap_line.js -- round 03 (Tyler's decision #7).
// Texted standings: when Unit restrictions (max loss) changed somebody's total, the text says so with one line,
// "Max loss N applied". No line when no cap is set, or when the cap is set but nobody reached it. The numbers in the
// text are untouched (they were already the capped ones). An event text names the group.
//   node qa_v2263_text_unit_cap_line.js golf-app.html
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const REPO = process.env.BG_REPO || require('path').resolve(__dirname, '..');
const LIB = require(REPO + '/qa/qa_v2179_games_lib.js');
const EV = JSON.parse(fs.readFileSync(REPO + '/qa/fixtures/badwed_1202_event.json', 'utf8'));
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async ({ EV }) => {
    saveGame = async () => true; console.warn = () => {}; showToast = () => {};
    try { bgRoundShareLink = async () => ''; } catch (e) {} try { bgT2EnsureWebLink = async () => ''; } catch (e) {}
    const { mk, cat } = window.__G; const out = {};
    const round = cap => { const g = mk({ n: 4, finished: true, seed: 11 }); g.games.skins = Object.assign({}, cat(g).skins, { value: 20 }); g.games.stroke = cat(g).stroke; if (cap) g.unitCap = cap; return g; };
    const base = computeAllGameMoney(round(0)).combined; const worst = Math.min.apply(null, Object.values(base));
    const cap = Math.max(1, Math.floor(-worst / 2));
    out.worst = worst; out.cap = cap;
    const gC = round(cap); out.capped = computeAllGameMoney(gC).combined;
    out.tCap = await bgPlainRoundShareText(gC);
    out.tNone = await bgPlainRoundShareText(round(0));
    out.tHigh = await bgPlainRoundShareText(round(Math.ceil(-worst) + 500));
    // unfinished-with-a-cap still says it (the cap is live all round)
    // event: one cart with its own games and a cap
    try {
      const TID = '521f7c21-5f55-45e4-8d8b-4005a9d54dcf';
      const ev = JSON.parse(JSON.stringify(EV));
      const T = { id: TID, name: ev.name, num_days: 1, status: 'active', settings: ev.settings, commissioner_id: 'u0' };
      const rows = ev.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; g.groupGames = { skins: { value: 20 } }; g.unitCap = 1; g.finishedAt = g.finishedAt || Date.now();
      t2Get = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
      state.game = g;
      const grp = computeAllGameMoney(g).byGame.find(x => x.key === 'grp:unitcap');
      out.evRow = !!grp && Object.values(grp.money).some(v => Math.abs(v) > 0.005); out.evGroup = g.t2.group;
      const pay = await t2ComputeCombinedPayouts(T);
      out.tEv = await buildCombinedSettleUpText(T, pay, { allowProvisional: true });
      g.unitCap = null; const pay2 = await t2ComputeCombinedPayouts(T);
      out.tEvNone = await buildCombinedSettleUpText(T, pay2, { allowProvisional: true });
    } catch (e) { out.evErr = String(e); }
    return out;
  }, { EV });
  const L = t => String(t || '').split('\n');
  const capLines = L(R.tCap).filter(l => /^Max loss \d+ applied/.test(l));
  ok(R.worst < -2 && R.cap >= 1, 'fixture: somebody loses more than the cap', R);
  ok(Math.min.apply(null, Object.values(R.capped)) >= -R.cap - 0.01 && Math.abs(Object.values(R.capped).reduce((a, c) => a + c, 0)) < 0.02, 'engine (unchanged): nobody loses more than the cap and the round sums to zero', R.capped);
  ok(capLines.length === 1 && capLines[0] === 'Max loss ' + R.cap + ' applied', 'capped round: the text has one line "Max loss ' + R.cap + ' applied"', capLines.length ? capLines : L(R.tCap));
  { const a = L(R.tCap), i = a.indexOf('Max loss ' + R.cap + ' applied'), r = a.indexOf('RESULTS'), f = a.indexOf('FINAL STANDINGS');
    ok(i > r && r >= 0 && i < f, 'the line sits under RESULTS and above FINAL STANDINGS', { r, i, f }); }
  ok(!/Max loss/.test(R.tNone) && /FINAL STANDINGS/.test(R.tNone), 'no cap set: no line', R.tNone);
  ok(!/Max loss/.test(R.tHigh) && /FINAL STANDINGS/.test(R.tHigh), 'cap set but nobody reached it: no line', R.tHigh);
  ok(R.tCap.replace('Max loss ' + R.cap + ' applied\n\n', '').split('\n').length === R.tCap.split('\n').length - 2, 'exactly one line (and its blank) was added', null);
  ok(!R.evErr, 'event text built', R.evErr);
  ok(R.evRow === true, 'event fixture: the cart cap changed the cart totals', R.evRow);
  ok(L(R.tEv).filter(l => /^Max loss/.test(l)).join('|') === 'Max loss 1 applied (Group ' + R.evGroup + ')', 'event text: one line naming the group', L(R.tEv).filter(l => /Max loss/.test(l)));
  ok(!/Max loss/.test(R.tEvNone || 'Max loss'), 'event text with no cap: no line', (R.tEvNone || '').slice(0, 200));
  ok(!errs.length, 'no page errors', errs);
  if (process.env.QA_DUMP) console.log(R.tCap + '\n-----\n' + R.tEv);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_text_unit_cap_line on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_text_unit_cap_line on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
