'use strict';
// qa_v2477_games_handicap_switch.js -- a round switched off for the handicap stays off (and one switched back on stays on) whichever copy of it is stronger,
// on every path between the roster and the cloud backup; the index is the same on two devices whatever each of them had. Random histories, own arithmetic.
//   node qa/qa_v2477_games_handicap_switch.js golf-app.html [histories]      (needs jsdom)
const { w } = require('./dom.js'); const log = console.log.bind(console); console.warn = console.error = () => {}; const N = Number(process.argv[3]) || 150;
let n = 0; const bad = [], ok = (c, m, d) => { n++; if (!c) bad.push(m + '  ' + JSON.stringify(d === undefined ? '' : d).slice(0, 320)); }, cl = x => JSON.parse(JSON.stringify(x));
let Z = 2477; const rnd = () => (Z = (Z * 16807) % 2147483647) / 2147483647, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), ch = p => rnd() < p;
const T0 = Date.parse('2026-12-20T18:00:00Z'), DAY = 86400000, SRC = ['local', 'event', 'settled', 'manual'];
const mk = (i, day) => ({ gameCode: 'OAK' + (100 + i), date: T0 - day * DAY - (i % 2) * 14400000, course: 'Sample Creek', gross: 80 + i % 3, holesScored: 18, complete: true, d: ri(-20, 220) / 10 });   // few scores, so many share a day and a gross
const rec = (r, off, at, src) => { const s = { gameCode: r.gameCode, date: r.date, course: r.course, gross: r.gross, holesScored: 18, complete: true, differential: r.d, differentialRaw: r.d, money: 5, moneyFinal: true, moneySource: src }; if (off) Object.assign(s, { hcpOff: true, hcpOffDiff: r.d, hcpOffDiffRaw: r.d, differential: null, differentialRaw: null }); if (at) s.hcpSetAt = at; return s; };
const USE = c => c <= 2 ? null : c === 3 ? [1, -20] : c === 4 ? [1, -10] : c === 5 ? [1, 0] : c === 6 ? [2, -10] : c <= 8 ? [2, 0] : c <= 11 ? [3, 0] : c <= 14 ? [4, 0] : c <= 16 ? [5, 0] : c <= 18 ? [6, 0] : c === 19 ? [7, 0] : [8, 0];
const index = rs => { const L = rs.slice().sort((a, b) => b.date - a.date).slice(0, 20), u = USE(L.length); if (!u) return null; const s = L.map(r => Math.round(r.d * 10)).sort((a, b) => a - b).slice(0, u[0]).reduce((a, b) => a + b, 0) + u[0] * u[1]; return Math.floor((2 * s + u[0]) / (2 * u[0])) / 10; };
const me = h => [{ name: 'Sam Sample', firstName: 'Sam', lastName: 'Sample', scoreHistory: h }], hist = ro => ro[0].scoreHistory;
(async () => { w.eval("getMeName = async () => 'Sam Sample'; getDeletedRoundKeys = () => new Set(); getSharedTombstones = async () => ({ players: new Set(), rounds: new Map() }); savePlayerRoster = async r => { window.__saved = r; }; bgPublishMyHcp = async s => { window.__pub = s; };");
  for (let t = 0; t < N; t++) { const k = ri(4, 26), R = []; let day = 0; for (let i = 0; i < k; i++) { if (ch(.7)) day += ri(1, 4); R.push(mk(i, day)); }
    // each device's copy: maybe missing, any units source, its own on / off choice with a time; the newest choice is the truth
    const A = [], B = [], truth = []; R.forEach(r => { const a = ch(.85), b = !a || ch(.85), ta = ch(.4) ? T0 + ri(1, 1e6) : 0, tb = ch(.4) ? T0 + ri(1, 1e6) : 0, oa = !!ta && ch(.6), ob = !!tb && ch(.6); if (a) A.push(rec(r, oa, ta, SRC[ri(0, 3)])); if (b) B.push(rec(r, ob, tb, SRC[ri(0, 3)])); const off = a && b ? (tb > ta ? ob : oa) : a ? oa : ob; if (!off) truth.push(r); });
    const want = index(truth), ix = h => w.calcHandicapIndex(h).index, off = h => h.filter(s => s.hcpOff).map(s => s.gameCode).sort().join(), WO = R.filter(r => !truth.includes(r)).map(r => r.gameCode).sort().join(), run = '#' + t + ' ';
    for (const [nm, l, c] of [['phone', A, B], ['computer', B, A]]) {
      w._myStatsBackupRounds = cl(c); let h = hist(await w.topUpMyRoundsFromBackup(me(cl(l)))); ok(off(h) === WO && ix(h) === want && h.length === k, run + nm + ': read with the backup', [ix(h), want, off(h), WO]);
      w._myStatsBackupRounds = cl(c); h = hist(await w.topUpMyRoundsFromBackup(me(h))); ok(ix(h) === want, run + nm + ': read twice');
      let up = null; const supa = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { stats: cl(c), player_name: 'Sam Sample' }, error: null }) }) }), upsert: async row => { up = cl(row); return {}; } }) }; const mr = me(cl(l)); w.__install({ supa: supa, loadGame: () => null, roster: () => mr, meName: () => 'Sam Sample' }); w.eval('window._bgStatsSyncSig = null;');
      await w.syncMyStatsToCloud(me(cl(l))); ok(up && off(up.stats) === WO && ix(up.stats) === want, run + nm + ': the cloud copy after an upload', up && [ix(up.stats), want]);
      await w._bgHealMyRoundsFromCloudOnce(); ok(off(hist(mr)) === WO && ix(hist(mr)) === want, run + nm + ': the heal at start', [ix(hist(mr)), want]);
    }
    const d = w.dedupeScoreHistory(cl(A).concat(cl(B))); ok(off(d) === WO && ix(d) === want && d.length === k, run + 'both copies in one list', [ix(d), want]);
  }
  const top = {}; bad.forEach(b => { const k = b.replace(/^#\d+ (phone: |computer: )?/, '').split('  ')[0]; top[k] = (top[k] || 0) + 1; }); bad.slice(0, 6).forEach(b => log('  x ' + b)); if (bad.length) log(JSON.stringify(top)); log((bad.length ? 'FAIL ' : 'PASS ') + (n - bad.length) + '/' + n + '  qa_v2477_games_handicap_switch'); process.exit(bad.length ? 1 : 0); })();
