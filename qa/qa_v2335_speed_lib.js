'use strict';
// qa/qa_v2335_speed_lib.js -- a made-up phone + made-up cloud for the v2335 speed tests: 24-player 5-day event (30 rounds),
// a 24-member trip (60 expenses, 8 stays, 40 payments), 400 past rounds, 300 names. No network: everything answers in the page.
const http = require('http'), fs = require('fs'), path = require('path');
exports.open = async (chromium, file, opt) => {
  opt = opt || {}; const html = fs.readFileSync(file), dir = path.dirname(path.resolve(file));
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/app.html') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); } if (u === '/lib/supabase.min.js') { r.setHeader('content-type', 'text/javascript'); return r.end('(' + fake.toString() + ')();'); }
    const f = path.join(dir, path.normalize(u)); if (f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.setHeader('content-type', { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.js': 'text/javascript' }[path.extname(f)] || 'application/octet-stream'); return fs.createReadStream(f).pipe(r); } r.statusCode = 404; r.end(); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {});
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await c.route(u => u.hostname !== '127.0.0.1' && /^http/.test(u.protocol), r => r.abort());
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.cdp = await c.newCDPSession(p); await p.cdp.send('Performance.enable');
  await p.goto('http://127.0.0.1:' + srv.address().port + '/app.html?lat=' + (opt.lat || 5)); await p.waitForTimeout(opt.settle || 7000);
  p.layouts = async () => (await p.cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'LayoutCount').value;
  p.done = async () => { await b.close(); srv.close(); };
  return p;
};
function fake() {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
  const uuid = (p, i) => p + '0000000-0000-4000-8000-' + String(i).padStart(12, '0');
  const FN = ['Tyler','Kevin','Larry','Steve','Gregory','Britt','Tommy','Michael','Rolo','Paul','Heath','Tim','Robert','Hoon','Rambo','Chris','Frank','Dave','Matt','Josh','Ryan','Sam','Nick','Ben','Joe','Dan','Jim','Bob','Al','Gus'];
  const LN = ['Oakes','Wellby','Perkin','Millard','Jaxon','Hoglan','Hallam','Smithe','Castell','Husby','Stanlow','Paynter','Homann','Kimber','Jonas','Browne','Davids','Leeds','Clarke','Lewes','Younger','Kingman','Scotts','Greene','Adamson','Bakewell','Hillam','Warden','Foxley','Rowe'];
  const NM = []; for (let i = 0; i < 300; i++) NM.push(FN[i % 30] + ' ' + LN[(i * 7 + Math.floor(i / 30)) % 30]);
  const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
  const ME = uuid('a', 0), TID = uuid('b', 1), TRIP = uuid('c', 1);
  const NOW = Date.now(), DAY = 86400000;
  const ymd = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const START = ymd(NOW - 4 * DAY);
  // small jpeg-ish avatar: real 96px pictures are ~4-8 KB as data URLs
  const GIF = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP8z8Dwn4GBgYGJAQoAHxcCAr7cD6sAAAAASUVORK5CYII=';
  const DB = {}; window.__DB = DB;
  DB.profiles = NM.slice(0, 120).map((n, i) => ({ id: uuid('a', i), display_name: n, first_name: n.split(' ')[0], last_name: n.split(' ')[1], my_player: n, avatar: i % 2 ? GIF : null, handicap: (i * 7) % 28, updated_at: new Date(NOW).toISOString() }));
  // ---- 24 players, 5 days, 6 carts a day = 30 rounds
  const N = 24, NDAYS = 5, NG = 6;
  const tps = NM.slice(0, N).map((n, i) => ({ id: uuid('d', i), tournament_id: TID, user_id: i < 18 ? uuid('a', i) : null, display_name: n, handicap: (i * 5) % 24, team: i % 2 ? 'B' : 'A', status: 'in', created_at: new Date(NOW - 20 * DAY + i).toISOString() }));
  const TYPES = ['bestball', 'scramble', 'teamquota', 'vegas2', 'singles'];
  const games = [], tdays = [], tgroups = [], tmembers = [];
  for (let d = 1; d <= NDAYS; d++) {
    tdays.push({ id: uuid('e', d), tournament_id: TID, day_number: d, play_date: ymd(NOW - (NDAYS - d) * DAY), course: 'QA Course ' + d, course_id: 'qa' + d, format: TYPES[d - 1], settings: {} });
    // pair two A's with two B's, rotated by day
    const A = tps.filter(x => x.team === 'A'), B = tps.filter(x => x.team === 'B');
    for (let g = 0; g < NG; g++) {
      const a1 = A[(g * 2) % 12], a2 = A[(g * 2 + 1 + 2 * (d - 1)) % 12 === (g * 2) % 12 ? (g * 2 + 1) % 12 : (g * 2 + 1) % 12], b1 = B[(g * 2 + (d - 1) * 2) % 12], b2 = B[(g * 2 + 1 + (d - 1) * 2) % 12];
      const T = [a1, a2, b1, b2]; const code = 'QX' + d + 'G' + (g + 1); const gid = uuid('f', d * 100 + g);
      const holes = d < NDAYS ? 18 : (g < 3 ? 12 : 9);
      const players = T.map((tp, i) => ({ id: 'p' + i + '_' + code, t2pid: tp.id, name: tp.display_name, firstName: tp.display_name.split(' ')[0], lastName: tp.display_name.split(' ')[1], uid: tp.user_id, hcp: tp.handicap, rawHcp: tp.handicap, baseHcp: tp.handicap, _team: tp.team, teeLabel: 'Blue' }));
      const ids = players.map(p => p.id), nms = players.map(p => p.name), scores = {}, puttsData = {}, girData = {};
      players.forEach((p, i) => { scores[p.id] = PARS.map((par, h) => h < holes ? Math.max(2, par + Math.floor(rnd() * 3.3 + (p.hcp / 18) * 0.9 - 0.8)) : null); puttsData[p.id] = PARS.map((par, h) => h < holes ? 1 + Math.floor(rnd() * 2.4) : null); girData[p.id] = PARS.map((par, h) => h < holes ? (rnd() < 0.4 ? 1 : 0) : null); });
      const P = { participants: ids, participantNames: nms }, AB = { teamA: ids.slice(0, 2), teamB: ids.slice(2), teamAKey: 'A' };
      const field = tps.map(x => x.display_name);
      const gm = { ctp: Object.assign({ holes: [4, 8, 12, 17], value: 5, fieldOnly: true, fieldNames: field }, P), quota: Object.assign({ net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', _t2field: true, fieldNames: field, _t2fieldCount: N }, P) };
      const gg = { skins: Object.assign({ mode: 'perskin', value: 2, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100 }, P), nassau: Object.assign({ value: 5, net: true, format: 'stroke', segments: 'fbo', pair: nms }, P, { instances: [Object.assign({ value: 5, net: true, format: 'stroke', segments: 'fbo', pair: nms }, P)] }) };
      if (d === 1) gm.teamMatch = Object.assign({ value: 0, net: true }, AB, P); if (d === 2) gm.scramble = Object.assign({ value: 0, net: true, scoring: 'match' }, AB, P);
      if (d === 3) gm.teamQuota = Object.assign({ value: 0, net: true, cup: true }, AB, P); if (d === 4) gm.vegas = Object.assign({ value: 0, net: true, cup: true }, AB, P);
      if (d === 5) gm.match = Object.assign({ value: 0, net: true, format: 'match', instances: [{ aId: ids[0], bId: ids[2], pair: [nms[0], nms[2]], net: true, value: 0, participants: [ids[0], ids[2]], participantNames: [nms[0], nms[2]] }, { aId: ids[1], bId: ids[3], pair: [nms[1], nms[3]], net: true, value: 0, participants: [ids[1], ids[3]], participantNames: [nms[1], nms[3]] }] }, P);
      Object.assign(gm, gg);
      const data = { code, course: 'QA Course ' + d, courseId: 'qa' + d, players, scores, puttsData, girData, pars: PARS.slice(), sis: SIS.slice(), trackPutts: true, trackGirs: true, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, set: true, basis: 'full', holes: 18 }, games: gm, groupGames: gg,
        ctpData: { '4': { pid: ids[g % 4], ft: 5 + g, in: 3 }, '8': { pid: ids[(g + 1) % 4], ft: 12 + g, in: 0 } }, createdAt: NOW - (NDAYS - d) * DAY - 5 * 3600e3, updatedAt: NOW - (NDAYS - d) * DAY, createdBy: ME,
        t2: { day: d, name: 'QA Big Cup', group: g + 1, groupId: gid, format: TYPES[d - 1], dayGameKeys: ['ctp', 'quota'], tournamentId: TID, managerIds: [ME] } };
      if (d < NDAYS) data.finishedAt = data.updatedAt;
      games.push({ code, data, updated_at: new Date(data.updatedAt).toISOString() });
      tgroups.push({ id: gid, day_id: uuid('e', d), group_number: g + 1, game_code: code, tee_time: '08:' + String(g * 10).padStart(2, '0'), captain: T[0].display_name });
      T.forEach((tp, i) => tmembers.push({ id: uuid('9', d * 1000 + g * 10 + i), group_id: gid, tournament_player_id: tp.id, team: tp.team, slot: i + 1 }));
    }
  }
  const dg = {}, xb = {}; for (let d = 1; d <= NDAYS; d++) { dg[d] = { ctp: { holes: [4, 8, 12, 17], value: 5, participantNames: tps.map(x => x.display_name) }, quota: { net: false, mode: 'pool', basis: 'auto', buyin: 20, value: 0, payout: '8020', participantNames: tps.map(x => x.display_name) } };
    xb[d] = {}; for (let i = 0; i < 6; i++) { const a = NM[(i * 5 + d) % N], b = NM[(i * 11 + 3 + d) % N]; if (a !== b) { const k = ['match', 'stroke', 'nassau', 'quota'][i % 4]; xb[d]['x' + i] = { by: a, net: true, per: false, kind: k, names: [a, b], value: 5 + i, format: k === 'match' ? 'match' : 'stroke', segments: k === 'nassau' ? 'fbo' : 'o', savedAt: i + 1 }; } } }
  const settings = { type: 'team', team_names: { A: 'Coaches', B: 'Rats' }, startDate: START, pageKey: 'k1', hcpRules: { pct: 100, set: true, basis: 'full' }, dayGames: dg, crossBets: xb, groupGames: {}, tourneySkins: { on: true, value: 10, buyin: 10, net: true, mode: 'pool' },
    eventPools: { lowNet: { on: true, value: 20, payout: 'winner' }, quota: { on: true, value: 10, payout: '8020' }, stableford: { on: true, value: 10 }, girs: { on: true, value: 5 }, putts: { on: true, value: 5 } } };
  DB.tournaments = [{ id: TID, name: 'QA Big Cup', num_days: NDAYS, status: 'active', commissioner_id: ME, settings, created_at: new Date(NOW - 20 * DAY).toISOString() }];
  DB.tournament_players = tps; DB.tournament_days = tdays; DB.tournament_groups = tgroups; DB.tournament_group_members = tmembers; DB.tournament_matches = [];
  // ---- 400 past rounds
  const recent = []; const hist = [];
  for (let i = 0; i < 400; i++) { const code = 'H' + String(i).padStart(4, '0'), at = NOW - (i + 6) * 2 * DAY, who = [0, 1 + i % 20, 25 + i % 30, 60 + i % 40];
    recent.push({ code, course: 'Course ' + (i % 25), players: who.map(k => NM[k]).join(', '), scoreLine: who.map(k => FN[k % 30] + ' ' + (78 + (i * k) % 25)).join(' · '), createdBy: ME, uids: who.filter(k => k < 120).map(k => uuid('a', k)), createdAt: at, updatedAt: at, finishedAt: at, status: 'finished', done: true });
    hist.push({ code, roundId: code, date: at, at: at, gross: 78 + i % 25, score: 78 + i % 25, par: 72, holes: 18, rating: 71.8, slope: 128, diff: ((78 + i % 25) - 71.8) * 113 / 128, course: 'Course ' + (i % 25), courseId: 'c' + (i % 25), net: 72 + i % 9, birdies: i % 4, putts: 30 + i % 8 }); }
  const roster = NM.map((n, i) => ({ id: 'r' + i, name: n, firstName: n.split(' ')[0], lastName: n.split(' ')[1], hcp: (i * 7) % 28, uid: i < 120 ? uuid('a', i) : undefined, avatar: (i >= 120 && i % 9 === 0) ? GIF : undefined, scoreHistory: i === 0 ? hist : hist.slice(i % 40, i % 40 + 20), lifetime: {} }));
  // a couple of rounds with full blobs for "open a past round"
  recent.slice(0, 40).forEach((r, k) => { const pl = r.players.split(', ').map((n, i) => ({ id: 'h' + i, name: n, firstName: n.split(' ')[0], lastName: n.split(' ')[1], hcp: 5 + i * 4, rawHcp: 5 + i * 4, uid: r.uids[i] })); const sc = {}; pl.forEach((p, i) => { sc[p.id] = PARS.map((x, h) => x + ((h * 3 + i + k) % 3)); });
    games.push({ code: r.code, updated_at: new Date(r.updatedAt).toISOString(), data: { code: r.code, course: r.course, courseId: 'c1', players: pl, scores: sc, pars: PARS.slice(), sis: SIS.slice(), hcpRules: { pct: 100, basis: 'full', holes: 18 }, games: { skins: { mode: 'perskin', value: 5, buyin: 0, tieRule: 'carry', require: 'none', hcpPct: 100, participants: pl.map(p => p.id), participantNames: pl.map(p => p.name) } }, createdAt: r.createdAt, updatedAt: r.updatedAt, finishedAt: r.updatedAt, createdBy: ME } }); });
  games.push({ code: 'recent:' + ME, data: recent, updated_at: new Date(NOW).toISOString() }); games.push({ code: 'roster:' + ME, data: roster, updated_at: new Date(NOW).toISOString() });
  DB.games = games;
  // ---- the trip: 24 members, 60 expenses, 8 stays, 40 payments, 40 plan items
  const mem = tps.map((p, i) => ({ id: uuid('1', i), trip_id: TRIP, user_id: p.user_id, display_name: p.display_name, status: 'in', created_at: p.created_at }));
  const CATS = ['Housing', 'Course fee', 'Food', 'Drinks', 'Fuel', 'Rental', 'Tips', 'Misc'];
  DB.trips = [{ id: TRIP, name: 'QA Big Trip', tournament_id: TID, created_by: ME, money_flow: 'commissioner', start_date: START, end_date: ymd(NOW + DAY), place: 'Pinehurst, NC', cost_per_player: null, deposit_amount: 300, deposit_due: ymd(NOW - 10 * DAY), balance_due: ymd(NOW + 3 * DAY), admins: [uuid('a', 1), uuid('a', 13)], deleted: false, plan_imported: true, categories: { fleet: [{ id: 'v1', type: 'van', name: 'Van 1', seats: 8, driver: mem[1].id }, { id: 'v2', type: 'van', name: 'Van 2', seats: 8, driver: mem[2].id }, { id: 'v3', type: 'van', name: 'Van 3', seats: 8, driver: mem[3].id }] } }]
    .concat([1, 2, 3, 4, 5].map(k => ({ id: uuid('c', 10 + k), name: 'Old trip ' + k, tournament_id: null, created_by: ME, money_flow: 'commissioner', start_date: ymd(NOW - k * 90 * DAY), end_date: ymd(NOW - k * 90 * DAY + 3 * DAY), admins: [], deleted: false, plan_imported: true })));
  DB.trip_members = mem.concat(DB.trips.slice(1).flatMap((t, k) => mem.slice(0, 8).map((m, i) => ({ id: uuid('2', k * 100 + i), trip_id: t.id, user_id: m.user_id, display_name: m.display_name, status: 'in', created_at: m.created_at }))));
  DB.trip_expenses = []; for (let i = 0; i < 60; i++) DB.trip_expenses.push({ id: uuid('3', i), trip_id: TRIP, kind: 'expense', amount_cents: 2500 + (i * 7919) % 90000, title: CATS[i % 8] + ' ' + i, category: CATS[i % 8], day: i % 6 ? String(i % 6) : 'before', paid_by: mem[[0, 0, 1, 13][i % 4]].id, split_type: 'equal', split: { members: mem.filter((m, j) => i % 3 === 0 || (j + i) % 4).map(m => m.id) }, created_by: ME, created_at: new Date(NOW - 20 * DAY + i * 3600e3).toISOString() });
  DB.trip_payments = []; for (let i = 0; i < 40; i++) DB.trip_payments.push({ id: uuid('4', i), trip_id: TRIP, member_id: mem[1 + i % 23].id, to_member_id: i % 5 === 0 ? mem[13].id : null, amount_cents: 5000 + (i * 101) % 20000, method: 'cash', paid_on: ymd(NOW - i * DAY), status: 'confirmed', created_at: new Date(NOW - i * DAY).toISOString() });
  DB.trip_stays = []; for (let i = 0; i < 8; i++) DB.trip_stays.push({ id: uuid('5', i), trip_id: TRIP, name: 'House ' + (i + 1), address: i + ' Lake Rd, Pinehurst NC', check_in: ymd(NOW - (4 - Math.floor(i / 2)) * DAY), check_out: ymd(NOW - (3 - Math.floor(i / 2) * 1) * DAY + DAY), cost_cents: 120000 + i * 1000, paid_by: mem[0].id, everyone_every_night: true, who_stayed: {}, adjustments: [], rooms: null, created_at: new Date(NOW - 20 * DAY + i).toISOString() });
  DB.trip_plan_items = []; const kinds = ['food', 'car', 'flight', 'other'];
  for (let i = 0; i < 40; i++) { const k = kinds[i % 4]; DB.trip_plan_items.push({ id: uuid('6', i), trip_id: TRIP, day: String(1 + i % 5), time: String(7 + i % 12).padStart(2, '0') + ':15', kind: k, title: k === 'car' ? 'Van ' + (1 + i % 3) : (k === 'flight' ? 'AA ' + (1000 + i) : 'Thing ' + i), detail: '', link: null, data: k === 'car' ? { veh: 'v' + (1 + i % 3), driver: mem[1 + i % 3].id, riders: mem.slice(4 + (i % 3) * 6, 10 + (i % 3) * 6).map(m => m.id), dir: i % 8 < 4 ? 'to' : 'from', outing: 'golf' } : (k === 'flight' ? { who: [mem[i % 24].id] } : {}), created_by: ME, created_at: new Date(NOW - 10 * DAY + i).toISOString() }); }
  DB.trip_stay_codes = []; DB.trip_guest_links = [];
  // ---- client
  const LOG = window.__NET = []; window.__LAT = +(new URLSearchParams(location.search).get('lat') || 5);
  const deep = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const get = (row, path) => { if (path.indexOf('->') < 0) return row[path]; return path.split(/->>?/).reduce((o, k) => o == null ? o : o[k], row); };
  const S = v => v == null ? null : (typeof v === 'object' ? JSON.stringify(v) : v);
  const wait = v => new Promise(r => setTimeout(() => r(v), window.__LAT));
  let inflight = 0;
  function from(t) {
    const st = { t, op: 'select', f: [], sel: '*', single: 0, ord: [], lim: null, rng: null };
    const b = {}; const add = fn => { st.f.push(fn); return b; };
    b.select = s => { if (st.op === 'select') st.sel = s || '*'; else st.ret = 1; return b; };
    b.eq = (k, v) => { (st.keys = st.keys || []).push(k); return add(r => String(get(r, k)) === String(v)); }; b.neq = (k, v) => add(r => String(get(r, k)) !== String(v));
    b.in = (k, a) => { const s = new Set((a || []).map(String)); return add(r => s.has(String(get(r, k)))); };
    b.is = (k, v) => add(r => get(r, k) == v); b.gt = (k, v) => add(r => get(r, k) > v); b.gte = (k, v) => add(r => get(r, k) >= v); b.lt = (k, v) => add(r => get(r, k) < v); b.lte = (k, v) => add(r => get(r, k) <= v);
    b.not = (k, o, v) => add(r => o === 'is' ? get(r, k) != v : true); b.like = b.ilike = (k, v) => { const re = new RegExp('^' + String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%|\\\*/g, '.*') + '$', 'i'); return add(r => re.test(String(get(r, k)))); };
    b.or = () => add(() => false); b.contains = b.overlaps = b.filter = b.match = b.textSearch = () => add(() => false);
    b.order = (k, o) => { st.ord.push([k, !(o && o.ascending === false)]); return b; }; b.limit = n => { st.lim = n; return b; }; b.range = (a, z) => { st.rng = [a, z]; return b; };
    b.single = () => { st.single = 1; return b; }; b.maybeSingle = () => { st.single = 2; return b; }; b.abortSignal = b.returns = b.throwOnError = () => b;
    b.insert = v => { st.op = 'insert'; st.v = v; return b; }; b.upsert = v => { st.op = 'upsert'; st.v = v; return b; }; b.update = v => { st.op = 'update'; st.v = v; return b; }; b.delete = () => { st.op = 'delete'; return b; };
    const run = () => { const tb = DB[t] = DB[t] || [];
      if (st.op === 'insert' || st.op === 'upsert') { const a = (Array.isArray(st.v) ? st.v : [st.v]).map(x => Object.assign({ id: uuid('7', ++seq), created_at: new Date().toISOString() }, deep(x))); a.forEach(x => { const pk = x.code ? 'code' : 'id'; const i = tb.findIndex(y => y[pk] === x[pk]); if (i >= 0) tb[i] = Object.assign({}, tb[i], x); else tb.push(x); }); return { data: st.single ? a[0] : a, error: null }; }
      const hit = tb.filter(r => st.f.every(f => f(r)));
      if (st.op === 'update') { hit.forEach(r => Object.assign(r, deep(st.v))); return { data: st.single ? deep(hit[0]) : deep(hit), error: null }; }
      if (st.op === 'delete') { DB[t] = tb.filter(r => hit.indexOf(r) < 0); return { data: deep(hit), error: null }; }
      let rows = hit.slice(); st.ord.slice().reverse().forEach(([k, up]) => rows.sort((x, y) => { const a = get(x, k), c = get(y, k); return (a === c ? 0 : (a == null ? 1 : c == null ? -1 : a < c ? -1 : 1)) * (up ? 1 : -1); }));
      if (st.rng) rows = rows.slice(st.rng[0], st.rng[1] + 1); if (st.lim != null) rows = rows.slice(0, st.lim);
      if (st.sel && st.sel !== '*' && /->|:/.test(st.sel)) rows = rows.map(r => { const o = {}; st.sel.split(',').forEach(c => { c = c.trim(); const m = /^([\w]+):(.+)$/.exec(c); const p = m ? m[2] : c; let v = get(r, p.replace(/::\w+$/, '')); if (/->>/.test(p)) v = S(v); o[m ? m[1] : p.split(/->>?/).pop()] = v; }); return o; });
      rows = deep(rows); if (st.single) return { data: rows[0] || null, error: (st.single === 1 && !rows.length) ? { code: 'PGRST116', message: 'no rows' } : null }; return { data: rows, error: null, count: rows.length }; };
    b.then = (ok, bad) => { const e = { k: st.op + ' ' + t, d: (st.keys || []).join('+'), t0: Math.round(performance.now()), par: inflight }; LOG.push(e); inflight++; return wait().then(() => { inflight--; e.t1 = Math.round(performance.now()); return run(); }).then(ok, bad); };
    b.catch = f => b.then(x => x, f); b.finally = f => b.then(x => { f(); return x; });
    return b;
  }
  let seq = 0;
  const pageData = () => { const T = DB.tournaments[0]; return { name: T.name, num_days: T.num_days, status: T.status, settings: T.settings, game_settings: T.settings, players: tps, photos: [], vans: [],
    days: tdays.map(d => ({ day: d.day_number, date: d.play_date, course: d.course, format: d.format, mtype: d.format, ctp: [4, 8], groups: tgroups.filter(g => g.day_id === d.id).map(g => { const r = games.find(x => x.code === g.game_code).data; return { n: g.group_number, time: g.tee_time, players: r.players.map(p => p.name), teams: r.players.map(p => p._team) }; }) })),
    rounds: games.filter(x => x.data && x.data.t2).map(x => x.data) }; };
  window.__pageData = pageData;
  const RPC = { bg_event_page: () => pageData(), bg_field_rounds: a => a.p_tid === TID ? games.filter(x => x.data && x.data.t2).map(x => ({ data: x.data, updated_at: x.updated_at })) : [], bg_rounds_by_tourney: () => [], bg_events_alive: a => a.p_ids,
    trip_tee_times: () => tdays.map(d => ({ day: d.day_number, date: d.play_date, course: d.course, groups: tgroups.filter(g => g.day_id === d.id).map(g => ({ n: g.group_number, time: g.tee_time, players: games.find(x => x.code === g.game_code).data.players.map(p => ({ name: p.name, uid: p.uid })) })) })), trip_sync_tourney_members: () => 0, bg_profiles_public: () => DB.profiles };
  const user = { id: ME, email: 'qa@example.test', user_metadata: { full_name: NM[0] }, app_metadata: { provider: 'google' }, created_at: new Date(NOW - 400 * DAY).toISOString() }, session = { user, access_token: 'x', expires_at: NOW / 1000 + 9999 };
  const chan = () => { const c = { on: () => c, subscribe: f => { try { f && setTimeout(() => f('SUBSCRIBED'), 0); } catch (e) {} return c; }, unsubscribe: async () => 'ok', send: async () => 'ok', track: async () => 'ok', presenceState: () => ({}), untrack: async () => {} }; return c; };
  const client = { from, rpc: (n, a) => { const e = { k: 'rpc ' + n, d: '', t0: Math.round(performance.now()), par: inflight }; LOG.push(e); inflight++; const p = wait().then(() => { inflight--; e.t1 = Math.round(performance.now()); return RPC[n] ? { data: deep(RPC[n](a || {})), error: null } : { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } }; }); p.maybeSingle = p.single = () => p; return p; },
    channel: chan, removeChannel: async () => 'ok', getChannels: () => [], realtime: { setAuth: () => {}, connect() {}, disconnect() {}, isConnected: () => true }, functions: { invoke: async () => ({ data: null, error: null }) },
    storage: { from: () => ({ createSignedUrl: async () => ({ data: null, error: { message: 'x' } }), createSignedUrls: async () => ({ data: [], error: null }), upload: async () => ({ data: {}, error: null }), remove: async () => ({}), getPublicUrl: () => ({ data: { publicUrl: '' } }), list: async () => ({ data: [], error: null }) }) },
    auth: { getSession: async () => ({ data: { session }, error: null }), getUser: async () => ({ data: { user }, error: null }), refreshSession: async () => ({ data: { session, user }, error: null }), onAuthStateChange: f => { setTimeout(() => f('SIGNED_IN', session), 0); return { data: { subscription: { unsubscribe() {} } } }; }, signOut: async () => ({}), startAutoRefresh() {}, stopAutoRefresh() {} } };
  window.supabase = { createClient: () => client }; window.__client = client; window.__IDS = { ME, TID, TRIP };
  // phone storage from the last visit
  try { if (!localStorage.getItem('qa-seeded')) { const L = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); L('golf:recent-games', recent); L('golf:player-roster', roster); L('golf:me-name', NM[0]); L('golf:me-name-uid', ME); ['golf:welcome-seen-v1', 'golf:getstarted-seen-v1', 'golf:pro-badge-seen-v1', 'golf:photo-onboard-seen-v1', 'golf:homecourse-onboard-seen-v1'].forEach(k => L(k, '1')); L('golf:my-home-course', { id: 'c1', name: 'Course 1', city: 'X', st: 'TX' }); L('qa-seeded', '1'); } } catch (e) { console.error('seed', e.message); }
}
if (require.main === module) console.log('PASS  qa_v2335_speed_lib (library for the qa_v2335 speed tests)');
