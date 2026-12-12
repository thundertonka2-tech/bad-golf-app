// qa_v2260_quota_pool_day_over.js -- v2260 QA (tourney2), Tyler decision 2: the whole-field Quota / Stableford pool settles
// once the day is over, on the SAME gate Low Net / GIR / Putts / Birdie Bump use (_t2DayFieldComplete(day, true)).
//  * one cart stopped at the turn and never tapped Finish, day is past  -> the pool pays (it waited forever before)
//  * that cart's players are in the pool (entry) but cannot win it      -> exactly what Low Net does with them
//  * still today, a cart on the course                                  -> "still live", no units
//  * a late cart that finishes the same day can still take the pool
//  * every-cart-finished events pay byte-for-byte what they paid before -> golden rows recorded on the pre-fix build
//    (events A, D, E, G and the real Bad Golf Wednesday 12/2 cards), in qa_v2260_quota_pool_day_over_golden.json
//   node qa_v2260_quota_pool_day_over.js golf-app.html          (QA_WRITE_GOLDEN=1 re-records the golden file)
const L = require('./qa_v2260_lib.js'); const path = require('path'), fs = require('fs');
const GOLD = path.join(__dirname, 'qa_v2260_quota_pool_day_over_golden.json');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await L.chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const { ctx, p, errs } = await L.openPage(b, 390, false, FILE);
  // one run of an event: mode 'past' (as built: 12/2), 'today' (carts in minutes ago / still out), or explicit stamps
  const run = (spec, mode, stamps) => p.evaluate(async ([spec, mode, stamps]) => {
    let E = __qaBuild(spec); if (mode === 'today') E = __qaToday(E);
    if (stamps) E.rows.forEach(r => { const s = stamps[r.data.t2.group]; if (!s) return; delete r.data.finishedAt; delete r.data.updatedAt; if (s.fin) r.data.finishedAt = s.fin; if (s.upd) r.data.updatedAt = s.upd; });
    __qaInstall(E, spec.me); const T = E.T; const nmk = s => normalizeNameSegment(String(s || ''));
    const pay = await t2ComputeCombinedPayouts(T);
    const pool = k => { const r = k === 'quota' ? t2ComputeFieldQuota(E.rows, T, E.evPlayers) : t2ComputeFieldStableford(E.rows, T, E.evPlayers); return r ? { complete: r.complete, pool: r.pool, money: r.money, perDay: r.perDay.map(d => ({ day: d.day, complete: d.complete, N: d.N, pool: d.pool, money: d.money, places: d.places, short: d.rows.filter(x => x.unfin).map(x => x.name), stats: d.rows.map(x => [x.name, k === 'quota' ? x.result : x.points]) })) } : null; };
    const sp = t2ComputeFieldSidePots(E.rows, t2EffectiveSidePots(T)); const ln = sp && sp.perDay[0] && sp.perDay[0].pots.find(x => x.key === 'lowNet');
    return { rows: JSON.stringify(pay.rows), nets: pay.rows.map(r => [r.name, r.net]), sum: pay.rows.reduce((a, r) => a + r.net, 0), pending: pay.byGame.filter(x => x.pending).map(x => x.key),
      quota: pool('quota'), stbl: pool('stableford'), lowNet: ln ? { done: ln.done, paying: ln.paying, rows: ln.rows.map(r => [r.name, r.money, r.winner]) } : null };
  }, [spec, mode || 'past', stamps || null]);
  const sumOf = m => Object.keys(m || {}).reduce((a, k) => a + m[k], 0);
  const evB = (id) => { const s = L.withGross(L.S.evB(), 1); s.id = id; return s; };

  // ---- 1. golden: every cart finished -> identical payout rows, pool money and pending list -------------------------
  const BW = JSON.parse(fs.readFileSync(path.join(L.QA_DIR, 'fixtures', 'badwed_1202_event.json'), 'utf8'));
  const bwRun = () => p.evaluate(async (EV) => { const T = { id: '521f7c21-5f55-45e4-8d8b-4005a9d54dcf', name: EV.name, num_days: 1, status: 'active', settings: EV.settings, commissioner_id: 'u0' };
    const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
    saveGame = async () => true; t2Get = async () => T; t2GetX = async () => ({ ok: true, data: T }); t2GetRetry = async () => T; t2GetPlayers = async () => []; loadTourneyRawRounds = async () => rows; loadGame = async c => (rows.find(r => r.code === c) || {}).data || null;
    _t2FetchFieldRounds = async () => ({ data: rows, error: null }); try { _t2FetchFieldRoundsRaw = async () => ({ data: rows, error: null }); } catch (e) {} try { t2GetMatches = async () => []; } catch (e) {} try { _t2CrossStoredFetch = async () => null; } catch (e) {} try { window._t2CrossGps = null; } catch (e) {}
    const pay = await t2ComputeCombinedPayouts(T); const fq = t2ComputeFieldQuota(rows, T, []);
    return { rows: JSON.stringify(pay.rows), pending: pay.byGame.filter(x => x.pending).map(x => x.key), quota: fq ? { complete: fq.complete, money: fq.money, places: fq.perDay.map(d => d.places) } : null, fin: rows.every(r => !!r.data.finishedAt), nRows: pay.rows.length, sum: pay.rows.reduce((a, r) => a + r.net, 0) }; }, BW);
  const got = {};
  for (const k of ['evA', 'evD', 'evE', 'evG']) for (const seed of [1, 2]) for (const mode of ['past', 'today']) {
    const s = L.withGross(L.S[k](), seed); s.id = 'T-gold-' + k + seed + mode; const r = await run(s, mode);
    got[k + '/' + seed + '/' + mode] = { rows: r.rows.split(s.id).join('T'), pending: r.pending, quota: r.quota, stbl: r.stbl };
    ok(Math.abs(r.sum) < 0.01, k + ' seed ' + seed + ' ' + mode + ': zero-sum', r.sum);
  }
  { const r = await bwRun(); got['badwed_1202'] = { rows: r.rows, pending: r.pending, quota: r.quota };
    ok(r.fin && r.nRows >= 9 && r.quota && r.quota.complete === true, 'Bad Golf Wednesday 12/2: every cart finished, Quota pool settled', [r.fin, r.nRows]); ok(Math.abs(r.sum) < 0.01, 'Bad Golf Wednesday 12/2: zero-sum', r.sum); }
  if (process.env.QA_WRITE_GOLDEN) { fs.writeFileSync(GOLD, JSON.stringify(got)); console.log('golden written: ' + Object.keys(got).length + ' events'); }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8'));
  ok(Object.keys(gold).length === 17, 'golden file covers 16 synthetic runs + Bad Golf Wednesday', Object.keys(gold).length);
  Object.keys(gold).forEach(k => { ok(!!got[k] && got[k].rows === gold[k].rows, k + ': payout rows byte-identical to the pre-fix build', got[k] && got[k].rows.slice(0, 300));
    ok(!!got[k] && JSON.stringify(got[k].quota) === JSON.stringify(gold[k].quota) && JSON.stringify(got[k].stbl) === JSON.stringify(gold[k].stbl) && JSON.stringify(got[k].pending) === JSON.stringify(gold[k].pending), k + ': pool money / places / pending identical to the pre-fix build', got[k] && [got[k].quota, got[k].pending]); });

  // ---- 2. the bug: one cart stopped at the turn, never tapped Finish, and the day is past ----------------------------
  // Paul (group 3) made nothing but eagles on his nine: the best figure in the field, on a card that is not complete.
  const B1 = evB('T-q1'); B1.gross['Paul Husebo#1'] = L.PARS.map(x => x - 2);
  const r1 = await run(B1, 'past'); const q1 = r1.quota && r1.quota.perDay[0];
  ok(r1.lowNet && r1.lowNet.done === true && r1.lowNet.paying === true, 'past day, cart 3 thru 9: Low Net has paid (the gate the other pools use says the day is over)', r1.lowNet);
  ok(!!q1 && q1.complete === true && !r1.pending.includes('Quota (field)'), 'past day, cart 3 thru 9: the Quota pool has paid too (it stayed "still live" forever)', [q1 && q1.complete, r1.pending]);
  ok(!!q1 && Math.abs(sumOf(q1.money)) < 1e-9 && q1.pool === 80 && q1.N === 8, 'the Quota pool is zero-sum: 8 entries of 10 in, 80 out', q1 && q1.money);
  ok(!!q1 && JSON.stringify(q1.short.slice().sort()) === JSON.stringify(['Paul Husebo', 'Robert Homan']), 'the two players on the unfinished cart are the ones marked short', q1 && q1.short);
  ok(!!q1 && q1.money['paul husebo'] === -10 && q1.money['robert homan'] === -10, 'they are in the pool: each is charged the entry (-10), as Low Net charges them', q1 && q1.money);
  ok(!!q1 && q1.places && q1.places.length === 1 && q1.places[0].names.length === 1 && !/Paul|Robert/.test(q1.places[0].names[0]) && q1.money[q1.places[0].names[0].toLowerCase()] === 70, 'a player who finished wins it (+70); the eagle run on a half-played card cannot', q1 && q1.places);
  { const paul = q1 && (q1.stats.find(x => x[0] === 'Paul Husebo') || [])[1], best = q1 && q1.places && q1.places[0].stat; ok(paul > best, 'and his half-card figure really was the best in the field (so only the rule kept him out)', [paul, best]); }
  ok(r1.lowNet && r1.lowNet.rows.filter(x => /Paul|Robert/.test(x[0])).every(x => x[1] === -5 && x[2] === false), 'same treatment as Low Net: entry charged, not a winner', r1.lowNet && r1.lowNet.rows);
  ok(Math.abs(r1.sum) < 0.01, 'the whole event is zero-sum', r1.sum);

  // ---- 3. still today, cart 3 on the course: nothing settles -----------------------------------------------------------
  const r2 = await run(evB('T-q2'), 'today'); const q2 = r2.quota && r2.quota.perDay[0];
  ok(!!q2 && q2.complete === false && r2.pending.includes('Quota (field)') && sumOf(q2.money) === 0 && Object.keys(q2.money).every(k => q2.money[k] === 0), 'today, cart 3 thru 9: Quota pool is still live, no units', [q2 && q2.complete, r2.pending]);
  ok(r2.lowNet && r2.lowNet.done === false && r2.lowNet.paying === false, 'today, cart 3 thru 9: Low Net is still live too (same gate)', r2.lowNet);

  // ---- 4. a late cart the same day: live at 17 holes, and it takes the pool when its last hole goes in ---------------
  const B3 = evB('T-q3'); B3.gross['Paul Husebo#1'] = L.PARS.map(x => x - 1); B3.days[1].groups[2].stage = 'thru17';
  const r3 = await run(B3, 'today'); ok(r3.quota.perDay[0].complete === false && r3.pending.includes('Quota (field)'), 'today, last cart thru 17: still live', r3.pending);
  const B4 = evB('T-q4'); B4.gross['Paul Husebo#1'] = L.PARS.map(x => x - 1); B4.days[1].groups[2].stage = 18;   // every hole in, Finish never tapped
  const r4 = await run(B4, 'today'); const q4 = r4.quota.perDay[0];
  ok(q4.complete === true && q4.short.length === 0 && q4.places[0].names[0] === 'Paul Husebo' && q4.money['paul husebo'] === 70, 'today, last cart posts its 18th: the pool pays and the late cart can win it', q4.places);

  // ---- 5. the day boundary is the calendar day of the newest activity (the other pools' rule) -------------------------
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const yest2350 = d0.getTime() - 10 * 60000, today0010 = d0.getTime() + 10 * 60000;
  const r5 = await run(evB('T-q5'), 'past', { 1: { fin: yest2350 - 3600e3 }, 2: { fin: yest2350 - 1800e3 }, 3: { upd: yest2350 } });
  ok(r5.quota.perDay[0].complete === true && r5.lowNet.done === true, 'newest activity 11:50 pm yesterday: the day is over for Quota and for Low Net', [r5.quota.perDay[0].complete, r5.lowNet.done]);
  const r6 = await run(evB('T-q6'), 'past', { 1: { fin: yest2350 - 3600e3 }, 2: { fin: yest2350 - 1800e3 }, 3: { upd: today0010 } });
  ok(r6.quota.perDay[0].complete === false && r6.lowNet.done === false && r6.pending.includes('Quota (field)'), 'cart 3 touched its card today: the day is NOT over for either pool', [r6.quota.perDay[0].complete, r6.lowNet.done]);
  for (const [tag, r] of [['past', r1], ['today', r2], ['late 17', r3], ['late 18', r4], ['11:50 pm', r5], ['00:10 am', r6]]) ok(r.quota.perDay[0].complete === r.lowNet.done, tag + ': the Quota pool and Low Net agree on "is the day over"', [r.quota.perDay[0].complete, r.lowNet.done]);

  // ---- 6. nobody completed the day: the pool is void, no units move (Low Net: "no qualifier -> void") ------------------
  const B7 = evB('T-q7'); B7.days[1].groups.forEach(G => { G.stage = 'thru9'; });
  const r7 = await run(B7, 'past', { 1: { upd: yest2350 }, 2: { upd: yest2350 }, 3: { upd: yest2350 } }); const q7 = r7.quota.perDay[0];
  ok(Object.keys(q7.money).every(k => q7.money[k] === 0) && q7.places === null && r7.lowNet.rows.every(x => x[1] === 0), 'nobody finished and the day is past: no units move in the Quota pool or in Low Net', [q7.money, r7.lowNet.rows]);
  ok(Math.abs(r7.sum) < 0.01, 'void day: event still zero-sum', r7.sum);

  // ---- 7. Stableford pool (event C day 2: one cart finished, the other never teed off) ---------------------------------
  const C1 = L.withGross(L.S.evC(), 1); C1.id = 'T-q8'; const r8 = await run(C1, 'past'); const s8 = r8.stbl && r8.stbl.perDay[0];
  ok(!!s8 && s8.complete === true && !r8.pending.includes('Stableford (field)') && s8.N === 4 && Math.abs(sumOf(s8.money)) < 1e-9 && s8.places && s8.places[0].share === 40, 'past day: the Stableford pool pays among the 4 who played (a cart that never teed off is not charged)', s8);
  ok(Math.abs(r8.sum) < 0.01, 'event C past: zero-sum', r8.sum);
  const C2 = L.withGross(L.S.evC(), 1); C2.id = 'T-q9'; const r9 = await run(C2, 'today'); const s9 = r9.stbl && r9.stbl.perDay[0];
  ok(!!s9 && s9.complete === false && r9.pending.includes('Stableford (field)') && Object.keys(s9.money).every(k => s9.money[k] === 0), 'today, a cart still to tee off: the Stableford pool is still live', s9);
  ok(r9.quota.perDay[0].complete === true && JSON.stringify(r9.quota.perDay[0].money) === JSON.stringify(r8.quota.perDay[0].money), 'event C day 1 (everyone finished) Quota pool pays the same either way', r9.quota.perDay[0].money);

  ok(!errs.length, 'no page errors', errs);
  await ctx.close(); await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2260_quota_pool_day_over ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
