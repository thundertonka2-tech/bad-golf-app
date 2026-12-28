// qa/qa_v2446_look_league_carts_tiles.js -- v2446 look (Tyler 12/28): League > Configure carts has the tile look and player bubbles.
// Fake Supabase (nothing live); the extra league members added here are made up.
//   K1  every fixture (team week) and every group (field week) is a tile: border + 14 px corners
//   K2  every player row is a bubble, then the name (+ handicap); rows are at least 44 px tall
//   K3  the players of a cart read A to Z
//   K4  the scorekeeper's row says "Scorekeeper" (a word, not the red dot alone); nobody else's does
//   K5  the scorekeeper dot is still there for every player, 20 px, a direct child of its row (its 44 px tap area is in qa_v2443_screens_league_cart_tap)
//   K6  a fixture's two sides each keep picture + name together on one line, also with a very long name
//   K7  nothing is wider than the phone at 390 and 320; the move-to-group picker and the tee time box stay inside the tile
//   node qa/qa_v2446_look_league_carts_tiles.js golf-app.html [--shots=dir]
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const L = require('./look_lib.js');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const fails = []; let n = 0; const ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
const W8 = 'const W8 = ms => new Promise(r => setTimeout(r, ms));';
const OPEN = mode => `(async () => { ${W8} const DB = window.__fakeDB; const wk = DB.league_weeks.find(w => w.id === 'lw2');
  if (!DB.league_members.find(m => m.id === 'lmx')) { const b = DB.league_members[0];
    DB.league_members.push(Object.assign({}, b, { id: 'lmx', user_id: null, display_name: 'Al Greenside', display_name_norm: 'al greenside', role: 'player' }));
    DB.league_members.push(Object.assign({}, b, { id: 'lmy', user_id: null, display_name: 'Maximilian-Bartholomew Featherstonehaugh', display_name_norm: 'maximilian-bartholomew featherstonehaugh', role: 'player' })); }
  DB.league_handicaps = DB.league_members.map((m, i) => ({ member_id: m.id, season_id: 'ls1', week_number: 2, effective: 4 + i * 3 }));
  if (${JSON.stringify(mode)} === 'field') { DB.league_matchups = []; wk.format_config = { group_codes: [{ g: 1, mids: ['lm3', 'lmy', 'lm0'], code: null, tee: '5:30 PM', captain: 'lm0' }, { g: 2, mids: ['lm2', 'lm1', 'lmx'], code: null, tee: '5:39 PM', captain: null }] }; }
  else { DB.league_matchups = [{ id: 'mu1', week_id: 'lw2', kind: 'match', a_entrant_id: 'lmy', b_entrant_id: 'lm1' }, { id: 'mu2', week_id: 'lw2', kind: 'match', a_entrant_id: 'lm2', b_entrant_id: 'lmx' }]; wk.format_config = { fixture_meta: { mu1: { captain: 'lm1', tee: '5:30 PM' } } }; }
  const old = document.getElementById('lg-carts-modal'); if (old) old.remove(); switchTab('league'); await W8(700); await lgOpenCarts('ls1', 'lw2', {}); await W8(1200);
  document.querySelectorAll('#incoming-invite-modal.show,#friend-request-modal.show').forEach(m => m.classList.remove('show')); return true; })()`;
const LOOK = () => { const body = document.getElementById('lg-carts-body'); if (!body) return null; const B = e => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const modal = body.closest('.modal'), mb = B(modal);
  const tiles = [...body.querySelectorAll('.lgc-grp')].map(t => { const cs = getComputedStyle(t), tb = B(t); const head = t.querySelector('.lgc-gh'), time = t.querySelector('.bg-tt, .bg-tt-ro');
    return { rad: parseFloat(cs.borderTopLeftRadius), bw: parseFloat(cs.borderTopWidth), box: tb, title: head ? head.querySelector('.lgc-gt').textContent.replace(/\s+/g, ' ').trim() : '', timeIn: time ? B(time).r <= tb.r + 1 && B(time).l >= tb.l - 1 : null,
      sides: [...t.querySelectorAll('.lgc-side')].map(s => { const av = s.querySelector('.bg-ss-av'); const sb = B(s); return { box: sb, av: av ? B(av) : null, text: s.textContent.trim(), cut: s.scrollWidth > s.clientWidth, inTile: sb.r <= tb.r + 1 }; }),
      rows: [...t.querySelectorAll('.lgc-row')].map(r => { const av = r.querySelector('.bg-ss-av'), nm = r.querySelector('.lgc-n'), dot = r.querySelector('.lg-cart-cap'), k = r.querySelector('.lgc-k'), mv = r.querySelector('.lg-cart-move'); const rb = B(r);
        return { box: rb, av: av ? B(av) : null, round: av ? getComputedStyle(av).borderRadius : '', name: nm ? nm.textContent.replace(/\s+/g, ' ').trim() : '', nameBox: nm ? B(nm) : null, cut: nm ? nm.scrollWidth > nm.clientWidth + 1 : null, dot: dot ? B(dot) : null, dotChild: dot ? dot.parentElement === r : null, dotOn: dot ? dot.dataset.on === '1' : null,
          keeper: k ? k.textContent.trim() : '', move: mv ? B(mv) : null, inTile: rb.r <= tb.r + 1 && rb.l >= tb.l - 1 }; }) }; });
  return { tiles, wide: document.documentElement.scrollWidth - innerWidth, inner: modal.scrollWidth - modal.clientWidth, vw: innerWidth, title: (body.querySelector('h2') || {}).textContent || '', modal: mb }; };
const first = s => s.replace(/\s*\(.*$/, '');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const { srv, base } = await L.startServer(FILE);
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    for (const m of [{ w: 390, dark: false }, { w: 320, dark: true }]) {
      const p = await L.newPage(b, base, { width: m.w, height: 844, dark: m.dark }); await L.boot(p, base);
      for (const mode of ['team', 'field']) { const tag = m.w + (m.dark ? ' dark ' : ' light ') + mode + ' week: ';
        await p.evaluate(OPEN(mode)); await p.waitForSelector('#lg-carts-body .lg-cart-cap', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(400); const t = await p.evaluate(LOOK);
        ok(!!t && /Configure carts/.test(t.title), tag + 'the carts sheet opens', t && t.title); if (!t) continue;
        if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'look05_league_carts_' + mode + '_' + m.w + (m.dark ? '_dark' : '') + '.png') });
        const rows = t.tiles.reduce((a, x) => a.concat(x.rows), []);
        ok(t.tiles.length === 2 && t.tiles.every(x => x.rad === 14 && x.bw >= 1), tag + 'K1 two carts, each a tile (border, 14 px corners)', t.tiles.map(x => [x.rad, x.bw]));
        ok(rows.length === 6 - (mode === 'team' ? 2 : 0) && rows.every(r => r.av && r.av.w >= 24 && r.av.w === r.av.h && /50%|999/.test(r.round)), tag + 'K2 every player row has a round bubble', rows.map(r => r.av));
        ok(rows.every(r => r.av && r.nameBox && r.av.r <= r.nameBox.l + 1 && r.name), tag + 'K2 the bubble sits in front of the name', rows.map(r => r.name)); ok(rows.every(r => r.box.h >= 44), tag + 'K2 rows are at least 44 px tall', rows.map(r => r.box.h));
        ok(rows.every(r => /\(\d+\)$/.test(r.name)), tag + 'K2 the handicap is still beside the name', rows.map(r => r.name));
        ok(rows.filter(r => !/^Maximilian/.test(r.name)).every(r => r.cut === false), tag + 'K2 an ordinary name and its handicap are not cut short', rows.map(r => [r.name, r.cut]));
        t.tiles.forEach((x, i) => { const nm = x.rows.map(r => first(r.name)); ok(nm.join('|') === nm.slice().sort((a, c) => a.localeCompare(c, undefined, { sensitivity: 'base' })).join('|') && nm.length >= 2, tag + 'K3 cart ' + (i + 1) + ' reads A to Z', nm); });
        const keep = rows.filter(r => r.keeper); ok(keep.length === 1 && keep[0].keeper.toLowerCase() === 'scorekeeper' && keep[0].dotOn === true && /^(IDrive|Kevin)/.test(keep[0].name), tag + 'K4 only the scorekeeper\'s row says Scorekeeper', keep.map(r => [r.name, r.keeper, r.dotOn]));
        ok(rows.every(r => r.dot && r.dot.w === 20 && r.dot.h === 20 && r.dotChild), tag + 'K5 every player keeps the 20 px scorekeeper dot, a direct child of the row', rows.map(r => [r.dot, r.dotChild]));
        if (mode === 'team') { const sides = t.tiles.reduce((a, x) => a.concat(x.sides), []);
          ok(sides.length === 4 && sides.every(s => s.av && s.box.h <= 34 && s.av.l >= s.box.l - 1 && s.av.r <= s.box.r + 1 && s.av.t >= s.box.t - 2 && s.av.b <= s.box.b + 2), tag + 'K6 each side keeps its picture and name together on one line', sides.map(s => [s.text.slice(0, 12), s.box, s.av]));
          const long = sides.find(s => /^Maximilian/.test(s.text)); ok(!!long && long.inTile && (m.w > 360 || long.cut), tag + 'K6 a very long name stays in the tile (cut with dots when it has to be)', long); }
        else { ok(rows.every(r => r.move && r.move.r <= r.box.r + 1 && r.move.l >= r.box.l - 1 && r.move.h >= 30 && r.move.w >= 100), tag + 'K7 the move-to-group picker stays inside its row and is wide enough to read', rows.map(r => r.move)); ok(t.tiles.every(x => /^Group \d/.test(x.title)), tag + 'K1 the tile title is the group', t.tiles.map(x => x.title)); }
        ok(t.tiles.every(x => x.timeIn === true), tag + 'K7 the tee time box stays inside the tile', t.tiles.map(x => x.timeIn)); ok(rows.every(r => r.inTile), tag + 'K7 every row is inside its tile');
        ok(t.wide <= 1 && t.inner <= 1, tag + 'K7 nothing is wider than the phone', { wide: t.wide, inner: t.inner });
      }
      ok(!p.__errs.length, m.w + ': no page errors', p.__errs.slice(0, 3)); await p.context().close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_look_league_carts_tiles on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_look_league_carts_tiles on ' + path.basename(FILE) + ')');
  fails.forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + (e && e.stack || e)); process.exit(1); });
