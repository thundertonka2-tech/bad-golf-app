// qa/qa_v2102_gps_card_tiles_standard_switch_score_cleanup.js -- real Chromium, phone widths, real taps.
// Tyler 11/29: (1) the switch reads "Standard" / "Tiles"; (2) the GPS Card sheet opens on the tiles with a button for
// today's scorecard; (3) Score screen clean-up: no "Hole recap" title or arrows, no small text under Scorecard, the
// switch full width and centred, the game tabs on one line, the auto-advance setting at the very bottom.
//   node qa/qa_v2102_gps_card_tiles_standard_switch_score_cleanup.js golf-app.html
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html');
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  const mk = async W => { const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(String(e).slice(0, 200))); await p.goto('file://' + FILE); await p.waitForTimeout(2300); return p; };
  const start = (p, o) => p.evaluate(async (o) => {
    o = o || {};
    const pars = [4,4,5,3,4,4,4,3,4,4,4,3,4,5,4,5,3,4], sis = [9,11,3,15,13,1,7,17,5,8,10,18,14,12,6,4,16,2];
    const full = { G: [5,5,6,4,6,5,4,4,4,4,5,3,4,5,4,7,3,5], S: [4,4,5,4,3,5,5,3,4,3,6,3,4,4,3,4,4,5], T: [4,4,5,4,5,5,5,3,4,5,5,5,4,5,3,6,4,4], L: [5,4,5,4,5,5,5,3,4,5,5,4,4,5,4,6,4,5] };
    const players = [['G', 'Gregory', 'Jackson', 5], ['S', 'Steve', 'Miller', 4], ['T', 'Tyler', 'OConnor', 4], ['L', 'Larry', 'Perkins', 9]].map(a => ({ id: a[0], name: a[1] + ' ' + a[2], firstName: a[1], lastName: a[2], hcp: a[3], rawHcp: a[3], baseHcp: a[3] }));
    const scores = {}; players.forEach(pl => { scores[pl.id] = full[pl.id].map((v, i) => i < 6 ? v : null); });
    const g = { code: 'GC' + Math.floor(Math.random() * 1e6), players, scores, pars, sis, tees: [{ label: 'Blue', rating: 72.2, slope: 127, yards: 6499 }], hcpRules: { pct: 100, basis: 'full', holes: 18 }, course: 'QA', courseId: 'qa', createdAt: Date.now(), updatedAt: Date.now(),
      games: o.scramble ? { scramble: { value: 5, teamA: ['G', 'S'], teamB: ['T', 'L'] } } : { skins: { value: 1, net: true }, quota: { value: 5 } } };
    if (o.scramble) g.scrambleData = { A: full.G.map((v, i) => i < 6 ? v : null), B: full.T.map((v, i) => i < 6 ? v : null) };
    if (o.t2) g.t2 = { tournamentId: 't', day: 1, group: 1, format: 'stroke' };
    saveGame = async () => true; gpsResolveMyId = () => 'T';
    try { localStorage.setItem(KEY_AUTO_ADVANCE, 'off'); localStorage.removeItem('bg_sc_view'); if (!o.keepGpsView) localStorage.removeItem('bg_gps_card_view'); } catch (e) {}
    try { t2Get = async () => null; _t2FetchFieldSkinMap = async () => ({}); } catch (e) {}
    state.game = g; state.currentHole = 7; state.viewOnlyMode = false; switchTab('score'); renderScoreEntry(); await new Promise(r => setTimeout(r, 300));
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    return true; }, o);
  for (const W of [390, 320]) {
    const p = await mk(W), tag = W + 'px';
    await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    await start(p);
    // ================= A. the Score screen =================
    const A = () => p.evaluate(() => { const vis = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; const q = s => document.querySelector(s);
      const sec = q('#score-tab-scorecard-section'), sw = q('#bg-sc-stand-switch'), sr = sw.getBoundingClientRect(), cr = sec.getBoundingClientRect(); const tabs = [...document.querySelectorAll('#bg-sc-stand .bg-ss-tab')]; const tb = q('#bg-sc-stand .bg-ss-tabs');
      const panel = q('#panel-score'); const kids = [...panel.children].filter(vis); const aa = q('#auto-advance-mode-row'); const rc = q('#prev-hole-recap-section');
      return { sw: sw.innerText.trim(), swShown: vis(sw), swFull: Math.abs(sr.width - cr.width) <= 2, swCentre: getComputedStyle(sw).justifyContent === 'center' || getComputedStyle(sw).textAlign === 'center', swH: sr.height,
        help: vis(q('#bg-sc-stand-help')), stand: sec.classList.contains('bg-sc-mode-stand'), table: vis(q('#score-tab-scorecard-section .scorecard-wrap')), cards: document.querySelectorAll('#bg-sc-stand .bg-ss-card').length,
        tabs: tabs.map(t => t.innerText.replace(/\s+/g, ' ').trim()), oneLine: tabs.length > 0 && tabs.every(t => Math.abs(t.getBoundingClientRect().top - tabs[0].getBoundingClientRect().top) < 1), tabsFit: tb ? (tb.scrollWidth <= tb.clientWidth + 1) : null, tabH: tabs.length ? tabs[0].getBoundingClientRect().height : 0,
        recapShown: vis(rc), recapH3: vis(q('#prev-hole-recap-section h3')), recapPrev: vis(q('#recap-prev')), recapNext: vis(q('#recap-next')), recapBody: vis(q('#prev-hole-recap-body')),
        aaLast: kids[kids.length - 1] === aa, aaBelowDelete: aa.getBoundingClientRect().top >= q('#btn-delete-round').getBoundingClientRect().bottom - 1, aaTxt: aa.innerText.replace(/\s+/g, ' ').trim(), over: document.documentElement.scrollWidth > innerWidth }; });
    let S = await A();
    ok(S.stand && S.cards === 4 && S.sw === 'Standard' && S.swShown, 'A1 ' + tag + ' tiles are showing and the switch reads "Standard"', S);
    ok(S.swFull && S.swCentre && S.swH >= 44, 'A2 ' + tag + ' the switch is the full width of the section, centred, a full tap target', { full: S.swFull, centre: S.swCentre, h: S.swH });
    ok(!S.help, 'A3 ' + tag + ' no small text under the Scorecard title', S.help);
    ok(S.tabs.length === 3 && /Strokes/.test(S.tabs[0]) && /Units/.test(S.tabs[1]) && /Quota/.test(S.tabs[2]) && S.oneLine && S.tabsFit && S.tabH >= 44, 'A4 ' + tag + ' Strokes, Units and Quota sit on ONE line, all on screen, full-height taps', { tabs: S.tabs, one: S.oneLine, fit: S.tabsFit, h: S.tabH });
    ok(S.recapShown ? (!S.recapH3 && !S.recapPrev && !S.recapNext && S.recapBody) : true, 'A5 ' + tag + ' the recap has no trophy title and no hole arrows (its box stays)', S);
    ok(S.aaLast && S.aaBelowDelete && /Auto-advance/.test(S.aaTxt), 'A6 ' + tag + ' the auto-advance setting is the very last thing on the Score screen', { last: S.aaLast, below: S.aaBelowDelete, t: S.aaTxt });
    ok(!S.over, 'A7 ' + tag + ' nothing runs off the side', S.over);
    if (W === 390) { try { await p.evaluate(() => { const e = document.getElementById('prev-hole-recap-section'); (e && e.style.display !== 'none' ? e : document.getElementById('score-tab-scorecard-section')).scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/v2102_score.png' }); } catch (e) {} }
    await p.locator('#bg-sc-stand .bg-ss-tab').nth(1).tap(); await p.waitForTimeout(450);
    const tabOn = await p.evaluate(() => (document.querySelector('#bg-sc-stand .bg-ss-tab.is-on') || { innerText: '' }).innerText.trim());
    ok(/Units/.test(tabOn), 'A8 ' + tag + ' a tap on Units still switches the tab', tabOn);
    await p.locator('#bg-sc-stand .bg-ss-tab').nth(0).tap(); await p.waitForTimeout(450);
    await p.locator('#bg-sc-stand-switch').scrollIntoViewIfNeeded(); await p.locator('#bg-sc-stand-switch').tap(); await p.waitForTimeout(450);
    S = await A();
    ok(!S.stand && S.table && S.sw === 'Tiles' && S.swFull, 'A9 ' + tag + ' tap Standard: the table shows and the button now reads "Tiles"', S);
    await p.locator('#bg-sc-stand-switch').tap(); await p.waitForTimeout(450);
    S = await A();
    ok(S.stand && S.cards === 4 && S.sw === 'Standard', 'A10 ' + tag + ' tap Tiles: back on the tiles', S);
    const aaBtn = p.locator('#auto-advance-mode-btn'); await aaBtn.scrollIntoViewIfNeeded(); const m0 = (await aaBtn.innerText()).trim(); await aaBtn.tap(); await p.waitForTimeout(450); const m1 = (await aaBtn.innerText()).trim();
    ok(m0 !== m1, 'A11 ' + tag + ' the auto-advance button still changes the mode from its new place', [m0, m1]);
    // ================= B. the GPS Card sheet =================
    const openCard = () => p.evaluate(async () => { const ov = document.getElementById('gps-overlay'); ov.classList.add('open', 'viewing'); ov.style.display = 'block'; const pn = document.getElementById('gps-scorecard-panel'); pn.style.display = 'block'; pn.classList.add('is-open'); await bgPaintGpsScorecard(); await new Promise(r => setTimeout(r, 300)); });
    const B = () => p.evaluate(() => { const body = document.getElementById('gps-scorecard-body'), vb = document.getElementById('gps-sc-view'), tl = document.getElementById('gps-sc-tiles'); const cards = tl ? [...tl.querySelectorAll('.bg-ss-card')] : []; const br = body.getBoundingClientRect();
      return { view: vb ? vb.innerText.trim() : null, vbTop: vb && tl ? vb.getBoundingClientRect().bottom <= tl.getBoundingClientRect().top + 1 : null, vbH: vb ? vb.getBoundingClientRect().height : 0, tiles: cards.length, open: cards.filter(c => c.classList.contains('bg-ss-open')).map(c => c.dataset.ssPid),
        big: cards.map(c => c.dataset.ssPid + ' ' + c.querySelector('.bg-ss-big').innerText.trim() + ' | ' + c.querySelector('.bg-ss-sub').innerText.replace(/\s+/g, ' ').trim()), rowGrid: cards.length ? getComputedStyle(cards[0].querySelector('.bg-ss-row')).display : null,
        fits: cards.every(c => { const r = c.getBoundingClientRect(); return r.left >= br.left - 1 && r.right <= br.right + 1 && r.width > 200; }), table: !!body.querySelector('table'), scope: !!document.getElementById('gps-sc-scope'), tabs: tl ? tl.querySelectorAll('.bg-ss-tab').length : 0, ls: localStorage.getItem('bg_gps_card_view'), over: document.documentElement.scrollWidth > innerWidth }; });
    await openCard(); let G = await B();
    ok(G.tiles === 4 && !G.table && G.view === 'Standard' && G.vbTop && G.vbH >= 40, 'B1 ' + tag + ' the Card sheet opens on the tiles, with a "Standard" button above them', G);
    ok(G.rowGrid === 'grid' && G.fits && !G.over, 'B2 ' + tag + ' the tiles are laid out as on the Score screen and fit the sheet', G);
    ok(G.open.join() === 'T', 'B3 ' + tag + ' my own tile starts open', G.open);
    ok(G.big.some(x => /^S \+1 \| Net/.test(x)) && G.big.every(x => /gross$/.test(x)), 'B4 ' + tag + ' big number gross to par, net under it (Steve +1 through 6)', G.big);
    await p.locator('#gps-sc-tiles .bg-ss-card[data-ss-pid="S"] .bg-ss-row').tap(); await p.waitForTimeout(450); G = await B();
    ok(G.open.indexOf('S') >= 0 && G.tiles === 4, 'B5 ' + tag + ' a tap opens another player\'s tile', G.open);
    await p.waitForTimeout(400); await p.locator('#gps-sc-view').tap(); await p.waitForTimeout(450); G = await B();
    ok(G.table && G.tiles === 0 && G.view === 'Tiles' && G.ls === 'standard', 'B6 ' + tag + ' tap Standard: today\'s scorecard, the button reads "Tiles", and the choice is remembered', G);
    await openCard(); G = await B();
    ok(G.table && G.view === 'Tiles', 'B7 ' + tag + ' closing and reopening the sheet keeps Standard', G);
    await p.waitForTimeout(400); await p.locator('#gps-sc-view').tap(); await p.waitForTimeout(450); G = await B();
    ok(G.tiles === 4 && !G.table && G.view === 'Standard' && G.ls === 'tiles', 'B8 ' + tag + ' tap Tiles: back to the tiles', G);
    if (W === 390) { try { await p.locator('#gps-scorecard-body').screenshot({ path: '/tmp/v2102_gps_tiles.png' }); } catch (e) {} }
    // a tournament round: Standard keeps its full field / my group switch, tiles are the default
    await start(p, { t2: true }); await openCard(); G = await B();
    ok(G.tiles === 4 && G.view === 'Standard' && !G.scope, 'B9 ' + tag + ' tournament round: tiles first (this group)', G);
    await p.locator('#gps-sc-view').tap(); await p.waitForTimeout(600); G = await B();
    ok(G.table && G.scope && G.view === 'Tiles', 'B10 ' + tag + ' ... and Standard still has Full field / My group', G);
    await p.evaluate(() => { try { localStorage.removeItem('bg_gps_card_view'); } catch (e) {} });
    // a scramble: team-only round keeps the standard sheet on GPS, no switch
    await start(p, { scramble: true }); await openCard(); G = await B();
    ok(G.tiles === 0 && G.view === null, 'B11 ' + tag + ' a scramble keeps the standard sheet on GPS (no tiles, no switch)', G);
    ok(p._errs.length === 0, 'Z ' + tag + ' no page errors', p._errs);
    await p.context().close();
  }
  await b.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
