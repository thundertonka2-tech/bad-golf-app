// qa/qa_v2255_skins_natural_override.js -- Tyler 12/11: "add a new rule for Tournament skins that says a natural Birdie or
// better overrides a net birdie or better."  cfg.naturalOverride:
//   - a natural birdie beats a LOWER net eagle made with strokes (rule on); low net wins as before (rule off)
//   - two naturals: the usual rules among them (low net, then lower gross, tie carries)
//   - no natural on the hole: low net wins, unchanged
//   - saved from the Tournament Skins sheet and from the event's prize-pool tile; old events stay off
//   node qa/qa_v2255_skins_natural_override.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const p = await (await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true })).newPage(); await p.route(/supabase\.co/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  const R = await p.evaluate(async () => {
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [1,11,3,15,13,9,7,17,5,8,10,18,14,12,6,4,16,2];
    const par = (h) => pars.map((x, i) => i === h ? null : x);
    // Hole 1 (SI 1): Tyler 0 hcp natural birdie 3 (net 3); Rolo 18 hcp par 4 with a stroke (net 3) -- tie on net, natural wins either way
    // Hole 2 is the real test: Rolo 36 hcp (2 strokes on every hole) makes par 4 -> net 2 (net eagle); Tyler natural birdie 3 -> net 3
    // Hole 3 (par 5): two naturals -- Tyler birdie 4 (net 4), Kevin 9 hcp birdie 4 with a stroke (SI 3) -> net 3: Kevin wins (low net among naturals)
    // Hole 5: nobody under par -- low net wins as before (Rolo net 3)
    const mk = (code, ps) => ({ code, t2: { day: 1 }, pars, sis, finishedAt: 1, hcpRules: { pct: 100, basis: 'full', holes: 18 }, players: ps.map(x => ({ id: x[0], name: x[1], hcp: x[2], baseHcp: x[2], rawHcp: x[2] })), scores: Object.fromEntries(ps.map(x => [x[0], x[3]])) });
    const T = pars.slice(), R0 = pars.slice(), K = pars.slice();
    T[0] = 3; R0[0] = 4; K[0] = 5;
    T[1] = 3; R0[1] = 4; K[1] = 5;
    T[2] = 4; R0[2] = 7; K[2] = 4;
    T[4] = 5; R0[4] = 5; K[4] = 6;
    const rows = [{ data: mk('G1', [['t', 'Tyler OConnor', 0, T], ['k', 'Kevin Wells', 9, K]]) }, { data: mk('G2', [['r', 'Rolo Castillo', 36, R0]]) }];
    const run = (extra) => { const r = t2ComputeFieldSkins(rows, Object.assign({ on: true, mode: 'perskin', value: 5, hcpPct: 100, ties: 'none' }, extra)); const d = (r && (r.perDay || r.days || [])[0]) || r; const hr = (d && d.holeResults) || (r && r.holeResults) || []; return hr.slice(0, 5).map(x => x && (x.winnerFirst || x.winner || (x.tie ? 'tie' : x.status) || JSON.stringify(x).slice(0, 40))); };
    const out = { off: run({}), on: run({ naturalOverride: true }) };
    // ---- the sheet saves it
    let saved = null;
    t2MergeSettings = async (id, fn) => { const s = { tourneySkins: { on: true, mode: 'buyin', value: 5 } }; fn(s); saved = s.tourneySkins; return true; };
    _t2Current = { id: 'T', settings: {} };
    openTourneySkinsConfig({ id: 'T', settings: { tourneySkins: { on: true, mode: 'buyin', value: 5 } } });
    await new Promise(r => setTimeout(r, 200));
    const ck = document.getElementById('tsk-natover'); out.sheetDefault = ck && ck.checked; if (ck) ck.checked = true;
    await document.getElementById('tsk-save').onclick(); out.sheetSaved = saved && saved.naturalOverride;
    out.tileOpts = [...document.querySelectorAll('#tpot-skins-natural option')].map(o => o.value + ':' + o.textContent);
    return out;
  });
  const hole2off = R.off[1], hole2on = R.on[1];
  ok(/Rolo/.test(String(hole2off)), 'rule off: Rolo\'s lower net eagle (par with 2 strokes) wins over a natural birdie, as before', R.off);
  ok(/Tyler/.test(String(hole2on)), 'rule on: Tyler\'s natural birdie beats Rolo\'s net eagle', R.on);
  ok(/Kevin/.test(String(R.on[2])), 'two naturals: low net among the naturals wins (Kevin\'s stroked birdie)', R.on);
  ok(/Tyler/.test(String(R.on[0])), 'a net tie with one natural: the natural wins', R.on);
  ok(String(R.on[4]) === String(R.off[4]), 'no natural on the hole: low net wins exactly as before', [R.off[4], R.on[4]]);
  ok(R.sheetDefault === false && R.sheetSaved === true, 'Tournament Skins sheet: off by default, saves the rule', [R.sheetDefault, R.sheetSaved]);
  ok(R.tileOpts.length === 2 && /^tie:/.test(R.tileOpts[0]) && /^always:/.test(R.tileOpts[1]), 'prize-pool tile offers Breaks a tie only / Always wins', R.tileOpts);
  ok(!errs.length, 'no page errors', errs);
  await b.close();
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2255_skins_natural_override on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2255_skins_natural_override on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})();
