// qa_v2263_server_friend_totals.js -- v2263 #33: since v2208 a player list keeps each OTHER player's newest 20 rounds;
// an account holder's full history comes from the server on every read. When that read FAILED (no signal), the
// Friends board / player card / Stats recomputed lifetime totals from the 20 rounds on the phone -- although a
// complete copy from moments earlier was still in memory.
//  * online: a friend with 60 rounds on the server and 20 on the phone reads 60 rounds, and the same lifetime units
//  * the next read fails (30 s later): still 60 rounds / same units                       <- red before v2263 (read 20)
//  * the failed read is not retried for 15 s (no hang on a dead network), then it is retried
//  * a later good read replaces the kept copy; sign-out drops it; with no earlier good read the answer is "unknown"
//  * a player with no account (not on the server) is untouched: the phone's rounds, as before
//   node qa_v2263_server_friend_totals.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  const R = await p.evaluate(async () => {
    const now = Date.now();
    const rec = (i, who) => ({ gameCode: who + i, date: now - (i + 1) * 3 * 86400000, course: 'Buffalo Creek Golf Club', gross: 80 + (i % 9), money: (i % 7) - 2, complete: true, holes: 18, holesScored: 18, rating: 72.2, slope: 127 });
    const full = Array.from({ length: 60 }, (_, i) => rec(i, 'K'));                 // Kevin's whole history (server)
    const units = l => l.reduce((s, r) => s + (Number(r.money) || 0), 0);
    const me = { id: 'rme', uid: 'u-me', name: 'Tyler OConnor', scoreHistory: [rec(0, 'T')] };
    const kevin = { id: 'rk', uid: 'u-k', name: 'Kevin Wells', scoreHistory: full.slice(0, 20) };   // the phone keeps the newest 20
    const guest = { id: 'rg', name: 'Guest Gary', scoreHistory: Array.from({ length: 7 }, (_, i) => rec(i, 'G')) };
    const roster = [me, kevin, guest];
    localStorage.setItem(KEY_ME, me.name); getMeName = async () => me.name; getPlayerRoster = async () => roster;
    try { getSharedTombstones = async () => ({ rounds: new Set(), players: new Set() }); } catch (e) {}
    _authUser = { id: 'u-me', email: 'tyler@x.com' };
    // a stand-in server: player_stats answers from `mode`; everything else fails like a dead network
    let mode = 'ok', reads = 0, rows = [{ player_name: 'Kevin Wells', stats: full }, { player_name: 'Tyler OConnor', stats: me.scoreHistory }];
    const dead = () => { const q = { select: () => q, eq: () => q, in: () => q, limit: () => q, order: () => q, maybeSingle: () => q, range: () => q, then: (f, r) => Promise.resolve({ data: null, error: { message: 'offline' } }).then(f, r) }; return q; };
    supa = { from: t => { if (t !== 'player_stats') return dead();
        const q = { select: () => q, range: () => { reads++; if (mode === 'throw') return Promise.reject(new Error('Failed to fetch')); return Promise.resolve(mode === 'ok' ? { data: rows, error: null } : { data: null, error: { message: 'offline' } }); } }; return q; },
      rpc: () => Promise.resolve({ data: null, error: { message: 'offline' } }), channel: () => ({ on() { return this; }, subscribe() { return this; } }), auth: { getSession: async () => ({ data: { session: null } }) } };
    const later = ms => { _allStatsCacheAt -= ms; if (window._bgAllStatsFailAt) window._bgAllStatsFailAt -= ms; };   // let time pass
    const H = async pl => { const h = await mergedPlayerHistory(pl); return { n: h.length, units: units(h) }; };
    const out = { want: { n: 60, units: units(full) }, phone: { n: 20, units: units(full.slice(0, 20)) } };
    _allStatsCache = null; _allStatsCacheAt = 0;
    out.online = await H(kevin);
    later(31000); mode = 'err';  const r0 = reads; out.failed = await H(kevin); out.failedReads = reads - r0;
    const r1 = reads; out.again = await H(kevin); out.againReads = reads - r1;                       // inside 15 s: no new attempt
    later(16000); const r2 = reads; out.after16 = await H(kevin); out.after16Reads = reads - r2;     // then it tries again
    later(31000); mode = 'throw'; out.thrown = await H(kevin);
    later(31000); mode = 'ok'; rows = [{ player_name: 'Kevin Wells', stats: full.concat([rec(60, 'K'), rec(61, 'K')]) }]; out.recovered = await H(kevin);
    later(31000); mode = 'err'; out.failedAfterRecover = await H(kevin);
    out.guest = await H(guest);
    // raw reader: nothing good yet -> unknown (null), exactly as before
    _allStatsCache = null; _allStatsCacheAt = 0; window._bgAllStatsFailAt = 0; mode = 'err';
    out.coldFail = await fetchAllPlayerStats(); out.coldKevin = await H(kevin);
    return out;
  });
  ok(R.online.n === 60 && R.online.units === R.want.units, 'online: the friend reads all 60 rounds and the full lifetime units', R.online);
  ok(R.failed.n === 60 && R.failed.units === R.want.units, 'a failed read still gives 60 rounds / full units (not the 20 on the phone)', { got: R.failed, phoneOnly: R.phone });
  ok(R.failedReads === 1, 'the failing read was attempted once', R.failedReads);
  ok(R.again.n === 60 && R.againReads === 0, 'inside 15 s the dead network is not hit again', { n: R.again.n, reads: R.againReads });
  ok(R.after16.n === 60 && R.after16Reads === 1, 'after 15 s it tries the server again (and still shows the full history)', { n: R.after16.n, reads: R.after16Reads });
  ok(R.thrown.n === 60, 'a read that throws is handled the same way', R.thrown);
  ok(R.recovered.n === 62, 'a later good read replaces the kept copy (62 rounds)', R.recovered);
  ok(R.failedAfterRecover.n === 62, '...and that newer copy is what a later failure falls back to', R.failedAfterRecover);
  ok(R.guest.n === 7, 'a player with no account is untouched (7 rounds from the phone)', R.guest);
  ok(R.coldFail === null && R.coldKevin.n === 20, 'no earlier good read: the reader answers "unknown" as before', { coldFail: R.coldFail, n: R.coldKevin.n });
  ok(errs.length === 0, 'no page errors', errs);
  await b.close();
  console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n + '  qa_v2263_server_friend_totals');
  fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('TEST ERROR', e); process.exit(2); });
