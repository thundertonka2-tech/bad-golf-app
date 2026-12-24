// qa/qa_v2182_ui_more_dark_profile.js -- v2182 Tyler decisions Q33, Q36, Q38.
//   Q33 More sheet tiles: no outer border / background -- the icon bubble with its label under it, nothing clipped.
//   Q36 dark mode: the live-round card is #2f6fb0 (white text >= 4.5:1), its white button's blue text too; the primary
//       button fill is #3585cc (dark ink >= 4.5:1). Light mode keeps its colours.
//   Q38 Profile: every section header is bold sentence case in one style; only one "Edit profile" (the top one).
//   node qa/qa_v2182_ui_more_dark_profile.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  const lum = c => { const m = String(c).match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const cr = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const W8 = ms => new Promise(r => setTimeout(r, ms)); const out = {};
      // ---- Q33 More sheet ----
      switchTab('home'); await W8(500); bnavOpenMore(); await W8(700);
      out.more = [...document.querySelectorAll('#bnav-sheet .s-item')].filter(e => e.offsetParent).map(t => {
        const cs = getComputedStyle(t), r = t.getBoundingClientRect(), sic = t.querySelector('.sic'), lbl = t.querySelector('.s-lbl') || t;
        const sr = sic.getBoundingClientRect(), lr = lbl.getBoundingClientRect();
        return { t: (lbl.textContent || '').trim(), bg: cs.backgroundColor, bgi: cs.backgroundImage, bt: cs.borderTopColor, bb: cs.borderBottomColor, bw: parseFloat(cs.borderBottomWidth), sh: cs.boxShadow,
          bubble: getComputedStyle(sic).backgroundImage !== 'none' || getComputedStyle(sic).backgroundColor !== 'rgba(0, 0, 0, 0)',
          below: lr.top >= sr.bottom - 1, inside: lr.bottom <= r.bottom + 0.5 && lr.left >= r.left - 0.5 && lr.right <= r.right + 0.5, clip: lbl.scrollWidth > lbl.clientWidth + 1, h: Math.round(r.height), w: Math.round(r.width) };
      });
      try { bnavCloseMore && bnavCloseMore(); } catch (e) {} document.querySelectorAll('.bnav-sheet.open, .bnav-sheet.show').forEach(s => s.classList.remove('open', 'show'));
      // ---- Q36 live-round card + primary button ----
      const d = document.createElement('div'); d.className = 'bg-rl'; d.innerHTML = '<div class="bg-rl-main"><span class="bg-rl-tag">LIVE</span><div class="bg-rl-crs">Buffalo Creek</div></div><button class="bg-btn bg-btn--full full">Resume scoring</button>';
      document.getElementById('panel-home').appendChild(d);
      const pb = document.createElement('button'); pb.className = 'bg-btn bg-btn--primary primary'; pb.textContent = 'Save'; document.getElementById('panel-home').appendChild(pb);
      await W8(200);
      out.rl = { bg: getComputedStyle(d).backgroundColor, fg: getComputedStyle(d).color, btnBg: getComputedStyle(d.querySelector('button')).backgroundColor, btnFg: getComputedStyle(d.querySelector('button')).color, tagFg: getComputedStyle(d.querySelector('.bg-rl-tag')).color, tagBg: getComputedStyle(d.querySelector('.bg-rl-tag')).backgroundColor };
      out.pb = { bg: getComputedStyle(pb).backgroundColor, fg: getComputedStyle(pb).color };
      d.remove(); pb.remove();
      // ---- Q38 Profile (signed in, with a home course) ----
      _authUser = { id: 'qa-uid', email: 'qa@x' }; isSignedIn = () => true; getMeName = async () => 'Tyler OConnor';
      try { getMyHomeCourse = () => ({ id: 'buffalo-creek', name: 'Buffalo Creek Golf Club' }); } catch (e) {}
      switchTab('profile'); await W8(1200); try { await renderProfile(); } catch (e) {} await W8(400);
      const pn = document.getElementById('panel-profile');
      const heads = [...pn.querySelectorAll(':scope > .card > h2, :scope > .card > h3, :scope > details.card > summary, .bg-prof-h')].filter(e => e.offsetParent).map(h => {
        const cs = getComputedStyle(h); return { t: h.innerText.replace(/\s+/g, ' ').trim(), fs: cs.fontSize, fw: cs.fontWeight, tt: cs.textTransform, ls: cs.letterSpacing, c: cs.color };
      });
      out.heads = heads;
      out.edit = [...pn.querySelectorAll('button, [role="button"]')].filter(e => e.offsetParent && /Edit profile/.test(e.textContent)).map(e => e.id || e.closest('[id]').id);
      return out;
    }, dark);
    // Q33
    ok(R.more.length >= 6, tag + ' M0 More sheet tiles found', R.more.length);
    ok(R.more.every(t => (t.bg === 'rgba(0, 0, 0, 0)' || t.bg === 'transparent') && t.bgi === 'none' && (t.bw === 0 || (/rgba\(0, 0, 0, 0\)/.test(t.bb) && /rgba\(0, 0, 0, 0\)/.test(t.bt))) && (t.sh === 'none' || !t.sh)), tag + ' M1 More tiles have no outer frame (no background, border or shadow)', R.more.slice(0, 3));
    ok(R.more.every(t => t.bubble && t.below && t.inside && !t.clip && t.h >= 44), tag + ' M2 each tile = icon bubble with its label under it, label not clipped, tap area >= 44px', R.more.filter(t => !(t.bubble && t.below && t.inside && !t.clip && t.h >= 44)));
    // Q36
    if (dark) {
      ok(R.rl.bg !== 'rgb(47, 111, 176)', tag + ' D1 live-round card is the normal dark tile, not solid blue (Tyler 12/20)', R.rl);
      ok(cr(R.rl.fg, R.rl.bg) >= 4.5 && cr(R.rl.btnFg, R.rl.btnBg) >= 4.5 && cr(R.rl.tagFg, R.rl.tagBg) >= 4.5, tag + ' D2 white text on the card and the blue text on its white button / tag are >= 4.5:1', { card: cr(R.rl.fg, R.rl.bg).toFixed(2), btn: cr(R.rl.btnFg, R.rl.btnBg).toFixed(2), tag: cr(R.rl.tagFg, R.rl.tagBg).toFixed(2) });
      ok(R.pb.bg === 'rgb(53, 133, 204)' && cr(R.pb.fg, R.pb.bg) >= 4.5, tag + ' D3 dark primary button is #3585cc with >= 4.5:1 text', Object.assign({ cr: cr(R.pb.fg, R.pb.bg).toFixed(2) }, R.pb));
    } else {
      ok(R.rl.bg !== 'rgb(47, 111, 176)' && R.pb.bg !== 'rgb(53, 133, 204)', tag + ' D0 light mode keeps its own blues', { rl: R.rl.bg, pb: R.pb.bg });
    }
    // Q38
    const H = R.heads, sig = h => [h.fs, h.fw, h.tt, h.ls, h.c].join('|');
    const want = ['Appearance', 'Language', 'Home course', 'Additional settings', 'Push notifications', 'Tournament notifications', 'My clubs', 'My shots', 'Account'];
    ok(want.every(w => H.some(h => h.t === w)), tag + ' P1 every Profile section header reads in sentence case', H.map(h => h.t));
    ok(H.length >= 9 && new Set(H.map(sig)).size === 1 && parseInt(H[0].fw) >= 700 && H[0].tt === 'none', tag + ' P2 all Profile section headers share one bold, non-uppercase style', H);
    ok(R.edit.length === 1 && R.edit[0] === 'profile-me-body', tag + ' P3 one "Edit profile" button, in the profile card at the top', R.edit);
    ok(!errs.length, tag + ' Z no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
