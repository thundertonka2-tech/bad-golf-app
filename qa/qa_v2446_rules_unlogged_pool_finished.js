// qa/qa_v2446_rules_unlogged_pool_finished.js -- v2446 (Tyler 12/28, wording): a Long Drive / Long Putt / Closest to the Pin pool that
// nobody logged reads "Nobody logged — no units" once the round is FINISHED (it used to read "No units yet" / "Not logged yet", as if
// something were still coming). While the round is live it reads exactly as before. A logged pool, and every other game, are untouched;
// no units move. The three new lines are in all four other languages.
//   node qa/qa_v2446_rules_unlogged_pool_finished.js golf-app.html
'use strict';
const path = require('path'), vm = require('vm'), fs = require('fs'); const FILE = path.resolve(process.argv[2] || 'golf-app.html');
const { loadApp } = require(path.join(__dirname, 'app.js')); const LIB = require('./qa_v2179_games_lib.js');
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {}; const app = loadApp(FILE);
vm.runInContext('console.warn = () => {}; var __G = (' + LIB.toString() + ')();', app.ctx);
function T() {
  const out = {}; const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const tiles = g => { const m = bgGtModel(g), all = m.concat(bgGtUnitTiles(g, m)); return all.map(t => ({ key: t.key, name: t.name, grp: !!t.grp, pill: t.pill, rows: (t.rows || []).map(r => r.t === 'html' ? strip(r.html) : (r.t === 'ctp' ? 'CTP ' + strip(bgGtCtpHtml(g, r, {})) : (r.t || '') + ':' + strip(r.html || r.text || r.label || ''))) })); };
  const mk = (fin, n) => { const g = __G.mk({ n: n || 4, holes: 18, finished: fin, seed: 8 }); g.__C = __G.cat(g); g.ctpData = {}; g.longPuttData = {}; g.longDriveData = {}; return g; };
  for (const fin of [true, false]) { const tag = fin ? 'fin' : 'live';
    { const g = mk(fin); g.games = { longDrive: g.__C.longDrive, longPutt: g.__C.longPutt }; delete g.__C; out[tag + 'Pools'] = tiles(g); out[tag + 'PoolsMoney'] = computeAllGameMoney(g).combined; }
    { const g = mk(fin), c = Object.assign({}, g.__C.ctp, { holes: [4, 8, 12] }); g.games = { ctp: c }; delete g.__C; g.ctpData = { 4: { pid: 'P1', ft: 6, in: 2 }, 8: { none: true } }; out[tag + 'Ctp'] = tiles(g); out[tag + 'CtpMoney'] = computeAllGameMoney(g).combined;
      out[tag + 'CtpLine'] = strip(bgGtCtpHtml(g, { hole: 12, w: [] }, {})); out[tag + 'CtpNone'] = strip(bgGtCtpHtml(g, { hole: 8, w: [], none: true }, {})); }
    { const g = mk(fin), c = Object.assign({}, g.__C.ctp, { holes: [4, 8], mode: 'pool' }); g.games = { ctp: c }; delete g.__C; out[tag + 'CtpPool'] = tiles(g); }
    { const g = mk(fin); g.games = { longDrive: g.__C.longDrive, skins: g.__C.skins, birdiePool: g.__C.birdiePool }; const C = g.__C; delete g.__C; g.longDriveData = { pid: 'P2', yards: 280, winner: 'P2', hole: C.longDrive.hole }; out[tag + 'Other'] = tiles(g); }
  }
  // a tourney round: the cart is finished but the field may not be -> the cart's tiles wait; the field hole says so only once the day is in
  { const g = mk(true); g.games = { longDrive: g.__C.longDrive }; delete g.__C; g.t2 = { tournamentId: 'qa-t', day: 1 }; out.evPools = tiles(g); out.evLine = strip(bgGtCtpHtml(g, { hole: 12, w: [] }, {})); out.evLineOpen = strip(bgGtCtpHtml(g, { hole: 12, w: [], fin: false }, {})); out.evLineIn = strip(bgGtCtpHtml(g, { hole: 12, w: [], fin: true }, {})); out.over = typeof bgLoggingOver === 'function' ? [bgLoggingOver(g), bgLoggingOver(mk(true)), bgLoggingOver(mk(false)), bgLoggingOver(null)] : null; }
  // v2446 patch 09 (Tyler 12/28, answer 3): in a tourney a pool that is the CART'S OWN is closed when the cart finishes; the field's pools wait for the field
  { const T2 = extra => Object.assign({ tournamentId: 'qa-t', day: 1 }, extra || {}); out.cart = {};
    for (const fin of [true, false]) { const tag = fin ? 'fin' : 'live';
      { const g = mk(fin); g.games = {}; g.groupGames = { longDrive: g.__C.longDrive, longPutt: g.__C.longPutt }; delete g.__C; g.t2 = T2(); out.cart[tag + 'Grp'] = tiles(g).filter(t => t.grp !== false && /Long (Drive|Putt)/.test(t.name)); }
      { const g = mk(fin); g.games = { longPutt: g.__C.longPutt }; delete g.__C; g.t2 = T2(); out.cart[tag + 'Own'] = tiles(g); }
      { const g = mk(fin); g.games = { longPutt: Object.assign({}, g.__C.longPutt, { fieldOnly: true }) }; delete g.__C; g.t2 = T2(); out.cart[tag + 'Field'] = tiles(g); }
      { const g = mk(fin); g.games = { longPutt: g.__C.longPutt }; delete g.__C; g.t2 = T2({ dayGameKeys: ['longPutt'] }); out.cart[tag + 'Day'] = tiles(g); }
      { const g = mk(fin), c = Object.assign({}, g.__C.ctp, { holes: [4, 12] }); delete g.__C; const line = (games, t2x, row) => { const h = JSON.parse(JSON.stringify(g)); h.games = games; h.t2 = T2(t2x); return strip(bgGtCtpHtml(h, Object.assign({ hole: 12, w: [] }, row || {}), {})); };
        out.cart[tag + 'Ctp'] = { own: line({ ctp: c }), field: line({ ctp: Object.assign({}, c, { fieldOnly: true }) }), day: line({ ctp: c }, { dayGameKeys: ['ctp'] }), none: line({}), fieldOpen: line({ ctp: c }, null, { fin: false }), fieldIn: line({ ctp: Object.assign({}, c, { fieldOnly: true }) }, null, { fin: true }) }; } }
    const g = mk(true), C = g.__C; delete g.__C; const P = typeof bgPoolLoggingOver === 'function' ? bgPoolLoggingOver : null, ev = (games, t2x, fin) => { const h = JSON.parse(JSON.stringify(g)); h.games = games; h.t2 = T2(t2x); if (!fin) delete h.finishedAt; return h; };
    out.cart.rule = P ? [P(ev({ longPutt: C.longPutt }, null, true), 'longPutt', false), P(ev({ longPutt: C.longPutt }, null, false), 'longPutt', false), P(ev({}, null, true), 'longPutt', true), P(ev({}, null, false), 'longPutt', true), P(ev({}, null, true), 'longPutt', false),
      P(ev({ longDrive: C.longDrive }, null, true), 'longDrive', false), P(ev({ longDrive: C.longDrive }, null, true), 'longDrive', true), P(ev({ ctp: Object.assign({}, C.ctp, { fieldOnly: true }) }, null, true), 'ctp', false), P(ev({ ctp: C.ctp }, { dayGameKeys: ['ctp'] }, true), 'ctp', false), P(g, 'longDrive', false), P(null, 'ctp', false)] : null; }
  return JSON.stringify(out);
}
const R = JSON.parse(vm.runInContext('(' + T.toString() + ')()', app.ctx)); console.warn = _w; console.error = _e;
let n = 0; const fails = [], ok = (c, m, d) => { n++; if (!c) fails.push(m + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
const DONE = 'Nobody logged — no units', J = JSON.stringify;
for (const nm of ['Long Drive Pool', 'Long Putt Pool']) {
  const f = (R.finPools || []).find(t => t.name === nm), l = (R.livePools || []).find(t => t.name === nm);
  ok(f && f.pill === 'Nobody logged' && J(f.rows) === J([DONE]), 'finished round, ' + nm + ' nobody logged: the tile reads "Nobody logged" / "' + DONE + '"', f);
  ok(f && !/yet/i.test(J(f)), 'finished round, ' + nm + ': nothing says "yet"', f);
  ok(l && l.pill === 'No units yet' && J(l.rows) === J(['No units yet.']), 'live round, ' + nm + ': reads as before ("No units yet.")', l);
}
ok(Object.values(R.finPoolsMoney).every(v => v === 0) && J(R.finPoolsMoney) === J(R.livePoolsMoney), 'an unlogged pool moves no units, finished or live', R.finPoolsMoney);
ok(R.finCtpLine === '12 ' + DONE || R.finCtpLine.replace(/^\S+\s/, '') === DONE, 'finished round, a Closest to the Pin hole nobody logged: "' + DONE + '"', R.finCtpLine);
ok(/Not logged yet$/.test(R.liveCtpLine) && !/Nobody logged/.test(R.liveCtpLine), 'live round, the same hole: "Not logged yet"', R.liveCtpLine);
ok(/Nobody on the green$/.test(R.finCtpNone) && /Nobody on the green$/.test(R.liveCtpNone), 'a hole answered "Nobody on the green" still says so, finished or live', [R.finCtpNone, R.liveCtpNone]);
{ const f = J(R.finCtp), l = J(R.liveCtp); if (R.finCtp.some(t => /Closest/.test(t.name))) { ok(f.indexOf(DONE) > 0 && !/Not logged yet/.test(f), 'finished round, the Closest to the Pin tile with one hole unlogged carries the new line', R.finCtp); ok(/Not logged yet/.test(l) && !/Nobody logged/.test(l), 'live round, the same tile reads as before', R.liveCtp); }
}
if (process.argv.includes('--verbose')) console.log(JSON.stringify(R, null, 1).slice(0, 6000));
ok(!/No units yet|Not logged yet/.test(J(R.finCtpPool)), 'finished round, a Closest to the Pin POOL nobody logged: nothing says "yet"', R.finCtpPool);
{ const f = J(R.finOther); ok(!/Nobody logged/.test(f), 'a logged Long Drive pool and other games on a finished round never read "Nobody logged"', R.finOther); }
{ const e = (R.evPools || []).find(t => t.name === 'Long Drive Pool'); ok(e && e.pill === 'No units yet', 'a tourney round (the field may still be playing): the cart tile keeps "No units yet"', e);
  ok(/Not logged yet$/.test(R.evLine) && /Not logged yet$/.test(R.evLineOpen), 'a tourney hole while groups are still out: "Not logged yet"', [R.evLine, R.evLineOpen]); ok(R.evLineIn.indexOf(DONE) > 0, 'the field\'s hole once every group is in: "' + DONE + '"', R.evLineIn);
  ok(J(R.over) === J([false, true, false, false]), 'when logging is over: a finished ordinary round only', R.over);
  const src = fs.readFileSync(FILE, 'utf8'); ok(src.indexOf("T.rows.push({ t: 'ctp', hole: hn, w: [], fin: done });") > 0, 'the field Closest to the Pin tile passes "every group is in" to its unlogged holes'); }
{ const K = R.cart || {}, pill = (L, re) => (L || []).filter(t => re.test(t.name)).map(t => [t.pill, t.rows.join('|')]), LP = /Long Putt/, ANY = /Long (Drive|Putt)/;
  ok(J(pill(K.finGrp, ANY)) === J([['Nobody logged', DONE], ['Nobody logged', DONE]]), '09 tourney, cart finished, "Your group\'s games" Long Drive + Long Putt nobody logged: "Nobody logged" / "' + DONE + '"', K.finGrp);
  ok(J(pill(K.liveGrp, ANY)) === J([['No units yet', 'No units yet.'], ['No units yet', 'No units yet.']]), '09 the same while the cart is still playing: "No units yet."', K.liveGrp);
  ok(J(pill(K.finOwn, LP)) === J([['Nobody logged', DONE]]), '09 tourney, cart finished, the cart\'s own Long Putt pool on its card: "' + DONE + '"', K.finOwn);
  ok(J(pill(K.liveOwn, LP)) === J([['No units yet', 'No units yet.']]), '09 the same, cart still playing: "No units yet."', K.liveOwn);
  ok(!/Nobody logged/.test(J(K.finField)) && !/Nobody logged/.test(J(K.finDay)), '09 a FIELD pool (fieldOnly, or one of the day\'s games) on a finished cart never reads "Nobody logged" -- the field may still be out', [K.finField, K.finDay]);
  const c = K.finCtp || {}, l = K.liveCtp || {};
  ok(c.own && c.own.indexOf(DONE) > 0, '09 tourney, cart finished, the cart\'s own Closest to the Pin hole nobody logged: "' + DONE + '"', c.own);
  ok(/Not logged yet$/.test(c.field) && /Not logged yet$/.test(c.day) && /Not logged yet$/.test(c.none) && /Not logged yet$/.test(c.fieldOpen), '09 the field\'s hole (fieldOnly / a day game / groups still out) keeps "Not logged yet"', c);
  ok(c.fieldIn && c.fieldIn.indexOf(DONE) > 0, '09 the field\'s hole once every group is in: "' + DONE + '" (as before)', c.fieldIn);
  ok(/Not logged yet$/.test(l.own) && /Not logged yet$/.test(l.field), '09 cart still playing: "Not logged yet"', l);
  ok(J(K.rule) === J([true, false, true, false, false, false, true, false, false, true, false]), '09 the rule: own pool closes with the cart; group games close with the cart; Long Drive on a tourney card, fieldOnly and day games wait; an ordinary finished round is closed', K.rule); }
// the Standard (list) view of the same hole, and the dictionaries
{ const src = fs.readFileSync(FILE, 'utf8'); ok(src.indexOf('else if (bgPoolLoggingOver(g, \'ctp\', false)) div.innerHTML += `<div class="sub" data-ctp="${_cj}" style="color:var(--text-muted)">H${h} — nobody logged, no units</div>`;') > 0 && src.indexOf('H${h} — not logged yet</div>`;') > 0, 'the Standard list: a finished round reads "H4 — nobody logged, no units", a live one "H4 — not logged yet"'); }
for (const lang of ['es', 'ko', 'ja', 'zh']) { let d = {}; try { d = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'i18n', lang + '.json'), 'utf8')); } catch (e) {}
  const all = J(d); ['Nobody logged', DONE].forEach(s => { const v = (d.x || {})[s]; ok(typeof v === 'string' && v !== s && v.length > 1, lang + ': "' + s + '" is translated', v); }); ok(all.indexOf('nobody logged, no units') > 0, lang + ': the Standard list line is translated'); }
console.log(fails.length ? fails.length + ' FAILED, ' + (n - fails.length) + ' passed  (qa_v2446_rules_unlogged_pool_finished on ' + path.basename(FILE) + ')' : 'All ' + n + ' checks passed  (qa_v2446_rules_unlogged_pool_finished on ' + path.basename(FILE) + ')');
fails.slice(0, 30).forEach(f => console.log('  - ' + f)); process.exit(fails.length ? 1 : 0);
