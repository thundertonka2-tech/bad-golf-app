// qa_v2274_not_now_x.js -- v2274 (Tyler 12/12): Game invite / Friend request pop-ups have an X = "not now"; tee-time Decline is not red.
//   node qa/qa_v2274_not_now_x.js golf-app.html [shot.jpg]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const src = fs.readFileSync(FILE, 'utf8');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d === undefined ? '' : d).slice(0, 400)); };
  ok(!/bg-btn--danger times-act times-act-danger" onclick="timesDecline/.test(src) && (src.match(/bg-btn--ghost times-act times-act-ghost" onclick="timesDecline/g) || []).length === 3, 'the three tee-time Decline buttons are the grey button');
  ok(/times-act-danger" onclick="timesCancel\(/.test(src), 'Cancel tee time stays red');
  for (const W of [390, 320]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(async () => {
      const out = {}; let removed = 0, accepted = 0; removeFriendship = () => { removed++; }; declineFriend = async () => { removed++; return true; }; acceptFriend = async () => { accepted++; }; renderCrewFriends = () => {}; checkPendingInvites = () => {};
      const geo = id => { const m = document.getElementById(id), x = m.querySelector('.bg-shx'), box = m.querySelector('.modal').getBoundingClientRect(), r = x.getBoundingClientRect(), h = m.querySelector('h2').getBoundingClientRect();
        return { shown: m.classList.contains('show'), w: Math.round(r.width), h: Math.round(r.height), topRight: r.right <= box.right && r.right > box.right - 30 && r.top >= box.top && r.top < box.top + 30, titleClear: h.right - parseFloat(getComputedStyle(m.querySelector('h2')).paddingRight) <= r.left + 1, glyph: getComputedStyle(x, '::before').content + ' ' + getComputedStyle(x).backgroundImage.slice(0, 40),   /* v2376 (Tyler 12/24): every close button is a soft circle with a DRAWN X (an svg background), no longer a \2715 glyph */ label: x.getAttribute('aria-label') }; };
      out.f1 = showIncomingFriendRequest({ id: 7 }, 'Kevin Wells'); await new Promise(r => setTimeout(r, 400)); out.fGeo = geo('friend-request-modal');
      document.querySelector('#friend-request-modal .bg-shx').click(); await new Promise(r => setTimeout(r, 100));
      out.fClosed = !document.getElementById('friend-request-modal').classList.contains('show'); out.fRemoved = removed; out.fAccepted = accepted;
      out.f2 = showIncomingFriendRequest({ id: 7 }, 'Kevin Wells'); out.f3 = showIncomingFriendRequest({ id: 8 }, 'Hoon'); out.f3shown = document.getElementById('friend-request-modal').classList.contains('show');
      document.getElementById('friend-request-ignore').click(); out.declineStillWorks = removed === 1 && !document.getElementById('friend-request-modal').classList.contains('show');
      // game invite: open the pop-up the way the app does, by hand (showIncomingInvite needs the network)
      _pendingInvite = { id: 41, game_code: 'ABC123' }; document.getElementById('incoming-invite-text').textContent = 'Kevin invited you to a round at Buffalo Creek Golf Club. Join now?'; document.getElementById('incoming-invite-modal').classList.add('show');
      await new Promise(r => setTimeout(r, 400)); out.iGeo = geo('incoming-invite-modal');
      window.__shot = true; return out; });
    if (process.argv[3] && W === 390) await p.screenshot({ path: process.argv[3], type: 'jpeg', quality: 88 });
    const R2 = await p.evaluate(async () => { document.querySelector('#incoming-invite-modal .bg-shx').click(); await new Promise(r => setTimeout(r, 100));
      const closed = !document.getElementById('incoming-invite-modal').classList.contains('show'); let again = null;
      try { _bgRetireStaleInvite = async () => false; again = await Promise.race([showIncomingInvite({ id: 41, game_code: 'ABC123', from_name: 'Kevin' }), new Promise(r => setTimeout(() => r('timeout'), 3000))]); } catch (e) { again = 'err ' + e; }
      return { closed, pend: _pendingInvite, again, shown: document.getElementById('incoming-invite-modal').classList.contains('show') }; });
    ok(R.f1 === true && R.fGeo.shown, W + ' friend request opens', R);
    for (const [k, g] of [['friend request', R.fGeo], ['game invite', R.iGeo]]) ok(g.w >= 44 && g.h >= 44 && g.topRight && g.titleClear && /2715|✕|svg/.test(g.glyph) && g.label === 'Not now', W + ' ' + k + ': a 44px X top-right, clear of the title', g);
    ok(R.fClosed && R.fRemoved === 0 && R.fAccepted === 0, W + ' friend X closes it without declining or accepting', R);
    ok(R.f2 === false, W + ' the same friend request does not pop up again', R); ok(R.f3 === true && R.f3shown, W + ' a different friend request still pops up', R);
    ok(R.declineStillWorks, W + ' Decline still declines', R);
    ok(R2.closed && R2.pend === null, W + ' invite X closes it without answering', R2); ok(R2.again === false && !R2.shown, W + ' the same invite does not pop up again', R2);
    ok(!errs.length, W + ' no page errors', errs); await ctx.close();
  }
  await b.close(); fails.forEach(f => console.log('  ✗ ' + f));
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2274_not_now_x ' + (n - fails.length) + '/' + n); process.exit(fails.length ? 1 : 0);
})();
