// qa/qa_v2203_board_chat.js -- Message board as text-message bubbles; reply box usable on a phone.
//   node qa/qa_v2203_board_chat.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3];
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 600) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 760 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(3000); await p.addStyleTag({ content: '#auth-modal,#edit-name-modal,.modal.show{display:none!important}' });
    const tag = W + (dark ? ' dark' : '');
    await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const now = Date.now();
      window.__posts = [];
      isSignedIn = () => true; crewBoardSubscribe = () => {}; getMeName = async () => 'Tyler OConnor'; friendNameSet = async () => new Set(['tyler oconnor', 'lee morris'].map(x => normalizeNameSegment(x)));
      _boardMyEmail = () => 'me@x.com'; _boardCanEdit = (m) => m && m.name === 'Tyler OConnor';
      postCrewBoardMessage = (v, id) => { window.__posts.push([v, id]); };
      loadCrewBoard = async () => [
        { id: 'm1', name: 'Lee Morris', txt: "That's awesome. I'm gonna give it a try. I currently use two other apps the grant and Tangent so we'll see how this goes. I'll definitely let you know when I try this out.", at: now - 34 * 60000,
          replies: [{ id: 'r1', name: 'Tyler OConnor', txt: 'Thanks! Open to any ideas you have. Cheers!', at: now - 10 * 60000 }] },
        { id: 'm2', name: 'Lee Morris', txt: 'Does the app work with an Apple Watch?', at: now - 60 * 60000, replies: [] },
        { id: 'm3', name: 'Tyler OConnor', txt: 'Yes - watch app is in TestFlight now.', at: now - 90 * 60000, replies: [{ id: 'r3', name: 'Lee Morris', txt: 'Sweet, downloading it now', at: now - 5 * 60000 }] }];
      localStorage.setItem('bg_board_seen_v1', JSON.stringify({ _init: now - 120 * 60000, m1: now - 9 * 60000 })); state._boardThreadOpen = {};
      document.querySelectorAll('.panel.active').forEach(x => x.classList.remove('active')); document.getElementById('panel-home').classList.add('active');
      await renderHomeBoard(); document.getElementById('home-board').scrollIntoView();
    }, dark);
    let C = await p.evaluate(async () => {
      const th = [...document.querySelectorAll('#home-board .bd-item')];
      const t1 = th[0], t3 = th[2];
      const r = { foldedReplies: t1.querySelectorAll('.bg-cm--r').length, tog1: (t1.querySelector('.bd-thread-tog') || {}).textContent || '', new1: t1.classList.contains('bg-cm-th--new'),
        new3: t3.classList.contains('bg-cm-th--new'), tog3: (t3.querySelector('.bd-thread-tog') || {}).textContent || '', noTog2: !th[1].querySelector('.bd-thread-tog') };
      t3.querySelector('.bd-thread-tog').click(); await new Promise(z => setTimeout(z, 200));
      const t3b = document.querySelectorAll('#home-board .bd-item')[2];
      r.open3 = t3b.querySelectorAll('.bg-cm--r').length === 1 && /Hide/.test(t3b.querySelector('.bd-thread-tog').textContent) && !t3b.classList.contains('bg-cm-th--new');
      t3b.querySelector('.bd-thread-tog').click(); await new Promise(z => setTimeout(z, 200));
      const t3c = document.querySelectorAll('#home-board .bd-item')[2];
      r.seen3 = !t3c.classList.contains('bg-cm-th--new') && t3c.querySelectorAll('.bg-cm--r').length === 0;
      document.querySelectorAll('#home-board .bd-item')[0].querySelector('.bd-thread-tog').click(); await new Promise(z => setTimeout(z, 200));
      return r;
    });
    ok(C.foldedReplies === 0 && /1 reply/.test(C.tog1) && !C.new1 && C.noTog2, 'C1 ' + tag + ' threads with replies start folded with an "N replies" pill (my own reply is not "new")', C);
    ok(C.new3 && /1 new/.test(C.tog3), 'C2 ' + tag + ' a friend\'s unseen reply lights the thread up with "1 new"', C);
    ok(C.open3 && C.seen3, 'C3 ' + tag + ' tapping opens it, and once seen the highlight stays off after folding again', C);
    let S = await p.evaluate(() => {
      const el = document.getElementById('home-board');
      const th = [...el.querySelectorAll('.bd-item')];
      const b1 = th[0].querySelectorAll('.bg-cm');
      return { threads: th.length, firstOther: !b1[0].classList.contains('bg-cm--me'), firstHasAv: !!b1[0].querySelector('.bg-cm-av'), replyMine: b1[1] && b1[1].classList.contains('bg-cm--me') && b1[1].classList.contains('bg-cm--r'),
        myRight: (() => { const bb = b1[1].querySelector('.bg-cm-bub').getBoundingClientRect(), cr = el.getBoundingClientRect(); return cr.right - bb.right < 30; })(),
        meBg: getComputedStyle(b1[1].querySelector('.bg-cm-bub')).color, overflow: el.scrollWidth > el.clientWidth + 1, h: Math.round(th[0].getBoundingClientRect().height),
        editMine: !!b1[1].querySelector('.bd-edit'), editOther: !!b1[0].querySelector('.bd-edit') };
    });
    ok(S.threads === 3 && S.firstOther && S.firstHasAv, '1 ' + tag + ' friends on the left with their photo', S);
    ok(S.replyMine && S.myRight && /255, 255, 255/.test(S.meBg), '2 ' + tag + ' my reply is a blue bubble on the right', S);
    ok(!S.overflow, '3 ' + tag + ' nothing runs off the side', S);
    ok(S.editMine && !S.editOther, '4 ' + tag + ' Edit / Delete only on my own messages', S);
    if (SHOT) await (await p.$('#home-board')).screenshot({ path: SHOT + '/board_' + W + (dark ? 'd' : '') + '.png' });
    // ---- Reply: full width box, grows with text, Enter sends ----
    S = await p.evaluate(async () => {
      const it = document.querySelector('#home-board .bd-item'); it.querySelector('.bd-reply').click();
      const box = it.querySelector('.bd-reply-box'), ta = box.querySelector('.bd-reply-input');
      const w = ta.getBoundingClientRect().width, cw = document.getElementById('home-board').getBoundingClientRect().width;
      const h0 = ta.getBoundingClientRect().height, fs = parseFloat(getComputedStyle(ta).fontSize);
      ta.value = 'Absolutely - try a Nassau with the Wolf game on the back nine, and let me know how the scoring screen feels on your phone. Cheers!'; ta.dispatchEvent(new Event('input'));
      const h1 = ta.getBoundingClientRect().height;
      const focused = document.activeElement === ta;
      ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await new Promise(r => setTimeout(r, 20)); const h2 = ta.getBoundingClientRect().height;
      return { shown: getComputedStyle(box).display, w, cw, ratio: w / cw, h0, h1, h2, fs, focused, posted: window.__posts.slice(-1)[0] };
    });
    ok(S.shown === 'flex' && S.ratio > 0.7, '5 ' + tag + ' the reply box is wide (most of the card)', S);
    ok(S.fs >= 16, '6 ' + tag + ' 16px text so the phone does not zoom and it is readable', S);
    ok(S.h1 > S.h0 + 15 && S.h2 <= S.h0 + 2, '7 ' + tag + ' the box grows as you type and shrinks back after sending', S);
    ok(S.focused && S.posted && S.posted[1] === 'm1' && /Nassau/.test(S.posted[0]), '8 ' + tag + ' it opens focused and Enter sends the reply to that message', S);
    // ---- keyboard: the box ends up just above the keyboard with the thread above it ----
    S = await p.evaluate(async () => {
      const it = document.querySelectorAll('#home-board .bd-item')[1]; const box = it.querySelector('.bd-reply-box'); box.style.display = 'flex'; const ta = box.querySelector('textarea');
      document.documentElement.style.setProperty('--kb-height', '330px');
      window.scrollTo(0, 0); ta.focus(); await new Promise(r => setTimeout(r, 900));
      const vb = window.innerHeight - 330, r = box.getBoundingClientRect(), msg = it.querySelector('.bg-cm-bub').getBoundingClientRect();
      return { boxBottom: Math.round(r.bottom), vb, msgTop: Math.round(msg.top), msgVisible: msg.top >= 0 && msg.bottom <= r.top + 1 };
    });
    ok(S.boxBottom <= S.vb && S.boxBottom > S.vb - 80 && S.msgVisible, '9 ' + tag + ' typing: the box sits right above the keyboard and the message is visible above it', S);
    if (SHOT && W === 390) await p.screenshot({ path: SHOT + '/board_typing.png' });
    S = await p.evaluate(async () => {
      const c = document.getElementById('home-hl-card'), h = document.getElementById('home-highlights'), crew = document.getElementById('home-crew-card');
      const own = !crew.contains(h) && c.contains(h) && crew.nextElementSibling === c;
      h.innerHTML = ''; await new Promise(r => setTimeout(r, 30)); const offEmpty = c.hidden;
      h.innerHTML = '<div class="bg-fh-hd"><span class="bg-fh-ttl0">Friends highlights</span></div>'; await new Promise(r => setTimeout(r, 30)); const onFull = !c.hidden;
      h.hidden = true; await new Promise(r => setTimeout(r, 30)); const offGuest = c.hidden; h.hidden = false;
      return { own, offEmpty, onFull, offGuest };
    });
    ok(S.own && S.offEmpty && S.onFull && S.offGuest, 'H ' + tag + ' highlights have their own card right under Friends, hidden when empty or signed out', S);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2203_board_chat ' + (n - fails.length) + '/' + n);
  process.exit(fails.length ? 1 : 0);
})();
