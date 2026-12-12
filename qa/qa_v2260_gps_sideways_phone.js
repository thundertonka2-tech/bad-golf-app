// qa_v2260_gps_sideways_phone.js -- GPS with the phone turned sideways (844x390): the left-hand game bubbles no longer
// cover the Wind / temperature / Radar box, and the "Turn on location" card fits. Upright (390x844) is unchanged.
//   node qa_v2260_gps_sideways_phone.js golf-app.html [shotdir]
const body = (land) => async ({ ev, ok, tag, shot }) => {
  const R = await ev(async () => { await gps(); for (let i = 0; i < 60 && document.getElementById('gps-loading').classList.contains('show'); i++) await W(200); await W(300); const box = id => { const e = document.getElementById(id); if (!e || !__mq.vis(e)) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const wind = box('gps-wind'), mm = box('gps-moneymatch'), rs = box('gps-right-stack'), track = box('gps-track'), pill = box('gps-pill-drive');
    const hit = (b) => { if (!b) return null; const e = document.elementFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2); return e ? (e.closest('#gps-wind') ? 'wind' : e.closest('#gps-moneymatch') ? 'chips' : (e.id || e.className)) : null; };
    const cut = (a, b) => !!a && !!b && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;
    return { wind, mm, chips: document.querySelectorAll('#gps-moneymatch .gps-mm').length, windHit: hit(wind), coverWind: cut(wind, mm), coverTrack: cut(track, mm), coverRight: cut(rs, mm), coverPill: cut(pill, mm), left: mm ? Math.round(mm.l) : null, over: document.scrollingElement.scrollWidth > innerWidth }; });
  ok(!!R.wind && !!R.mm && R.chips >= 3, tag + ': the map shows the Wind box and the game bubbles', R);
  ok(!R.coverWind && R.windHit === 'wind', tag + ': the game bubbles do not cover the Wind / Radar box', R);
  ok(!R.coverRight && !R.coverPill && (!land || !R.coverTrack), tag + ': the bubbles do not cover the yardage pill, the right-hand stack' + (land ? ' or Track Shot' : ''), R);
  if (!land) ok(R.left === 10, tag + ': upright, the bubbles are exactly where they were (10px from the left)', R.left);
  await shot('gps_' + (land ? 'sideways' : 'upright') + '.jpg');
  if (land) { const D = await ev(async () => { gpsView.close(); await W(300); window.__qaGeoDeny = true; state._gpsDeniedShown = false; try { sessionStorage.clear(); } catch (e) {} await gps(); for (let i = 0; i < 30 && !document.getElementById('gps-denied-panel'); i++) await W(200); await W(300); const p = document.getElementById('gps-denied-panel'); if (!p) return null; const c = p.firstElementChild.getBoundingClientRect(); const bs = [...p.querySelectorAll('button')].map(b => b.getBoundingClientRect()); const sc = p.firstElementChild; sc.scrollTop = 9999; await W(100); const last = bs.length ? p.querySelectorAll('button')[bs.length - 1].getBoundingClientRect() : null; sc.scrollTop = 0; return { top: Math.round(c.top), bottom: Math.round(c.bottom), H: innerHeight, lastReach: last ? last.bottom <= innerHeight : null }; });
    if (D) { ok(D.top >= 0 && D.bottom <= D.H, tag + ': the "Turn on location" card fits the sideways screen (top not cut off)', D); ok(D.lastReach !== false, tag + ': its last button can be reached', D); } }
};
require('./_t.js')('qa_v2260_gps_sideways_phone', [{ vp: 'land', run: body(true) }, { vp: 'main', run: body(false) }]);
