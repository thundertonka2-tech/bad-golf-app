// qa/qa_v2335_event_book.js -- Tyler 12/21: the event book as a flyer: home-page logo, game icons and names, player bubbles, no
// text over text, "Stroke play" only when a day has no other game.   node qa/qa_v2335_event_book.js golf-app.html [out dir]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), ROOT = path.dirname(FILE), OUT = process.argv[3] || ''; const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d === undefined ? null : d).slice(0, 700)); };
  const MT = { html: 'text/html', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', json: 'application/json' };
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0); const PORT = srv.address().port;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/book|TypeError/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.goto('http://127.0.0.1:' + PORT + '/' + path.basename(FILE)); await p.waitForTimeout(2500);
  const run = kind => p.evaluate(async kind => {
    const N = ['Tyler OConnor', 'Apple Test Review (no delete)', 'Big Bets', 'Bob Vandyke', 'Deez Nuts', 'Renee Smith', 'Maximilian Featherstonehaugh', '\uae40\ubbfc\uc218'], H = [7, 0, -30.9, 0, 18, 22, 12, 9], cup = kind === 'cup', np = kind === 'florida' ? 5 : 8;
    const P = N.slice(0, np).map((x, i) => ({ id: 'p' + i, display_name: x, handicap: H[i], team: cup ? (i % 2 ? 'B' : 'A') : (i === 0 ? 'B' : 'A') }));
    const day = (d, ids, time) => ({ n: 1, time: time, hole: null, pl: ids.map(i => ({ id: 'p' + i, name: N[i], team: P[i].team, hcp: H[i] })) });
    const s = { type: cup ? 'team' : 'oneday', dayGames: kind === 'bare' ? {} : { 1: { ctp: { holes: [2, 7, 11, 13, 16], value: 5 }, quota: { mode: 'pool', buyin: 50, value: 0, payout: 'winner', basis: 'auto' }, birdiePool: { hio: 50, eagle: 20, birdie: 10 } }, 2: {}, 3: { elevens: { net: true, mode: 'pool', scope: 'field', value: 0, payout: 'winner' } } }, eventPools: kind === 'florida' ? { quota: { on: true, value: 20, payout: 'winner' } } : undefined };
    const all = [...Array(np).keys()], ids = cup ? [0, 1, 2, 3] : all;
    bgEventBookData = async () => ({ id: 'x', name: kind === 'florida' ? 'Florida Get Away' : (cup ? 'The Great Lakes Buddies Cup and Invitational' : 'Bare Event'), num_days: 3, t: { id: 'x', name: 'x', num_days: 3, settings: s }, settings: { type: s.type, team_names: { A: 'Team Coach', B: 'Team Rats' }, logoA: null, logoB: null, logo: null }, players: P,
      days: [1, 2, 3].map(d => ({ day: d, date: '2026-12-' + (27 + d), course: 'Lost Key Golf Club', cid: '', courseLogo: null, shotgun: false, format: cup ? ['bestball', 'singles', 'scramble'][d - 1] : 'stroke', ctp: s.dayGames[d] && s.dayGames[d].ctp ? s.dayGames[d].ctp.holes : [], groups: cup ? [day(d, [0, 1, 2, 3], '13:22'), Object.assign(day(d, [4, 5, 6, 7], '13:31'), { n: 2 })] : [day(d, ids.slice(d - 1).concat(ids.slice(0, d - 1)), ['13:22', '13:30', '13:45'][d - 1])] })), rounds: [],
      vans: cup ? [{ day: 1, time: '12:15', title: 'Van 1', dir: 'to', outing: 'golf', venue: '', groups: [1], seats: 7, driver: 'Tyler O', riders: ['Big B', 'Bob V'] }] : [], rooms: [], floor: '', stays: [{ name: 'MMS', address: '123 Beach Blvd, Pensacola, FL', link: 'https://www.vrbo.com/1234567', floor: '', dates: 'Mon, Dec 28 - Thu, Dec 31  (3 nights)', rooms: [{ name: 'Room 1', who: ['Tyler O'] }, { name: 'Room 2', who: ['Apple D', 'Bob V'] }, { name: 'Room 3', who: ['Big B', 'Deez N'] }] }] });
    let file = null; _bgPdfShare = async f => { file = f; return true; };
    const T = []; const J = (await _bgPdfLib()); const o = J.API.text; const boxes = []; const c0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, x, y) { if (this.canvas.width === Math.floor(612 * 2.4)) { const w = this.measureText(s).width, al = this.textAlign, h = parseFloat(/([\d.]+)px/.exec(this.font)[1]); const X = al === 'right' ? x - w : (al === 'center' ? x - w / 2 : x); boxes.push({ s: s, x: X, y: this.textBaseline === 'middle' ? y - h * 0.36 : y - h * 0.72, w: w, h: h * 0.74, cv: (this.canvas._n = this.canvas._n || ++window.__cn || (window.__cn = 1)) }); } return c0.apply(this, arguments); };
    const t0 = performance.now(); try { await bgEventBookPdf({ id: 'x' }); } finally { CanvasRenderingContext2D.prototype.fillText = c0; } const ms = performance.now() - t0;
    const hit = []; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], z = boxes[j]; if (a.cv !== z.cv) continue; if (a.x < z.x + z.w - 1 && z.x < a.x + a.w - 1 && a.y < z.y + z.h - 1 && z.y < a.y + a.h - 1) hit.push(a.s + ' x ' + z.s); }
    const off = boxes.filter(q => q.x < 20 || q.x + q.w > 592).map(q => q.s); const u = new Uint8Array(await file.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return { words: boxes.map(q => q.s), hit: hit, off: off, ms: Math.round(ms), kb: Math.round(u.length / 1024), b64: btoa(bin) };
  }, kind);
  for (const kind of ['florida', 'cup', 'bare']) {
    const r = await run(kind); if (OUT) fs.writeFileSync(path.join(OUT, 'book_' + kind + '.pdf'), Buffer.from(r.b64, 'base64')); const w = r.words.join(' | ');
    ok(!r.hit.length, kind + ' no text over text', r.hit); ok(!r.off.length, kind + ' nothing off the page', r.off); ok(r.kb < 3500, kind + ' size ' + r.kb + ' KB, ' + r.ms + ' ms', r.kb);
    if (kind === 'florida') { ok(/Quota/.test(w) && /11/.test(w) && /Birdie/i.test(w) && /CTP/.test(w), 'the games are named', w); ok((w.match(/Stroke play/g) || []).length <= 3, 'Stroke play only on the day with nothing else', w); ok(!/ VS /.test(w), 'no "vs" on a day that is not a match', w); }
    if (kind === 'cup') ok(/VS/.test(w) && /Team Coach/.test(w) && /Van 1/.test(w), 'cup: matches, teams, van', w);
    if (kind === 'bare') ok(/Stroke play/.test(w), 'no games: the format', w);
  }
  ok(!errs.length, 'no page errors', errs); await b.close(); srv.close();
  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2335_event_book ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  \u2717 ' + f)); process.exit(fails.length ? 1 : 0);
})();
