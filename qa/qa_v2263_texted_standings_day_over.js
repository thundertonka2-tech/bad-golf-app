// qa_v2263_texted_standings_day_over.js -- v2263 (tourney) 02, Tyler decision 2: once the day is over, the texted
// standings no longer open with "PROVISIONAL -- 2 of 3 groups have finished. These numbers can still change."
// They say what is true: "The day is over -- 1 of 3 groups never finished." (and name a pool that is still open).
//  * a cart stopped at the turn, never tapped Finish, day is past       -> day-over wording, FINAL STANDINGS
//  * the same event while it is still today                             -> PROVISIONAL wording, unchanged
//  * every cart finished                                                -> no warning line at all, unchanged
//  * something genuinely still open on a past day                       -> named, heading stays PROVISIONAL
//  * wording only: the payout rows and every other line of the text are identical either way
//   node qa_v2263_texted_standings_day_over.js golf-app.html
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path'); const Q = L.E();
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const T = L.runner('qa_v2263_texted_standings_day_over');
  const b = await Q.chromium.launch(); const { p, errs } = await Q.openPage(b, 390, false, FILE);
  const run = (spec, mode, extra) => p.evaluate(async ([spec, mode, extra]) => {
    let E = __qaBuild(spec); if (mode === 'today') E = __qaToday(E);
    if (extra && extra.stamps) E.rows.forEach(r => { const s = extra.stamps[r.data.t2.group]; if (!s) return; delete r.data.finishedAt; delete r.data.updatedAt; if (s.fin) r.data.finishedAt = s.fin; if (s.upd) r.data.updatedAt = s.upd; });
    __qaInstall(E, spec.me); const T = E.T; try { bgEventPageLink = async () => ''; } catch (e) {} try { _settleUpLinesFor = (function (o) { return async function () { try { return await o.apply(this, arguments); } catch (e) { return []; } }; })(_settleUpLinesFor); } catch (e) {}
    const pay = await t2ComputeCombinedPayouts(T); const before = JSON.stringify(pay.rows);
    if (extra && extra.open) pay.pendingPots = (pay.pendingPots || []).concat(extra.open);
    let text = ''; try { text = await buildCombinedSettleUpText(T, pay, { allowProvisional: true }); } catch (e) { text = 'ERR ' + e; }
    const over = (typeof bgT2EventPlayOver === 'function') ? bgT2EventPlayOver(E.rows) : null;
    return { text, lines: String(text).split('\n'), allFinished: pay.allFinished, fin: pay.roundsFinished, tot: pay.roundsTotal, pending: pay.pendingPots, rowsSame: JSON.stringify(pay.rows) === before, rows: before, over,
      lowNetPaid: (function () { try { const sp = t2ComputeFieldSidePots(E.rows, t2EffectiveSidePots(T)); const ln = sp.perDay[0].pots.find(x => x.key === 'lowNet'); return !!(ln && ln.paying); } catch (e) { return null; } })() };
  }, [spec, mode || 'past', extra || null]);
  const evB = (id, noCross) => { const s = Q.withGross(Q.S.evB(), 1); s.id = id; if (noCross) delete s.settings.crossBets; return s; };
  const warn = r => r.lines.find(l => /PROVISIONAL —|The day is over|Play is over/.test(l)) || '';
  const head = r => r.lines.find(l => /^(FINAL STANDINGS|STANDINGS \(PROVISIONAL\))$/.test(l)) || '';

  // 1. the reported case: cart 3 stopped at the turn, never tapped Finish, the day is past (no cross bets on the event)
  const r1 = await run(evB('T-s1', true), 'past');
  T.ok(r1.allFinished === false && r1.fin === 2 && r1.tot === 3 && r1.lowNetPaid === true && !r1.pending.length, 'past day, cart 3 thru 9: two of three groups finished, every pool has paid, nothing is pending', [r1.allFinished, r1.fin, r1.tot, r1.lowNetPaid, r1.pending]);
  T.ok(!/PROVISIONAL/.test(r1.text), 'the texted standings no longer say PROVISIONAL anywhere', warn(r1) + ' | ' + head(r1));
  T.ok(warn(r1) === '\u26a0\ufe0f The day is over \u2014 1 of 3 groups never finished.', 'they say "The day is over -- 1 of 3 groups never finished."', warn(r1));
  T.ok(!/can still change/.test(r1.text), '"These numbers can still change" is gone', warn(r1));
  T.ok(head(r1) === 'FINAL STANDINGS', 'the who-pays-who list is headed FINAL STANDINGS', head(r1));
  T.ok(r1.rowsSame && !/^ERR/.test(r1.text) && r1.lines.length > 6, 'building the text does not touch the payout rows', r1.lines.length);
  // 1b. the same day with a cross bet that can never finish (one of its players is on the stuck cart): it is named
  const r1b = await run(evB('T-s1b'), 'past');
  // v2271 (Tyler 12/12 decision 4): that bet is closed out as it stands once the day is over, so nothing is left to name
  T.ok(!r1b.pending.includes('Cross-group games') && warn(r1b) === '\u26a0\ufe0f The day is over \u2014 1 of 3 groups never finished.', 'v2271: the cross bet against the stuck cart is closed out -- nothing is listed as not settled', [r1b.pending, warn(r1b)]);
  T.ok(head(r1b) === 'FINAL STANDINGS' && !/PROVISIONAL/.test(r1b.text), 'v2271: and the list is headed FINAL STANDINGS', head(r1b));

  // 2. the same event while it is still today: unchanged
  const r2 = await run(evB('T-s1', true), 'today');
  T.ok(warn(r2) === '⚠️ PROVISIONAL — 2 of 3 groups have finished. These numbers can still change. Waiting on Paul\u2019s group to finish.', 'still today, cart 3 on the course: the PROVISIONAL line is unchanged', warn(r2));
  T.ok(head(r2) === 'STANDINGS (PROVISIONAL)' && !/The day is over/.test(r2.text), 'still today: heading stays STANDINGS (PROVISIONAL)', head(r2));

  // 3. wording only: past vs "touched today" differ in exactly those two lines when the payouts are the same
  { const mid = new Date(); mid.setHours(0, 0, 0, 0); const m = mid.getTime(); const old = { 1: { fin: m - 30 * 3600e3 }, 2: { fin: m - 29 * 3600e3 } };
    const late = await run(evB('T-s3', true), 'past', { stamps: Object.assign({}, old, { 3: { upd: m - 10 * 60000 } }) });   // 11:50 pm yesterday
    const early = await run(evB('T-s3', true), 'past', { stamps: Object.assign({}, old, { 3: { upd: m + 10 * 60000 } }) });  // 12:10 am today
    T.ok(late.over && late.over.over === true && late.over.never === 1 && late.over.total === 3 && /The day is over/.test(warn(late)), 'newest activity 11:50 pm yesterday: the day is over', [late.over, warn(late)]);
    T.ok(early.over && early.over.over === false && /PROVISIONAL — 2 of 3/.test(warn(early)), 'a cart touched at 12:10 am today: still provisional (same midnight rule the pools use)', [early.over, warn(early)]);
  }
  { const a = r1.lines.filter(l => !/The day is over|^FINAL STANDINGS$/.test(l)), c = (await run(evB('T-s1', true), 'past', { open: ['Long Putt'] }));
    const cc = c.lines.filter(l => !/The day is over|^STANDINGS \(PROVISIONAL\)$/.test(l));
    T.ok(JSON.stringify(a) === JSON.stringify(cc) && c.rows === r1.rows, 'every other line of the text (results, who pays who) is identical -- wording only', [a.length, cc.length]);
    // 4. something genuinely still open on a past day is named, and the list stays provisional
    T.ok(warn(c) === '⚠️ The day is over — 1 of 3 groups never finished. Not settled yet: ' + c.pending.join(', ') + '.' && /Long Putt/.test(warn(c)), 'a pool that is still open is named on the line', warn(c));
    T.ok(head(c) === 'STANDINGS (PROVISIONAL)', 'with something still open the list keeps STANDINGS (PROVISIONAL)', head(c)); }

  // 5. every cart finished: no warning line, FINAL STANDINGS (unchanged)
  for (const mode of ['past', 'today']) { const s = Q.withGross(Q.S.evA(), 1); s.id = 'T-s5' + mode; const r = await run(s, mode);
    T.ok(r.allFinished === true && warn(r) === '' && head(r) === 'FINAL STANDINGS', 'every cart finished (' + mode + '): no warning line, FINAL STANDINGS', [r.allFinished, warn(r), head(r)]); }

  // 6. a team event with a stuck cart: whatever is still open is named; nothing is called final while a pool is open
  { const s = Q.withGross(Q.S.evD(), 1); s.id = 'T-s6'; const g = s.days[1].groups; g[g.length - 1].stage = 'thru9'; const r = await p.evaluate(async (spec) => {
      const E = __qaBuild(spec); __qaInstall(E, spec.me); const pay = await t2ComputeCombinedPayouts(E.T); let text = ''; try { text = await buildCombinedSettleUpText(E.T, pay, { allowProvisional: true }); } catch (e) { text = 'ERR ' + e; }
      return { lines: text.split('\n'), text, allFinished: pay.allFinished, open: (typeof bgT2OpenPots === 'function') ? bgT2OpenPots(pay, E.rows, E.T) : null, over: (typeof bgT2EventPlayOver === 'function') ? bgT2EventPlayOver(E.rows) : null }; }, s);
    T.ok(r.allFinished === false && !!r.over && r.over.over === true, 'team cup, one cart thru 9, past day: the day is over', [r.allFinished, r.over]);
    T.ok(Array.isArray(r.open) && !r.open.includes('Team Quota') && !r.open.includes('Tournament prize pool'), 'v2271 (Tyler 12/12 decisions 1 + 2): on a past day the A-vs-B Team Quota and the prize pool have paid -- neither is listed as open', r.open);
    T.ok(Array.isArray(r.open) && (r.open.length ? (warn(r).includes('Not settled yet: ' + r.open.join(', ') + '.') && head(r) === 'STANDINGS (PROVISIONAL)') : (head(r) === 'FINAL STANDINGS' && !/Not settled yet/.test(warn(r)))), 'team cup: open pools are named and the list is only called final when nothing is open', [r.open, warn(r), head(r)]); }

  // 6b. an event of several days says "Play is over" (day 2's second group never teed off; both days are past)
  { const s = Q.withGross(Q.S.evC(), 1); s.id = 'T-s6b'; const r = await run(s, 'past');
    T.ok(r.allFinished === false && /^⚠️ Play is over — 1 of 4 groups never finished\./.test(warn(r)) && !/PROVISIONAL —/.test(r.text), 'two-day event, one group never played, days past: "Play is over -- 1 of 4 groups never finished."', warn(r)); }

  // 7. the shared results picture's title line (in the source: the same check feeds it)
  { const src = require('fs').readFileSync(process.argv[2] || 'golf-app.html', 'utf8');   // v2358: read the file; the page empties its big script after load (memory), so document.scripts is blank
    T.ok(src.includes("' \\u00b7 day over, ' + o.never + ' of ' + o.total + ' never finished'") || src.includes("' · day over, ' + o.never + ' of ' + o.total + ' never finished'"), 'the shared picture\'s title says "day over, N of M never finished" on a finished day'); }
  T.ok(!errs.length, 'no page errors', errs);
  await b.close(); T.done();
})();
