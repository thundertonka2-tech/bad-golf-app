// qa_v2341_no_signal_safe.js -- two simulated phones on one fake cloud (qa_v2263_netguard_lib).  node qa_v2341_no_signal_safe.js golf-app.html
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const { srv, base } = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0;
  const ok = (c, nm, d) => { n++; if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  const up = P => { P.net.reads = 'ok'; P.net.writes = 'ok'; }, down = P => { P.net.reads = 'abort'; P.net.writes = 'abort'; }, half = P => { P.net.reads = 'abort'; P.net.writes = 'ok'; };
  const h = (g, id) => ((g && g.scores && g.scores[id]) || []).slice(0, 6).map(v => v == null ? '-' : v).join('');
  try {
    const cloud = L.makeCloud(), A = await L.newPhone(b, base, cloud, 0, 'A'), B = await L.newPhone(b, base, cloud, 1, 'B'), ids = cloud.game('NG1QA').players.map(p => p.id);
    const sync = async P => { for (let i = 0; i < 6 && (await P.local('NG1QA')).dirty; i++) { await P.flush(); await L.sleep(700); } };
    await A.openRound('NG1QA'); await B.openRound('NG1QA');
    await A.score([[ids[0], 0, 4, 2]]); await B.poll('NG1QA'); await B.score([[ids[1], 0, 5, 2]]);
    // B has no signal and scores 2 and 3 while A keeps going: the cloud has MORE scores than B
    down(B); await B.score([[ids[1], 1, 6, 3]]); await B.score([[ids[1], 2, 3, 1]]);
    for (let i = 1; i < 6; i++) await A.score([[ids[0], i, 4, 2], [ids[2], i, 5, 2]]);
    up(B); const c = await B.ev(async () => { const v = JSON.parse(await safeGet('game:NG1QA', true)); return { v, ls: JSON.parse(localStorage.getItem('game:NG1QA')) }; });
    ok(h(c.ls, ids[1]).startsWith('563') && h(c.v, ids[1]).startsWith('563'), 'signal back, the phone reads the round: holes 2 and 3 are still on it', { ls: h(c.ls, ids[1]), v: h(c.v, ids[1]) });
    ok(h(c.ls, ids[0]) === '444444', 'and it picked up the partner\'s holes', h(c.ls, ids[0]));
    await sync(B); ok(h(cloud.game('NG1QA'), ids[1]).startsWith('563') && h(cloud.game('NG1QA'), ids[0]) === '444444', 'the cloud ends up with everybody\'s holes', [h(cloud.game('NG1QA'), ids[1]), h(cloud.game('NG1QA'), ids[0])]);
    // the app is closed while offline, opened again with signal
    down(B); await B.score([[ids[1], 3, 7, 3]]); await A.score([[ids[2], 0, 6, 2], [ids[3], 0, 6, 2], [ids[3], 1, 6, 2]]); up(B);
    await B.page.reload({ waitUntil: 'domcontentloaded' }); await L.sleep(4500); await B.openRound('NG1QA'); let l = await B.local('NG1QA'); ok(h(l.ls, ids[1]).startsWith('5637') && h(l.state || l.ls, ids[1]).startsWith('5637'), 'app closed offline and reopened: hole 4 is still there', h(l.ls, ids[1]));
    await sync(B); ok(h(cloud.game('NG1QA'), ids[1]).startsWith('5637') && h(cloud.game('NG1QA'), ids[3]).startsWith('66'), 'and reaches the cloud, with the partner\'s holes', h(cloud.game('NG1QA'), ids[1]));
    // the app is killed right after a tap, before the save went out (nothing queued)
    await A.score([[ids[3], 2, 5, 2], [ids[3], 3, 5, 2]]);
    await B.ev(id => { const g = JSON.parse(localStorage.getItem('game:NG1QA')); g.scores[id][4] = 8; g.cellAt.scores[id][4] = Date.now(); localStorage.setItem('game:NG1QA', JSON.stringify(g)); clearGameDirty('NG1QA'); state.game = null; }, ids[1]);
    l = await B.ev(async () => { await safeGet('game:NG1QA', true); return { g: JSON.parse(localStorage.getItem('game:NG1QA')), d: _dirtyGames().indexOf('NG1QA') >= 0 }; }); ok(h(l.g, ids[1]).startsWith('56378') && l.d, 'closed right after a tap: the hole stays and is queued', [h(l.g, ids[1]), l.d]); await sync(B);
    // a correction made elsewhere later still wins, and a cleared hole stays cleared
    await A.poll('NG1QA'); await A.score([[ids[1], 0, 4, 2]]); l = await B.ev(async () => JSON.parse(await safeGet('game:NG1QA', true))); ok(h(l, ids[1]).startsWith('4'), 'a later correction from the other phone still comes through', h(l, ids[1]));
    await A.score([[ids[1], 4, null, null]]); await B.ev(async () => { await safeGet('game:NG1QA', true); }); await sync(B); l = await B.ev(async () => JSON.parse(await safeGet('game:NG1QA', true))); ok(h(l, ids[1])[4] === '-', 'a hole cleared on the other phone is not brought back', h(l, ids[1]));
    // ---- tourney settings
    const T = () => cloud.DB.tournaments.find(t => t.id === L.TID), keys = () => Object.keys(T().settings).sort().join(), k0 = keys();
    half(B); let r = await B.ev(async id => t2MergeSettings(id, s => { s.hello = 1; }), L.TID); ok(r === false && keys() === k0, 'reads down: tourney settings untouched, and it says it didn\'t save', [r, keys()]);
    up(B); T().settings.other = 'A'; r = await B.ev(async id => t2MergeSettings(id, s => { s.hello = 1; }), L.TID); ok(r === true && T().settings.hello === 1 && T().settings.other === 'A' && !!T().settings.dayCourses, 'signal back: the change is added to the rest', keys());
    // ---- player list
    const code = 'roster:' + L.UK, R = () => cloud.row(code).data.map(p => p.name).sort().join('|');
    for (const way of ['savePlayerRoster', 'safeSet']) { cloud.row(code).data.push({ name: 'Added Elsewhere' + way, firstName: 'Added', lastName: 'Elsewhere' + way, scoreHistory: [] }); const r0 = R(); half(B);
      await B.ev(async w => { const l = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER) || '[]'); l.push({ name: 'Mine ' + w, firstName: 'Mine', lastName: w, scoreHistory: [] }); if (w === 'safeSet') await safeSet(KEY_PLAYER_ROSTER, JSON.stringify(l), false); else await savePlayerRoster(l); }, way);
      ok(R() === r0, way + ', reads down: the player added on another device is still in the list', R()); const q = await B.ev(() => !!_singletonDirty[KEY_PLAYER_ROSTER]); ok(q, way + ': queued');
      up(B); await B.ev(async () => { await flushDirtySingletons(); }); for (let n = 0; n < 40 && R().indexOf('Mine ' + way) < 0; n++) { await L.sleep(250); if (n % 8 === 7) await B.ev(() => flushDirtySingletons()); }   // a sync already running makes the call return at once
      ok(/Added Elsewhere/.test(R()) && R().indexOf('Mine ' + way) >= 0, way + ', signal back: both players are in', R()); }
    ok(!A.pageerrors.length && !B.pageerrors.length, 'no page errors', A.pageerrors.concat(B.pageerrors).slice(0, 3));
  } catch (e) { fails.push('crashed: ' + String(e && e.stack || e).slice(0, 500)); }
  await b.close(); srv.close(); fails.forEach(f => console.log('  x ' + f)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0); })();
