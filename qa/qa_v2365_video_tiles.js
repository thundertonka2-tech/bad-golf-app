// qa/qa_v2365_video_tiles.js -- v2365: every tile in Info > How-to videos has its game icon, a play mark and a video, in A-Z order.
//   node qa/qa_v2365_video_tiles.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const KEYS = { stroke:'Stroke Play',skins:'Skins',nassau:'Nassau',match:'Match Play',stableford:'Stableford',quota:'Quota',wolf:'Wolf',banker:'Banker',hammer:'Hammer',vegas:'Vegas',sixes:'Sixes',niners:'Niners','high-low':'High & Low',dvegas:'Dynamic Vegas',umbrella:'Umbrella',birdiePool:'Birdie Bump',shamble:'Shamble',scramble:'Scramble','combo-score':'Combo Score','team-quota':'Team Quota','team-match':'Team Match Play','team-lowball':'Team Low Ball','ryder-cup':'Ryder Cup',elevens:"11's",'team-elevens':"Team 11's",'splix-sixes':"Split 6's",p3greenie:'Par 3 Greenie',junk:'Junk',bbb:'Bingo Bango Bongo','hot-potato':'Hot Potato',animals:'Animals',marks:'Marks','nassau-huckle':'Nassau \u2014 the Huckle','banker-presses':'Banker \u2014 Presses',
  potofgold:'Pot of Gold',ctp:'Closest to the Pin',lownet:'Low Net Pool',girpool:'GIR Pool',puttspool:'Fewest Putts Pool',longputt:'Long Putt',longdrive:'Long Drive' };
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), SHOT = process.argv[3], root = path.dirname(FILE);
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /html$/.test(f) ? 'text/html' : /webp$/.test(f) ? 'image/webp' : /js$/.test(f) ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); let n = 0; const fails = [];
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + ' ' + JSON.stringify(d).slice(0, 500)); };
  for (const [w, scheme] of [[320, 'light'], [390, 'dark']]) {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: scheme });
    await c.route(/supabase\.co|jsdelivr/, r => r.abort()); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:' + srv.address().port + '/' + path.basename(FILE)); await p.waitForTimeout(2000);
    const X = await p.evaluate(async K => {
      document.querySelectorAll('.modal-overlay.show').forEach(e => e.classList.remove('show'));
      BG_GAME_VIDEOS = {}; Object.keys(K).forEach(k => { BG_GAME_VIDEOS[k] = { title: /\u2014/.test(K[k]) ? K[k] : 'How to Play ' + K[k], url: 'https://x/' + k + '.mp4' }; });
      try { bgBuildInfoBets(); } catch (e) {}
      if (!document.getElementById('bg-bets-tiles')) { const d = document.createElement('div'); d.id = 'bg-bets-tiles'; document.body.appendChild(d); }
      bgInfoVideosSection(); const el = document.getElementById('bg-info-vids'), h = document.createElement('div'); h.style.cssText = 'position:fixed;inset:0;z-index:999999;overflow:auto;padding:12px;background:var(--bg-page,#0d141d)'; h.id = 'qh'; h.appendChild(el); document.body.appendChild(h); el.open = true;
      h.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); await new Promise(r => setTimeout(r, 900));
      const T = Array.from(el.querySelectorAll('.bg-info-vid')); const out = T.map(t => { const i = t.querySelector('.ic img'); return { k: t.dataset.vk, l: t.querySelector('.lbl').textContent, img: !!(i && i.complete && i.naturalWidth > 0), pl: !!t.querySelector('.bg-vid-pl svg'), src: i && i.dataset.gk }; });
      const play = T.map(t => { t.click(); const v = document.querySelector('#bg-gamevid-overlay video'); const r = !!v && v.getAttribute('src') === 'https://x/' + t.dataset.vk + '.mp4'; bgCloseGameVideo(); return r; });
      return { out, play, wide: h.scrollWidth <= h.clientWidth };
    }, KEYS);
    ok(X.out.length === Object.keys(KEYS).length, w + ' a tile per video', X.out.length);
    ok(X.out.every(t => t.img), w + ' every tile has its icon picture', X.out.filter(t => !t.img));
    ok(X.out.every(t => t.pl), w + ' every tile has the play mark', X.out.filter(t => !t.pl));
    ok(X.play.every(Boolean), w + ' every tile opens its own video', X.play);
    const L = X.out.map(t => t.l); ok(JSON.stringify(L) === JSON.stringify(L.slice().sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))), w + ' A to Z', L);
    ok(L.indexOf('Banker \u2014 Presses') === L.indexOf('Banker') + 1, w + ' Banker Presses right after Banker', L.slice(0, 6));
    ok(X.wide, w + ' no sideways scroll', 0); ok(!errs.length, w + ' no page errors', errs);
    if (w === 390) { console.log(X.out.map(t => t.k + '=' + t.src).join(' ')); if (SHOT) await p.screenshot({ path: SHOT + '/v2365_1.png' }); if (SHOT) { await p.evaluate(() => { document.getElementById('qh').scrollTop = 1900; }); await p.waitForTimeout(300); await p.screenshot({ path: SHOT + '/v2365_2.png' }); } }
    await c.close();
  }
  console.log((n - fails.length) + '/' + n + ' passed'); fails.forEach(f => console.log('FAIL ' + f)); await b.close(); srv.close(); process.exit(fails.length ? 1 : 0);
})();
