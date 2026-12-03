// qa/qa_v2205_tiles_default.js -- every Standard / Tiles switch opens in Tiles on launch; Standard lasts only this session.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.route(/supabase\.co/, r => r.abort());
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); ['bg_sc_view:classic', 'bg_gt_view:standard', 'bg_rb_sc_view:standard', 'bg_sum_sc_view:standard', 'bg_board_sc_view:standard', 'bg_gps_card_view:standard'].forEach(x => { const [k, v] = x.split(':'); localStorage.setItem(k, v); }); } });
  const p = await ctx.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(2500);
  let S = await p.evaluate(() => ({ sc: bgScStandMode(), gt: bgGtMode(), rb: bgRbScView(), sum: bgSumScView(), board: bgBoardScView(), gps: bgGpsCardView(), left: ['bg_sc_view', 'bg_gt_view', 'bg_rb_sc_view', 'bg_sum_sc_view', 'bg_board_sc_view', 'bg_gps_card_view'].filter(k => localStorage.getItem(k) != null) }));
  ok(S.sc === 'stand' && S.gt === 'tiles' && S.rb === 'tiles' && S.sum === 'tiles' && S.board === 'tiles' && S.gps === 'tiles' && !S.left.length, '1 an old remembered Standard is cleared: every view opens in Tiles', S);
  S = await p.evaluate(() => { sessionStorage.setItem('bg_gps_card_view', 'standard'); return { now: bgGpsCardView(), ls: localStorage.getItem('bg_gps_card_view') }; });
  ok(S.now === 'standard' && S.ls == null, '2 tapping Standard holds for this session only', S);
  const p2 = await (await b.newContext()).newPage(); await p2.goto('file://' + FILE); await p2.waitForTimeout(2000);
  S = await p2.evaluate(() => bgGpsCardView());
  ok(S === 'tiles', '3 next launch: back to Tiles', S);
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2205_tiles_default ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
