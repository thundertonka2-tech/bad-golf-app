// qa_v2447_look_colorblind_friends_foes -- v2447 look (Tyler 12/28): "Color-blind friendly" also covers the Friends & foes amounts.
// The card at the top of the Friends tab (the same card is drawn in Lifetime games), made-up people, fake Supabase:
//   F1  switch ON, light and dark: what friends give you is BLUE and what you give foes is ORANGE -- the amount and its bar
//   F2  switch OFF, light and dark: they are still the usual green and red (nothing changes; also catches a renamed class)
//   F3  the card still shows every person as a bubble + name + amount, two headed lists, nothing wider than the phone
//   F4  the same builder is what Lifetime games uses (one place to colour)
//   node qa/qa_v2447_look_colorblind_friends_foes.js golf-app.html [--shots=dir]
'use strict';
const path = require('path'), fs = require('fs'); const L = require('./lib_mobile.js'); const { MARK_BOOT } = require('./mobile_surfaces.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const OPEN = `(async () => { const W = ms => new Promise(r => setTimeout(r, ms)); switchTab('crew'); await W(900);
  const mk = (n, v, f) => ({ name: n, key: n.toLowerCase(), avatar: null, [f]: v });
  _bgFriendsFoesData = async () => ({ friends: [mk('Al Greenside', 412, 'moneyIn'), mk('Zed Bunker', 198, 'moneyIn'), mk('Casey Fairway', 35, 'moneyIn')], foes: [mk('Maximilian-Bartholomew Featherstonehaugh', 1396, 'moneyOut'), mk('Dee Divot', 640, 'moneyOut')] });
  await bgDemoFriendsFoesCard(); await W(500); document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show'));
  const el = document.getElementById('crew-ff-demo'); if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); await W(200); return !!el; })()`;
const LOOK = () => { const hue = c => { const m = (String(c).match(/rgba?\([^)]+\)/) || [''])[0].match(/[\d.]+/g); if (!m) return 'none'; const r = m[0] / 255, g = m[1] / 255, b = m[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.08) return 'grey'; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return h >= 95 && h <= 165 ? 'green' : (h <= 12 || h >= 335) ? 'red' : (h >= 185 && h <= 235) ? 'blue' : (h > 12 && h <= 45) ? 'orange' : 'other'; };
  const el = document.getElementById('crew-ff-demo'); if (!el) return null; const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const amt = k => [...el.querySelectorAll('.bg-ff-amt--' + k)].filter(vis).map(e => ({ t: e.textContent.trim(), hue: hue(getComputedStyle(e).color) }));
  const bar = k => [...el.querySelectorAll('.bg-ff-bar--' + k)].filter(vis).map(e => hue(getComputedStyle(e).backgroundImage));
  const r = el.getBoundingClientRect(); return { in: amt('in'), out: amt('out'), barIn: bar('in'), barOut: bar('out'), heads: [...el.querySelectorAll('.bg-ttl-x')].map(e => e.textContent.replace(/[^A-Za-z ]/g, '').trim()), bubbles: el.querySelectorAll('.bg-ss-av').length,
    names: [...el.querySelectorAll('span')].filter(s => /text-overflow:\s*ellipsis/.test(s.getAttribute('style') || '')).map(s => ({ t: s.textContent, in: s.getBoundingClientRect().right <= innerWidth + 1 })), wide: document.documentElement.scrollWidth - innerWidth, inScreen: r.right <= innerWidth + 1 && r.left >= -1 }; };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true }); const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const src = fs.readFileSync(FILE, 'utf8'); ok((src.match(/_bgFriendsFoesHtml\(/g) || []).length === 3, 'F4 one builder draws the card on the Friends tab and in Lifetime games (definition + 2 uses)', (src.match(/_bgFriendsFoesHtml\(/g) || []).length);
  const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  try { for (const mode of [{ cb: true, dark: false }, { cb: true, dark: true }, { cb: false, dark: false }, { cb: false, dark: true }]) {
    const page = await L.newPage(b, base, L.VIEWPORTS.main, { ls: mode.cb ? { bg_colorblind: '1' } : {}, dark: mode.dark }); await L.boot(page, base); await page.evaluate(MARK_BOOT);
    const tag = (mode.cb ? 'switch ON' : 'switch off') + (mode.dark ? ', dark: ' : ', light: '); ok(await page.evaluate(() => document.body.classList.contains('bg-cb')) === mode.cb, tag + 'the page knows the setting');
    await page.evaluate(OPEN); const t = await page.evaluate(LOOK); ok(!!t, tag + 'the Friends & foes card is on the Friends tab'); if (!t) { await page.context().close(); continue; }
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'look02_cb_friends_foes_' + (mode.cb ? 'on' : 'off') + (mode.dark ? '_dark' : '') + '_390.png') });
    ok(t.in.length === 3 && t.out.length === 2 && t.barIn.length === 3 && t.barOut.length === 2, tag + 'F3 three friends and two foes, each with an amount and a bar', { in: t.in.length, out: t.out.length });
    ok(t.in.map(x => x.t).join() === '412,198,35' && t.out.map(x => x.t).join() === '1396,640', tag + 'F3 the amounts are the ones given', [t.in, t.out]);
    ok(t.heads.join('|') === 'Friends|Foes' && t.bubbles === 5, tag + 'F3 two headed lists, a bubble per person', [t.heads, t.bubbles]); ok(t.wide <= 1 && t.inScreen && t.names.length === 5 && t.names.every(x => x.in), tag + 'F3 nothing is wider than the phone (a very long name is cut)', { wide: t.wide });
    if (mode.cb) { ok(t.in.every(x => x.hue === 'blue') && t.barIn.every(h => h === 'blue'), tag + 'F1 what friends give you is blue (amount and bar)', [t.in, t.barIn]); ok(t.out.every(x => x.hue === 'orange') && t.barOut.every(h => h === 'orange'), tag + 'F1 what you give foes is orange (amount and bar)', [t.out, t.barOut]); }
    else { ok(t.in.every(x => x.hue === 'green') && t.barIn.every(h => h === 'green'), tag + 'F2 friends are the usual green', [t.in, t.barIn]); ok(t.out.every(x => x.hue === 'red' || x.hue === 'orange') && t.barOut.every(h => h === 'red' || h === 'orange') && t.out.concat(t.in).every(x => x.hue !== 'blue'), tag + 'F2 foes are the usual red (the dark look\'s red leans orange), nothing is blue', [t.out, t.barOut]); }
    ok(!page.__errs.length, tag + 'no page errors', page.__errs.slice(0, 3)); await page.context().close(); }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2447_look_colorblind_friends_foes on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2447_look_colorblind_friends_foes on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
