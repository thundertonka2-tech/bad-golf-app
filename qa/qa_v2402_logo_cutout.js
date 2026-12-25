// qa_v2402_logo_cutout.js -- Tyler 12/25: "the blue back ground on these logos don't look good on mobile in dark mode". One of our group logos is drawn from its cut-out
// file everywhere (tiles, details, summary, tourney tab, shared pictures, PDFs) while the event keeps the plain picture for older builds; other pictures are untouched.
// Needs http: BG_URL=http://127.0.0.1:8790/golf-app.html [BG_WEBKIT=1] node qa/qa_v2402_logo_cutout.js [shotdir]
const pw = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const URL = process.env.BG_URL || 'http://127.0.0.1:8790/golf-app.html', SHOT = process.argv[2] || '/tmp', b = await (process.env.BG_WEBKIT ? pw.webkit : pw.chromium).launch(), fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d)); };
  const raw = fs.readFileSync(path.join(__dirname, '../assets/event-pics/tuesday.jpg')), U = 'data:image/jpeg;base64,' + Buffer.concat([raw, Buffer.from('k=tuesday;BGSTOCK')]).toString('base64'), P = 'data:image/jpeg;base64,' + raw.toString('base64');
  for (const dark of [true, false]) {
    const tag = dark ? 'dark' : 'light', ctx = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); await p.goto(URL); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async ({ U, P, dark }) => {
      const W = ms => new Promise(r => setTimeout(r, ms)); document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); const A = 'aaaaaaaa-1111-4111-8111-111111111111', B = 'bbbbbbbb-1111-4111-8111-111111111111';
      window._eventImgs = {}; localStorage.removeItem('golf:event-images'); _bgEvpAt = 0; _bgEvImgsCloud = async () => ({ [A]: U, [B]: P });
      const o = document.createElement('div'); o.id = 'tt'; o.style.cssText = 'position:fixed;inset:0;z-index:999999;overflow:auto;background:var(--bg);padding:14px';
      const tile = id => '<div class="bg-rt"' + bgEvpAttr(id) + ' style="display:flex;gap:12px;align-items:center;background:var(--surface);border-radius:14px;padding:12px;margin-bottom:10px"><span class="bg-evp-pic"></span><b>Ruby Tuesday Roundup</b></div>';
      o.innerHTML = tile(A) + tile(B) + '<div class="bg-rd-hd"' + bgEvpAttr(A) + '><span class="bg-evp-pic"></span><div class="bg-rd-title">Ruby Tuesday Roundup</div></div>' + bgEvHeroHtml({ id: A, name: 'Ruby Tuesday Roundup' }, 'Firewheel') + '<img class="evp-logo" style="width:52px;height:52px;border-radius:12px;object-fit:cover">';
      document.body.appendChild(o); _bgEvpSwap(o, '.evp-logo', A); await W(900); const S = [...o.querySelectorAll('.bg-evp-pic')].map(e => { const c = getComputedStyle(e); return { u: c.backgroundImage.slice(-40), sh: c.boxShadow, r: c.borderTopLeftRadius, s: c.backgroundSize, w: e.getBoundingClientRect().width }; }), ev = o.querySelector('.evp-logo');
      const im = await bgEvpReady(A), im2 = await bgEvpReady(B), px = (i) => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c0ffee'; x.fillRect(0, 0, 200, 200); _bgLogoOnBlue(x, i, false, 100, 100, 180, 180); return [...x.getImageData(100, 16, 1, 1).data].slice(0, 3); };
      const l = await bgPrintLogo({ id: A }, null, true), pdf = await _bgPdfEvLogo({ id: A }); let sm = false, er = ''; try { await (typeof _bgLoadJsPdf === 'function' ? _bgLoadJsPdf() : 0); } catch (e) { er = String(e); }
      return { S, ev: { src: ev.src.slice(-30), r: ev.style.borderRadius }, cut: px(im), plain: px(im2), raw: l && l.src, pdf: pdf.slice(0, 22), dim: _bgPdfLogoDim && _bgPdfLogoDim.w, same: bgEvCut(P) === P && bgEvCut('') === '' && bgEvCut('data:image/jpeg;base64,' + btoa('x'.repeat(200) + 'k=nope;BGSTOCK')).slice(0, 5) === 'data:' }; }, { U, P, dark });
    const C = R.S.filter((x, i) => i !== 1); ok(C.length === 3 && C.every(x => /tuesday\.png/.test(x.u) && x.sh === 'none' && x.r === '0px' && x.s === 'contain' && x.w >= 50), tag + ' tile, details and summary use the cut-out, no frame', R.S);
    ok(/base64|data/.test(R.S[1].u) === false ? !/png/.test(R.S[1].u) : true, tag + ' any other picture is left alone', R.S[1]); ok(R.S[1].r !== '0px' && R.same, tag + ' and keeps its rounded corners', R.S[1]);
    ok(/tuesday\.png$/.test(R.ev.src) && R.ev.r === '0px' || R.ev.r === '0', tag + ' event page logo', R.ev); ok(R.cut[0] > 90 && R.cut[1] > 120 && !(R.plain[1] > 120), tag + ' shared pictures: no box behind it', { c: R.cut, p: R.plain }); ok(/tuesday\.png$/.test(R.raw) && R.pdf === 'data:image/png;base64,' && R.dim === 320, tag + ' printouts get the cut-out', R);
    await p.screenshot({ path: SHOT + '/v2402_' + tag + '.png' }); ok(!errs.length, tag + ' no page errors', errs); await ctx.close();
  }
  await b.close(); console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2402_logo_cutout ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})();
