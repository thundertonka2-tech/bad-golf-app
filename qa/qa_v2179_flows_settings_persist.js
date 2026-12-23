// qa/qa_v2179_flows_settings_persist.js -- overnight QA (flows): every Settings switch / choice on the Profile screen,
// flipped with a real tap, survives a reload (offline). Run as a guest and as a (stubbed) signed-in user.
//   node qa/qa_v2179_flows_settings_persist.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  for (const signed of [false, true]) {
    const tag = signed ? 'signed-in' : 'guest';
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.route(/supabase\.co/, r => r.abort()); await ctx.route(/^https?:/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('dialog', d => d.accept().catch(() => {}));
    const boot = async () => {
      await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
      await p.evaluate((signed) => { if (signed) { _authUser = { id: 'qa-uid', email: 'qa@x' }; isSignedIn = () => true; getMeName = async () => 'Tyler OConnor'; } switchTab('profile'); try { wireNotifPrefs(); } catch (e) {} }, signed);
      await p.waitForTimeout(1500);
    };
    await p.goto('file://' + FILE); await ctx.setOffline(true); await boot();
    const read = () => p.evaluate(() => {
      const o = {};
      document.querySelectorAll('#panel-profile input[type=checkbox][id^="pref-"], #panel-profile input[type=checkbox][id^="np-"], #share-location-toggle').forEach(e => { if (e.offsetParent || e.closest('label') && e.closest('label').offsetParent) o[e.id] = e.checked; });
      ['theme-opt-system', 'theme-opt-light', 'theme-opt-dark', 'pref-aa-gps', 'pref-aa-score', 'pref-aa-off', 'pref-se-grid', 'pref-se-stepper'].forEach(id => { const e = document.getElementById(id); if (e) o[id] = e.getAttribute('aria-pressed'); });
      const sv = document.getElementById('pref-stats-vis'); if (sv) o['pref-stats-vis'] = sv.value;
      const yd = document.querySelector('#panel-profile button[data-units="m"]'); if (yd) o.meters = yd.getAttribute('aria-pressed');
      return o;
    });
    const before = await read();
    const boxes = Object.keys(before).filter(k => typeof before[k] === 'boolean');
    for (const id of boxes) {
      await p.evaluate(id => { const e = document.getElementById(id); (e.closest('label') || e).scrollIntoView({ block: 'center' }); }, id);
      await p.locator('#' + id).evaluate(e => e.closest('label') ? e.closest('label').click() : e.click());
      await p.waitForTimeout(450);
    }
    for (const id of ['theme-opt-dark', 'pref-aa-score', 'pref-se-stepper']) {
      const vis = await p.evaluate(id => { if (document.querySelector('.panel.active').id !== 'panel-profile') switchTab('profile'); const e = document.getElementById(id); return !!(e && e.offsetParent); }, id);
      ok(vis, tag + ' ' + id + ' is on screen when the Profile screen is open', await p.evaluate(() => document.querySelector('.panel.active').id));
      await p.evaluate(id => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); e.click(); }, id); await p.waitForTimeout(600);
    }
    await p.evaluate(() => { const m = document.querySelector('#panel-profile button[data-units="m"]'); m.scrollIntoView({ block: 'center' }); m.click(); }); await p.waitForTimeout(500);
    const sel = await p.evaluate(() => { const s = document.getElementById('pref-stats-vis'); if (!s) return null; const o = [...s.options].find(o => o.value !== s.value); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return o.value; });
    await p.waitForTimeout(1500);
    const mid = await read();
    await p.reload(); await boot();
    const after = await read();
    // cloud-only switches: offline (or signed out) they must go back and say why -- never look saved
    const CLOUD = /^(pref-share-highlights|pref-public-events|np-friend-starts|np-friend-completes|np-event-pushes|np-league-pushes|np-teetime-preview|np-admin-remap)$/;
    for (const id of boxes) {
      if (CLOUD.test(id)) { ok(mid[id] === before[id] && after[id] === before[id], tag + ' ' + id + ' (cloud-only, offline) goes back instead of pretending to save', [before[id], mid[id], after[id]]); continue; }
      ok(mid[id] === !before[id], tag + ' ' + id + ' flips on tap', [before[id], mid[id]]);
      ok(after[id] === mid[id], tag + ' ' + id + ' survives reload', [mid[id], after[id]]);
    }
    for (const id of ['theme-opt-dark', 'pref-aa-score', 'pref-se-stepper']) ok(after[id] === 'true', tag + ' ' + id + ' choice survives reload', [mid[id], after[id]]);
    ok(after.meters === mid.meters && /true/.test(String(mid.meters)), tag + ' Meters survives reload', [mid.meters, after.meters]);
    if (sel != null) ok(after['pref-stats-vis'] === sel, tag + ' Who can see my stats survives reload', [sel, after['pref-stats-vis']]);
    ok(await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark', tag + ' Dark appearance applied after reload');
    ok(!errs.length, tag + ' no page errors', errs);
    console.log(tag, 'checked', boxes.length, 'switches');
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2179_flows_settings_persist ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
