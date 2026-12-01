// qa/qa_v2143_banker_panel_tiles.js -- Tyler 12/01: the Banker panel on the score screen in the tile look.
//   node qa/qa_v2143_banker_panel_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 1100 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const paint = () => p.evaluate(async () => { try { renderGameBanners(); } catch (e) {} await new Promise(r => setTimeout(r, 400)); });
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true;
      const K = 'sp-kevin', T = 'sp-tyler', S = 'sp-steve', C = 'sp-chris';
      const g = { code: 'BNKQA', createdAt: Date.now() - 3600e3, updatedAt: Date.now(), startHole: 1, nineMode: 'all18', course: 'QA', courseId: 'qa',
        pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], tees: [{ label: 'Blue', rating: 72, slope: 125 }],
        hcpRules: { pct: 100, basis: 'full', noHandicaps: false, set: true },
        players: [{ id: K, name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', hcp: 0, baseHcp: 0 }, { id: T, name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 0, baseHcp: 0 }, { id: S, name: 'Steve Miller', firstName: 'Steve', lastName: 'Miller', hcp: 0, baseHcp: 0 }, { id: C, name: 'Chris Curry', firstName: 'Chris', lastName: 'Curry', hcp: 0, baseHcp: 0 }],
        games: { banker: { mode: 'rotation', order: 'random', net: false, defaultBet: 5, birdieDouble: 'off', participants: [K, T, S, C] } },
        bankerData: { holes: {}, picks: {}, bankerOrder: [C, K, S, T] }, scores: { [K]: Array(18).fill(null), [T]: Array(18).fill(null), [S]: Array(18).fill(null), [C]: Array(18).fill(null) } };
      gpsResolveMyId = () => T; state.game = g; state.currentHole = 1; state.viewOnlyMode = false; switchTab('score'); try { renderScoreEntry(); } catch (e) {}
      await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      try { renderGameBanners(); } catch (e) {} await new Promise(r => setTimeout(r, 400));
      const box = document.getElementById('banker-player-bets'); if (box) { let el = box; while (el && el !== document.body) { if (getComputedStyle(el).display === 'none') el.style.display = 'block'; el = el.parentElement; } }
    }, dark);
    const read = () => p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const box = document.getElementById('banker-player-bets'); if (!box) return null; const br = box.getBoundingClientRect();
      const rows = [...box.querySelectorAll('.bg-bk-row:not(.bg-bk-banker)')]; const bk = box.querySelector('.bg-bk-banker');
      return { help: !!box.querySelector('details.bg-bk-help'), rows: rows.map(r => ({ nm: N(r.querySelector('strong').textContent), av: !!r.querySelector('.bg-ss-av'), st: N(r.querySelector('.banker-pbet-status').textContent), val: r.querySelector('.banker-pbet-input').value, press: N(r.querySelector('.press-btn').textContent), pressed: r.classList.contains('is-pressed'), radius: parseFloat(getComputedStyle(r).borderTopLeftRadius), h: Math.round(r.getBoundingClientRect().height) })),
        bk: bk && { nm: N(bk.querySelector('strong').textContent), tag: N((bk.querySelector('.bg-bk-tag') || {}).textContent), btns: [...bk.querySelectorAll('.bg-btn')].map(x => N(x.textContent)), av: !!bk.querySelector('.bg-ss-av'), sameLine: Math.abs(bk.querySelector('.bg-ss-av').getBoundingClientRect().top - bk.querySelector('.bg-bk-main').getBoundingClientRect().top) < 30 },
        emoji: /[\u{1F300}-\u{1FAFF}✓]/u.test(box.innerText),
        clip: [...box.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > br.right + 1 || q.left < br.left - 1); }).map(e => e.className).slice(0, 4), over: document.documentElement.scrollWidth > innerWidth + 1 }; });
    let R = await read();
    ok(R && R.help && R.rows.length === 3 && R.rows.every(r => r.av && r.radius >= 12 && r.val === '5' && /value 5/.test(r.st) && r.press === 'Press'), 'A1 ' + tag + ' a tile per player: circle, name, value 5 in the box, Press', R);
    ok(R && R.bk && R.bk.tag === 'Banker' && R.bk.av && R.bk.sameLine && R.bk.btns.join() === 'Banker press,Blind press ×3', 'A2 ' + tag + ' the banker has his own tile with his two moves', R && R.bk);
    ok(R && !R.emoji && !R.clip.length && !R.over, 'A3 ' + tag + ' no emoji, nothing runs off', R && { emoji: R.emoji, clip: R.clip });
    await p.evaluate(() => document.querySelector('#banker-player-bets .bg-bk-row .press-btn').click()); await p.waitForTimeout(800); await paint();
    R = await read();
    ok(R && R.rows[0].pressed && R.rows[0].press === 'Pressed' && /2x/.test(R.rows[0].st), 'B1 ' + tag + ' Press still works: the tile lights up, says Pressed and 2x', R && R.rows[0]);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#banker-player-bets .bg-bk-banker .bg-btn')].find(x => /Blind/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(800); await paint();
    R = await read();
    ok(R && R.bk.btns.includes('Undo blind') && !R.bk.btns.includes('Banker press'), 'B2 ' + tag + ' Blind press still works (one banker move: Undo blind shows)', R && R.bk);
    if (W === 390) await p.locator('#banker-player-bets').screenshot({ path: '/tmp/v2143.png' }).catch(() => {});
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
