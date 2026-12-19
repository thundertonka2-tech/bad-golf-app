// qa/qa_v2300_event_skins_no_carry_default.js -- Tyler 12/19: an event's skins pool has no carryovers by default,
// and the Skins sheet's "Carry over" button really saves carry (it was wired to "none").
//   node qa/qa_v2300_event_skins_no_carry_default.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const c = await b.newContext(); await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); await p.goto('file://' + FILE); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const out = {};
    const sel = document.getElementById('tpot-skins-ties'); out.firstOpt = sel && sel.options[0].value; out.selDefault = sel && sel.value;
    const html = document.documentElement.innerHTML;
    out.segOk = /data-v="carry" class="bg-btn bg-btn--seg[^"]*'[^>]*>Carry over</.test(html) || /data-v="carry"[^>]*>Carry over</.test(document.body.innerHTML);
    return out;
  });
  const src = require('fs').readFileSync(FILE, 'utf8');
  const fails = []; let n = 0; const ok = (cnd, name, d) => { n++; if (!cnd) fails.push(name + '   ' + JSON.stringify(d)); };
  ok(R.firstOpt === 'none' && R.selDefault === 'none', 'event Skins: "No carry over" is first and chosen for a new event', R);
  ok(/data-v="carry" class="bg-btn bg-btn--seg ' \+ \(cur\.ties === 'carry'/.test(src), 'Skins sheet: the Carry over button saves carry', null);
  ok(!/data-v="none" class="bg-btn bg-btn--seg ' \+ \(cur\.ties === 'void' \|\| cur\.ties === 'none' \? '' : 'on'\) \+ '">Carry over/.test(src), 'old mis-wired button is gone', null);
  ok(/ti\.value = \(_tv === 'carry' \|\| _tv === 'countback'\) \? 'carry' : 'none'/.test(src), 'an event with no saved choice shows No carry over', null);
  await b.close();
  if (fails.length) { console.log(fails.map(f => '  FAIL  ' + f).join('\n')); console.log('FAILED ' + (n - fails.length) + '/' + n); process.exit(1); }
  console.log('ALL ' + n + '/' + n + ' CHECKS PASSED');
})();
