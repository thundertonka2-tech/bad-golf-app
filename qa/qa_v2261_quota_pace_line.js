// qa_v2261_quota_pace_line.js -- v2261 (Kevin 12/12: the 1v1 Quota bubble "numbers are not lining up"). The bubble reads on
// pace; the Quota line under each player read against the full quota. While a round is live the line now shows the same
// pace figure, so (my pace - his pace) is exactly what the bubble says. Replays the 12/12 Buffalo Creek round.
//   node qa_v2261_quota_pace_line.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto('file://' + path.resolve(process.argv[2] || 'golf-app.html')); await p.waitForTimeout(2500);
  const R = await p.evaluate(() => {
    const ids = ['T', 'G', 'K', 'L', 'J'], nm = ['Tyler OConnor', 'Gregory Jackson', 'Kevin Wells', 'Larry Perkins', 'Josh Varnado'], hc = [5, 8, 14, 6, 13];
    const S = [[5,4,6,2,4,6,4,3,4,5,3,3,6,6,4,5,3,5],[4,6,5,5,5,6,4,5,5,5,3,4,5,5,5,7,3,6],[7,5,7,5,4,6,6,4,4,6,4,4,5,5,4,4,5,6],[5,4,6,3,4,6,3,4,4,6,5,4,5,6,5,7,3,6],[5,5,7,4,5,6,5,4,5,6,5,4,4,7,6,7,3,6]];
    const mk = n => { const g = { code: 'DIVOT' + n, players: ids.map((id, i) => ({ id: id, name: nm[i], firstName: nm[i].split(' ')[0], lastName: nm[i].split(' ')[1], hcp: hc[i], rawHcp: hc[i] })),
      pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], scores: {}, games: {},
      groupGames: { quota: { net: false, mode: 'pool', basis: 'auto', buyin: 0, value: 0, payout: 'winner', participants: ['T', 'K'], participantNames: [nm[0], nm[2]] } },
      hcpRules: { pct: 100, set: true, basis: 'full', hcp18: false, holes: 18 }, t2: { day: 1, tournamentId: 'ev', groupId: 'g', group: 1, format: 'stroke' }, tourneyId: 'ev', createdAt: Date.now() };
      ids.forEach((id, i) => { g.scores[id] = S[i].map((v, h) => h < n ? v : null); }); if (n >= 18) g.finishedAt = Date.now(); return g; };
    const out = [];
    [1, 4, 9, 13, 17, 18].forEach(n => {
      const g = mk(n); state.game = g;
      const chip = (bgQuotaSideChips(g, 'T')[0] || {}).text || '';
      const m = bgQuotaCardModel(g); const rt = m.rows.T, rk = m.rows.K;
      const d = document.createElement('div'); d.innerHTML = _bgQFootHtml(rt, ''); const line = d.textContent.replace(/\s+/g, ' ').trim();
      out.push({ n: n, chip: chip, t: { pts: rt.pts, quota: rt.quota, diff: rt.diff, pace: rt.pace, thru: rt.thru }, k: { pts: rk.pts, quota: rk.quota, diff: rk.diff, pace: rk.pace }, line: line });
    });
    return out;
  });
  const num = s => { const m = /^([+−-]?)(\d+) pts? vs Kevin$/.exec(s); if (/^Even vs Kevin$/.test(s)) return 0; return m ? (m[1] === '+' ? 1 : -1) * Number(m[2]) : null; };
  R.forEach(x => {
    if (x.n < 18) {
      ok(x.t.pace != null && x.k.pace != null && num(x.chip) === x.t.pace - x.k.pace, 'thru ' + x.n + ': the bubble (' + x.chip + ') = Tyler\'s pace minus Kevin\'s pace on the card', x);
      ok(new RegExp('pace (E|[+−]\\d+) thru ' + x.n + '$').test(x.line) && x.line.indexOf(x.t.pts + ' pts · quota ' + x.t.quota) === 0, 'thru ' + x.n + ': the line keeps "pts · quota · diff" and adds the pace', x.line);
    } else {
      ok(x.t.pace == null && !/pace/.test(x.line) && num(x.chip) === x.t.diff - x.k.diff, 'finished: no pace on the line, and the bubble equals the difference of the final lines', x);
    }
    ok(x.t.diff === x.t.pts - x.t.quota && x.t.quota === 31 && x.k.quota === 22, 'thru ' + x.n + ': points, quota and diff are untouched', x);
  });
  ok(!errs.length, 'no page errors', errs);
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2261_quota_pace_line ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
