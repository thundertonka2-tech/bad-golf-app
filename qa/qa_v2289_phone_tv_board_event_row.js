// qa_v2289_phone_tv_board_event_row.js -- v2289 (Tyler 12/15 screenshots): the TV board on a phone is one readable column,
// the tournament card's "Event page" row never runs under its buttons (320 wide = iPhone with Display Zoom), and places
// carry on down the second table when a big field is split in two on a TV.
//   node qa/qa_v2289_phone_tv_board_event_row.js golf-app.html [shot folder]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2289_phone_tv_board_event_row');
  for (const [W, H] of [[320, 693], [390, 844], [430, 932], [1280, 720]]) {
    const o = W > 1000 ? await L.openDesktop(FILE, W, H) : await L.U.open(FILE, W, true); await o.p.evaluate(L.PUB); const tag = W + 'px';
    await o.p.evaluate(async () => { document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const g = window.__pubG(); _bgTvLoad = async () => ({ name: 'Kerbo - Saturday 11/21', num_days: 1, settings: {}, rounds: [g] });
      bgPotRowsForEvent = () => [{ pot: 'Skins — whole field', winner: 'Greg Adear ×5, Steve Miller ×5, Britt Hogland, Jeremy Waddle, Tyler OConnor', wins: 0 }, { pot: 'Long Putt — whole field', winner: 'Tyler OConnor', wins: 10, detail: '28\' 8"' }, { pot: 'Closest to the Pin, #17', winner: 'Steve Miller', wins: 10, detail: '5\' 2"' }, { pot: 'Low Net — whole field', winner: 'Jeremy Waddle', wins: 10, detail: '66 net' }];
      try { document.documentElement.requestFullscreen = () => Promise.resolve(); } catch (e) {}
      await bgTvOpen({ t: { id: 'ev', name: 'Kerbo', settings: {} }, tid: 'ev' }); await new Promise(r => setTimeout(r, 900)); try { clearInterval(_bgTv.timer); clearInterval(_bgTv.scroll); } catch (e) {} });
    const r = await o.p.evaluate(() => { const el = document.getElementById('bgtv'); const R = e => e.getBoundingClientRect(); const pools = [...el.querySelectorAll('.bgtv-pool')]; const lines = e => Math.round(R(e).height / parseFloat(getComputedStyle(e).lineHeight));
      const ev = el.querySelector('.bgtv-ev');
      return { n: pools.length, w: pools.map(p => Math.round(R(p).width)), left: pools.map(p => Math.round(R(p).left)), skin: pools.length ? pools[0].querySelectorAll('.ln').length : 0, hs: pools.map(p => Math.round(R(p).height)), clipped: pools.filter(p => p.querySelector('.t').scrollWidth > p.querySelector('.t').clientWidth + 1).length,
        over: el.scrollWidth - el.clientWidth, evCut: ev.scrollWidth > ev.clientWidth + 1, rows: el.querySelectorAll('.bgtv-row').length, nameCut: [...el.querySelectorAll('.bgtv-row .n')].filter(x => x.textContent && x.scrollWidth > x.clientWidth + 1).length, close: R(el.querySelector('#bgtv-x')).height, scrolls: getComputedStyle(el.querySelector('.bgtv-body') || el).overflowY }; });
    if (SHOT) await o.p.screenshot({ path: path.join(SHOT, 'tv_' + W + '.png') });
    if (W < 1000) {
      T.ok(r.n === 4 && new Set(r.left).size === 1 && r.w.every(w => w >= W - 30), tag + ' one pool per line, full width', r);
      T.ok(r.skin === 5, tag + ' each skins winner on his own line', r);
      T.ok(!r.clipped && !r.evCut && r.over <= 0, tag + ' titles and the event name are not cut, nothing sideways', r);
      T.ok(r.scrolls === 'auto' && r.close >= 44, tag + ' the board scrolls and Close is always there', r);
    } else T.ok(r.n >= 1 && r.over <= 0, tag + ' a TV shows the pools in the side window', r);
    T.ok(W > 1000 || !r.nameCut, tag + ' player names are not cut', r); T.ok(r.rows >= 5, tag + ' the field is listed', r.rows);
    if (W > 1000) { const p = await o.p.evaluate(() => { const rows = Array.from({ length: 16 }, (_, i) => ({ name: 'P' + i, toPar: i === 8 ? 7 : i, gross: 70 + i, holesToday: 18, holesTotal: 18, thru: 'F' })); const s = _bgTvSort(rows); const d = document.createElement('div'); d.innerHTML = _bgTvTable(s.slice(8), '', false, s); return [...d.querySelectorAll('.bgtv-row .p')].map(x => x.textContent); });
      T.ok(p[0] === 'T8' && p[1] === '10' && p[7] === '16', 'second table carries the places on', p); }
    else {
      await o.p.evaluate(() => { try { bgTvClose(); } catch (e) {} const d = document.createElement('div'); d.id = 'qarow'; d.className = 'card'; d.style.cssText = 'position:fixed;left:35px;right:35px;top:120px;z-index:99999;padding:12px;background:#fff'; bgT2WebLinkUrl = () => 'https://officialbadgolf.com/app/?e=1'; d.innerHTML = bgT2WebLinkStrip({ id: 'x1', name: 'Kerbo', settings: {} }, true); document.body.appendChild(d); document.documentElement.setAttribute('data-theme', 'light'); });
      const q = await o.p.evaluate(() => { const R = e => e.getBoundingClientRect(), d = document.getElementById('qarow'), t = d.querySelector('.t2wl-row span'), b = [...d.querySelectorAll('button')]; const hit = [...d.querySelectorAll('svg')].some(x => !(R(x).left >= R(t).right || R(x).right <= R(t).left)); return { hit, cut: t.scrollWidth > t.clientWidth + 1, th: R(t).height, b: b.map(x => [Math.round(R(x).left), Math.round(R(x).right), Math.round(R(x).height)]), box: [R(d).left, R(d).right] }; });
      // v2470: a tap opens the page; with no link yet the organizer's tap makes it once, then opens it; a failed save says so
      const z = await o.p.evaluate(async () => { const d = document.getElementById('qarow'), keep = [bgT2WebLinkUrl, _bgOpenExternal, t2MergeSettings, t2Get, t2CanManage, showToast], op = [], say = []; let st = {}, fail = true, saves = 0; _bgOpenExternal = u => { op.push(u); }; showToast = m => say.push(m); t2CanManage = () => true; t2Get = async () => ({ id: 'x1', name: 'K', settings: st }); t2MergeSettings = async (i, f) => { saves++; if (fail) return false; f(st); return true; }; const W = () => new Promise(r => setTimeout(r, 650)), b = () => d.querySelector('button');
        bgT2WebLinkWire(d); b().click(); const a = op.slice(); op.length = 0; bgT2WebLinkUrl = t => t.settings.pageKey ? 'https://x/?k=' + t.settings.pageKey : ''; d.innerHTML = bgT2WebLinkStrip({ id: 'x1', settings: {} }); bgT2WebLinkWire(d); b().click(); await W(); const f = [op.length, say.join(), b().textContent, b().disabled]; fail = false; say.length = 0; b().click(); b().click(); await W(); const m = [op.length, op[0] === 'https://x/?k=' + st.pageKey, saves, say.join(), b().textContent]; b().click(); await W(); const again = [op.length, saves]; t2CanManage = () => false; const player = bgT2WebLinkStrip({ id: 'x1', settings: {} }); [bgT2WebLinkUrl, _bgOpenExternal, t2MergeSettings, t2Get, t2CanManage, showToast] = keep; return { a, f, m, again, player }; });
      T.ok(z.a.join() === 'https://officialbadgolf.com/app/?e=1', tag + ' a tap opens the page', z); T.ok(z.f[0] === 0 && /try again/.test(z.f[1]) && z.f[2] === 'Event page' && !z.f[3], tag + ' a failed save says so and can be tapped again', z); T.ok(z.m[0] === 1 && z.m[1] && z.m[2] === 2 && /ready/.test(z.m[3]) && z.m[4] === 'Event page' && z.again.join() === '2,2' && z.player === '', tag + ' first tap makes the link once and opens it', z);
      if (SHOT) await o.p.screenshot({ path: path.join(SHOT, 'row_' + W + '.png'), clip: { x: 0, y: 100, width: W, height: 200 } });
      T.ok(!q.hit && !q.cut && q.th < 30, tag + ' "Event page" is on one line, clear of the icons', q);
      T.ok(q.b.length === 1 && q.b.every(x => x[2] >= 44 && x[1] <= q.box[1]), tag + ' one button, 44px tall, inside the card', q);
    }
    T.ok(!o.errs.length, tag + ' no page errors', o.errs); await o.close();
  }
  T.done();
})();
