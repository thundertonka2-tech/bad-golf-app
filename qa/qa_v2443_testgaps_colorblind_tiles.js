// qa_v2443_testgaps_colorblind_tiles -- the standing rule: "Color-blind friendly" is honoured on every screen that uses colour. The last test
// of that switch was v2017; the tile screens built since (v2104 on) were never checked with it on. A sweep of all 112 screens found the units
// figures on the game tiles, the Unit totals pills and the red amounts on round / event cards still green and red (fixed in v2443).
// Here: with the switch ON, in the light and the dark look, those figures are blue (up / won) and orange (down / owes) on seven screens,
// and with it OFF they are still the usual green and red (so the test would notice if the classes were renamed).
//   node qa/qa_v2443_testgaps_colorblind_tiles.js golf-app.html
'use strict';
const path = require('path'); const L = require('./lib_mobile.js'); const { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js');
const WANT = ['score: closest to the pin', 'gps: scorecard', 'board: live leaderboard', 'board: finished round results', 'board: tournament round', 'rounds: round card (past round)', 'tourney: leaderboard'];
const scan = () => { const hue = c => { const m = c.match(/[\d.]+/g).map(Number); const r = m[0] / 255, g = m[1] / 255, b = m[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.08) return 'grey'; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return h >= 95 && h <= 165 ? 'green' : (h <= 12 || h >= 345) ? 'red' : (h >= 185 && h <= 235) ? 'blue' : (h > 12 && h <= 45) ? 'orange' : 'other'; };
  const POS = '.bg-gt-pv small.pos, .bg-gt-ctp-v.pos, .bg-gt-mu-p:not(.is-as):not(.is-lost) .bg-gt-mu-t, .bg-gt-fq .up, .bg-bd-pill.pos, .rt-bd-money.positive, .money.pos', NEG = '.bg-gt-pv small.neg, .bg-gt-ctp-v.neg, .bg-gt-fq .dn, .bg-bd-pill.neg, .rt-bd-money.negative, .money.neg';
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && (e.textContent || '').trim(); };
  const out = { pos: {}, neg: {}, ex: [] }; [['pos', POS], ['neg', NEG]].forEach(([k, sel]) => document.querySelectorAll(sel).forEach(e => { if (!vis(e)) return; const h = hue(getComputedStyle(e).color); out[k][h] = (out[k][h] || 0) + 1; if (out.ex.length < 6 && (h === 'green' || h === 'red')) out.ex.push(String(e.className).slice(0, 40) + ' "' + e.textContent.trim().slice(0, 14) + '" ' + getComputedStyle(e).color); })); return out; };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const { srv, base } = await L.startServer(FILE); const b = await L.launch(); const list = SURFACES.filter(s => WANT.includes(s.name)); ok(list.length === WANT.length, 'the seven screens are still in the surface list', list.map(s => s.name));
  try { for (const mode of [{ cb: true, dark: false }, { cb: true, dark: true }, { cb: false, dark: false }]) {
    const page = await L.newPage(b, base, L.VIEWPORTS.main, { ls: mode.cb ? { bg_colorblind: '1' } : {}, dark: mode.dark }); await L.boot(page, base); await page.evaluate(MARK_BOOT);
    const tag = (mode.cb ? 'switch ON' : 'switch off') + (mode.dark ? ', dark' : ', light'); ok(await page.evaluate(() => document.body.classList.contains('bg-cb')) === mode.cb, tag + ': the page knows the setting');
    const tot = { pos: {}, neg: {} };
    for (const s of list) { try { await page.evaluate('(async () => {' + PRE + ' await (' + s.open.toString() + ')(); })()'); } catch (e) {} const r = await page.evaluate(scan);
      ['pos', 'neg'].forEach(k => Object.keys(r[k]).forEach(h => { tot[k][h] = (tot[k][h] || 0) + r[k][h]; }));
      if (mode.cb) ok(!r.pos.green && !r.pos.red && !r.neg.green && !r.neg.red, tag + ': ' + s.name + ' has no green or red units figure', r);
      try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) {} }
    if (mode.cb) { ok((tot.pos.blue || 0) >= 6, tag + ': up / won figures are blue', tot.pos); ok((tot.neg.orange || 0) >= 6, tag + ': down / owes figures are orange', tot.neg); }
    else { ok((tot.pos.green || 0) >= 6 && (tot.neg.red || 0) >= 6, tag + ': the same figures are the usual green and red', tot); }
    ok(!page.__errs.length, tag + ': no page errors', page.__errs.slice(0, 3)); await page.context().close(); }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (colour-blind tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (colour-blind tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
