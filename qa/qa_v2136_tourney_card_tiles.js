// qa/qa_v2136_tourney_card_tiles.js -- Tyler 12/01: "can we give this a new look and feel as well?"
// The open tournament card on the Tournaments tab as a tile stack (mockup A): green event tile with the
// date block and first tee big, icon tiles, Invite / Event page rows, group tiles (tee time big, circles +
// full names, your group ringed), day tiles on a multi-day event. Real Chromium, 390 light / 320 dark.
//   node qa/qa_v2136_tourney_card_tiles.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 900) : '')); };
  // v2260 QA (test only): the play dates were fixed (12/6, 12/12, 12/13). Once 12/6 had passed the upcoming event sorted
  // AFTER the live one and every "first card / second card" check read the wrong card. Dates now follow today.
  const _ymd = k => { const d = new Date(); d.setDate(d.getDate() + k); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const D = { d1: _ymd(3), d21: _ymd(9), d22: _ymd(10) };
  const _mon = s => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' }).toUpperCase(), _day = s => String(+s.slice(8));
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + 'px' + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: !process.env.QA_DESK, hasTouch: !process.env.QA_DESK }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300);
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate(async ([dark, D]) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      _authUser = { id: 'me' }; isSignedIn = () => true; supa = {}; try { localStorage.setItem(KEY_ME, 'Tyler OConnor'); } catch (e) {}
      const EV = [
        { id: 'e1', name: 'Buffalo Creek Golf Club', status: 'scheduled', num_days: 1, created_at: '2026-12-01T10:00:00Z', created_by: 'me', commissioner_id: 'me', settings: { pageKey: 'ABCDEFGHJKLMNP' } },
        { id: 'e2', name: 'Kerbo Weekend', status: 'live', num_days: 2, created_at: '2026-11-20T10:00:00Z', created_by: 'me', commissioner_id: 'me', settings: {} } ];
      const DAYS = [{ id: 'd1', tournament_id: 'e1', day_number: 1, play_date: D.d1, status: 'scheduled' }, { id: 'd21', tournament_id: 'e2', day_number: 1, play_date: D.d21, status: 'complete' }, { id: 'd22', tournament_id: 'e2', day_number: 2, play_date: D.d22, status: 'scheduled' }];
      t2ListMine = async () => EV.map(x => Object.assign({}, x)); getEventImgs = async () => ({});
      _bgRead = async () => ({ ok: true, data: DAYS.map(x => Object.assign({}, x)) });
      t2CanManage = () => true; try { t2AllGroupsFinished = async () => false; } catch (e) {}
      const card = (rows) => ({ any: true, nH: 18, rows });
      const INF = {
        e1: [ { gid: 'g1', groupNumber: 1, day: 1, dayId: 'd1', tid: 'e1', teeTime: '7:00 AM', started: false, finished: false, isMine: true, isScorer: true, gameCode: 'C1', memberNames: ['Tyler OConnor', 'Josh Varnado', 'Steve Miller'] },
              { gid: 'g2', groupNumber: 2, day: 1, dayId: 'd1', tid: 'e1', teeTime: '7:10 AM', started: false, finished: false, isMine: false, gameCode: 'C2', memberNames: ['Frank Lopez', 'Larry Perkins', 'Kevin Wells'] } ],
        e2: [ { gid: 'h1', groupNumber: 1, day: 1, dayId: 'd21', tid: 'e2', teeTime: '8:00 AM', started: true, finished: true, isMine: true, gameCode: 'K1', memberNames: ['Tyler OConnor', 'Gregory Jackson'], card: card([{ name: 'Tyler OConnor', thru: 18, gross: 84, net: 79 }, { name: 'Gregory Jackson', thru: 18, gross: 88, net: 80 }]) },
              { gid: 'h2', groupNumber: 2, day: 1, dayId: 'd21', tid: 'e2', teeTime: '8:10 AM', started: true, finished: false, isMine: false, gameCode: 'K2', memberNames: ['Kevin Wells', 'Britt Hogland'], card: card([{ name: 'Kevin Wells', thru: 11, gross: 50, net: 44 }, { name: 'Britt Hogland', thru: 11, gross: 47, net: 44 }]) },
              { gid: 'h3', groupNumber: 1, day: 2, dayId: 'd22', tid: 'e2', teeTime: '9:00 AM', started: false, finished: false, isMine: true, gameCode: '', memberNames: ['Tyler OConnor', 'Gregory Jackson'] } ] };
      _t2AllGroupsInfo = async (t) => (INF[t.id] || []).map(x => Object.assign({}, x));
      window._t2Expanded = new Set(['e1', 'e2']); window._t2UserCollapsed = new Set(); window._t2GrpOpen = {}; window._t2ShowPast = true;
      try { switchTab('tourneys'); } catch (e) {}
      await Promise.race([renderT2List(), new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 600));
    }, [dark, D]);
    await p.waitForFunction(() => document.querySelectorAll('#t2-list .bg-t2x').length === 2 && document.querySelectorAll('#t2-list details.bg-t2x-g').length >= 3, null, { timeout: 15000 }).catch(() => {});
    const R = await p.evaluate(() => {
      const N = s => String(s || '').replace(/\s+/g, ' ').trim(); const host = document.getElementById('t2-list'); const hr = host.getBoundingClientRect();
      const cards = [...host.querySelectorAll('.bg-t2x')];
      const big = el => { const b = el && el.querySelector(':scope > .bg-t2x-big b, :scope > summary > .bg-t2x-big b'); const s = el && el.querySelector(':scope > .bg-t2x-big small, :scope > summary > .bg-t2x-big small'); return b ? N(b.textContent) + (s ? ' ' + N(s.textContent) : '') : ''; };
      const one = c => { const em = (c.innerText.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u23F1]/gu) || []); const hd = c.querySelector('.t2-row.bg-t2x-hd');
        return { hdTile: !!hd, mon: N((hd.querySelector('.bg-rt-mon') || {}).textContent), day: N((hd.querySelector('.bg-rt-day') || {}).textContent), nm: N(hd.querySelector('.bg-t2x-nm').textContent), big: big(hd), radius: parseFloat(getComputedStyle(hd).borderTopLeftRadius),
          emoji: (() => { const RX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{23F1}]/u; const hits = [...c.querySelectorAll('*')].filter(e => e.offsetParent && [...e.childNodes].some(t => t.nodeType === 3 && RX.test(t.textContent))).map(e => N(e.textContent).slice(0, 40)); return hits.length ? hits.join(' | ') : false; })(),
          strip: [...c.querySelectorAll('.bg-evseg button')].map(x => ({ t: N(x.textContent), svg: !!x.querySelector('svg.bg-t2x-ico'), h: Math.round(x.getBoundingClientRect().height) })),
          invite: (() => { const x = c.querySelector('.t2-row-invite'); return x ? { tile: x.classList.contains('bg-t2x-row'), t: N(x.textContent), svg: x.querySelectorAll('svg').length, h: Math.round(x.getBoundingClientRect().height) } : null; })(),
          tv: (() => { const x = c.querySelector('.t2tv-row'), w = c.querySelector('.t2wl-row'); if (!x || !w) return null; const st = e => { const q = getComputedStyle(e), r = e.getBoundingClientRect(); return [q.backgroundColor, q.borderTopColor, q.borderTopWidth, q.borderTopLeftRadius, q.fontSize, q.fontWeight, q.color, q.paddingLeft, Math.round(r.height), Math.round(r.width), Math.round(r.left)].join('|'); }; return { under: w.nextElementSibling === x, same: st(x) === st(w), a: st(x), b: st(w), t: N(x.textContent), svg: x.querySelectorAll('svg').length }; })(),   // v2473
          wl: (() => { const x = c.querySelector('.t2wl-row'); return x ? { n: c.querySelectorAll('[class*=t2wl]').length, tile: x.classList.contains('bg-t2x-row'), t: N(x.textContent), open: x.classList.contains('t2wl-open'), make: x.classList.contains('t2wl-make'), w: Math.round(x.getBoundingClientRect().width), svg: x.querySelectorAll('svg').length, h: Math.round(x.getBoundingClientRect().height) } : null; })(),
          lbl: N((c.querySelector('.bg-t2x-lbl') || {}).textContent),
          groups: [...c.querySelectorAll('details.bg-t2x-g')].map(g => ({ t: N(g.querySelector('.bg-t2x-gt').textContent), mine: g.classList.contains('is-mine'), av: g.querySelectorAll('.bg-t2x-gav .bg-ss-av').length, names: N((g.querySelector('.bg-t2x-gn') || {}).textContent), big: big(g), open: g.open, radius: parseFloat(getComputedStyle(g).borderTopLeftRadius) })),
          days: [...c.querySelectorAll('details.bg-t2x-d')].map(d => ({ t: N(d.querySelector('.bg-t2x-gt').textContent), date: N((d.querySelector('summary .bg-rt-day') || {}).textContent), pill: N((d.querySelector('summary .bg-pill') || {}).textContent), big: big(d), open: d.open })),
          start: !!c.querySelector('.t2-row-start'), collapse: !!c.querySelector('.t2-collapse-row'),
          clip: [...c.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > hr.right + 1 || q.left < hr.left - 1); }).length }; };
      return { cards: cards.map(one), over: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const A = R.cards[0] || {}, B = R.cards[1] || {};
    ok(R.cards.length === 2 && A.hdTile && A.radius >= 12 && A.mon === _mon(D.d1) && A.day === _day(D.d1) && A.nm === 'Buffalo Creek Golf Club' && A.big === '7:00 AM', 'A1 ' + tag + ' event tile: green date block, name, first tee big', A);
    { const _vis = A.strip.filter(s => s.h > 0), _small = W < 360;   // v2263 (Tyler decision 16): under 360px Delete lives inside Edit
      ok(A.strip.length === 5 && _vis.every(s => s.svg && s.h >= 50) && _vis.map(s => s.t).join() === (_small ? 'Details,Leaderboard,Chat,Edit' : 'Details,Leaderboard,Chat,Edit,Delete'), 'A2 ' + tag + (_small ? ' four icon tiles with line icons (Delete is inside Edit on small phones)' : ' five icon tiles with line icons'), A.strip); }
    ok(A.invite && A.invite.tile && A.invite.t === 'Invite all players' && A.invite.svg === 2 && A.invite.h >= 50, 'A3 ' + tag + ' Invite all players is a tile row', A.invite);
    ok(A.wl && A.wl.n === 1 && A.wl.tile && A.wl.t === 'Event page' && A.wl.open && A.wl.svg === 2 && A.wl.h >= 44 && A.wl.h < 60, 'A4 ' + tag + ' v2470: Event page is one row button', A.wl);
    ok(B.wl && B.wl.n === 1 && B.wl.tile && B.wl.t === 'Event page' && B.wl.make && B.wl.h >= 44 && B.wl.h < 60, 'A4b ' + tag + ' no link yet: the same button', B.wl);
    ok([A, B].every(c => c.tv && c.tv.under && c.tv.same && c.tv.t === 'TV board' && c.tv.svg === 2), 'A4c ' + tag + ' v2473: TV board right under Event page, same tile', [A.tv, B.tv]);
    ok(!A.emoji && !B.emoji, 'A5 ' + tag + ' no emoji left on the card', [A.emoji, B.emoji]);
    ok(A.lbl === 'Groups' && A.groups.length === 2 && A.groups[0].mine && !A.groups[1].mine && A.groups.every(g => g.radius >= 12), 'B1 ' + tag + ' a tile per group, your group ringed', A.groups);
    ok(A.groups[0].big === '7:00 AM' && A.groups[1].big === '7:10 AM', 'B2 ' + tag + ' tee time big on each group', A.groups.map(g => g.big));
    ok(A.groups[0].av === 3 && A.groups[0].names === 'Tyler OConnor · Josh Varnado · Steve Miller' && /Your group/.test(A.groups[0].t), 'B3 ' + tag + ' picture circles plus full names', A.groups[0]);
    ok(A.start && A.collapse, 'B4 ' + tag + ' Start tournament and Collapse still there', A);
    ok(B.lbl === 'Days' && B.days.length === 2 && /^\w{3}, \w{3} \d+$/.test(B.days[0].t) && B.days[0].date === _day(D.d21) && /Live/.test(B.days[0].pill) && B.days[1].date === _day(D.d22) && /Scheduled/.test(B.days[1].pill) && B.days[1].big === '9:00 AM', 'C1 ' + tag + ' multi-day: day tiles with date, status, first tee', B.days);
    const g = B.groups; const fin = g.find(x => /Group 1/.test(x.t) && /Finished/.test(x.t)), live = g.find(x => /Group 2/.test(x.t));
    ok(fin && fin.big === '84 Gross' && live && live.big === '12 Hole', 'C2 ' + tag + ' finished group shows my gross; a group out there shows the hole it is on', g.map(x => [x.t, x.big]));
    ok(A.clip === 0 && B.clip === 0 && !R.over, 'D1 ' + tag + ' nothing runs off the screen', { a: A.clip, b: B.clip, over: R.over });
    // folds still remember open/closed
    const F = await p.evaluate(async () => { const d = document.querySelector('#t2-list details.bg-t2x-g:not(.is-mine)'); const fk = d.dataset.fk; d.querySelector('summary').click(); await new Promise(r => setTimeout(r, 200)); return { fk, open: d.open, saved: window._t2GrpOpen[fk] }; });
    ok(F.open && F.saved, 'D2 ' + tag + ' tapping a group opens it and the card remembers', F);
    if (W === 390) { await p.locator('#t2-list .bg-t2x').first().screenshot({ path: '/tmp/v2136_card1.png' }).catch(() => {}); await p.locator('#t2-list .bg-t2x').nth(1).screenshot({ path: '/tmp/v2136_card2.png' }).catch(() => {}); }
    { const tv = await p.evaluate(async () => { let r = []; const k = bgTvOpen, l = bgT2LinksLocked; bgTvOpen = o => { r.push(o && o.t && o.t.id); }; document.querySelectorAll('#t2-list .t2tv-row').forEach(q => q.click()); bgTvOpen = k; const locked = bgT2TvRowHtml({ id: 'q', status: 'scheduled', settings: { quickSetup: true } }); return { r, locked }; });
      ok(tv.r.length === 2 && tv.r[0] !== tv.r[1] && tv.r.every(Boolean) && tv.locked === '', 'D3 ' + tag + ' TV board opens for that tourney; hidden while links are locked', tv); }
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
// v2271 words: test-only fix -- the card strip reads "Leaderboard" (Tyler 12/12).
