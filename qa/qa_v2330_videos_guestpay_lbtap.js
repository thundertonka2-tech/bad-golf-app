// qa/qa_v2330_videos_guestpay_lbtap.js -- v2330: Watch-how-it-works links (game options, info pop-up, Info tab list),
// guest page Pay with links, in-app Event Leaderboard tap -> scorecards.   node qa/qa_v2330_videos_guestpay_lbtap.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 500)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE); await p.waitForTimeout(2000);
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
    BG_GAME_VIDEOS = { hammer: { url: 'https://x/videos/Hammer.mp4', title: 'How to Play Hammer' }, skins: { url: 'https://x/videos/Skins.mp4', title: 'How to Play Skins' } };
    try { document.querySelectorAll('.bg-hiw-btn').forEach(x => x.remove()); } catch (e) {} bgApplyGameVideoButtons(); });
  let X = await p.evaluate(() => { const b = document.querySelector('#opts-skins .bg-hiw-btn'); return b ? { t: b.textContent.trim(), cls: b.className } : null; });
  ok(X && X.t === 'Watch how it works' && /bg-btn--sm/.test(X.cls) && !/primary/.test(X.cls), 'game options: small Watch how it works link', X);
  X = await p.evaluate(() => { bgOpenInfoModal('Skins', '<p>rules</p>'); const b = document.querySelector('#bg-info-modal .bg-hiw-btn'); return { has: !!b, k: bgVideoKeyFor('Skins'), none: bgVideoKeyFor('Wolf') }; });
  ok(X.has && X.k === 'skins' && X.none === '', 'info pop-up: link only for games with a video', X);
  await p.evaluate(() => { bgCloseInfoModal(); try { bgBuildInfoBets(); } catch (e) {} bgInfoVideosSection(); });
  X = await p.evaluate(() => { const s = document.getElementById('bg-info-vids'); return s ? Array.from(s.querySelectorAll('.bg-info-vid')).map(x => x.dataset.vk) : null; });
  ok(X && X.join() === 'hammer,skins', 'Info tab: How-to videos list, A-Z', X);
  await p.evaluate(() => document.querySelector('#bg-info-vids .bg-info-vid[data-vk="hammer"]').click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /Hammer\.mp4/.test((document.querySelector('#bg-gamevid-overlay video') || {}).src || '')), 'tile plays the video', 0);
  await p.evaluate(() => bgCloseGameVideo());
  // guest page
  X = await p.evaluate(() => { const d = { trip: { name: 'Ryder Cup 2027', money_flow: 'commissioner', commish: 'Zach Cole', commish_pay: { venmo: 'zachc' } }, me: { share: 50000, paid: 0, owed: 53000, owed_c: 50000, cats: {} }, payments: [], settle: [{ to_name: 'Kevin Wells', cents: 3000, to_pay: { cashapp: 'kevw', paypal: 'kw' } }] };
    const h = bgTxGuestHtml(d, false); const el = document.createElement('div'); el.innerHTML = h; return { pay: /Pay now/.test(el.innerText), links: Array.from(el.querySelectorAll('.bgtx-gpay a')).map(a => a.href) }; });
  ok(X.pay && X.links.some(u => /venmo\.com\/zachc\?txn=pay&amount=500\.00/.test(u)) && X.links.some(u => /cash\.app\/\$kevw\/30\.00/.test(u)) && X.links.some(u => /paypal\.me\/kw\/30\.00USD/.test(u)), 'guest page: Pay with links, amounts filled in', X);
  // in-app leaderboard tap
  X = await p.evaluate(async () => {
    const html = _t2FieldStandingsHtml([{ name: 'Kevin Wells', first: 'Kevin', thru: 18, fin: true, gross: 82, toPar: 10, netToPar: 2 }], [], { id: 'T9' });
    const el = document.createElement('div'); el.innerHTML = html; document.body.appendChild(el);
    const row = el.querySelector('.bg-evlb-pc'); if (!row) return { row: false, html: html.slice(0, 300) };
    _t2Current = { id: 'T9', name: 'Test', settings: {} };
    window.loadTourneyRawRounds = async () => [{ data: { players: [{ id: 'k', name: 'Kevin Wells' }], scores: { k: [5,4,4,5,3,4,4,5,4, 4,5,4,4,3,5,4,4,5] }, pars: [4,4,4,5,3,4,4,5,4, 4,5,4,4,3,5,4,4,5], sis: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18], course: 'Barton Creek', t2: { day: 1 } } }];
    loadTourneyRawRounds = window.loadTourneyRawRounds;
    row.click(); await new Promise(r => setTimeout(r, 500));
    const ov = document.getElementById('bgpc-ov'); return { row: true, pn: row.dataset.pn, tid: row.dataset.tid, sheet: !!ov, txt: ov ? ov.innerText.slice(0, 200) : '' };
  });
  ok(X.row && X.pn === 'Kevin Wells' && X.tid === 'T9' && X.sheet && /Kevin/.test(X.txt), 'in-app leaderboard: tap a player opens his scorecards', X);
  await p.screenshot({ path: SHOT + '/v2330_cards.png' });
  // v2332 (Tyler 12/21): handicap on the event leaderboard tiles and on the scorecards sheet
  X = await p.evaluate(() => {
    const rd = d => ({ data: { players: [{ id: 'k', name: 'Kevin Wells', hcp: 13, index: 11.6 }], scores: { k: [5,4,4,5,3,4,4,5,4, 4,5,4,4,3,5,4,4,5] }, pars: [4,4,4,5,3,4,4,5,4, 4,5,4,4,3,5,4,4,5], sis: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18], course: 'Barton Creek', t2: { day: d }, finishedAt: 1 } });
    const M = bgTvModel([rd(1), rd(2)], {}); const rows = M.rows || M;
    const el = document.createElement('div'); el.innerHTML = bgEvpLbTilesHtml(rows, true);
    const sh = document.createElement('div'); sh.innerHTML = _bgEvpPlayerCardsHtml([rd(1), rd(2)], 'Kevin Wells');
    return { tile: el.innerText.replace(/\s+/g, ' '), top: sh.querySelector('.bgpc-tot').innerText, day: sh.querySelector('.bgpc-dsum').innerText };
  });
  ok(/HCP 11\.6/.test(X.tile) && /HCP 11\.6/.test(X.top) && /Course HCP 13/.test(X.day), 'handicap shows on the leaderboard tile, the sheet top, and each day', X);
  ok(!errs.length, 'no page errors', errs);
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
