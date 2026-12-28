// qa/qa_v2446_look_tick_rows_44.js -- v2446 look (Tyler 12/28): "Tick-box rows on setup sheets become 44 px tall (tap target)".
// The v2443 screens crawl measured them at 21-41 px (Open round "Schedule multiple tee times", Tourney handicap rules, Tourney entry,
// classic create "Commissioner is a player", GPS Wind ...) -- the last group under the 44 px rule.
//   R1  on every set-up screen below, every tick-box / switch row that can be seen has a tap area at least 44 px tall
//   R2  the named rows from the crawl are among the rows measured (so the test cannot pass by finding nothing)
//   R3  none of those screens is wider than the phone; a tap on a row still ticks its box
//   node qa/qa_v2446_look_tick_rows_44.js golf-app.html [--shots=dir] [--only=regex] [--list]        (fake Supabase, nothing live)
'use strict';
const path = require('path'), fs = require('fs'); const L = require('./lib_mobile.js'); const BASE = require('./mobile_surfaces.js'), EXTRA = require('./mobile_surfaces_v2443.js'), install = require('./mobile_audit_page.js'), ALLOW = require('./mobile_allow.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const WANT = ['new round: setup', 'new round: games list', 'new round: bottom', 'post an open round', 'setup: edit live round', 'rounds: enter a past round', 'tourney: create', 'tourney: setup wizard', 'tourney: configure a day', 'tourney: handicaps',
  'x tourney: handicap rules', 'x tourney: buy-in', 'x tourney: classic create', 'x tourney: settings editor', 'x tourney: group games config', 'x tourney: side games in / out', 'x tourney: check-in / paid', 'x tourney: scorekeepers', 'x gps: wind',
  'league: create', 'league: settings', 'x league: handicap rules', 'x league: side games', 'x league: game', 'x league: money setup', 'x league: shape', 'x score: edit round (players / tees)'];
const NAMED = [/Schedule multiple tee times/, /No strokes given on par 3s/, /No handicaps/, /Charge a tournament entry/, /Commissioner is a player/, /Show wind drifting/];
const SCAN = () => { const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; };
  const roots = (window.__mq && window.__mq.scope) ? window.__mq.scope() : [document.body]; const out = []; const seen = new Set();
  roots.forEach(root => root.querySelectorAll('label').forEach(l => { if (seen.has(l)) return; seen.add(l); const i = l.querySelector('input[type=checkbox]'); if (!i || i.disabled || !vis(l)) return;
    let ok = true; for (let p = l.parentElement; p; p = p.parentElement) { if (getComputedStyle(p).display === 'none') { ok = false; break; } } if (!ok) return;
    const t = window.__mq.tapBox(l); const r = l.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return;
    const onScreen = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2))); if (!onScreen || !(l.contains(onScreen) || onScreen.contains(l))) return;   // covered by something else
    out.push({ text: (l.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 46), h: t.h, w: t.w, box: Math.round(r.height), cls: String(l.className || '').slice(0, 30), id: l.id || i.id || '', par: (l.parentElement.id || String(l.parentElement.className || '')).slice(0, 30) }); }));
  return { rows: out, wide: document.documentElement.scrollWidth - innerWidth }; };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true }); const only = arg('only') ? new RegExp(arg('only')) : null; const LIST = process.argv.includes('--list');
  const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ALL = BASE.SURFACES.concat(EXTRA.SURFACES || []); const list = WANT.map(w => ALL.find(s => s.name === w)).filter(Boolean); ok(list.length === WANT.length, 'every set-up screen is still in the surface list', WANT.filter(w => !ALL.find(s => s.name === w)));
  const PRE = BASE.PRE + (EXTRA.PRE || ''); const { srv, base } = await L.startServer(FILE); let b = await L.launch(); const texts = []; let rowsSeen = 0, at = 0;
  try { let page = null;
    for (const s of list) { if (only && !only.test(s.name)) continue;
      if (!page || at % 9 === 0) { if (page) { try { await page.context().close(); } catch (e) {} } if (!b.isConnected()) b = await L.launch(); page = await L.newPage(b, base, L.VIEWPORTS.main, {}); await L.boot(page, base); await page.evaluate(BASE.MARK_BOOT); await page.evaluate(install, ALLOW); } at++;
      try { await Promise.race([page.evaluate('(async () => {' + PRE + ' await (' + s.open.toString() + ')(); })()'), new Promise(r => setTimeout(r, 30000))]); } catch (e) {}
      await page.waitForTimeout(300); try { if (!(await page.evaluate(() => !!window.__mq))) await page.evaluate(install, ALLOW); } catch (e) {}
      let r = null; try { r = await page.evaluate(SCAN); } catch (e) { r = null; }
      if (!r) { ok(false, s.name + ': could not be measured'); page = null; continue; }
      rowsSeen += r.rows.length; r.rows.forEach(x => texts.push(x.text)); const small = r.rows.filter(x => x.h < 43.5);
      if (LIST) console.log(s.name + ': ' + r.rows.length + ' rows' + (small.length ? '\n' + small.map(x => '     ' + x.h + ' (box ' + x.box + ')  "' + x.text + '"  .' + x.cls + ' #' + x.id + ' in ' + x.par).join('\n') : ''));
      ok(!small.length, 'R1 ' + s.name + ': every tick-box row is at least 44 px tall', small.map(x => x.h + ' "' + x.text + '"'));
      ok(r.wide <= 1, 'R3 ' + s.name + ': not wider than the phone', r.wide);
      if (SHOTS && /open round|handicap rules|buy-in|classic create|gps: wind/.test(s.name)) { try { await page.screenshot({ path: path.join(SHOTS, 'look03_tick_' + s.name.replace(/[^a-z0-9]+/gi, '_') + '_390.png') }); } catch (e) {} }
      if (/handicap rules/.test(s.name) && /tourney/.test(s.name)) { const tk = await page.evaluate(() => { const l = [...document.querySelectorAll('label')].find(x => /No strokes given on par 3s/.test(x.textContent) && x.getClientRects().length); if (!l) return null; const i = l.querySelector('input'); const a = i.checked; const r = l.getBoundingClientRect(); l.scrollIntoView({ block: 'center' }); const q = l.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + 3); if (e) e.click(); const b2 = i.checked; if (i.checked !== a) i.click(); return { a, b: b2 }; });
        ok(!!tk && tk.a !== tk.b, 'R3 a tap near the top edge of the row still ticks the box', tk); }
      try { await page.evaluate('(' + BASE.RESET.toString() + ')()'); } catch (e) {}
    }
    // two places the surface list does not reach by itself: the GPS wind sheet's row, and New round > Handicaps (inside a closed card)
    if (!only) { try { if (page) await page.context().close(); } catch (e) {} if (!b.isConnected()) b = await L.launch(); page = await L.newPage(b, base, L.VIEWPORTS.main, {}); await L.boot(page, base);
      const box = `const box = id => { document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')); const i = document.getElementById(id), l = i && i.closest('label'); if (!l) return null; for (let x = l.parentElement; x && x !== document.body; x = x.parentElement) { if (getComputedStyle(x).display === 'none') x.style.display = 'block'; if (x.tagName === 'DETAILS') x.open = true; }
        l.scrollIntoView({ block: 'center' }); const r = l.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { h: Math.round(r.height), hit: !!e && (l.contains(e) || e === l), text: l.textContent.replace(/\\s+/g, ' ').trim().slice(0, 40), wide: document.documentElement.scrollWidth - innerWidth }; };`;
      const hc = await page.evaluate('(async () => {' + PRE + box + ' await newRound(); await W(400); return ["hcp-no-handicaps", "hcp-no-par3-strokes", "hcp-max-one-stroke"].map(box); })()').catch(e => [String(e)]);
      hc.forEach((x, i) => { ok(!!x && x.h >= 44, 'R1 New round > Handicaps row ' + (i + 1) + ' is at least 44 px tall', x); if (x && x.text) { texts.push(x.text); rowsSeen++; } });
      if (SHOTS) { try { await page.screenshot({ path: path.join(SHOTS, 'look03_tick_new_round_handicaps_390.png') }); } catch (e) {} }
      const wd = await page.evaluate('(async () => {' + PRE + box + ' await gps(); tap("#gps-wind-main"); await W(900); { const gl = document.getElementById("gps-loading"); if (gl) gl.classList.remove("show"); } await W(200); return box("wind-motion-toggle"); })()').catch(e => String(e));
      ok(!!wd && wd.h >= 44 && wd.hit, 'R1 GPS wind "Show wind drifting on the map" row is at least 44 px tall and can be hit', wd); if (wd && wd.text) { texts.push(wd.text); rowsSeen++; } ok(!!wd && wd.wide <= 1, 'R3 GPS wind sheet: not wider than the phone', wd && wd.wide);
      if (SHOTS) { try { await page.screenshot({ path: path.join(SHOTS, 'look03_tick_gps_wind_390.png') }); } catch (e) {} } }
    if (!only) { NAMED.forEach(re => ok(texts.some(t => re.test(t)), 'R2 the row "' + re.source + '" was measured')); ok(rowsSeen >= 40, 'R2 at least 40 tick-box rows were measured', rowsSeen); }
    if (page) ok(!page.__errs.length, 'no page errors', page.__errs.slice(0, 3));
  } finally { try { await b.close(); } catch (e) {} srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_tick_rows_44 on ' + path.basename(FILE) + ', ' + rowsSeen + ' rows)' : 'All ' + n + ' checks passed  (qa_v2446_look_tick_rows_44 on ' + path.basename(FILE) + ', ' + rowsSeen + ' rows)');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
