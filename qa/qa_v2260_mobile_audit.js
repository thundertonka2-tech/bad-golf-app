'use strict';
/* qa_v2260_mobile_audit.js -- the permanent phone audit (v2260 full QA pass, "from a mobile standpoint").
   Boots the app in headless Chrome with real phone emulation (touch, iOS user agent, fake Supabase with a busy account:
   live 5-player round with six games, live 3-group tournament, 26 finished rounds, a scheduled round, 34 friends with
   long names, a guest) and walks every screen / sheet / picker in mobile_surfaces.js. On each one it MEASURES:
     rule 1  nothing is wider than the screen and nothing drags sideways (page, sheet, or an unlisted inner strip)
     rule 3  every tappable control has a real 44x44 tap area -- measured with document.elementFromPoint, so invisible
             tap pads and labels count -- except the documented allow-list in mobile_allow.js
     rule 5  no text field is under 16px (an iPhone zooms the page when a smaller field gets focus)
     rule 6  a sheet fits the screen (or scrolls inside itself), every control in it can be reached, it has a close
             control, and the phone's Back button closes it
   Usage:  node qa_v2260_mobile_audit.js <golf-app.html> [--all] [--dark] [--vp=small,main] [--only=text] [--tier1]
                                          [--shots=dir] [--json=file] [--list]
     default sizes: 390x844 and 320x568 (every surface) + 844x390 sideways (Score / GPS / scorecard / leaderboard only)
     --all adds 375x667, 430x932 and iPad 768x1024.   --dark repeats the run in dark mode.
   Exit 0 = clean, 1 = something broke a rule (each one is listed with where it is). */
const fs = require('fs'), path = require('path');
const L = require('./lib_mobile.js'); const { SURFACES, PRE, RESET, MARK_BOOT } = require('./mobile_surfaces.js'); const install = require('./mobile_audit_page.js'); const ALLOW = require('./mobile_allow.js');
const arg = n => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : ''; }; const flag = n => process.argv.includes('--' + n);
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  if (flag('list')) { SURFACES.forEach((s, i) => console.log(String(i + 1).padStart(3) + '  ' + (s.tier === 1 ? 'course ' : '       ') + s.name)); console.log(SURFACES.length + ' surfaces'); return; }
  const vps = arg('vp') ? arg('vp').split(',') : (flag('all') ? ['main', 'small', 'land', 'se', 'large', 'ipad'] : ['main', 'small', 'land']);
  const themes = flag('dark') ? [false, true] : [false]; const only = arg('only'), shots = arg('shots');
  const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  const fails = []; const notes = []; const all = []; let checks = 0, visited = 0; const t0 = Date.now();
  for (const vpn of vps) for (const dark of themes) {
    const vp = L.VIEWPORTS[vpn]; const tag = vp.width + 'x' + vp.height + (dark ? ' dark' : ''); let page = null, dirty = false;
    const fresh = async (nolive) => { if (page) await page.context().close(); page = await L.newPage(b, base, vp, { dark, ls: nolive ? { '__qa_no_live': '1' } : {} }); await L.boot(page, base); if (dark) await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); await page.evaluate(MARK_BOOT); await page.evaluate(install, ALLOW); };
    await fresh();
    for (const s of SURFACES) {
      if (only && !s.name.includes(only)) continue; if ((vpn === 'land' || flag('tier1')) && s.tier !== 1) continue;
      if (s.fresh || s.nolive || dirty) { await fresh(s.nolive); dirty = !!(s.fresh || s.nolive); } else { try { await page.evaluate('(' + RESET.toString() + ')()'); } catch (e) { await fresh(); } }
      const pe0 = page.__errs.length; let err = null;
      try { await page.evaluate('(async () => {' + PRE + ' document.querySelectorAll("#incoming-invite-modal,#friend-request-modal").forEach(m => m.classList.remove("show")); await (' + s.open.toString() + ')(); })()'); } catch (e) { err = String(e.message || e).split('\n')[0].slice(0, 160); }
      if (!/friend request|round invite/.test(s.name)) await page.evaluate(() => document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show'))).catch(() => {});
      let r; try { await page.evaluate(install, ALLOW); r = await page.evaluate(() => window.__mq.run()); } catch (e) { r = { top: '', r1: [], r2: [], r3: [], r5: [], r6: [], crash: String(e).slice(0, 120) }; dirty = true; }
      if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, s.name.replace(/[^a-z0-9]+/gi, '_') + '_' + vp.width + (dark ? 'd' : '') + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); }
      // the phone's Back button must close whatever sheet is on top (the map is exempt: Score is its way out)
      let back = null;
      if (r.top && !/gps-overlay|auth-modal/.test(r.top)) { try { back = await page.evaluate(async () => { const t = window.__mq.topLayer(); let d = false, closed = false; for (let i = 0; i < 2 && !closed; i++) { try { d = bgDismissTop(); } catch (e) {} await new Promise(z => setTimeout(z, 350)); const t2 = window.__mq.topLayer(); closed = t2 !== t || !window.__mq.vis(t); } return { handled: d, closed }; }); } catch (e) { back = { closed: true }; } }
      visited++; const where = '[' + tag + '] ' + s.name;
      const put = (kind, x) => fails.push(where + ' -- ' + kind + ': ' + (x.where || '') + (x.label ? ' "' + x.label + '"' : '') + (x.detail ? ' (' + x.detail + ')' : ''));
      checks += 5;
      if (err) (s.soft ? notes : fails).push(where + ' -- opener threw: ' + err);
      if (r.crash) fails.push(where + ' -- audit could not run: ' + r.crash);
      if (s.sheet && !r.top) (s.soft ? notes : fails).push(where + ' -- the sheet did not open');
      r.r1.forEach(x => put('rule 1 ' + x.kind, x)); if (!s.adminTool) r.r3.forEach(x => put('rule 3 tap target under 44px', x)); r.r5.forEach(x => put('rule 5 ' + x.kind, x)); r.r6.forEach(x => put('rule 6 ' + x.kind, x));
      if (back && !back.closed) fails.push(where + ' -- rule 6 Back does not close this sheet: ' + r.top);
      const pe = page.__errs.slice(pe0); if (pe.length) notes.push(where + ' -- page error: ' + pe[0].slice(0, 140));
      all.push({ vp: tag, name: s.name, top: r.top, r1: r.r1, r2: r.r2, r3: r.r3, r5: r.r5, r6: r.r6, fields: r.fields, back, err, pageErrs: pe });
      if (flag('v')) console.log(where.padEnd(64) + ' r1=' + r.r1.length + ' r3=' + r.r3.length + ' r5=' + r.r5.length + ' r6=' + r.r6.length + (back && !back.closed ? ' BACK' : ''));
    }
    if (page) await page.context().close();
  }
  await b.close(); srv.close();
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(all));
  const uniq = [...new Set(fails)];
  console.log((uniq.length ? uniq.length + ' FAILED' : 'All clean') + '  --  ' + visited + ' screens visited (' + SURFACES.length + ' surfaces x ' + vps.join(', ') + (flag('dark') ? ' x light+dark' : '') + '), ' + checks + ' rule checks, ' + Math.round((Date.now() - t0) / 1000) + 's  (qa_v2260_mobile_audit on ' + path.basename(FILE) + ')');
  uniq.slice(0, 400).forEach(f => console.log('  - ' + f)); if (notes.length) { console.log('notes (not failures): ' + notes.length); [...new Set(notes)].slice(0, 40).forEach(f => console.log('  . ' + f)); }
  process.exit(uniq.length ? 1 : 0);
})();
