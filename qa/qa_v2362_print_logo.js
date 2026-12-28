// qa_v2362_print_logo.js -- Tyler 12/23: every tourney and trip PDF carries the tourney's own logo, or ours when there is none.   node ... golf-app.html [out dir]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'), ROOT = path.resolve(__dirname, '..'), OUT = process.argv[3] || ''; const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d === undefined ? null : d).slice(0, 400)); };
  const MT = { html: 'text/html', js: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', json: 'application/json' };
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/app.html' ? FILE : path.join(ROOT, u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.route(/supabase\.co/, r => r.abort()); const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/app.html'); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const mk = (c, w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const x = v.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 90px Arial'; x.textAlign = 'center'; x.fillText('LOGO', w / 2, h / 2 + 30); return v.toDataURL('image/png'); };
    const P = ['Tyler O', 'Kevin S', 'Max R', 'Hoon K'].map((x, i) => ({ id: 'p' + i, display_name: x, handicap: 5 + i, team: i % 2 ? 'B' : 'A' }));
    const T = (id, extra) => Object.assign({ id: id, name: 'Winter Classic', num_days: 1, start_date: '2027-01-10', settings: { type: 'oneday', dayCourses: { 1: { id: 'c', name: 'Buffalo Creek' } } } }, extra);
    window._eventImgs = { own: mk('#c2410c', 400, 400), wide: mk('#7c3aed', 800, 300), broken: 'http://127.0.0.1:1/none.png' };
    const trip = { id: 'tr', name: 'Scottsdale 2027', tournament_id: 'viaTrip', logo: { a: 'az-2027-coach-vs-rats' }, start_date: '2027-02-01', end_date: '2027-02-04' };
    _bgTxTripForTourney = async id => id === 'viaTrip' ? trip : null;
    t2GetDays = async () => [{ id: 'd1', day_number: 1, play_date: '2027-01-10' }]; t2GetPlayers = async () => P; t2GetGroups = async () => [{ id: 'g1', group_number: 1, tee_time: '08:00' }]; t2GetGroupMembers = async () => P.map(x => ({ player_id: x.id, t2_players: x }));
    getCourseScorecard = async () => null; getEventImg = async () => ''; loadTourneyRawRounds = async () => []; bgTvModel = () => ({ rows: P.map((x, i) => ({ name: x.display_name, toPar: i - 1, gross: 72 + i, thru: 'F', holesToday: 18, flight: 1 })), flights: 1, curDay: 1 });
    bgEventBookData = async t => ({ id: t.id, name: t.name, num_days: 1, t: t, settings: { type: 'oneday', team_names: {}, logo: null }, players: P, days: [{ day: 1, date: '2027-01-10', course: 'Buffalo Creek', cid: '', courseLogo: null, shotgun: false, format: 'stroke', ctp: [], groups: [{ n: 1, time: '08:00', hole: null, pl: P.map(x => ({ id: x.id, name: x.display_name, team: x.team, hcp: x.handicap })) }] }], rounds: [], vans: [], rooms: [], floor: '', stays: [] });
    let file = null; _bgPdfShare = async f => { file = f; return true; };
    const J = await _bgPdfLib(), ico = await _bgPdfLogo(); let imgs = []; const wrap = d => { const a = d.addImage; d.addImage = function (u) { imgs.push(u); return a.apply(this, arguments); }; return d; };
    window.jspdf.jsPDF = new Proxy(J, { construct: (X, a) => wrap(new X(...a)) });
    const di = CanvasRenderingContext2D.prototype.drawImage; let drawn = []; CanvasRenderingContext2D.prototype.drawImage = function (i) { if (i && i.src) drawn.push([i.src, arguments[3]]); return di.apply(this, arguments); };
    const b64 = async f => { const u = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
    const out = { asset: {}, docs: {} }; out.time = (await _bgPrintDayData(T('none'), 1)).groups[0].time;
    document.getElementById('auth-modal').style.display = 'none'; out.over = Array.from(document.querySelectorAll('.modal-overlay')).filter(o => o.getBoundingClientRect().height > 40 && getComputedStyle(o).display !== 'none').map(o => o.id + '|' + getComputedStyle(o).visibility + getComputedStyle(o).opacity);     out.busy = [_bgFrBusy()]; { const m = document.createElement('div'); m.className = 'modal-overlay show'; m.innerHTML = '<div class="modal">x</div>'; document.body.appendChild(m); await new Promise(z => setTimeout(z, 500)); out.busy.push(_bgFrBusy()); m.remove(); out.busy.push(_bgFrBusy()); }
    const BASE = {};
    for (const id of ['own', 'wide', 'broken', 'none', 'viaTrip']) {
      const t = T(id), L = await bgPrintLogo(t); out.asset[id] = L.length;
      for (const [k, fn] of [['cards', () => bgPrintScorecards(t, 1)], ['signs', () => bgPrintCartSigns(t, 1)], ['pairs', () => bgPrintPairings(t, 1)], ['results', () => bgPrintResults(t)], ['book', () => bgEventBookPdf(t)]]) {
        file = null; imgs = []; drawn = []; let err = ''; try { await fn(); } catch (e) { err = String(e); }
        /* v2372: the PDFs take the logo straight from its file ({ src, round }) instead of a copy read back off a canvas (privacy add-ons block that read and the logo went missing), so the picture that reaches the page is the tourney's own file, not bgPrintLogo's canvas copy. Count either. */ const EI = (window._eventImgs || {})[id] || '', isOwn = u => { const q = typeof u === 'string' ? u : (u && u.src) || ''; return !!q && !/bg_mascot_logo/.test(q) && q !== ico && (q === L || (EI && q === EI) || /az-2027-coach-vs-rats/.test(q)); };
        if (id === 'none') BASE[k] = k === 'book' ? drawn.map(q => q[0]) : imgs.slice();
        const big = drawn.filter(q => q[1] > 100 && (isOwn(q[0]) || /bg_mascot_logo/.test(q[0])));
        out.docs[id + ':' + k] = { made: !!file, err: err, own: (k === 'book' ? big.some(q => isOwn(q[0])) : imgs.some(isOwn)) || (id === 'viaTrip' && (k === 'book' ? drawn.some(q => q[1] > 100 && !/bg_mascot_logo/.test(q[0]) && !(BASE[k] || []).includes(q[0])) : imgs.some(u => typeof u === 'string' && u !== ico && !(BASE[k] || []).includes(u)))) /* the trip's drawn logo is a .webp, which the PDF library cannot take as it is, so it arrives re-encoded: recognise it as "a picture the no-logo tourney's PDF does not have, and not ours" */, ours: k === 'book' ? big.some(q => /bg_mascot_logo/.test(q[0])) : imgs.includes(ico), pdf: file && ['wide', 'viaTrip', 'none', 'own'].includes(id) ? await b64(file) : '' };
      }
    }
    const tr = async (t) => (await bgPrintLogo(null, t)).length;
    out.trip = { own: await tr(trip), none: await tr({ id: 'x', name: 'Q' }), viaTourney: await tr({ id: 'x', name: 'Q', tournament_id: 'own' }) };
    return out;
  });
  ['own', 'wide', 'viaTrip'].forEach(id => ok(r.asset[id] > 2000, id + ': a logo is found', r.asset[id])); ['none', 'broken'].forEach(id => ok(r.asset[id] === 0, id + ': falls back to ours', r.asset[id]));
  Object.keys(r.docs).forEach(k => { const d = r.docs[k], has = /^(own|wide|viaTrip):/.test(k); ok(d.made && !d.err, k + ' PDF is made', d.err); ok(has ? d.own && !d.ours : d.ours && !d.own, k + (has ? ' carries the tourney logo' : ' carries our logo'), { own: d.own, ours: d.ours }); if (OUT && d.pdf) fs.writeFileSync(path.join(OUT, k.replace(':', '_') + '.pdf'), Buffer.from(d.pdf, 'base64')); });
  ok(r.trip.own > 2000 && r.trip.viaTourney > 2000 && r.trip.none === 0, 'trip summary: own logo, else its tourney, else ours', r.trip); ok(r.time === '8:00 AM', 'printed tee times read like the app', r.time); ok(String(r.busy) === 'false,true,false', 'a friend request waits while a sheet is open', [r.busy, r.over]); ok(!errs.length, 'no page errors', errs);
  await b.close(); srv.close(); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})();
