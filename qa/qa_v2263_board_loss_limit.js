// qa_v2263_board_loss_limit.js -- round 04 (Tyler's decision #9).
// The Board says what the loss limit is when Unit restrictions are on: one small tile at the top of Unit totals,
// "Max loss 30 per player". No limit, no tile. An event round (where the limit covers only the cart's own bets) says
// "group bets only", and shows nothing when the cart has no bets of its own. Display only.
//   node qa_v2263_board_loss_limit.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const tag = W + (dark ? ' dark' : '');
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await p.evaluate('window.__G = (' + LIB.toString() + ')();');
    const R = await p.evaluate(async (dark) => {
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      saveGame = async () => true; console.warn = () => {}; showToast = () => {}; gpsResolveMyId = () => 'P2';
      try { t2Get = async () => null; loadTourneyRawRounds = async () => []; t2GetPlayers = async () => []; } catch (e) {}
      const { mk, cat } = window.__G; const out = {};
      const N = s => String(s || '').replace(/\s+/g, ' ').trim();
      const board = async (g) => { state.game = g; state.viewOnlyMode = false; state.currentHole = 13; switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 500));
        const card = document.getElementById('settle-up-card'), note = card ? card.querySelector('.bg-ucap-note') : null; const r = note ? note.getBoundingClientRect() : null;
        const rows = [...document.querySelectorAll('#settle-up-list .settle-row')].map(e => N(e.textContent));
        return { note: note ? N(note.textContent) : null, h: r ? Math.round(r.height) : 0, left: r ? r.left : 0, right: r ? r.right : 0, vw: document.documentElement.clientWidth,
          first: note ? note === document.getElementById('settle-up-list').firstElementChild : null, hasSvg: !!(note && note.querySelector('svg')),
          emoji: note ? /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(note.textContent) : false, rows: rows, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          min: Math.min.apply(null, Object.values(computeAllGameMoney(g).combined)) };
      };
      const round = (cap, o) => { const g = mk(Object.assign({ n: 4, thru: 12, seed: 11 }, o || {})); g.games.skins = Object.assign({}, cat(g).skins, { value: 20 }); if (cap != null) g.unitCap = cap; return g; };
      out.none = await board(round(null));
      out.zero = await board(round(0));
      out.cap = await board(round(30));
      out.capFin = await board(round(30, { finished: true }));
      out.capBig = await board(round(250));
      { const g = round(null); g.groupGames = { skins: g.games.skins }; g.games = {}; g.unitCap = 25; g.t2 = { day: 1, tournamentId: 'ev', groupId: 'g', group: 2, format: 'stroke' }; g.tourneyId = 'ev'; _t2BoardFilterScope[g.code] = 'group'; out.ev = await board(g); }
      { const g = round(null); g.games = {}; g.unitCap = 25; g.t2 = { day: 1, tournamentId: 'ev', groupId: 'g', group: 2, format: 'stroke' }; g.tourneyId = 'ev'; out.evNoBets = await board(g); }
      await board(round(30));
      const el = document.getElementById('settle-up-card'); if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70);
      return out;
    }, dark);
    ok(R.none.note === null && R.zero.note === null, tag + ' no limit set: no tile', [R.none.note, R.zero.note]);
    ok(R.cap.note === 'Max loss 30 per playerUnit restrictions' || R.cap.note === 'Max loss 30 per player Unit restrictions', tag + ' limit 30: the tile reads "Max loss 30 per player"', R.cap.note);
    ok(R.cap.first === true, tag + ' the tile is the first thing in Unit totals', R.cap);
    ok(R.cap.h >= 44 && R.cap.left >= 0 && R.cap.right <= R.cap.vw + 0.5 && !R.cap.overflow, tag + ' tile fits the screen, 44px or taller', R.cap);
    ok(R.cap.hasSvg && !R.cap.emoji, tag + ' outline icon, no emoji', R.cap);
    ok(R.cap.min >= -30.01, tag + ' (engine, unchanged) nobody is below the limit', R.cap.min);
    ok(JSON.stringify(R.cap.rows) !== '[]' , tag + ' the who-gives-whom rows are still listed under it', R.cap.rows);
    ok(/^Max loss 30 per player/.test(R.capFin.note || ''), tag + ' finished round: still shown', R.capFin.note);
    ok(/^Max loss 250 per player/.test(R.capBig.note || ''), tag + ' a limit nobody has reached is still shown (it is the rule of the round)', R.capBig.note);
    ok(/^Max loss 25 per player/.test(R.ev.note || '') && /group games only/.test(R.ev.note || ''), tag + ' event round with its own bets: "Max loss 25 per player … group games only"', R.ev.note);
    ok(R.evNoBets.note === null, tag + ' event round with no games of its own: no tile', R.evNoBets.note);
    ok(!errs.length, tag + ' no page errors', errs);
    if (SHOT && W === 390) await p.screenshot({ path: path.join(SHOT, 'board_loss_limit_390.jpg'), type: 'jpeg', quality: 80 });
    await ctx.close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_board_loss_limit on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_board_loss_limit on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
