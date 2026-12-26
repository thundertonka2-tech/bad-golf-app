'use strict';
/* tiny shared runner for the v2260 mobile fix tests: boots the app (fake Supabase) at one or more phone sizes. */
const path = require('path'); const L = require('./lib_mobile.js'); const { PRE } = require('./mobile_surfaces.js'); const install = require('./mobile_audit_page.js');
const ALLOW = require('./mobile_allow.js');
module.exports = async function run(name, cases) {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const fails = []; let n = 0;
  const ok = (c, what, d) => { n++; if (!c) fails.push(what + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const { srv, base } = await L.startServer(FILE); const b = await L.launch();
  try {
    for (const c of cases) {
      const vp = L.VIEWPORTS[c.vp || 'main']; const page = await L.newPage(b, base, vp, { ls: c.ls || {}, dark: !!c.dark });
      await L.boot(page, base); await page.evaluate(install, ALLOW);
      const ev = (fn, arg) => page.evaluate('(async (ARG) => {' + PRE + ' document.querySelectorAll("#incoming-invite-modal,#friend-request-modal").forEach(m => m.classList.remove("show")); return await (' + fn.toString() + ')(ARG); })(' + JSON.stringify(arg === undefined ? null : arg) + ')');
      try { await c.run({ page, ev, ok, tag: (c.vp || 'main') + ' ' + vp.width + 'x' + vp.height, shot: async (f) => { if (process.argv[3]) await page.screenshot({ path: path.join(process.argv[3], f), type: 'jpeg', quality: 80 }); } }); } catch (e) { ok(false, (c.vp || 'main') + ': test crashed', String(e && e.message || e).slice(0, 300)); }
      ok(!page.__errs.length, (c.vp || 'main') + ': no page errors', page.__errs.slice(0, 3));
      await page.context().close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (' + name + ' on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (' + name + ' on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
};
