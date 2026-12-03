// qa/qa_v2182_extras_game_notifications.js -- Tyler 12/03: in-game notifications get the tile look (bigger, player bubble +
// game icon, light/dark), stay dismissible and never block scoring; a game notification goes BEFORE any pop-up
// (birdie celebration, stroke, sip) and the two never overlap. Real cards: qa/fixtures/badwed_1202_event.json.
//   node qa/qa_v2182_extras_game_notifications.js golf-app.html     (QA_SHOTS=dir for the screenshots)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '/tmp';
  const EV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/badwed_1202_event.json'), 'utf8'));
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async ({ EV, dark }) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const rows = EV.rounds.map(r => ({ code: r.data.code, data: r.data, updated_at: r.updated_at }));
      const g = rows.find(r => r.code === 'PINE27').data; delete g.finishedAt;
      saveGame = async () => true; getMeName = async () => 'Tyler OConnor'; gpsResolveMyId = () => 'g1b';
      try { popupsEnabled = () => true; } catch (e) {}
      state.game = g; state.currentHole = 14; state.viewOnlyMode = false; state._scoreResumeAsked = true;
      switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900));
      document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      window.__kevin = (g.players.find(x => /^Kevin/.test(x.name)) || {}).name || 'Kevin Wells';
    }, { EV, dark });
    const st = () => p.evaluate(() => { const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const cards = [...document.querySelectorAll('#bg-t2notif-host .bg-gn-card')];
      const c = cards[0]; const host = document.getElementById('bg-t2notif-host');
      const cel = document.getElementById('score-celebrate-overlay'), fun = document.getElementById('fun-popup-overlay');
      const r = c ? c.getBoundingClientRect() : null; const msg = c && c.querySelector('.bg-gn-msg'); const x = c && c.querySelector('.bg-gn-x');
      return { n: cards.length, txt: c ? N(c.innerText) : null, kick: c ? N((c.querySelector('.bg-gn-kick') || {}).textContent) : null,
        av: !!(c && c.querySelector('.bg-gn-av')), avPhotoOrIni: c ? N((c.querySelector('.bg-gn-av') || {}).textContent) || (c.querySelector('.bg-gn-av img') ? 'img' : '') : '',
        badge: c ? N((c.querySelector('.bg-gn-badge') || {}).textContent) : null, solo: !!(c && c.querySelector('.bg-gn-solo')),
        w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, top: r ? Math.round(r.top) : 0,
        fs: msg ? parseFloat(getComputedStyle(msg).fontSize) : 0, bg: c ? getComputedStyle(c).backgroundColor : '', radius: c ? parseFloat(getComputedStyle(c).borderTopRightRadius) : 0,
        shadow: c ? getComputedStyle(c).boxShadow : '', xw: x ? Math.round(x.getBoundingClientRect().width) : 0, xh: x ? Math.round(x.getBoundingClientRect().height) : 0, xl: x ? x.getAttribute('aria-label') : '',
        hostPe: host ? getComputedStyle(host).pointerEvents : '', role: host ? host.getAttribute('role') : '', live: host ? host.getAttribute('aria-live') : '',
        cel: !!(cel && cel.style.display !== 'none' && cel.innerHTML), fun: !!fun };
    });
    const clear = () => p.evaluate(async () => { for (let i = 0; i < 8; i++) { const x = document.querySelector('#bg-t2notif-host .bg-gn-card .bg-gn-x'); if (!x) break; x.click(); await new Promise(r => setTimeout(r, 260)); } });
    // ---- N1: the tile ----
    await p.evaluate(() => bgTourneyNotify('\u{1F426} Kevin made a BIRDIE on #4!', { id: 'bird:N1', kind: 'system', event: 'birdie', who: window.__kevin }));
    await p.waitForTimeout(350);
    let S = await st();
    ok(S.n === 1 && /Kevin made a BIRDIE on #4!/.test(S.txt) && !/\u{1F426} Kevin/u.test(S.txt), tag + ' N1 one card, the line without its leading emoji', S);
    ok(S.kick === 'Birdie' && S.av && S.avPhotoOrIni && S.badge === '\u{1F426}', tag + ' N1 kicker "Birdie", Kevin\'s bubble (photo or initials) and the game icon badge', S);
    ok(S.fs >= 16 && S.h >= 72 && S.w >= W - 24 && S.radius >= 14 && S.shadow !== 'none', tag + ' N1 big (>=16px text, >=72px tall, full width), rounded with a shadow', S);
    const lum = (s => { const m = s.match(/\d+(\.\d+)?/g) || [255, 255, 255]; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; })(S.bg);
    ok(dark ? lum < 0.35 : lum > 0.8, tag + ' N1 card follows the theme (surface colour)', [S.bg, lum]);
    ok(S.xw >= 44 && S.xh >= 44 && /Dismiss/.test(S.xl) && S.hostPe === 'none' && S.role === 'status' && S.live === 'polite', tag + ' N1 44px Dismiss, host lets taps through, announced politely', S);
    if (!dark) await p.screenshot({ path: SHOT + '/v2182_notification_390_light.png' }); else await p.screenshot({ path: SHOT + '/v2182_notification_320_dark.png' });
    // ---- N2: same message from both receivers = one card; Dismiss clears it ----
    await p.evaluate(() => bgTourneyNotify('\u{1F426} Kevin made a BIRDIE on #4!', { id: 'bird:N1', kind: 'system', event: 'birdie' }));
    await p.waitForTimeout(150); S = await st();
    ok(S.n === 1, tag + ' N2 a repeat of the same message id (realtime + feed poll) is not shown twice', S);
    await clear(); S = await st(); ok(S.n === 0, tag + ' N2 Dismiss clears it', S);
    // ---- N3: two arrive together -> one at a time, in order ----
    await p.evaluate(() => { bgTourneyNotify('\u{1F3AF} Rolo is closest to the pin on #8 — 3′ 7″', { id: 'ctp:N3', event: 'ctp' }); bgTourneyNotify('\u{1F3C6} Team A takes the lead 3–2!', { id: 'lead:N3', event: 'lead' }); });
    await p.waitForTimeout(350); S = await st();
    ok(S.n === 1 && /closest to the pin/.test(S.txt) && S.kick === 'Closest to the pin', tag + ' N3 first of two shows alone', S);
    await clear(); await p.evaluate(async () => {}); S = await st();
    // clear() clicks until none: verify the second one did appear by queuing again and only dismissing once
    await p.evaluate(() => { bgTourneyNotify('A first', { id: 'q:1', event: 'lead' }); bgTourneyNotify('\u{1F3C6} Team A takes the lead 3–2!', { id: 'q:2', event: 'lead' }); });
    await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#bg-t2notif-host .bg-gn-x').click()); await p.waitForTimeout(500); S = await st();
    ok(S.n === 1 && /Team A takes the lead/.test(S.txt) && S.solo && !S.av && S.kick === 'New leader', tag + ' N3 the next one follows; a team line shows the game icon (no player bubble)', S);
    await clear();
    // ---- N4: precedence -- a celebration on screen steps aside, comes back after ----
    await p.evaluate(() => { showScoreCelebration('Tyler', 'NICE BIRDIE!', 'Red number, baby.', '\u{1F426}'); });
    await p.waitForTimeout(200); S = await st(); ok(S.cel && S.n === 0, tag + ' N4 setup: the birdie celebration is up', S);
    await p.evaluate(() => bgTourneyNotify('\u{1F3C6} Kevin takes over first place in Quota (+3 thru 14)', { id: 'lead:N4', event: 'lead', who: window.__kevin }));
    await p.waitForTimeout(300); S = await st();
    ok(S.n === 1 && !S.cel && S.kick === 'New leader' && S.badge, tag + ' N4 the game notification takes over; the celebration is off screen (no overlap)', S);
    await clear(); await p.waitForTimeout(500); S = await st();
    ok(S.n === 0 && S.cel, tag + ' N4 the celebration comes back right after', S);
    await p.evaluate(() => { const o = document.getElementById('score-celebrate-overlay'); if (o) o.click(); }); await p.waitForTimeout(300);
    // ---- N5: notification first, then pop-ups queue behind it ----
    await p.evaluate(() => { bgTourneyNotify('\u{1F4AA} Rolo crushed a 291-yd drive on #9!', { id: 'ld:N5', event: 'longdrive' }); showScoreCelebration('Tyler', 'NICE BIRDIE!', 'Red number, baby.', '\u{1F426}'); showFunPopup({ title: 'You get a stroke!', sub: 'Hole 15', fallbackEmoji: '⛳' }); });
    await p.waitForTimeout(400); S = await st();
    ok(S.n === 1 && !S.cel && !S.fun && S.kick === 'Long drive', tag + ' N5 a score prompt fired with the notification up waits (no overlap)', S);
    await clear(); await p.waitForTimeout(450); S = await st();
    ok(S.n === 0 && S.cel && !S.fun, tag + ' N5 then the celebration', S);
    await p.evaluate(() => document.getElementById('score-celebrate-overlay').click()); await p.waitForTimeout(450); S = await st();
    ok(!S.cel && S.fun, tag + ' N5 then the stroke pop-up, one at a time', S);
    await p.evaluate(() => { const o = document.getElementById('fun-popup-overlay'); if (o) o.click(); }); await p.waitForTimeout(300);
    // ---- N6: never blocks scoring: a tap elsewhere clears it and lands ----
    await p.evaluate(() => bgTourneyNotify('\u{1F426} Paul made a BIRDIE on #2!', { id: 'bird:N6', event: 'birdie' }));
    await p.waitForTimeout(900);
    const tap = await p.evaluate(() => { const nxt = document.getElementById('next-hole') || document.querySelector('#panel-score button'); const r = nxt.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h0: state.currentHole, id: nxt.id }; });
    await p.mouse.click(tap.x, tap.y); await p.waitForTimeout(500); S = await st();
    const h1 = await p.evaluate(() => state.currentHole);
    ok(S.n === 0, tag + ' N6 a tap elsewhere clears the card', S);
    ok(tap.id === 'next-hole' && h1 !== tap.h0, tag + ' N6 the hole arrows are never under it: the tap moved to the next hole', { tap, h1 });
    await p.evaluate(() => bgTourneyNotify('\u{1F426} Paul made a BIRDIE on #5!', { id: 'bird:N6b', event: 'birdie' })); await p.waitForTimeout(400);
    const pass = await p.evaluate(() => { const c = document.querySelector('#bg-t2notif-host .bg-gn-card'); const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + 30, r.top + r.height / 2); const nav = document.querySelector('.hole-nav').getBoundingClientRect(); return { through: !c.contains(hit), below: r.top >= nav.bottom - 1 }; });
    ok(pass.through && pass.below, tag + ' N6 the card sits under the hole bar and taps on it go through to the screen', pass);
    await clear();
    // ---- N7: my own birdie is not echoed back (the celebration says it) ----
    const mine = await p.evaluate(async () => ({ a: await _bgGnIsMine({ event: 'birdie', body: 'x', who: 'Tyler OConnor' }), b: await _bgGnIsMine({ event: 'birdie', body: '\u{1F426} Tyler made a BIRDIE on #3!' }), c: await _bgGnIsMine({ event: 'lead', body: 'Tyler takes over', who: 'Tyler OConnor' }), d: await _bgGnIsMine({ event: 'birdie', body: 'x', who: window.__kevin }) }));
    ok(mine.a && mine.b && !mine.c && !mine.d, tag + ' N7 own birdie skipped (by who, or first name); a first-place alert about me and others\' birdies still show', mine);
    // ---- N8: a ~3 s old card auto-clears on its own ----
    await p.evaluate(() => bgTourneyNotify('Auto clear', { id: 'auto:N8', event: 'lead' })); await p.waitForTimeout(7200); S = await st();
    ok(S.n === 0, tag + ' N8 clears itself (6.5 s)', S);
    ok(errs.length === 0, tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
