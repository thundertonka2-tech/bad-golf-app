// qa/qa_v2446_look_roster_cleanup_tiles.js -- v2446 look (Tyler 12/28): Friends > Clean up roster has the tile look and player bubbles.
// Made-up roster (nobody real), fake Supabase, nothing live.
//   B1  every player in a suggested merge is a bubble + name + handicap / rounds line; the roster list rows are bubbles too
//   B2  players read A to Z, in a suggestion and in the roster list
//   B3  the suggested keeper (most rounds) is still pre-picked; the picked row shows a tick and a "Keep" pill, and they move with the pick
//   B4  the count, each suggestion and the roster list are tiles (border + 14 px corners); rows and Skip / Merge are at least 44 px tall
//   B5  Merge merges INTO the picked player (same call as before); Skip only takes the tile away
//   B6  nothing is wider than the phone at 390 and 320, a very long name is cut with dots, no leading emoji on the roster list title
//   node qa/qa_v2446_look_roster_cleanup_tiles.js golf-app.html [--shots=dir]
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const L = require('./look_lib.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
const SEED = `(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); const H = k => Array.from({ length: k }, (_, i) => ({ date: '2026-0' + (1 + i % 8) + '-10', score: 84 + i }));
  const R = [{ firstName: 'Zed', lastName: 'Bunker', hcp: 12, scoreHistory: H(3), lastUsed: 1790000000000 }, { firstName: 'Casey', lastName: '', hcp: 9, scoreHistory: H(1), lastUsed: 1780000000000 },
    { firstName: 'Casey', lastName: 'Fairway', hcp: 8, scoreHistory: H(6), lastUsed: 1795000000000 }, { firstName: 'Al', lastName: 'Greenside', hcp: 20, scoreHistory: H(2), lastUsed: 1770000000000 },
    { firstName: 'Maximilian-Bartholomew', lastName: 'Featherstonehaugh-Wolstenholme', hcp: 15, scoreHistory: H(4), lastUsed: 1760000000000 }];
  window.__qaMerge = []; getPlayerRoster = async () => R.slice(); mergeRosterPlayers = async (w, l) => { window.__qaMerge.push({ w, l }); return false; };
  switchTab('crew'); await W8(600); await openRosterCleanup(); await W8(700); return true; })()`;
const LOOK = () => { const m = document.getElementById('cleanup-modal'), c = document.getElementById('cleanup-content'); if (!m || !m.classList.contains('show')) return null;
  const box = e => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), l: r.left, r: r.right }; };
  const tile = e => { const cs = getComputedStyle(e); return { rad: parseFloat(cs.borderTopLeftRadius), bw: parseFloat(cs.borderTopWidth), h: Math.round(e.getBoundingClientRect().height) }; };
  const row = r => { const av = r.querySelector('.bg-ss-av'), nm = r.querySelector('.bg-rcu-n > span'), meta = r.querySelector('.bg-rcu-m'), inp = r.querySelector('input[type=radio]'), keep = r.querySelector('.bg-rcu-keep'), ck = r.querySelector('.bg-rcu-ck');
    return { av: av ? box(av) : null, avRound: av ? getComputedStyle(av).borderRadius : '', name: nm ? nm.textContent.trim() : '', nameBox: nm ? box(nm) : null, cut: nm ? nm.scrollWidth > nm.clientWidth : false, meta: meta ? meta.textContent.replace(/\s+/g, ' ').trim() : '', box: box(r),
      checked: inp ? inp.checked : null, keep: keep ? getComputedStyle(keep).display !== 'none' : null, tick: ck ? getComputedStyle(ck, '::after').content : null, key: inp ? inp.value : '' }; };
  const sug = [...c.querySelectorAll('.card[data-sug-idx]')].map(t => ({ tile: tile(t), why: (t.querySelector('.bg-rcu-why') || {}).textContent || '', rows: [...t.querySelectorAll('label.cleanup-row')].map(row), btns: [...t.querySelectorAll('button[data-action]')].map(b => Object.assign({ t: b.textContent.trim(), a: b.dataset.action }, box(b))) }));
  const det = c.querySelector('details'); const stat = c.querySelector('.bg-rcu-stat');
  return { sug, stat: stat ? Object.assign({ text: stat.textContent.replace(/\s+/g, ' ').trim() }, tile(stat)) : null, det: det ? Object.assign({ sum: det.querySelector('summary').textContent.trim(), sumH: Math.round(det.querySelector('summary').getBoundingClientRect().height) }, tile(det)) : null,
    list: det ? [...det.querySelectorAll('.bg-rcu-row')].map(row) : [], wide: document.documentElement.scrollWidth - innerWidth, inner: c.scrollWidth - c.clientWidth, vw: innerWidth }; };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const { srv, base } = await L.startServer(FILE);
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    for (const m of [{ w: 390, dark: false }, { w: 320, dark: true }]) {
      const tag = m.w + (m.dark ? ' dark: ' : ' light: '); const p = await L.newPage(b, base, { width: m.w, height: 844, dark: m.dark }); await L.boot(p, base); await p.evaluate(SEED);
      let t = await p.evaluate(LOOK); ok(!!t, tag + 'the clean-up sheet opens'); if (!t) { await p.context().close(); continue; }
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'look04_roster_cleanup_' + m.w + (m.dark ? '_dark' : '') + '.png') });
      ok(t.sug.length === 1, tag + 'one suggested merge for the made-up roster (Casey + Casey Fairway)', t.sug.length); const s = t.sug[0] || { rows: [], btns: [], tile: {} };
      // B1
      ok(s.rows.length === 2 && s.rows.every(r => r.av && r.av.w >= 24 && r.av.w === r.av.h && /50%|999/.test(r.avRound)), tag + 'B1 every player in the suggestion is a round bubble', s.rows.map(r => [r.av, r.avRound]));
      ok(s.rows.every(r => r.av && r.nameBox && r.av.r <= r.nameBox.l + 1), tag + 'B1 the bubble sits in front of the name', s.rows.map(r => [r.av && r.av.r, r.nameBox && r.nameBox.l]));
      ok(s.rows.every(r => /^HCP \d+ · \d+ rounds? · last used /.test(r.meta)), tag + 'B1 handicap / rounds / last used line under the name', s.rows.map(r => r.meta));
      ok(t.list.length === 5 && t.list.every(r => r.av && r.av.w >= 24), tag + 'B1 the roster list has a bubble per player', t.list.length);
      // B2
      ok(s.rows.map(r => r.name).join('|') === 'Casey|Casey Fairway', tag + 'B2 the suggestion reads A to Z', s.rows.map(r => r.name));
      const ln = t.list.map(r => r.name); ok(ln.join('|') === ln.slice().sort((a, c) => a.localeCompare(c, undefined, { sensitivity: 'base' })).join('|') && ln[0] === 'Al Greenside', tag + 'B2 the roster list reads A to Z', ln);
      // B3
      ok(s.rows[1] && s.rows[1].checked === true && s.rows[0].checked === false, tag + 'B3 the suggested keeper (most rounds) is pre-picked', s.rows.map(r => r.checked));
      ok(s.rows[1] && s.rows[1].keep === true && s.rows[0].keep === false, tag + 'B3 only the picked row shows the Keep pill', s.rows.map(r => r.keep));
      ok(s.rows[1] && /✓|2713/.test(String(s.rows[1].tick)) && !/✓/.test(String(s.rows[0].tick)), tag + 'B3 only the picked row shows the tick', s.rows.map(r => r.tick));
      // B4
      ok(s.tile.rad === 14 && s.tile.bw >= 1, tag + 'B4 a suggestion is a tile (border, 14 px corners)', s.tile); ok(!!t.stat && t.stat.rad === 14 && t.stat.bw >= 1 && /^5 players in roster/.test(t.stat.text), tag + 'B4 the count is a tile', t.stat);
      ok(!!t.det && t.det.rad === 14 && t.det.bw >= 1, tag + 'B4 the roster list is a tile', t.det); ok(s.rows.every(r => r.box.h >= 44), tag + 'B4 rows are at least 44 px tall', s.rows.map(r => r.box.h));
      ok(s.btns.length === 2 && s.btns.every(x => x.h >= 44), tag + 'B4 Skip / Merge into keeper are at least 44 px tall', s.btns); ok(!!t.det && t.det.sumH >= 44, tag + 'B4 the roster list title is a 44 px tap target', t.det && t.det.sumH);
      // B6
      ok(t.wide <= 1 && t.inner <= 1, tag + 'B6 nothing is wider than the phone', { wide: t.wide, inner: t.inner }); ok(s.rows.concat(t.list).every(r => r.box.r <= t.vw + 1 && r.box.l >= -1), tag + 'B6 every row is inside the screen');
      ok(!!t.det && /^Roster contents \(5\)$/.test(t.det.sum), tag + 'B6 the roster list title has no emoji and no help text', t.det && t.det.sum);
      await p.evaluate(() => { const d = document.querySelector('#cleanup-content details'); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }); await p.waitForTimeout(250); const t2 = await p.evaluate(LOOK); const long = t2.list.find(r => /^Maximilian/.test(r.name));
      ok(!!long && long.cut && long.box.r <= t2.vw + 1 && t2.wide <= 1 && t2.inner <= 1, tag + 'B6 a very long name is cut with dots, not pushed off the screen', long && { cut: long.cut, r: long.box.r, wide: t2.wide });
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'look04_roster_cleanup_list_' + m.w + (m.dark ? '_dark' : '') + '.png') });
      // B3 (the pick moves) + B5
      await p.evaluate(() => { const c = document.getElementById('cleanup-content'); c.scrollTop = 0; c.querySelector('label.cleanup-row').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(150);
      const pt = await p.evaluate(() => { const r = document.querySelector('#cleanup-content label.cleanup-row').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(200);
      t = await p.evaluate(LOOK); const r2 = (t.sug[0] || { rows: [{}, {}] }).rows; ok(r2[0].checked && r2[0].keep && !r2[1].keep && /✓|2713/.test(String(r2[0].tick)), tag + 'B3 a tap on the other row moves the tick and the Keep pill', r2.map(r => [r.checked, r.keep, r.tick]));
      await p.evaluate(() => { const k = document.querySelector('#cleanup-content button[data-action="merge"]'); if (k) k.click(); }); await p.waitForTimeout(300); const mg = await p.evaluate(() => window.__qaMerge);
      ok(mg.length === 1 && !!r2[0].key && mg[0].w === r2[0].key && mg[0].l.length === 1 && mg[0].l[0] === r2[1].key, tag + 'B5 Merge merges into the picked player', mg);
      await p.evaluate(() => { const k = document.querySelector('#cleanup-content button[data-action="skip"]'); if (k) k.click(); }); await p.waitForTimeout(200); const after = await p.evaluate(() => ({ cards: document.querySelectorAll('#cleanup-content .card[data-sug-idx]').length, merges: window.__qaMerge.length }));
      ok(after.cards === 0 && after.merges === 1, tag + 'B5 Skip only takes the tile away', after);
      ok(!p.__errs.length, tag + 'no page errors', p.__errs.slice(0, 3)); await p.context().close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_roster_cleanup_tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_roster_cleanup_tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
