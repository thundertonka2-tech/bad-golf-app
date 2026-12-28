// qa/qa_v2446_look_home_idle_rounds_5min.js -- v2446 look (Tyler 12/28): Home's idle "recent rounds" check runs every 5 minutes.
// Before: while Home just sat open, the 60-second heartbeat re-read "the 40 newest rounds I may see" every minute (v2443 speed report 3.1 / Q2).
// Real app in a browser with the fake cloud; the phone's clock is driven by the test (12 idle minutes pass in a few seconds).
//   I1  Home open, nothing touched, 12 minutes: the recent-rounds read happens 2 times (about minute 5 and minute 10), not 12
//   I2  the two reads are about 5 minutes apart
//   I3  the Live now list still refreshes every minute (its own read)
//   I4  coming back to the app (foreground) still reads at once
//   I5  on another tab nothing is read; going back to Home reads at once
//   I6  the highlights still paint from the read (the Home feed function still runs to the end)
//   node qa/qa_v2446_look_home_idle_rounds_5min.js golf-app.html        (fake Supabase, nothing live)
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const L = require('./look_lib.js');
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const { srv, base } = await L.startServer(FILE);
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    const p = await L.newPage(b, base, { width: 390, height: 844 }); await p.clock.install(); await L.boot(p, base);
    await p.evaluate(`(async () => { switchTab('home'); await new Promise(r => setTimeout(r, 1500)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      window.__qa = { reads: [], crew: 0, feed: 0 };   // a read = the Home feed's own answer got a new time stamp (_hlRowsAt); sampled far more often than its 30 s answer window
      window.__qaSeen = 0; window.__qaTick = () => { try { if (_hlRowsAt && _hlRowsAt !== window.__qaSeen) { window.__qaSeen = _hlRowsAt; window.__qa.reads.push(_hlRowsAt); } } catch (e) {} }; setInterval(window.__qaTick, 2000);
      const c0 = renderCrewLive; renderCrewLive = function () { window.__qa.crew++; return c0.apply(this, arguments); };
      const h0 = renderHomeLive; renderHomeLive = async function () { const r = await h0.apply(this, arguments); window.__qa.feed++; return r; }; return true; })()`);
    const state = () => p.evaluate(() => { window.__qaTick(); return ({ reads: window.__qa.reads.slice(), crew: window.__qa.crew, feed: window.__qa.feed, at: _hlRowsAt, now: Date.now(), tab: (document.querySelector('.panel.active') || {}).id }); });
    // the wrapper sees the read: force one now (a fresh answer, like opening Home)
    await p.evaluate(async () => { _hlRowsAt = 0; await renderHomeLive(); }); let s = await state(); ok(s.reads.length >= 1 && s.tab === 'panel-home' && s.at > 0, 'set-up: Home is open and the recent-rounds read was seen', s);
    const t0 = s.now; const base0 = s.reads.length, crew0 = s.crew;
    await p.clock.pauseAt(new Date(t0 + 1000));
    for (let m = 0; m < 12; m++) { await p.clock.runFor(60000); await p.waitForTimeout(120); await p.clock.runFor(500); await p.waitForTimeout(60); }
    s = await state(); const idle = s.reads.slice(base0);
    ok(idle.length === 2, 'I1 twelve idle minutes on Home: the recent-rounds read happened 2 times (was 12)', { reads: idle.map(x => Math.round((x - t0) / 1000) + 's') });
    if (idle.length >= 2) ok(Math.abs((idle[1] - idle[0]) - 300000) <= 61000 && idle[0] - t0 >= 239000 && idle[0] - t0 <= 361000, 'I2 the reads are about 5 minutes apart (first one about 5 minutes after the last answer)', idle.map(x => Math.round((x - t0) / 1000)));
    ok(s.crew - crew0 >= 10, 'I3 the Live now list still refreshes every minute', s.crew - crew0); ok(s.feed >= 3, 'I6 the Home feed still runs to the end after each read', s.feed);
    // I4: back to the foreground -> at once (the 30 s answer window has passed)
    await p.clock.runFor(45000); await p.waitForTimeout(100); let before = (await state()).reads.length;
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(150); await p.clock.runFor(500); await p.waitForTimeout(80); s = await state();
    ok(s.reads.length === before + 1, 'I4 coming back to the app reads at once', { before, after: s.reads.length });
    // I5: another tab -> nothing; back to Home -> at once
    await p.evaluate(() => { switchTab('profile'); }); await p.waitForTimeout(150); await p.clock.runFor(1000); await p.waitForTimeout(80); before = (await state()).reads.length;
    for (let m = 0; m < 7; m++) { await p.clock.runFor(60000); await p.waitForTimeout(100); } s = await state();
    ok(s.reads.length === before && s.tab !== 'panel-home', 'I5 seven minutes on another tab: no recent-rounds read', { before, after: s.reads.length, tab: s.tab });
    await p.evaluate(() => { switchTab('home'); }); await p.waitForTimeout(200); await p.clock.runFor(1500); await p.waitForTimeout(150); await p.clock.runFor(500); await p.waitForTimeout(80); s = await state();
    ok(s.reads.length === before + 1, 'I5 going back to Home reads at once', { before, after: s.reads.length });
    ok(!p.__errs.length, 'no page errors', p.__errs.slice(0, 3));
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_home_idle_rounds_5min on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_home_idle_rounds_5min on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
