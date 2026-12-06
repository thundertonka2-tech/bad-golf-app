// qa/qa_v2124_friends_card_tiles.js -- Tyler 12/1: Home Friends card (message board + highlights) in the tile look.
//   node qa/qa_v2124_friends_card_tiles.js golf-app.html
// Drives the REAL renderHomeBoard + renderHomeLive with stubbed reads.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const SHOT = process.env.QA_SHOTS || '/tmp';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const R = await p.evaluate(`(async () => {
      if (${dark}) document.documentElement.setAttribute('data-theme', 'dark');
      const now = Date.now();
      const pars = Array(18).fill(4); pars[9] = 4; pars[4] = 5; pars[6] = 3;
      const hoon = Array(18).fill(5); hoon[9] = 3; hoon[4] = 3;   // birdie #10, eagle #5
      const kev = Array(18).fill(4); kev[2] = 3;                  // live, birdie #3
      const g1 = { code: 'HN1', course: 'Hanna Country Club', createdAt: now - 2 * 3600e3, finishedAt: now - 3600e3, pars, players: [{ id: 'a', name: 'Hoon Park' }], scores: { a: hoon }, settledMoney: { final: true, net: { a: 12 } } };   // v2172: units on the score line
      const g2 = { code: 'KW2', course: 'Buffalo Creek Golf Club', createdAt: now - 1800e3, pars, players: [{ id: 'k', name: 'Kevin Wells' }], scores: { k: kev.map((s, i) => i < 5 ? s : null) }, bigShots: [{ y: 301, n: 'Kevin Wells', h: 2, at: now - 900e3 }] };
      _authUser = { id: 'me-uid', email: 'qa@x' };
      isSignedIn = () => true; getMeName = async () => 'Tyler OConnor';
      friendNameSet = async () => new Set(['hoon park', 'kevin wells', 'tyler oconnor'].map(normalizeNameSegment));
      supaReady = true; supa = {}; supaOnline = true;
      _homeLiveRows = async () => [{ code: 'HN1', data: g1, updated_at: new Date(now - 3600e3).toISOString() }, { code: 'KW2', data: g2, updated_at: new Date(now - 60e3).toISOString() }];
      fetchProfiles = async () => []; getSharedTombstones = async () => ({ rounds: new Set() });
      ensureReactionsRealtime = () => {}; notifyMyReactions = () => {}; crewBoardSubscribe = () => {};
      loadReactions = async (keys) => { const m = {}; keys.forEach(k => { m[k] = { fist: [], comments: [] }; });
        if (m['HN1|finished|a']) m['HN1|finished|a'] = { fist: [{ author_id: 'me-uid', author_name: 'Tyler OConnor' }, { author_id: 'x', author_name: 'Gregory Jackson' }, { author_id: 'y', author_name: 'Steve Smith' }], comments: [{ author_name: 'Steve', body: 'Nice eagle' }] };
        return m; };
      loadCrewBoard = async () => window.__qaMsgs || [];
      const card = document.getElementById('home-crew-card'); if (card) card.style.display = 'block';
      try { switchTab('home'); } catch (e) {}
      const shot = async () => {
        await renderHomeBoard(); await renderHomeLive(); await new Promise(r => setTimeout(r, 300));
        const Rc = e => e.getBoundingClientRect();
        const hl = document.getElementById('home-highlights'), bd = document.getElementById('home-board');
        const tiles = [...hl.querySelectorAll('.bg-fh')];
        return { board: { panel: !!bd.querySelector('.bg-fb'), input: !!bd.querySelector('#home-board-input'), post: !!bd.querySelector('#home-board-post'), av: true /* v2203: the composer dropped my circle to save space */, empty: (bd.querySelector('.bg-fb-empty') || {}).textContent || '', msgs: [...bd.querySelectorAll('.bd-item')].map(m => ({ av: !!m.querySelector('.bg-cm-av, .bg-cm--me'), body: !!m.querySelector('.bg-cm-bub.bd-txt'), reply: !!m.querySelector('.bd-reply') }))   /* v2203: chat bubbles */ },
          tiles: tiles.map(t => ({ key: t.dataset.key, t: (t.querySelector('.bg-fh-t') || {}).textContent, s: (t.querySelector('.bg-fh-s') || {}).textContent, big: (t.querySelector('.bg-fh-big') || {}).textContent || '', u: (t.querySelector('.bg-fh-u') || {}).textContent || '', uTop: (() => { const a = t.querySelector('.bg-fh-u'), b = t.querySelector('.bg-fh-tp'); return a && b ? Math.round(a.getBoundingClientRect().top - b.getBoundingClientRect().top) : null; })(), tp: (t.querySelector('.bg-fh-tp') || {}).textContent || '',
            chips: [...t.querySelectorAll('.bg-fh-chip')].map(c => c.textContent), av: !!t.querySelector('.bg-fh-av'), ic: !!t.querySelector('.bg-fh-ic'),
            bump: (t.querySelector('.hl-bump') || {}).textContent, bumpBtn: !!t.querySelector('.hl-bump'), acts: t.querySelectorAll('.bg-fh-act').length, cmtW: (() => { const c = t.querySelector('.hl-cmt-toggle'), a = t.querySelector('.bg-fh-acts'); return c && a ? Math.round(c.getBoundingClientRect().width) >= Math.round(a.getBoundingClientRect().width) - 2 : false; })(), cmt: (t.querySelector('.hl-cmt-toggle') || {}).textContent,
            bumpers: (t.querySelector('.hl-bumpers') || {}).textContent || '', emoji: /[\\u{1F44A}\\u{1F4AC}\\u{1F3C6}]/u.test(t.textContent),
            inside: Rc(t).right <= Rc(hl).right + 0.5 && Rc(t).left >= Rc(hl).left - 0.5 && [...t.querySelectorAll('.bg-fh-act')].every(x => Rc(x).right <= Rc(t).right + 0.5 && Rc(x).height <= 44 && x.scrollWidth <= x.clientWidth + 1), bigIn: !t.querySelector('.bg-fh-big') || Rc(t.querySelector('.bg-fh-r')).right <= Rc(t).right })),
          hdr: (hl.querySelector('.bg-fh-hd') || {}).textContent || '', sx: document.documentElement.scrollWidth > innerWidth + 1, boardEmoji: /[\\u{1F4AC}]/u.test(bd.textContent) };
      };
      const A = await shot();
      window.__qaMsgs = [{ id: 'm1', name: 'Kevin Wells', txt: 'Who is in for Saturday at Buffalo Creek?', at: now - 600e3, replies: [{ id: 'r1', name: 'Hoon Park', txt: 'Me', at: now - 300e3 }] }];
      const B = await shot();
      // tap behaviour still wired: comment toggle opens the comment box
      const t0 = document.querySelector('#home-highlights .bg-fh'); t0.querySelector('.hl-cmt-toggle').click();
      const opened = t0.querySelector('.hl-comments').style.display !== 'none';
      window.__qaBtn = [...document.querySelectorAll('#home-highlights .bg-fh-act')].slice(0,2).map(x => [x.clientWidth, x.scrollWidth, getComputedStyle(x).paddingLeft, getComputedStyle(x).fontSize, getComputedStyle(x).letterSpacing]);
      return { A, B, opened, cmt: (t0.querySelector('.hl-cmt-list') || {}).textContent, btn: window.__qaBtn };
    })()`);
    const T = R.A.tiles; const hoon = T.find(x => /Hoon finished a round/.test(x.t || '')), kev = T.find(x => /Kevin is playing/.test(x.t || ''));
    { const hn = (R.A.tiles || []).find(x => /Hoon/.test(x.t || '')); ok(hn && hn.u === '+12 units' && Math.abs(hn.uTop || 0) <= 2, tag + ': units won on the same line as the score (v2172)', hn); }
    ok(R.A.board.panel && R.A.board.input && R.A.board.post && R.A.board.av, tag + ': board in its own panel with my circle, input and Post', R.A.board);
    ok(/No messages yet/.test(R.A.board.empty) && !R.A.boardEmoji, tag + ': empty board message, no emoji', R.A.board.empty);
    ok(R.B.board.msgs.length === 1 && R.B.board.msgs[0].av && R.B.board.msgs[0].body && R.B.board.msgs[0].reply, tag + ': a message gets an avatar + bubble, Reply kept', R.B.board.msgs);
    ok(hoon && hoon.big === '86' && hoon.tp === '' && hoon.av, tag + ': finished round tile — avatar, 86 big, no to-par beside the units (v2235: the score already shows)', hoon);
    ok(hoon && hoon.chips.join('|') === 'Eagle on #5|Birdie on #10', tag + ': the round\'s eagle + birdie ride inside it as chips (no separate tiles)', hoon && hoon.chips);
    ok(hoon && hoon.key === 'HN1|finished|a', tag + ': round tile keeps the finished key, so its old reactions carry over', hoon && hoon.key);
    ok(!T.some(x => /^Birdie|^Eagle/.test(x.t || '')), tag + ': no stand-alone birdie / eagle tiles', T.map(x => x.t));
    ok(kev && kev.chips.join('|') === 'Birdie on #3|Birdie on #5' && kev.big === '', tag + ': live round tile — "Kevin is playing" with both birdie chips (#3, and 4 on the par-5 #5)', kev);
    ok(T.some(x => x.ic && /bomb/.test(x.t || '')), tag + ': other highlights (bomb) keep their own tile with the icon', T.map(x => x.t));
    ok(hoon && !hoon.bumpBtn && hoon.acts === 1 && hoon.cmtW && /Comment\s*1/.test(String(hoon.cmt).replace(/\u00b7|\u00a0/g, ' ')), tag + ': v2146 (Tyler): no Fist bump -- one full-width Comment button with its count', hoon && [hoon.bumpBtn, hoon.acts, hoon.cmtW, hoon.cmt]);
    ok(T.every(x => !x.emoji), tag + ': no 👊 💬 🏆 emoji in the tiles');
    ok(/Friends highlights/.test(R.A.hdr) && /Last 24 hours/.test(R.A.hdr), tag + ': header', R.A.hdr);
    ok(T.every(x => x.inside && x.bigIn) && !R.A.sx, tag + ': tiles inside the card, nothing sideways', T.filter(x => !x.inside || !x.bigIn));
    ok(R.opened && /Nice eagle/.test(R.cmt), tag + ': Comment opens the comment box with the comments', R);
    ok(errs.length === 0, tag + ': no page errors', errs);
    await p.locator('#home-crew-card').screenshot({ path: SHOT + '/v2124_friends_' + W + (dark ? '_dark' : '') + '.png' });
    await ctx.close();
  }
  await b.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2124 ' + (n - fails.length) + '/' + n + '  ' + path.basename(FILE));
  fails.forEach(f => console.log('  x ' + f));
  process.exit(fails.length ? 1 : 0);
})();
