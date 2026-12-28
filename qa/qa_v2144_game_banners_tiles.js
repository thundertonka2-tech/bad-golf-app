// qa/qa_v2144_game_banners_tiles.js -- Tyler 12/01: Wolf / Captain and every other game panel on the score
// screen in the Banker tile look.
//   node qa/qa_v2144_game_banners_tiles.js golf-app.html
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
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark'); saveGame = async () => true;
      const K = 'sp-kevin', T = 'sp-tyler', S = 'sp-steve', C = 'sp-chris'; const ids = [K, T, S, C];
      const g = { code: 'WOLFQA', createdAt: Date.now() - 3600e3, updatedAt: Date.now(), startHole: 1, nineMode: 'all18', course: 'QA', courseId: 'qa',
        pars: [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis: [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2], tees: [{ label: 'Blue', rating: 72, slope: 125 }],
        hcpRules: { pct: 100, basis: 'full', noHandicaps: false, set: true },
        players: [{ id: K, name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', hcp: 0 }, { id: T, name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 0 }, { id: S, name: 'Steve Miller', firstName: 'Steve', lastName: 'Miller', hcp: 0 }, { id: C, name: 'Chris Curry', firstName: 'Chris', lastName: 'Curry', hcp: 0 }],
        games: { wolf: { value: 1, participants: ids, order: ids } }, wolfData: { holes: {} }, scores: { [K]: Array(18).fill(null), [T]: Array(18).fill(null), [S]: Array(18).fill(null), [C]: Array(18).fill(null) } };
      gpsResolveMyId = () => T; state.game = g; state.currentHole = 1; state.viewOnlyMode = false; switchTab('score'); try { renderScoreEntry(); } catch (e) {}
      await new Promise(r => setTimeout(r, 1200)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      try { renderGameBanners(); } catch (e) {} await new Promise(r => setTimeout(r, 400));
      const box = document.getElementById('game-banners'); let el = box; while (el && el !== document.body) { if (getComputedStyle(el).display === 'none') el.style.display = 'block'; el = el.parentElement; }
    }, dark);
    const read = () => p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const w = document.querySelector('#game-banners .turn-banner.bg-wolf'); if (!w) return null; const br = w.getBoundingClientRect();
      return { radius: parseFloat(getComputedStyle(w).borderTopLeftRadius), bg: getComputedStyle(w).backgroundColor, av: !!w.querySelector('.bg-wolf-hd .bg-ss-av, .bg-wolf-hd .bg-scr-avs .bg-av'),   /* v2408 (Wolf full test): the captain header draws the shared player bubbles (_bgScrBubbles: the wolf, and his partner once picked) instead of the one .bg-ss-av circle */ nm: N(w.querySelector('.bg-wolf-hm strong').textContent), tag: N((w.querySelector('.bg-wolf-tag') || {}).textContent), st: N(w.querySelector('.bg-wolf-st').textContent),
        btns: [...w.querySelectorAll('.controls .bg-btn')].map(x => ({ t: N(x.textContent), on: x.classList.contains('wolf-sel'), bg: getComputedStyle(x).backgroundColor, h: Math.round(x.getBoundingClientRect().height) })),
        pend: w.classList.contains('bg-wolf-pend'), warn: N((w.querySelector('.bg-wolf-warn') || {}).textContent), emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(w.innerText),
        clip: [...w.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > br.right + 1 || q.left < br.left - 1); }).length }; });
    let R = await read();
    ok(R && R.radius >= 12 && R.av && R.nm && R.tag === 'Captain' && R.st === 'No pick yet', 'A1 ' + tag + ' captain tile: circle, name, Captain tag, "No pick yet"', R);
    ok(R && R.btns.map(x => x.t).join() === 'Pick partner,Lone Wolf 2x,Blind 3x' && R.btns.every(x => x.h >= 44 && !x.on) && !R.emoji && !R.clip, 'A2 ' + tag + ' three choice buttons, no emoji, nothing cut off', R);
    await p.evaluate(() => document.querySelector('#game-banners [data-wolf-action="lone"]').click()); await p.waitForTimeout(700);
    R = await read();
    const lone = R && R.btns.find(x => x.t === 'Lone Wolf 2x'), pick = R && R.btns.find(x => x.t === 'Pick partner');
    ok(R && lone.on && lone.bg !== pick.bg && /^Lone Wolf( · 2x)?$/.test(R.st) /* v2408: the status line reads "Lone Wolf"; the 2x is on the button ("Lone Wolf 2x") */ && R.btns.some(x => x.t === 'Clear'), 'B1 ' + tag + ' Lone Wolf still works: filled, status says it, Clear appears', R);
    await p.evaluate(() => document.querySelector('#game-banners [data-wolf-action="clear"]').click()); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('#game-banners [data-wolf-action="pick"]').click()); await p.waitForTimeout(600);
    const M = await p.evaluate(() => { const g = document.querySelector('#wolf-pick-options .wolf-pick-grid'); if (!g) return null; const bs = [...g.querySelectorAll('button')]; return { n: bs.length, av: bs.filter(x => x.querySelector('.bg-ss-av')).length, txt: bs.map(x => x.innerText.trim()), emoji: /✅/.test(g.innerText) }; });
    ok(M && M.n >= 3 && M.av === M.n && !M.emoji, 'B2 ' + tag + ' Pick partner: each player shows a circle and name', M);
    await p.evaluate(async () => { const bs = document.querySelectorAll('#wolf-pick-options .wolf-pick-grid button'); if (bs[0]) bs[0].click(); await new Promise(r => setTimeout(r, 500)); document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); try { renderGameBanners(); } catch (e) {} await new Promise(r => setTimeout(r, 300)); });
    R = await read();
    ok(R && /^Partner: /.test(R.st) && R.btns.find(x => x.t === 'Pick partner').on, 'B3 ' + tag + ' picked partner shows on the tile', R);
    // pick missing: scores in, no pick
    await p.evaluate(async () => { const g = state.game; g.wolfData.holes[1] = {}; g.players.forEach(pl => { g.scores[pl.id][0] = 4; }); try { renderGameBanners(); } catch (e) {} await new Promise(r => setTimeout(r, 300)); });
    R = await read();
    ok(R && R.pend && /Captain pick needed/.test(R.warn) && !R.emoji, 'C1 ' + tag + ' a missing pick still warns (orange ring), in words', R);
    // any other game panel: emoji come off
    const T2 = await p.evaluate(async () => { const box = document.getElementById('game-banners'); const d = document.createElement('div'); d.className = 'turn-banner'; d.innerHTML = '<div style="font-weight:600">6️⃣ Splix 6’s — thru 3</div><div>🎯 Bingo · 🏹 Team</div>'; box.appendChild(d); await new Promise(r => setTimeout(r, 100)); return d.innerText; });
    ok(/^Splix 6’s — thru 3\s+Bingo · Team$/.test(T2.trim()), 'D1 ' + tag + ' other game panels lose their emoji', T2);
    if (W === 390) await p.locator('#game-banners').screenshot({ path: '/tmp/v2144.png' }).catch(() => {});
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
