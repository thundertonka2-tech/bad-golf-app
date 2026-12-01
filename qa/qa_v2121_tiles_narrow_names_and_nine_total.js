// qa/qa_v2121_tiles_narrow_names_and_nine_total.js -- Tyler 11/30 13:30 (iPhone, Tournaments results sheet):
// "we need the names to read clearly it is wrapping them incorrectly" (Hunte/r, Micha/el) and "if they get a bogey on
// hole 9 or 18 the text is coverd by the border" (the OUT / IN total and its net sat under hole 9's box).
// The tiles are checked at the narrow widths that sheet gives them.   node qa/qa_v2121_... golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true;
      const PARS = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], SIS = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
      const pl = [['Hunter Reed', 20], ['Michael Wells', 31], ['Christopher Featherstone', 12], ['Al Wu', 6]].map((x, i) => ({ id: 'p' + i, name: x[0], firstName: x[0].split(' ')[0], lastName: x[0].split(' ')[1], hcp: x[1], rawHcp: x[1] }));
      const scores = {}; pl.forEach((x, i) => { scores[x.id] = PARS.map((par, h) => par + ((h === 8 || h === 17) ? 1 : (i === 1 ? 2 + (h % 2) : (i + h) % 3))); });   // bogey on 9 and 18 for everyone; Michael well over
      state.game = { code: 'QNW', players: pl, scores, pars: PARS, sis: SIS, course: 'QA', createdAt: Date.now(), games: {} };
      state.currentHole = 18; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); }, dark);
    for (const CW of [285, 262, 235, 340]) {
      if (CW > W - 20) continue;
      const tag = W + 'px' + (dark ? ' dark' : '') + ' / tiles ' + CW + 'px';
      const S = await p.evaluate(async (CW) => { const host = document.getElementById('bg-sc-stand'); host.style.width = CW + 'px'; host.style.maxWidth = CW + 'px'; _bgScStand.open = {}; _bgScStand.seeded[String(state.game.code)] = 1; state.game.players.forEach(x => { _bgScStand.open[x.id] = 1; }); bgScStandPaint(state.game); await new Promise(r => setTimeout(r, 400));
        const R = e => e.getBoundingClientRect(); const hit = (a, b) => !(a.right <= b.left + 0.5 || b.right <= a.left + 0.5 || a.bottom <= b.top + 0.5 || b.bottom <= a.top + 0.5);
        const cards = [...host.querySelectorAll('.bg-ss-card')];
        return cards.map(c => { const nm = c.querySelector('.bg-ss-name'); const cr = R(c); const lh = parseFloat(getComputedStyle(nm).lineHeight) || parseFloat(getComputedStyle(nm).fontSize) * 1.15;
          const rng = document.createRange(); rng.selectNodeContents(nm); const lines = new Set([...rng.getClientRects()].map(r => Math.round(r.top))).size; const words = nm.textContent.trim().split(/\s+/).length;
          const big = c.querySelector('.bg-ss-big'), chev = c.querySelector('.bg-ss-chev'), av = c.querySelector('.bg-ss-av');
          const nines = [...c.querySelectorAll('.bg-ss-line-s')].map(line => { const cells = [...line.querySelectorAll('.bg-ss-cell')]; const last = cells[cells.length - 1]; const mk = last.querySelector('.bg-ss-mark'); const sum = line.querySelector('.bg-ss-sum'); const net = line.querySelector('.bg-ss-net'); const lab = line.querySelector('.bg-ss-lab'); const first = cells[0].querySelector('.bg-ss-mark');
            const sumTxt = sum ? [...sum.childNodes].map(nd => { const r2 = document.createRange(); r2.selectNodeContents(nd); return r2.getBoundingClientRect(); }) : [];
            return { bog: /bg-ss-bog|bg-ss-dbl/.test(mk.className), over: sumTxt.some(r => r.width && hit(r, R(mk))), netOver: net ? hit(R(net), R(mk)) : false, labOver: lab && first ? hit(R(lab), R(first)) : false, out: sumTxt.some(r => r.width && r.right > cr.right + 0.5), mk: Math.round(R(mk).width), gap: sum ? Math.round(Math.min(...sumTxt.filter(r => r.width).map(r => r.left)) - R(mk).right) : null }; });
          const hn = [...c.querySelectorAll('.bg-ss-line')].filter(l => !l.classList.contains('bg-ss-line-s')).map(l => { const k = [...l.children]; const a = k[k.length - 2], z = k[k.length - 1]; const ra = document.createRange(); ra.selectNodeContents(a); const rz = document.createRange(); rz.selectNodeContents(z); const A = ra.getBoundingClientRect(), Z = rz.getBoundingClientRect(); return (A.width && Z.width) ? Math.round(Z.left - A.right) : 9; });
          return { name: nm.textContent.trim(), lines, words, nameFs: parseFloat(getComputedStyle(nm).fontSize), clip: nm.scrollWidth > nm.clientWidth + 1, inCard: R(big).right <= cr.right && R(chev).right <= cr.right + 0.5 && R(av).left >= cr.left, bigOverName: hit(R(big), (() => { const r = document.createRange(); r.selectNodeContents(nm); return r.getBoundingClientRect(); })()), nines, hnGap: Math.min(...hn) }; }); }, CW);
      ok(S.length === 4 && S.every(c => c.lines <= c.words), tag + ': no name is broken in the middle of a word', S.map(c => [c.name, c.lines, c.nameFs]));
      ok(S.every(c => !c.clip && c.inCard && !c.bigOverName && c.nameFs >= 14), tag + ': name, score and arrow all stay inside the tile, name 14px or larger, nothing on top of it', S.map(c => [c.name, c.clip, c.inCard, c.bigOverName, c.nameFs]));
      ok(S.every(c => c.nines.length === 2 && c.nines.every(x => x.bog && !x.over && !x.netOver && !x.out && x.gap >= 1)), tag + ': a bogey box on hole 9 / 18 does not touch the OUT / IN total or its net', S.map(c => c.nines.map(x => [x.over, x.netOver, x.out, x.gap, x.mk])));
      ok(S.every(c => c.nines.every(x => !x.labOver && x.mk >= 18) && c.hnGap >= 1), tag + ': "Score" does not run into hole 1 / 10, boxes 18px or wider, "9" and "OUT" apart', S.map(c => [c.nines.map(x => [x.labOver, x.mk]), c.hnGap]));
      if (W === 390 && CW === 285) await p.locator('#bg-sc-stand').screenshot({ path: '/tmp/v2121_narrow.png' });
    }
    ok(errs.length === 0, W + ': no page errors', errs);
    await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED')); process.exit(fails.length ? 1 : 0);
})();
