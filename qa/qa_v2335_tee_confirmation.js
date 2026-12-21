// qa/qa_v2335_tee_confirmation.js -- Tyler 12/21: optional confirmation number on each tee time of a multi-day tourney; the first
// one fills every tee time at that course, any tee time can have its own.   node qa/qa_v2335_tee_confirmation.js golf-app.html [shots]
const L = require('./qa_v2179_tourney_lib.js'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3]; const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d === undefined ? null : d).slice(0, 500)); };
  const b = await L.chromium.launch();
  for (const W of [390, 320]) {
    const { ctx, p, errs } = await L.openPage(b, W, true, FILE);
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const T = window.__T = { id: 'tc', name: 'Conf cup', num_days: 3, settings: { type: 'oneday', days: 3, dayCourses: { 1: { id: 'lost-key', name: 'Lost Key' }, 2: { id: 'lost-key', name: 'Lost Key' }, 3: { id: 'kiva', name: 'Kiva Dunes' } } } };
      const P = Array.from({ length: 8 }, (_, i) => ({ id: 'p' + i, display_name: 'Player ' + 'ABCDEFGH'[i], handicap: i }));
      _t2Current = T; t2Get = async () => JSON.parse(JSON.stringify(T)); t2Update = async (id, u) => { T.settings = JSON.parse(JSON.stringify(u.settings)); return true; }; t2CanManage = () => window.__boss !== false; t2GetPlayers = async () => P; t2IsBracket = () => false;
      t2GetGroups = async d => [1, 2].map(k => ({ id: d + 'g' + k, day_id: d, group_number: k, tee_time: k === 1 ? '8:00 AM' : '8:10 AM' })); t2GetMembersForGroups = async gs => { const o = {}; gs.forEach((g, i) => { o[g.id] = P.slice(i * 4, i * 4 + 4).map((q, j) => ({ id: g.id + j, group_id: g.id, tournament_player_id: q.id, slot: j + 1 })); }); return o; }; });
    const open = d => p.evaluate(async d => { await openT2Carts(d, 'd' + d); }, d).then(() => p.waitForTimeout(400)), vals = () => p.$$eval('.t2c-cf', a => a.map(x => x.value)), eff = () => p.evaluate(() => [[1, 'd1g1'], [1, 'd1g2'], [2, 'd2g1'], [2, 'd2g2'], [3, 'd3g1']].map(x => bgTeeConf(__T, x[0], x[1])).join());
    const type = async (i, v) => { const e = (await p.$$('.t2c-cf'))[i]; await e.fill(v); await e.evaluate(x => x.blur()); await p.waitForTimeout(350); };
    await open(1); ok((await vals()).join('|') === '|', W + ' two boxes, empty to start');
    await type(0, 'LK-12345'); ok(await eff() === 'LK-12345,LK-12345,LK-12345,LK-12345,' && (await vals()).join() === 'LK-12345,LK-12345', W + ' the first code fills every tee time at the course, both days, not the other course', await eff());
    if (SHOT) await p.screenshot({ path: SHOT + '/conf_' + W + '.png' });
    await type(1, 'ZZ-9'); ok(await eff() === 'LK-12345,ZZ-9,LK-12345,LK-12345,', W + ' a tee time can have its own', await eff());
    const lay = await p.evaluate(() => { const m = document.querySelector('#t2-carts-body'); return { sw: m.scrollWidth - m.clientWidth, all: [...document.querySelectorAll('.t2c-cfall')].map(x => x.style.display !== 'none'), h: [...document.querySelectorAll('.t2c-cf')].map(x => Math.round(x.getBoundingClientRect().height)), w: document.querySelector('.t2c-cf').getBoundingClientRect().width }; });
    ok(lay.sw <= 0 && lay.h.every(h => h >= 44) && lay.all.join() === 'false,true' && lay.w > 120, W + ' fits; "Use for all" only where it differs', lay);
    await p.evaluate(() => document.querySelectorAll('.t2c-cfall')[1].click()); await p.waitForTimeout(350); ok(await eff() === 'ZZ-9,ZZ-9,ZZ-9,ZZ-9,', W + ' Use for all tee times', await eff());
    await type(0, ''); ok(await eff() === ',ZZ-9,ZZ-9,ZZ-9,', W + ' cleared on one only', await eff());
    await open(3); await type(1, 'KD 77'); ok(await eff() === ',ZZ-9,ZZ-9,ZZ-9,KD 77', W + ' the other course has its own', await eff());
    await p.evaluate(() => { window.__boss = false; }); await open(2); ok(await p.evaluate(() => !document.querySelector('.t2c-cf') && /ZZ-9/.test(document.querySelector('#t2-carts-body').innerText)), W + ' a player sees it, cannot change it');
    await p.evaluate(() => { __T.num_days = 1; window.__boss = true; }); await open(1); ok(await p.evaluate(() => !document.querySelector('.t2c-conf')), W + ' one-day events: no box');
    ok(!errs.length, W + ' no page errors', errs); await ctx.close();
  }
  await b.close(); console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2335_tee_confirmation ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  \u2717 ' + f)); process.exit(fails.length ? 1 : 0);
})();
