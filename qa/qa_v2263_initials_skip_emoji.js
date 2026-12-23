// qa_v2263_initials_skip_emoji.js -- round 07.
// A name that starts with an emoji ("🏌️ Émile D'Arcy") showed a broken character in its avatar circle: initials were
// the first UTF-16 unit of the name, i.e. half an emoji. One helper now picks the first letter; every place that draws
// an initial uses it. Ordinary names must give exactly what they gave before.
//   node qa_v2263_initials_skip_emoji.js golf-app.html        (QA_SHOTS=dir saves a picture)
const { chromium } = require('playwright'), path = require('path');
const LIB = require('./qa_v2179_games_lib.js');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.env.QA_SHOTS || '';
  const b = await chromium.launch(); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('file://' + FILE); await p.waitForTimeout(2300); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
  await p.evaluate('window.__G = (' + LIB.toString() + ')();');
  const R = await p.evaluate(async () => {
    saveGame = async () => true; console.warn = () => {}; showToast = () => {}; gpsResolveMyId = () => 'P2';
    const out = {};
    const broken = s => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]|�/.test(String(s));
    const P = (name, f, l) => { const o = { id: 'x', name: name }; if (f != null) { o.firstName = f; o.lastName = l || ''; } return o; };
    // 1) emoji / symbol names
    const E = [
      [P('🏌️ Émile D\'Arcy'), 'ÉD'], [P('🏌️ Émile D\'Arcy', '🏌️', 'Émile D\'Arcy'), 'ÉD'], [P('🔥Tyler OConnor'), 'TO'], [P('🔥 Tyler'), 'T'],
      [P('Kevin 🏆 Wells'), 'KW'], [P('Kevin 🏆'), 'K'], [P('👨‍👩‍👧 Family Guy'), 'FG'], [P('🇺🇸 Sam'), 'S'], [P('⛳'), '⛳'], [P('🏌️‍♂️🏌️‍♂️'), null],
      [P('"Big" Al Smith'), 'BS'], [P('(Guest) Rolo'), 'GR'], [P('  spaced   out  '), 'SO'], [P('', '🔥Hoon', 'Lee'), 'HL'], [P('', '🏌️', ''), null], [P('<i>'), 'I'], [P('<<'), '?'],
      [P('李 小龍'), '李小'], [P('Ærø Åse'), 'ÆÅ'], [P('3Putt Pete'), '3P']
    ];
    out.emoji = E.map(([pl, want]) => { let got = ''; try { got = displayInitials(pl); } catch (e) { got = 'ERR ' + e; } return { name: pl.name || (pl.firstName + '|' + pl.lastName), got: got, want: want, broken: broken(got), len: (function () { try { return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(got)).length; } catch (e) { return Array.from(got).length; } })() }; });
    // 2) ordinary names: identical to the old rule (first char of first + first char of last, upper-cased)
    const old = pl => { const f = (pl.firstName || '').trim(), l = (pl.lastName || '').trim(); if (f && l) return (f[0] + l[0]).toUpperCase(); if (f) return f[0].toUpperCase(); if (pl.name) { const parts = pl.name.trim().split(/\s+/); if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase(); return (parts[0] || '?')[0].toUpperCase(); } return '?'; };
    const O = ['Tyler OConnor', 'Kevin Wells', 'Gregory Jackson', 'Hoon', 'MC Donk', 'Rolo Castillo', 'mary ann smith', 'J R', 'x', 'Émile Zola', 'Björn Borg', 'van der Berg', 'O\'Neil Pat', 'Jean-Luc Picard', 'A', 'IDrive Bombs', 'Rambo', 'Tim Payne Jr', 'de la Cruz', '2Chainz Putter'];
    out.same = [];
    O.forEach(nm => { const a = P(nm), w = nm.trim().split(/\s+/); const b2 = P(nm, w[0], w.slice(1).join(' ')); [a, b2, P('', w[0], '')].forEach(pl => { const g1 = displayInitials(pl), g0 = old(pl); if (g1 !== g0) out.same.push([nm, g0, g1]); }); });
    out.nulls = [displayInitials(null), displayInitials({}), displayInitials({ name: '' })];
    out.helper = typeof bgInitialChar === 'function' ? [bgInitialChar('🏌️ Émile'), bgInitialChar('kevin'), bgInitialChar('?'), bgInitialChar(''), bgInitialChar('⛳'), bgInitialLetter('⛳'), bgInitialLetter(' 9 iron')] : null;
    // 3) as drawn: every avatar circle on the Score screen, Board and Home for a card with an emoji name
    const { mk, cat } = window.__G; const g = mk({ n: 4, thru: 6, seed: 5 });
    g.players[1].name = '🏌️ Émile D\'Arcy'; g.players[1].firstName = '🏌️'; g.players[1].lastName = 'Émile D\'Arcy';
    g.players[3].name = '🔥Larry Perkins'; g.players[3].firstName = '🔥Larry'; g.players[3].lastName = 'Perkins';
    const C = cat(g); g.games.skins = C.skins; g.games.wolf = C.wolf; g.games.match = Object.assign({}, C.match); g.games.nassau = C.nassau;
    g.games.skins.participantNames = g.players.map(x => x.name); g.games.wolf.participantNames = g.players.map(x => x.name);
    state.game = g; state.currentHole = 7; state.viewOnlyMode = false;
    const scan = root => { const bad = []; const circ = [];
      root.querySelectorAll('[data-av-ini], .bg-ss-av, .bg-av, .crew-avatar, .bg-hk-av, .bg-gt-av, .bg-pchip-av').forEach(e => { const t = e.querySelector('img') ? (e.getAttribute('data-av-ini') || '') : ((e.textContent || '').trim() || e.getAttribute('data-av-ini') || ''); circ.push(t); if (broken(t) || broken(e.getAttribute('data-av-ini') || '')) bad.push(t); });
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let nd; while ((nd = w.nextNode())) { if (broken(nd.nodeValue)) bad.push('text:' + nd.nodeValue.slice(0, 30)); }
      return { bad: bad, circ: circ }; };
    switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 1500));
    document.querySelectorAll('.bg-gt-row').forEach(x => { try { x.click(); } catch (e) {} }); await new Promise(r => setTimeout(r, 300));
    out.score = scan(document.getElementById('panel-score'));
    switchTab('board'); renderBoard(); await new Promise(r => setTimeout(r, 900)); out.board = scan(document.getElementById('panel-board'));
    try { updateGpsMoneyMatch(); } catch (e) {} out.gps = scan(document.getElementById('gps-overlay') || document.body);
    out.direct = [bgAvCircleHtml(g.players[1], 'bg-ss-av', 'bg-ss-av-photo', null, false), crewAvatarHtml(g.players[1], false), bgPickerChipHtml('🏌️ Émile D\'Arcy', true, '', ''), bgPickerChipHtml('Kevin Wells', false, '', '')].map(h => { const d = document.createElement('div'); d.innerHTML = h; return { t: (d.textContent || '').trim().slice(0, 12) || (/<img|<svg|background-image|data-av/.test(h) ? 'IMG' : ''), broken: broken(h) }; });   // v2335: a player with no picture gets the default golfer, not initials
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show')); switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 900)); window.scrollTo(0, 0);
    return out;
  });
  R.emoji.forEach(x => { ok(!x.broken, '"' + x.name + '": no half character in the initials', x); if (x.want != null) ok(x.got === x.want, '"' + x.name + '" -> "' + x.want + '"', x); else ok(x.len === 1 || x.got === '?', '"' + x.name + '" (no letter at all) -> one whole character', x); });
  ok(R.same.length === 0, 'twenty ordinary names (name only, first + last, first only): initials identical to the old rule', R.same);
  ok(JSON.stringify(R.nulls) === JSON.stringify(['', '?', '?']), 'no player / empty player: as before', R.nulls);
  ok(R.helper && R.helper.join('|') === 'É|K|?||⛳||9', 'bgInitialChar / bgInitialLetter exist and behave', R.helper);
  ok(R.score.circ.length >= 8 && R.score.bad.length === 0, 'Score screen (scorecard tiles, game tiles opened): no broken character in any circle or text', R.score.bad.concat(['circles: ' + R.score.circ.length]));
  ok(R.score.circ.indexOf('ÉD') >= 0 && R.score.circ.indexOf('LP') >= 0, 'Score screen: the emoji players\' circles read ÉD and LP', R.score.circ.slice(0, 16));
  ok(R.board.circ.length >= 4 && R.board.bad.length === 0, 'Board: no broken character', R.board.bad.concat(['circles: ' + R.board.circ.length]));
  ok(R.gps.bad.length === 0, 'GPS chips: no broken character', R.gps.bad);
  ok(R.direct.every(x => !x.broken) && /ÉD|IMG/.test(R.direct[0].t) && /ÉD|IMG/.test(R.direct[1].t) && /^ÉD/.test(R.direct[2].t) && /^KW/.test(R.direct[3].t), 'avatar circle, friends circle and picker chip built directly: ÉD / KW', R.direct);
  ok(!errs.length, 'no page errors', errs);
  if (SHOT) await p.screenshot({ path: path.join(SHOT, 'initials_emoji_390.jpg'), type: 'jpeg', quality: 80 });
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n + '  (qa_v2263_initials_skip_emoji on ' + path.basename(FILE) + ')') : ('ALL ' + n + ' CHECKS PASSED  (qa_v2263_initials_skip_emoji on ' + path.basename(FILE) + ')'));
  process.exit(fails.length ? 1 : 0);
})();
