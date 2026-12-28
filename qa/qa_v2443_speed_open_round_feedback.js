// qa/qa_v2443_speed_open_round_feedback.js -- v2443 (overnight speed test): opening a round the phone has to fetch on a
// slow line shows a "Loading the round…" spinner pill instead of nothing. One simulated phone on the fake cloud of
// qa_v2263_netguard_lib (real supabase-js in the page); the cloud's answers are held back 4 s.
//   * the pill is up within ~1 s of the tap and gone when the round opens (red before v2443: nothing on screen)
//   * the round still opens on the Score screen, and a round already on the phone opens with NO pill
//   * a read that fails outright takes the pill away again and the "not found" message still shows
//   * 320 px wide: the pill fits the screen
//   node qa/qa_v2443_speed_open_round_feedback.js golf-app.html
const path = require('path'), L = require('./qa_v2263_netguard_lib.js');
(async () => { const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const { srv, base } = await L.startServer(FILE), b = await L.launch(); const fails = []; let n = 0;
  const ok = (c, nm, d) => { n++; if (!c) fails.push(nm + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 420) : '')); };
  try {
    const cloud = L.makeCloud(), h0 = cloud.handle; let delay = 0;
    cloud.handle = async (route, P) => { const r = route.request(); if (delay && r.method() === 'GET' && /\/rest\/v1\/games\?/.test(r.url()) && /NG[12]QA/.test(r.url())) await L.sleep(delay); return h0(route, P); };
    const A = await L.newPhone(b, base, cloud, 0, 'A');
    const watch = (code) => A.ev(async (code) => { const t0 = performance.now(), seen = { first: -1, last: -1, text: null, w: 0, left: 0, right: 0 }; let done = false; const p = openRecent({ code }).then(() => { done = true; }, () => { done = true; });
      while (!done && performance.now() - t0 < 30000) { const el = document.querySelector('.bg-busy-pill'); if (el) { const r = el.getBoundingClientRect(); if (seen.first < 0) { seen.first = Math.round(performance.now() - t0); seen.text = el.textContent; seen.w = Math.round(r.width); seen.left = Math.round(r.left); seen.right = Math.round(r.right); } seen.last = Math.round(performance.now() - t0); } await new Promise(z => setTimeout(z, 50)); }
      await p; await new Promise(z => setTimeout(z, 300)); return { seen, ms: Math.round(performance.now() - t0), pillLeft: !!document.querySelector('.bg-busy-pill'), code: state.game && state.game.code, tab: (document.querySelector('.tab.active') || { dataset: {} }).dataset.tab, toast: (document.getElementById('toast') || {}).textContent || '', vw: innerWidth }; }, code);
    // 1. slow line, a round this phone has never opened
    await A.ev(() => { try { localStorage.removeItem('game:NG1QA'); localStorage.removeItem('game:NG2QA'); } catch (e) {} }); delay = 4000;
    let r = await watch('NG1QA');
    ok(r.seen.first >= 0 && r.seen.first < 1500, 'slow line: the loading pill is on screen within 1.5 s of the tap (red before v2443)', r);
    ok(/Loading the round|Cargando|라운드|ラウンド|加载/.test(r.seen.text || ''), 'it says the round is loading', r.seen.text);
    ok(r.ms >= 3500 && r.seen.last >= 3500, 'it stays up for the whole 4 s wait', [r.seen.last, r.ms]);
    ok(!r.pillLeft, 'and is gone once the round is open');
    ok(r.code === 'NG1QA' && r.tab === 'score', 'the round opened on the Score screen as before', [r.code, r.tab]);
    await A.ev(() => { try { if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('home'); }); await L.sleep(500);
    // 2. the same round again, now on the phone: opens at once, no pill
    delay = 0; await L.sleep(6000);   // let any held-back background read finish first
    r = await watch('NG1QA');
    ok(r.code === 'NG1QA' && (r.ms > 900 || r.seen.first < 0), 'a round already on the phone opens at once, with no pill', r);
    await A.ev(() => { try { if (document.body.classList.contains('gps-open')) gpsView.close(); } catch (e) {} switchTab('home'); }); await L.sleep(500);
    // 3. the read fails outright: pill never stays behind, the message still shows
    await A.ev(() => { try { localStorage.removeItem('game:NG2QA'); } catch (e) {} }); A.net.reads = 'abort'; r = await watch('NG2QA'); A.net.reads = 'ok';
    ok(!r.pillLeft, 'a failed read leaves no pill behind', r);
    ok(/not found|deleted/i.test(r.toast), 'and the usual message still shows', r.toast);
    // 4. 320 px wide phone: the pill fits
    await A.page.setViewportSize({ width: 320, height: 640 }); await A.ev(() => { try { localStorage.removeItem('game:NG2QA'); } catch (e) {} }); delay = 2500; r = await watch('NG2QA');
    ok(r.seen.first >= 0 && r.seen.left >= 0 && r.seen.right <= 320 && r.seen.w > 60, '320 px: the pill is inside the screen', r.seen);
    ok(!A.pageerrors.length, 'no page errors', A.pageerrors.slice(0, 3));
    await A.close();
  } catch (e) { fails.push('FATAL ' + String(e && e.stack || e).slice(0, 400)); }
  await b.close(); srv.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2443_speed_open_round_feedback  ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})();
