// qa/qa_v2335_cup_day_avatars.js -- Tyler 12/21: tap a day on the cup -> that day's team points and every match; team avatars by
// name; default player picture (logo guy / lady); CTP wins as chips; Trips counts gone; a finished trip leaves Home after 30 days.
//   node qa/qa_v2335_cup_day_avatars.js golf-app.html [shotdir]
const L = require('./qa_v2179_tourney_lib.js'), LIB = require('./qa_v2179_games_lib.js'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3] || '/tmp'; const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d === undefined ? null : d).slice(0, 400)); };
  const b = await L.chromium.launch();
  for (const W of [390, 320]) {
    const { ctx, p } = await L.openPage(b, W, true, FILE); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.evaluate('window.__G=(' + LIB.toString() + ')();');
    const r = await p.evaluate(async () => {
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); const tick = ms => new Promise(z => setTimeout(z, ms));
      const mk = (seed, day, grp) => { const g = __G.mk({ finished: true, seed: seed }); const c = __G.cat(g); g.games = { teamMatch: c.teamMatch }; g.code = 'CP' + day + grp; g.finishedAt = Date.now(); g.t2 = { tournamentId: 'cupT', day: day, group: grp, format: 'teammatch' }; g.players.forEach((x, i) => { x.t2pid = 'tp' + grp + i; }); const A = c.teamMatch.teamA || [], B = c.teamMatch.teamB || []; g.players.forEach(x => { x._team = A.indexOf(x.id) >= 0 ? 'A' : 'B'; }); return g; };
      const G = [mk(11, 1, 1), mk(7, 1, 2), mk(5, 2, 1)]; window._t2GrpRd = window._t2GrpRd || {}; const all = {}; G.forEach(g => { all[g.code] = g; }); loadGame = async c => all[c] || null;
      const t = { id: 'cupT', name: 'TEST cup', num_days: 2, team_a_name: 'Team Coach', team_b_name: 'Team Rats', settings: { type: 'team', logoA: { e: '\u{1F576}\uFE0F', bg: '#222' }, logoB: { e: '\u{1F400}', bg: '#222' } } };
      const lines = []; G.forEach(g => { const mem = g.players.map((x, i) => ({ tournament_player_id: x.t2pid, team: x._team, slot: i + 1 })); const ls = _t2CartCupMatches(g, g.t2.format, true, 18, ['A', 'B'], mem, null) || [];
        lines.push({ day: g.t2.day, group: g.t2.group, code: g.code, final: true, a: ls.reduce((s, l) => s + (+l.a || 0), 0), b: ls.reduce((s, l) => s + (+l.b || 0), 0), teamA: 'A', teamB: 'B', label: '', cm: ls }); });
      const tot = k => lines.reduce((s, l) => s + l[k], 0);
      const st = { anyRounds: true, anyLive: false, teamKeys: ['A', 'B'], points: { A: { final: tot('a'), proj: tot('a') }, B: { final: tot('b'), proj: tot('b') } }, lines: lines };
      const host = document.createElement('div'); host.id = 'zz'; host.style.cssText = 'position:relative;z-index:1;padding:12px'; host.innerHTML = _t2CupDayTableHtml(t, st, [{ day_number: 1, format: 'teammatch' }, { day_number: 2, format: 'teammatch' }]); document.querySelector('.tab-panel.active, .tab.active, main, body').prepend(host); window.scrollTo(0, 0);
      const out = { lines: lines.map(l => [l.day, l.a, l.b, l.cm.length]), avs: [...host.querySelectorAll('.bg-cup-logo img, .bg-cupd-tm img')].map(i => i.getAttribute('src')), tap: host.querySelectorAll('.bg-cup-d.is-tap').length };
      host.querySelector('.bg-cup-d[data-day="1"]').click(); await tick(900); const ov = document.getElementById('bg-cupday-ov'); out.open = !!ov; if (ov) { out.t = ov.innerText; out.m = ov.querySelectorAll('.bg-cupg').length; out.tms = [...ov.querySelectorAll('.bg-cday-tm b')].map(x => x.textContent); const s = ov.querySelector('.bdg-sheet'); out.sw = s.scrollWidth - s.clientWidth; }
      return out; });
    await p.waitForTimeout(500); await p.screenshot({ path: SHOT + '/cupday_' + W + '.png' });
    ok(r.avs.length === 6 && r.avs.every((s, i) => s === 'assets/team-avatars/' + (/coach/.test(s) ? 'coach' : 'rats') + '.webp'), W + ' Team Coach / Team Rats wear their avatars on the tiles and the day rows', r.avs);
    ok(r.tap === 4 && r.open && r.m === 2 && r.sw <= 0, W + ' tap Day 1: both matches', r);
    ok(r.tms && Number(String(r.tms[0]).replace('\u00bd', '.5')) === r.lines[0][1] + r.lines[1][1], W + ' team points for the day', [r.tms, r.lines]);
    const d = await p.evaluate(() => { const h = nm => { const x = document.createElement('div'); x.innerHTML = bgAvCircleHtml({ name: nm }, 'bg-ss-av', 'bg-ss-av-photo'); const i = x.querySelector('img'); return i ? i.getAttribute('src') : x.textContent; };
      const x = document.createElement('div'); x.innerHTML = bgAvCircleHtml({ name: 'Zed Q', gender: 'F' }, 'bg-ss-av', 'bg-ss-av-photo');
      return [h('Zed Quill'), h('Renee Smith'), h('Taylor Jones'), h('Open 3'), h('?'), x.querySelector('img').getAttribute('src')]; });
    ok(JSON.stringify(d) === JSON.stringify(['avatars/default-guy.jpg', 'avatars/bg02.jpg', 'avatars/default-guy.jpg', d[3], '?', 'avatars/bg02.jpg']) && !/jpg/.test(d[3]), W + ' default pictures', d);
    const h = await p.evaluate(async () => { const day = k => { const x = new Date(Date.now() + k * 864e5); return x.toLocaleDateString('en-CA'); }; const T = (id, a, b) => ({ id: id, name: id, start_date: day(a), end_date: day(b), created_by: 'U', admins: [] });
      const L = [T('Old', -40, -31), T('Recent', -33, -30), T('Soon', 5, 8), T('Far', 60, 62)]; const o1 = bgTxLoad, o2 = _bgTxUid, o3 = _bgTxMyLine; bgTxLoad = async () => { BG_TRIPS.list = L; BG_TRIPS.calc = BG_TRIPS.calc || {}; BG_TRIPS.members = {}; L.forEach(t => { BG_TRIPS.members[t.id] = [{ user_id: 'U', status: 'in' }]; }); return L; };   /* v2361: Home shows only trips I am going on */ _bgTxUid = () => 'U'; _bgTxMyLine = t => t.id === 'Old' ? { owe: true, txt: 'You owe $5' } : null;
      await bgTxHomeTile(); const x = document.getElementById('home-trips-tile'); const r = [...x.querySelectorAll('.bg-rt-cn')].map(e => e.textContent); bgTxLoad = o1; _bgTxUid = o2; _bgTxMyLine = o3; return r; });
    ok(h.join() === 'Soon,Far,Recent', W + ' Home trips: finished 30 days ago still shows (after the upcoming ones; v2348 shows every upcoming trip), 31 days is gone even if money is owed', h);
    ok(!errs.length, W + ' no page errors', errs); await ctx.close();
  }
  await b.close(); console.log(fails.length ? 'FAILED ' + fails.length + ' of ' + n + ':\n  ' + fails.join('\n  ') : 'PASS ' + n + '/' + n); process.exit(fails.length ? 1 : 0);
})();
