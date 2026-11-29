// qa/qa_v2100_group_hole_marker_plausible.js -- real Chromium, the app's own functions and screens.
// Tyler 11/29 (Gregory keeping score): "it was not advancing the holes for me, kept taking me to 18."
// The group's hole marker could be pushed to a hole nobody had reached (looking ahead on GPS) and then stuck there,
// because it only moves forward. It must now be believable to be sent, to block, or to be followed.
//   node qa/qa_v2100_group_hole_marker_plausible.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 500) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300);
  await p.evaluate(() => {
    window.__mk = (thru, o) => { o = o || {};
      const players = ['Gregory', 'Steve', 'Tyler'].map((nm, i) => ({ id: 'p' + i, name: nm + ' Q', firstName: nm, lastName: 'Q', hcp: 0, rawHcp: 0, baseHcp: 0 }));
      const scores = {}; players.forEach(pl => { scores[pl.id] = Array.from({ length: 18 }, (_, i) => (i < thru && (o.skip || []).indexOf(i + 1) < 0) ? 4 : null); });
      (o.extra || []).forEach(h => { scores.p0[h - 1] = 4; });
      const g = { code: 'GH' + Math.floor(Math.random() * 1e6), players, scores, pars: Array(18).fill(4), sis: [...Array(18).keys()].map(i => i + 1), tees: [], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now(), updatedAt: Date.now(), games: {} };
      if (o.startHole) g.startHole = o.startHole; if (o.marker) g.groupHole = { hole: o.marker, at: o.at || (Date.now() - 600000) };
      if (o.t2) g.t2 = { tournamentId: 't', day: 1, group: 1 };
      return g; };
    saveGame = async () => true; window.__saves = 0; const _s = saveGame; saveGame = async function () { window.__saves++; return true; };
  });
  // ---------- 1. what counts as believable ----------
  const P = await p.evaluate(() => { const g = window.__mk(5), o = {}; [1, 2, 5, 6, 7, 18].forEach(h => { o[h] = bgGroupHolePlausible(g, h); });
    const g0 = window.__mk(0); const s10 = window.__mk(0, { startHole: 10 }); const sk = window.__mk(9, { skip: [3] });
    return { thru5: o, fresh: [bgGroupHolePlausible(g0, 1), bgGroupHolePlausible(g0, 2), bgGroupHolePlausible(g0, 18)], start10: [bgGroupHolePlausible(s10, 10), bgGroupHolePlausible(s10, 1), bgGroupHolePlausible(s10, 11)],
      wrap: (() => { const w = window.__mk(0, { startHole: 10, extra: [10, 11, 12, 13, 14, 15, 16, 17, 18] }); return [bgGroupHolePlausible(w, 1), bgGroupHolePlausible(w, 2)]; })(),
      skipped: [bgGroupHolePlausible(sk, 3), bgGroupHolePlausible(sk, 4), bgGroupHolePlausible(sk, 10), bgGroupHolePlausible(sk, 11)],
      target: [bgGroupHoleTarget(window.__mk(5, { marker: 6 })), bgGroupHoleTarget(window.__mk(5, { marker: 18 })), bgGroupHoleTarget(window.__mk(5)), bgGroupHoleTarget(window.__mk(17, { marker: 18 }))], bad: [bgGroupHolePlausible(null, 3), bgGroupHolePlausible(g, 0), bgGroupHolePlausible(g, 19)] }; });
  ok(P.thru5[1] && P.thru5[2] && P.thru5[5] && P.thru5[6] && !P.thru5[7] && !P.thru5[18], '1a through 5: holes 1-6 are believable, 7 and 18 are not', P.thru5);
  ok(P.fresh[0] && !P.fresh[1] && !P.fresh[2], '1b nothing scored: only the starting hole', P.fresh);
  ok(P.start10[0] && !P.start10[1] && !P.start10[2], '1c a round that starts on 10: 10 yes, 1 and 11 not yet', P.start10);
  ok(P.wrap[0] && !P.wrap[1], '1d start on 10, back nine in: hole 1 is next (wraps), hole 2 is not', P.wrap);
  ok(P.skipped[0] && P.skipped[1] && P.skipped[2] && !P.skipped[3], '1e a skipped hole does not break it: 3, 4 and 10 believable, 11 not', P.skipped);
  ok(P.target[0] === 6 && P.target[1] === null && P.target[2] === null && P.target[3] === 18, '1f the hole a phone may follow to: the marker when believable, otherwise none', P.target);
  ok(P.bad.every(x => x === false), '1g bad input is never believable', P.bad);
  // ---------- 2. sending ----------
  const S = await p.evaluate(() => { const out = {}; const run = (g, cur, leaving) => { state.game = g; state.currentHole = cur; state.viewOnlyMode = false; maybeAnnounceGroupHole(leaving); return g.groupHole ? g.groupHole.hole : null; };
    out.normal = run(window.__mk(3, { marker: 3 }), 4, 3);                      // scored 3, moved to 4
    out.lookAhead = run(window.__mk(3, { marker: 4 }), 18, 17);                 // on the card, peeks at 18
    out.lookAheadFresh = run(window.__mk(0), 18, 17);                           // before the round, no marker yet
    out.heal = run(window.__mk(3, { marker: 18 }), 4, 3);                       // the stuck marker from today
    out.healT2 = run(window.__mk(3, { marker: 18, t2: true }), 4, 3);           // same in a tournament round
    out.backfill = run(window.__mk(9, { marker: 10, skip: [3] }), 4, 3);        // group on 10, scorer went back to fill 3
    out.first = run(window.__mk(0), 1, 18);                                     // the starting hole
    out.equal = (() => { const g = window.__mk(17, { marker: 18, at: 5 }); run(g, 18, 17); return [g.groupHole.hole, g.groupHole.at > 5]; })();
    const ro = window.__mk(3, { marker: 3 }); ro.reopenedAt = Date.now(); out.reopened = run(ro, 4, 3);
    return out; });
  ok(S.normal === 4, '2a normal play: finishing 3 and moving to 4 announces 4', S);
  ok(S.lookAhead === 4, '2b looking ahead at 18 from hole 4 does NOT move the marker', S);
  ok(S.lookAheadFresh === null, '2c looking ahead before any score sets no marker at all', S);
  ok(S.heal === 4 && S.healT2 === 4, '2d a marker stuck on 18 no longer blocks: the next real advance replaces it with 4', S);
  ok(S.backfill === 10, '2e going back to fill a skipped hole still leaves a real marker alone (10 stays)', S);
  ok(S.first === 1, '2f the starting hole can be announced', S);
  ok(S.equal[0] === 18 && S.equal[1], '2g reaching 18 for real still refreshes the marker', S.equal);
  ok(S.reopened === 3, '2h a reopened round still never moves it', S);
  // ---------- 3. receiving, on the real Score screen ----------
  const R = async (o) => p.evaluate(async (o) => {
    const g = window.__mk(o.thru, { marker: o.marker, at: Date.now() - 1000 });
    state.game = g; state.currentHole = o.cur; state.viewOnlyMode = false; window._bgLastScoreTapAt = 0; _lastGroupHoleAt = 0; _pendingGroupHole = null;
    try { switchTab('score'); } catch (e) {} try { renderScoreEntry(); } catch (e) {}
    try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch (e) {}
    reactToGroupHole(); await new Promise(r => setTimeout(r, 400));
    return { hole: state.currentHole, pending: _pendingGroupHole, shown: (document.querySelector('#hole-num, .hole-num') || { innerText: '' }).innerText }; }, o);
  let r = await R({ thru: 5, marker: 6, cur: 5 });
  ok(r.hole === 6 && !r.pending, '3a a believable marker (6, with 5 scored) is followed from hole 5', r);
  r = await R({ thru: 5, marker: 18, cur: 5 });
  ok(r.hole === 5 && !r.pending, '3b today\'s case: marker 18 with the group on 6 is ignored; the phone stays put', r);
  r = await R({ thru: 5, marker: 18, cur: 3 });
  ok(r.hole === 3 && !r.pending, '3c ... from any hole', r);
  r = await R({ thru: 17, marker: 18, cur: 17 });
  ok(r.hole === 18, '3d when the group really is on 18 the phone goes there', r);
  // the wake-up catch-up reads the same helper (source check: no other reader of the raw marker is left in it)
  const src = require('fs').readFileSync(FILE, 'utf8');
  ok(src.split('const target = bgGroupHoleTarget(g);').length === 2 && src.indexOf("const target = (g && g.groupHole && g.groupHole.hole >= 1 && g.groupHole.hole <= 18) ? g.groupHole.hole : null;") < 0, '3e the wake-up catch-up takes its target from the same believable-marker helper');
  ok(errs.length === 0, '4 no page errors', errs);
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
