// qa/qa_v2116_tournament_summary_pool_tiles_modern.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 08:28 (Tournament Summary screenshot): "now just update this tournament summary section".
// Prize-pool tiles: game name as the tile header, amount right, one row per winner with a circle and the count.
//   node qa/qa_v2116_tournament_summary_pool_tiles_modern.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    const r = await p.evaluate((dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const rows = [
        { pot: 'Skins — whole field', winner: 'Britt Hogland ×10, Tommy Hall ×2, Tyler OConnor ×2, Steve Miller ×2', wins: 2, note: '16 skins · prize pool 40', detail: '#5 Britt Hogland · #6 Britt Hogland · #8 Tyler OConnor · #11 Britt Hogland · #12 Britt Hogland · #13 Steve Miller · #14 Steve Miller · #16 Tommy Hall' },
        { pot: 'Long Putt — whole field', winner: 'Kevin Wells', wins: 8, detail: '31\' 0"' },
        { pot: 'Closest to the pin — one pool — whole field', winner: 'Gregory Jackson', wins: 0, note: 'counts toward the CTP pool', detail: '23\' 8"' },
        { pot: 'Most greens in regulation — whole field', winner: 'Britt Hogland & Tommy Hall & Gregory Jackson', wins: 3, detail: '7 GIRs' },
        { pot: 'Fewest putts — whole field', winner: '', wins: 0 },
        { pot: 'Low Net — whole field', winner: 'Bartholomew Featherstonehaugh-Montgomery', wins: -8, detail: '62 net' } ];
      const host = document.createElement('div'); host.id = 'qa-pots'; host.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;padding:12px;background:var(--bg-page, var(--bg))';
      host.innerHTML = _bgPotTableHtml(rows, 'Tournament Summary'); document.body.appendChild(host);
      const br = host.getBoundingClientRect(); const tiles = [...host.querySelectorAll('.bg-pot-tile')];
      const clip = [...host.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > br.right + 1 || q.left < br.left - 1); }).length;
      return { h3: N(host.querySelector('h3').textContent), n: tiles.length, clip, scrollX: host.scrollWidth > host.clientWidth + 1,
        t: tiles.map((t, i) => { const nm = t.querySelector('.bg-pot-nm'), amt = t.querySelector('.bg-pot-amt'), win = t.querySelector('.bg-pot-win'); const ws = [...t.querySelectorAll('.bg-pot-w')];
          const clone = win.cloneNode(true); clone.querySelectorAll('.bg-gt-av').forEach(a => a.remove());
          return { nm: N(nm.textContent), nmPx: parseFloat(getComputedStyle(nm).fontSize), nmW: +getComputedStyle(nm).fontWeight, amt: N(amt.textContent), amtCls: amt.className, amtPx: parseFloat(getComputedStyle(amt).fontSize), amtRight: Math.round(t.getBoundingClientRect().right - amt.getBoundingClientRect().right),
            winText: clone.textContent, want: rows[i].winner, rows: ws.length, avs: t.querySelectorAll('.bg-pot-w .bg-gt-av').length, avW: ws.map(w => { const a = w.querySelector('.bg-gt-av'); return a ? Math.round(a.getBoundingClientRect().width) : 0; }),
            names: ws.map(w => N(w.querySelector('.bg-pot-wn').textContent)), cnt: ws.map(w => N((w.querySelector('.bg-pot-wc') || {}).textContent)), rowH: ws.map(w => Math.round(w.getBoundingClientRect().height)),
            sepShown: [...t.querySelectorAll('.bg-pot-sep')].filter(s => getComputedStyle(s).display !== 'none').length, dets: [...t.querySelectorAll('.bg-pot-det')].map(d => N(d.textContent)), radius: parseFloat(getComputedStyle(t).borderRadius) }; }) };
    }, dark);
    ok(r.h3 === 'Tournament Summary' && r.n === 6, tag + ': six pool tiles under the heading', { h3: r.h3, n: r.n });
    ok(r.clip === 0 && !r.scrollX, tag + ': nothing runs off the side', { clip: r.clip, sx: r.scrollX });
    const [sk, lp, ctp, gir, fp, ln] = r.t;
    ok(r.t.every(t => t.radius >= 12 && t.nmPx >= 14 && t.nmW >= 700 && t.amtPx >= 20 && t.amtRight <= 14), tag + ': game name is the bold header, amount large and pinned right', r.t.map(t => [t.nmPx, t.nmW, t.amtPx, t.amtRight]));
    ok(sk.rows === 4 && sk.avs === 4 && sk.names.join('|') === 'Britt Hogland|Tommy Hall|Tyler OConnor|Steve Miller' && sk.cnt.join('|') === '×10|×2|×2|×2', tag + ': skins - a row per winner with circle and count', sk);
    ok(gir.rows === 3 && gir.avs === 3 && gir.names.join('|') === 'Britt Hogland|Tommy Hall|Gregory Jackson', tag + ': a three-way tie is three rows', gir);
    ok(lp.rows === 1 && lp.avs === 1 && lp.names[0] === 'Kevin Wells' && lp.cnt[0] === '', tag + ': a single winner is one row, no count', lp);
    ok(r.t.filter(t => t.want).every(t => t.winText === t.want), tag + ': the winner text reads exactly as before', r.t.map(t => [t.winText, t.want]));
    ok(r.t.every(t => t.sepShown === 0 && t.avW.every(w => !w || (w >= 26 && w <= 30)) && t.rowH.every(h => h >= 44)), tag + ': separators hidden, circles 28px, rows 44px tall', r.t.map(t => [t.sepShown, t.avW, t.rowH]));
    ok(sk.amt === '2' && /pos/.test(sk.amtCls) && ctp.amt === '—' && /zero/.test(ctp.amtCls) && /neg/.test(ln.amtCls), tag + ': amounts and their colours unchanged', [sk.amt, sk.amtCls, ctp.amt, ln.amt, ln.amtCls]);
    ok(sk.dets.length === 2 && sk.dets[0] === '16 skins · prize pool 40' && /^#5 Britt Hogland/.test(sk.dets[1]) && ctp.dets.join('|') === 'counts toward the CTP pool', tag + ': note and detail lines kept (v2178: the CTP distance moved into the heading)', [sk.dets, ctp.dets]);
    ok(fp.rows === 1 && fp.avs === 0 && fp.names[0] === 'no winner' && fp.dets.length === 0, tag + ': a pool nobody won says so', fp);
    ok(ln.rows === 1 && ln.names[0] === 'Bartholomew Featherstonehaugh-Montgomery', tag + ': a very long name wraps inside the tile', ln);
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#qa-pots').screenshot({ path: '/tmp/v2116_pots_' + W + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? 'FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n') : 'PASS ' + n + '/' + n + ' ' + path.basename(FILE));
  process.exit(fails.length ? 1 : 0);
})();
