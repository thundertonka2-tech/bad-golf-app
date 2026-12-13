// qa_v2271_tv_board_under_par_green.js -- v2271 (tourney 20), Tyler 12/12 decision 5: on the TV board an under-par
// total is green (it was TV red); colour-blind mode shows under-par blue and over-par orange. Even / over are unchanged.
//   node qa_v2271_tv_board_under_par_green.js golf-app.html [shot.jpg]
const L = require('./qa_v2263_tourney_lib.js'); const path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || ''; const T = L.runner('qa_v2271_tv_board_under_par_green');
  for (const [W, H, dark] of [[1280, 720, false], [390, 844, true]]) {
    const o = W > 1000 ? await L.openDesktop(FILE, W, H) : await L.U.open(FILE, W, dark); await o.p.evaluate(L.PUB); const tag = W + 'px' + (dark ? ' dark' : '');
    const r = await o.p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      const g = window.__pubG(); _bgTvLoad = async () => ({ name: 'Kerbo Group', num_days: 1, settings: {}, rounds: [g] });
      try { document.documentElement.requestFullscreen = () => Promise.resolve(); } catch (e) {}
      await bgTvOpen({ tid: 'ev', key: 'k' }); await wait(700); try { clearInterval(_bgTv.timer); clearInterval(_bgTv.scroll); } catch (e) {}
      const el = document.getElementById('bgtv'); const pick = c => el.querySelector('.bgtv-row .' + c); const col = e => e ? window.__rgb(getComputedStyle(e).color) : null;
      const u = pick('under'), ov = pick('over'); const out = { rows: el.querySelectorAll('.bgtv-row').length, nUnder: el.querySelectorAll('.bgtv-row .under').length, uTxt: u ? u.textContent.trim() : '', under: col(u), over: col(ov), contrast: u ? window.__contrast(col(u), window.__bgOf(u)) : 0 };
      document.body.classList.add('bg-cb'); out.cbUnder = col(u); out.cbOver = col(ov); out.cbContrast = u ? window.__contrast(col(u), window.__bgOf(u)) : 0; document.body.classList.remove('bg-cb'); return out; });
    T.ok(r.rows >= 5 && r.nUnder === 1 && /^[−-]\d/.test(r.uTxt), tag + ': the TV board lists the field; one player is under par', r);
    T.ok(!!r.under && r.under[1] > r.under[0] + 60 && r.under[1] > r.under[2] + 60, tag + ': the under-par total is green (was red)', r.under);
    T.ok(r.contrast >= 4.5, tag + ': readable on the TV board (contrast 4.5 or better)', r.contrast);
    T.ok(!!r.over && r.over[2] > r.over[0] + 40, tag + ': over-par keeps its light blue', r.over);
    T.ok(!!r.cbUnder && r.cbUnder[2] > r.cbUnder[0] + 60 && !!r.cbOver && r.cbOver[0] > r.cbOver[2] + 60 && r.cbContrast >= 4.5, tag + ': colour-blind mode: under-par blue, over-par orange, readable', [r.cbUnder, r.cbOver, r.cbContrast]);
    if (SHOT && W > 1000) await o.p.screenshot({ path: SHOT, type: 'jpeg', quality: 85 });
    T.ok(!o.errs.length, tag + ': no page errors', o.errs); await o.close();
  }
  T.done();
})();
