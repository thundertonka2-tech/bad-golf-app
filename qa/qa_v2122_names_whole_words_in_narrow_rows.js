// qa/qa_v2122_names_whole_words_in_narrow_rows.js -- Tyler 11/30 17:58 (iPhone 320pt, results sheet): Tournament total
// showed "Britt / Hoglan / d", Putts & greens showed names a syllable per line. Rows checked at the widths that sheet
// gives them.   node qa/qa_v2122_names_whole_words_in_narrow_rows.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    for (const CW of [235, 262, 300, 358]) {
      if (CW > W - 20) continue;
      const tag = W + 'px' + (dark ? ' dark' : '') + ' / rows ' + CW + 'px';
      const S = await p.evaluate(async ([CW, dark]) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
        const NAMES = [['Britt Hogland', 104], ['Larry Perkins', 50], ['Michael Wells', -10], ['Tyler OConnor', -1017], ['Christopher Featherstone', -40]];
        const av = nm => bgAvCircleHtml({ id: 'n:' + nm, name: nm }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', null, false);
        const fmt = v => (v > 0 ? '+' : '') + v; const cls = v => v > 0 ? 'pos' : (v < 0 ? 'neg' : 'zero');
        let old = document.getElementById('qa-rows'); if (old) old.remove();
        const host = document.createElement('div'); host.id = 'qa-rows'; host.style.cssText = 'position:fixed;left:8px;top:0;bottom:0;z-index:99999;overflow:auto;background:var(--bg-surface-2, var(--bg));width:' + CW + 'px';
        host.innerHTML = '<div id="bg-et-total" class="bg-et-list">' + NAMES.map((x, i) => '<div class="bg-et-row"><span class="bg-et-pos" data-noi18n>' + (i === 3 ? 'T4' : i + 1) + '</span>' + av(x[0]) + '<span class="bg-et-nm">' + x[0] + '</span> <span class="rt-bd-money bg-et-amt ' + cls(x[1]) + '">' + fmt(x[1]) + '</span></div>').join('') + '</div>'
          + '<div class="bg-fs-list" style="margin-top:12px">' + NAMES.map((x, i) => '<div class="bg-fs-row">' + av(x[0]) + '<div class="bg-fs-main"><strong>' + (i + 1) + '. ' + x[0] + '</strong><div class="small-text">Net 72</div></div><strong class="bg-fs-amt ' + cls(x[1]) + '">' + fmt(x[1]) + '</strong></div>').join('') + '</div>'
          + '<div class="bg-et-grp" style="margin-top:12px"><div class="bg-et-ghd">Skins</div>' + NAMES.map(x => '<div class="bg-et-row">' + av(x[0]) + '<span class="bg-et-nm">' + x[0] + '</span> <span class="bg-et-amt ' + cls(x[1]) + '">' + fmt(x[1]) + '</span></div>').join('') + '</div>'
          + bgStatTableHtml(NAMES.map((x, i) => ({ name: x[0], puttHoles: 18, putts: 21 + i * 3, girHoles: 18, girs: 7 - i })), 'Putts & greens');
        document.body.appendChild(host); await new Promise(r => setTimeout(r, 250));
        const R = e => e.getBoundingClientRect(); const hr = R(host);
        const lines = el => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top))).size; };
        const words = el => el.textContent.trim().split(/\s+/).length;
        const row = (rw, nmSel, endSel) => { const nm = rw.querySelector(nmSel), end = rw.querySelector(endSel), a = rw.querySelector('.bg-gt-av'); const rr = R(rw); return { name: nm.textContent.trim(), lines: lines(nm), words: words(nm), fs: parseFloat(getComputedStyle(nm).fontSize), in: R(end).right <= rr.right + 0.5 && R(end).left >= rr.left && rr.right <= hr.right + 0.5, clear: R(nm).right <= R(end).left + 0.5 || R(nm).bottom <= R(end).top + 0.5, av: Math.round(R(a).width) }; };
        return { et: [...host.querySelectorAll('#bg-et-total .bg-et-row')].map(r => row(r, '.bg-et-nm', '.bg-et-amt')), fs: [...host.querySelectorAll('.bg-fs-row')].map(r => row(r, '.bg-fs-main strong', '.bg-fs-amt')), grp: [...host.querySelectorAll('.bg-et-grp .bg-et-row')].map(r => row(r, '.bg-et-nm', '.bg-et-amt')),
          stt: [...host.querySelectorAll('.bg-stt-row')].map(r => { const o = row(r, '.bg-stt-nm', '.bg-stt-boxes'); const bx = [...r.querySelectorAll('.bg-stt-box')].map(R); o.boxes = bx.length; o.sameLine = bx.length === 2 && Math.abs(bx[0].top - bx[1].top) < 1; o.boxIn = bx.every(q => q.right <= R(r).right + 0.5 && q.left >= R(r).left); return o; }), scrollX: host.scrollWidth > host.clientWidth + 1 }; }, [CW, dark]);
      const all = S.et.concat(S.fs, S.grp, S.stt);
      ok(S.et.length === 5 && S.fs.length === 5 && S.grp.length === 5 && S.stt.length === 5 && all.every(r => r.lines <= r.words - (r.name === '1. Britt Hogland' ? 0 : 0)), tag + ': no name breaks inside a word (lines never exceed words)', all.filter(r => r.lines > r.words).map(r => [r.name, r.lines, r.fs]));
      ok(all.every(r => r.in && r.clear) && !S.scrollX, tag + ': amount / stat boxes stay inside the row and off the name; nothing scrolls sideways', all.filter(r => !r.in || !r.clear).map(r => r.name));
      ok(all.every(r => r.fs >= 14 && r.av >= 26), tag + ': names 14px or larger, circles 26px or larger', all.map(r => [r.fs, r.av]));
      ok(S.stt.every(r => r.boxes === 2 && r.sameLine && r.boxIn), tag + ': Putts and GIR boxes stay together on one line', S.stt);
      if (CW === 235 && W === 390) await p.locator('#qa-rows').screenshot({ path: '/tmp/v2122_rows.png' });
    }
    ok(errs.length === 0, W + ': no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED')); process.exit(fails.length ? 1 : 0);
})();
