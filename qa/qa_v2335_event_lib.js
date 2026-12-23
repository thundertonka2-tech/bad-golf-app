'use strict';
// qa/qa_v2335_event_lib.js -- shared by the qa_v2335_event_* tests. Harness: real app in a Node VM (qa/app.js) + a fake database. Fixture builders only; the oracles live in the tests.
const path = require('path');
const REPO = require('path').resolve(__dirname, '..');
const QA = [process.env.BG_QA, __dirname, path.join(__dirname, 'qa'), path.join(REPO, 'qa')].find(d => d && require('fs').existsSync(path.join(d, 'app.js')));
const HTML = path.resolve(process.argv[2] || 'golf-app.html');
const { loadApp } = require(path.join(QA, 'app.js'));
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {};
const { qa } = loadApp(HTML);
const F = n => { const f = qa.fn(n); if (typeof f !== 'function') throw new Error('missing ' + n); return f; };
const DB = { games: [], tournaments: {}, tournament_players: [], tournament_days: [], tournament_groups: [], tournament_group_members: [], tournament_matches: [] };
const supa = { rpc: async n => n === 'bg_field_rounds' ? { data: DB.games.map(g => ({ data: g, updated_at: null })), error: null } : { data: null, error: null }, from(name) {
  const f = []; const rows = () => {
    if (name === 'games') return DB.games.map(g => ({ code: g.code, data: g, updated_at: null }));
    if (name === 'tournaments') return Object.values(DB.tournaments).filter(r => f.every(x => x[0] !== 'eq' || String(r[x[1]]) === String(x[2])));
    const t = Array.isArray(DB[name]) ? DB[name] : [];
    return t.filter(r => f.every(x => x[0] === 'eq' ? String(r[x[1]]) === String(x[2]) : (x[0] === 'in' ? x[2].map(String).includes(String(r[x[1]])) : true)));
  };
  const a = { select() { return a; }, or() { return a; }, eq(c, v) { f.push(['eq', c, v]); return a; }, in(c, v) { f.push(['in', c, v]); return a; }, not() { return a; }, is() { return a; }, neq() { return a; }, order() { return a; }, limit() { return a; },
    range() { return Promise.resolve({ data: rows(), error: null }); }, maybeSingle() { return Promise.resolve({ data: rows()[0] || null, error: null }); }, single() { return Promise.resolve({ data: rows()[0] || null, error: null }); },
    then(r, j) { return Promise.resolve({ data: rows(), error: null }).then(r, j); } };
  return a; } };
qa.install({ supa, loadGame: c => DB.games.find(g => g.code === c) || null, roster: () => [], meName: () => 'Tyler OConnor' });
const nk = s => String(s || '').toLowerCase().replace(/[‘’'`-]/g, '').replace(/\s+/g, ' ').trim();
let _s = 1; function rnd() { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; let z = _s; z = Math.imul(z ^ (z >>> 15), 0x2c1b3c6d); z = Math.imul(z ^ (z >>> 12), 0x297a2d39); return ((z ^ (z >>> 15)) >>> 0) / 4294967296; } const seed = n => { _s = (Math.imul(n >>> 0, 2654435761) ^ 0x5bd1e995) >>> 0; for (let i = 0; i < 8; i++) rnd(); };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NAMES = ['José Ruiz', 'Bo Diaz', 'Cy Young', 'Del Ray', 'Ed Fox', 'Flo Ito', 'Gus Ng', 'Hal Roe', 'Ike Day', 'Jo Yu', 'Kai Lu', 'Lou Ma', 'Mia Poe', 'Ned Orr', 'Oz Pike', 'Pat Kim', 'Quin Ash', 'Ray Burns', 'Sam Ortiz', 'Tia Bell', 'Uma Voss', 'Vic Tan', 'Wes Hart', 'Xan Cole', 'Yul Dorn', 'Zed Park', 'Abe Knox', 'Bea Lund', 'Cal Frye', 'Dot Hume'];
const perm = n => shuffle(Array.from({ length: n }, (_, i) => i + 1));
function install(t, rounds, players) { DB.games = rounds; DB.tournaments = { [t.id]: t }; DB.tournament_players = players; DB.tournament_days = []; DB.tournament_groups = []; DB.tournament_group_members = []; DB.tournament_matches = []; try { F('_t2InvalidateFieldRounds')(); } catch (e) {} }
let U = 1; const uuid = () => '00000000-0000-4000-9000-' + (U++).toString(16).padStart(12, '0');
module.exports = { F, DB, qa, nk, seed, rnd, ri, pick, shuffle, NAMES, perm, install, uuid, HTML, REPO, QA };
