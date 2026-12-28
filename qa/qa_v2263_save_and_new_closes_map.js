// qa_v2263_save_and_new_closes_map.js -- round 13.
// "Active round in progress" chooser opened while the GPS map is up, then "Save current round & start new": the
// "Blank holes" question (and then Round complete) used to be drawn over the old round's map. Now the map is closed
// first. With no map open the button does exactly what it did.
//   node qa_v2263_save_and_new_closes_map.js golf-app.html        (QA_SHOTS=dir saves a picture)
const H = require('./qa_v2263_round_lib.js'); const path = require('path');
const SHOT = process.env.QA_SHOTS || '';
// launch with an invite waiting to a live round (the v2260 flows-06 path): I am joined, on Score, map closed
const PRE = `window.__QA_DB_HOOK=function(DB,h){DB.friendships=DB.friendships.filter(function(f){return f.status!=='pending'});DB.games.forEach(function(r){if(r.data&&r.data.createdBy===h.U1)r.data.createdBy='Kevin Wells';});
 var rec=DB.games.filter(function(r){return /^recent:/.test(r.code)})[0];rec.data=rec.data.filter(function(r){return !/^(LIVE1QA|EVT1QA)$/.test(r.code)});DB.games=DB.games.filter(function(r){return r.code!=='EVT1QA'});};
 try { var pos = { coords: { latitude: 32.8401, longitude: -96.4571, accuracy: 6, altitude: null, altitudeAccuracy: null, heading: null, speed: 0 }, timestamp: Date.now() }; var geo2 = { getCurrentPosition: function (ok) { setTimeout(function () { ok(pos); }, 10); }, watchPosition: function (ok) { setTimeout(function () { ok(pos); }, 10); return 1; }, clearWatch: function () {} }; Object.defineProperty(navigator, 'geolocation', { get: function () { return geo2; }, configurable: true }); } catch (e) {}`;
const st = () => { const vis = e => !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'; const ov = document.getElementById('gps-overlay');
  const dlg = [...document.querySelectorAll('.modal-overlay.show')].filter(vis).map(m => ((m.querySelector('h2,h3') || {}).textContent || '').trim().slice(0, 30));
  return { code: state.game && state.game.code, fin: !!(state.game && state.game.finishedAt), panel: (document.querySelector('.panel.active') || {}).id, map: ov.classList.contains('open') || document.body.classList.contains('gps-open'), dlg, back: state._gpsReturn != null }; };
(async () => {
  const fails = []; let n = 0; const ok = (c, what, d) => { n++; if (!c) fails.push(what + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  const file = process.argv[2] || 'golf-app.html'; const { srv, base } = await H.startServer(path.resolve(file)); const b = await H.launch();
  try {
    for (const withMap of [true, false]) {
      const tag = withMap ? 'map open:' : 'no map:';
      const p = await H.newPage(b, base, { pre: PRE }); await H.boot(p, base); await H.sleep(2500);
      const A = await p.evaluate(st);
      ok(A.code === 'LIVE1QA' && A.panel === 'panel-score' && !A.map, tag + ' start: in a live round on the Score screen, map closed', A);
      if (withMap) { await p.evaluate(() => { const bn = document.getElementById('btn-gps-view'); if (bn) bn.click(); }); await H.sleep(3000); const M = await p.evaluate(st); ok(M.map, tag + ' the GPS button opens the map', M); }
      // the chooser comes up (above the map when it is open), and the player picks Save current round & start new
      await p.evaluate(() => { document.getElementById('btn-new-game').click(); }); await H.sleep(1500);
      const C = await p.evaluate(() => { const m = document.getElementById('new-round-confirm-modal'), bn = document.getElementById('nrc-save-and-new'); const r = bn.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { shown: m.classList.contains('show'), tappable: !!(top && (top === bn || bn.contains(top))), map: document.getElementById('gps-overlay').classList.contains('open') }; });
      ok(C.shown && C.tappable && C.map === withMap, tag + ' the "Active round in progress" chooser is up and its Save button can be tapped' + (withMap ? ' (over the map)' : ''), C);
      await p.evaluate(() => { document.getElementById('nrc-save-and-new').click(); }); await H.sleep(2500);
      // The shared fixture has the wolf picking HIMSELF on hole 6, which the app counts as no pick (v2408, _bgWolfPickOk), so Finish first asks
      // for that pick (v2062). Answer it the way a player would, then the Blank holes question follows. Added in the v2442 full run.
      for (let i = 0; i < 6; i++) { const had = await p.evaluate(() => { const b = document.querySelector('#wolf-finish-modal.show [data-wfp="lone"]'); if (!b) return false; b.click(); return true; }); if (!had) break; await H.sleep(1200); }
      const B = await p.evaluate(st);
      ok(B.dlg.indexOf('Blank holes') >= 0 && B.panel === 'panel-score', tag + ' the "Blank holes" question comes up on the Score screen', B);
      ok(!B.map, tag + ' and the GPS map is NOT open behind it', B);
      if (withMap) ok(!B.back, tag + ' no "Back to map" left over for the round being finished', B);
      if (SHOT && withMap) await p.screenshot({ path: path.join(SHOT, 'save_and_new_blank_holes_390.jpg'), type: 'jpeg', quality: 80 });
      // Finish -> Round complete, still no map
      await p.evaluate(() => { const m = document.getElementById('ui-confirm-modal'); const bn = m && [...m.querySelectorAll('button')].find(x => /^Finish$/.test(x.textContent.trim())); if (bn) bn.click(); }); await H.sleep(3500);
      const F = await p.evaluate(st);
      ok(F.fin && F.dlg.some(d => /Round complete/.test(d)), tag + ' Finish -> the round is finished and Round complete shows', F);
      ok(!F.map, tag + ' with no map behind it', F);
      ok(!p.__log.pageerrors.length, tag + ' no page errors', p.__log.pageerrors.slice(0, 2));
      await p.__close();
    }
  } catch (e) { fails.push('test crashed: ' + String(e && e.stack || e).slice(0, 600)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2263_save_and_new_closes_map ' + (n - fails.length) + '/' + n + '  (' + path.basename(file) + ')'); fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
