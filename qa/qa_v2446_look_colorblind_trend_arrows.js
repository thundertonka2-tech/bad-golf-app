// qa_v2446_look_colorblind_trend_arrows -- v2446 look (Tyler 12/28): "Color-blind friendly" also covers the handicap trend and the Stats arrows.
// With the switch ON (light and dark look) better / up is BLUE and worse / down is ORANGE, never green against red:
//   A1  the Units figure in the handicap card on Home, Friends and Stats
//   A2  the handicap trend pill beside the index (down-arrow "better" pill, up-arrow "worse" pill)
//   A3  Stats > Handicap history: the arrow under Current, the Lowest figure, the low-point marker on the chart
//   A4  Stats > Accuracy trends: the Better / Worse arrows
//   A5  Stats > Hole-by-Hole: the "vs par" notes under Avg score / Toughest / Your best
//   A6  every one of them still carries an arrow, a sign or a word (colour is never the only signal)
// With the switch OFF the same things are still the usual green and red (so the test notices if a class is renamed).
// The trend pill and the Better / Worse arrows need a player whose numbers moved, so those two are drawn here with the app's own
// markup (the test first checks the app still writes exactly that markup) inside the real cards.
//   node qa/qa_v2446_look_colorblind_trend_arrows.js golf-app.html [--shots=dir]        (fake Supabase, nothing live)
'use strict';
const path = require('path'), fs = require('fs'); const L = require('./lib_mobile.js'); const { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const HUE = `const hue = c => { const m = (String(c).match(/[\\d.]+/g) || []).map(Number); if (m.length < 3 || (m.length > 3 && m[3] === 0)) return 'none'; const r = m[0] / 255, g = m[1] / 255, b = m[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.08) return 'grey'; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return h >= 95 && h <= 165 ? 'green' : (h <= 12 || h >= 335) ? 'red' : (h >= 185 && h <= 235) ? 'blue' : (h > 12 && h <= 45) ? 'orange' : 'other'; };
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden'; }; const col = e => hue(getComputedStyle(e).color);`;
const UNITS = card => `(() => { ${HUE} const t = [...document.querySelectorAll('${card} .bg-hk-t')].find(x => /Units/.test(x.textContent)); const v = t && t.querySelector('.bg-hk-v'); if (!v || !vis(v)) return null; return { text: v.textContent.trim(), hue: col(v), style: v.getAttribute('style') || '' }; })()`;
const PILLS = `(() => { ${HUE} const row = document.querySelector('#home-my-hcp .bg-hk-row'); if (!row) return null; row.querySelectorAll('.qa-pill').forEach(x => x.remove());
  row.insertAdjacentHTML('beforeend', '<span class="bg-hk-tr bg-hk-tr--down qa-pill" title="Decreasing (0.4 better)">\\u25BC 0.4</span><span class="bg-hk-tr bg-hk-tr--up qa-pill" title="Increasing (0.6 worse)">\\u25B2 0.6</span>');
  const d = row.querySelector('.bg-hk-tr--down.qa-pill'), u = row.querySelector('.bg-hk-tr--up.qa-pill'); const o = { down: col(d), up: col(u), downBg: hue(getComputedStyle(d).backgroundColor), upBg: hue(getComputedStyle(u).backgroundColor), downT: d.textContent, upT: u.textContent, vis: vis(d) && vis(u) }; row.querySelectorAll('.qa-pill').forEach(x => x.remove()); return o; })()`;
const STATS = `(() => { ${HUE} const o = {}; const hh = document.getElementById('stats-hcphist'); const em = hh && hh.querySelector('.bg-hbh-st em'); o.cur = em && vis(em) ? { t: em.textContent.trim(), hue: col(em) } : null; const lo = hh && hh.querySelector('.bg-st-good'); o.low = lo && vis(lo) ? { t: lo.textContent.trim(), hue: col(lo) } : null;
  const mk = hh && [...hh.querySelectorAll('svg circle')].find(c => c.getAttribute('fill') === 'none'); o.mark = mk ? hue(getComputedStyle(mk).stroke) : null;
  const hb = document.getElementById('hbh-body'); o.hbh = hb ? [...hb.querySelectorAll('.bg-hbh-st em')].filter(vis).map(e => ({ t: e.textContent.trim(), cls: e.className, hue: col(e) })) : [];
  const av = document.querySelector('.bg-acc-v'); if (av) { av.querySelectorAll('.qa-arr').forEach(x => x.remove()); av.insertAdjacentHTML('beforeend', '<small class="qa-arr" style="color:var(--st-gt)">\\u25B2 Better</small><small class="qa-arr" style="color:var(--st-rt)">\\u25BC Worse</small>'); const a = av.querySelectorAll('.qa-arr'); o.acc = { better: col(a[0]), worse: col(a[1]), vis: vis(a[0]) && vis(a[1]) }; av.querySelectorAll('.qa-arr').forEach(x => x.remove()); } else o.acc = null;
  return o; })()`;
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true }); const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  // the app still writes the markup this test draws by hand
  const src = fs.readFileSync(FILE, 'utf8');
  ok(src.includes(`'<span class="bg-hk-tr bg-hk-tr--down" title="Decreasing ('`) && src.includes(`'<span class="bg-hk-tr bg-hk-tr--up" title="Increasing ('`), 'the app still writes the trend pill as .bg-hk-tr--down / --up');
  ok(src.includes(`(improving ? 'var(--st-gt)' : 'var(--st-rt)')`) && src.includes(`'<div class="bg-acc-v"><b>' + fmt.val(last) + '</b><small style="color:' + arrowColor + '">'`), 'the app still colours the Better / Worse arrow with --st-gt / --st-rt inside .bg-acc-v');
  ok(src.includes(`const dCls = delta < 0 ? 'var(--st-gt)' : delta > 0 ? 'var(--st-rt)' : 'var(--text-muted)';`), 'the app still colours the Handicap history arrow with --st-gt / --st-rt');
  const S = name => SURFACES.find(s => s.name === name); const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  try { for (const mode of [{ cb: true, dark: false }, { cb: true, dark: true }, { cb: false, dark: false }, { cb: false, dark: true }]) {
    const page = await L.newPage(b, base, L.VIEWPORTS.main, { ls: mode.cb ? { bg_colorblind: '1' } : {}, dark: mode.dark }); await L.boot(page, base); await page.evaluate(MARK_BOOT);
    const tag = (mode.cb ? 'switch ON' : 'switch off') + (mode.dark ? ', dark: ' : ', light: '); ok(await page.evaluate(() => document.body.classList.contains('bg-cb')) === mode.cb, tag + 'the page knows the setting');
    const GOOD = mode.cb ? 'blue' : 'green', BAD = mode.cb ? 'orange' : 'red'; const isBad = h => mode.cb ? h === 'orange' : (h === 'red' || h === 'orange');   /* switch off: the app's own reds (the dark look's red leans orange) */ const open = async nm => { try { await page.evaluate('(async () => {' + PRE + ' await (' + S(nm).open.toString() + ')(); })()'); } catch (e) {} await page.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show'))); await page.waitForTimeout(300); };
    // ---- Home: Units figure + trend pill ----
    await open('home'); let u = await page.evaluate(UNITS('#home-my-hcp')); ok(!!u && /^[+\u2212-]\d/.test(u.text), tag + 'Home shows a signed Units figure in the handicap card (A6: the sign is there)', u);
    ok(!!u && (/^\+/.test(u.text) ? u.hue === GOOD : isBad(u.hue)), tag + 'A1 Home: the Units figure is ' + (mode.cb ? 'blue / orange' : 'green / red'), u);
    const p = await page.evaluate(PILLS); ok(!!p && p.vis, tag + 'the trend pills can be drawn in the Home card', p);
    if (p) { ok(p.down === GOOD && isBad(p.up), tag + 'A2 trend pill: better is ' + GOOD + ', worse is ' + BAD, p); if (mode.cb) ok(p.downBg === 'blue' && p.upBg === 'orange', tag + 'A2 trend pill: its tint matches', p); ok(/\u25BC/.test(p.downT) && /\u25B2/.test(p.upT), tag + 'A6 the pills carry their arrows'); }
    if (SHOTS && mode.cb) { await page.evaluate(() => { const row = document.querySelector('#home-my-hcp .bg-hk-row'); const st = row.querySelector('.bg-hk-tr'); if (st) st.style.display = 'none'; row.insertAdjacentHTML('beforeend', '<span class="bg-hk-tr bg-hk-tr--down qa-pill">\u25BC 0.4</span><span class="bg-hk-tr bg-hk-tr--up qa-pill" style="margin-left:6px">\u25B2 0.6</span>'); window.scrollTo(0, 0); }); await page.screenshot({ path: path.join(SHOTS, 'look07_cb_home_trend' + (mode.dark ? '_dark' : '') + '_390.png') }); }
    try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) {}
    // ---- Friends ----
    await open('friends'); u = await page.evaluate(UNITS('#crewstat-box')); ok(!!u && (/^\+/.test(u.text) ? u.hue === GOOD : isBad(u.hue)), tag + 'A1 Friends: the Units figure is ' + (mode.cb ? 'blue / orange' : 'green / red'), u); try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) {}
    // ---- Stats ----
    await open('stats: everything opened'); u = await page.evaluate(UNITS('#stats-kpi-card')); ok(!!u && (/^\+/.test(u.text) ? u.hue === GOOD : isBad(u.hue)), tag + 'A1 Stats: the Units figure is ' + (mode.cb ? 'blue / orange' : 'green / red'), u);
    const s = await page.evaluate(STATS);
    ok(!!s.cur && /^[\u2191\u2193]/.test(s.cur.t), tag + 'A6 Handicap history: the note under Current has its arrow', s.cur); ok(!!s.cur && (/^\u2193/.test(s.cur.t) ? s.cur.hue === GOOD : isBad(s.cur.hue)), tag + 'A3 Handicap history: the arrow under Current is ' + (mode.cb ? 'blue / orange' : 'green / red'), s.cur);
    ok(!!s.low && s.low.hue === GOOD, tag + 'A3 Handicap history: the Lowest figure is ' + GOOD, s.low); ok(s.mark === GOOD, tag + 'A3 Handicap history: the low-point marker on the chart is ' + GOOD, s.mark);
    ok(!!s.acc && s.acc.vis && s.acc.better === GOOD && isBad(s.acc.worse), tag + 'A4 Accuracy trends: Better is ' + GOOD + ', Worse is ' + BAD, s.acc);
    const up = s.hbh.filter(e => /\bup\b/.test(e.cls)), dn = s.hbh.filter(e => /\bdn\b/.test(e.cls)); ok(up.length >= 1 && dn.length >= 1, tag + 'Hole-by-Hole shows over-par and under-par notes', s.hbh);
    ok(up.every(e => isBad(e.hue)) && dn.every(e => e.hue === GOOD), tag + 'A5 Hole-by-Hole: over par is ' + BAD + ', under par is ' + GOOD, s.hbh); ok(s.hbh.every(e => /^[+\u2212-]/.test(e.t)), tag + 'A6 Hole-by-Hole notes carry their sign', s.hbh.map(e => e.t));
    if (SHOTS && mode.cb) { for (const [id, nm] of [['stats-hcphist-card', 'history'], ['hbh-body', 'hole_by_hole']]) { await page.evaluate(i => { const e = document.getElementById(i); if (e) e.scrollIntoView({ block: 'center' }); }, id); await page.waitForTimeout(200); await page.screenshot({ path: path.join(SHOTS, 'look07_cb_stats_' + nm + (mode.dark ? '_dark' : '') + '_390.png') }); } }
    if (mode.cb) { const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 1, tag + 'Stats is not wider than the phone', wide); }
    ok(!page.__errs.length, tag + 'no page errors', page.__errs.slice(0, 3)); await page.context().close(); }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_colorblind_trend_arrows on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_colorblind_trend_arrows on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
