// v2357: (1) a friend request waits until a page opened from a link is closed; (2) an event link with no signal says so, with Try again;
// (3) the web map library is checked against the npm 4.7.1 hash: the real file loads, a changed one is refused; the native app uses lib/ unchecked.
// usage: node qa/qa_v2357_public_waits_and_map.js golf-app.html
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const L = require('./qa_v2352_public_links_lib.js');
const LIB = f => fs.readFileSync(path.join(__dirname, '..', 'www', 'lib', f)), E = 'aaaaaaaa-0000-4000-8000-000000000001';
(async () => { const S = await L.start(process.argv[2] || 'golf-app.html'); let bad = 0; const ok = (c, n, d) => { console.log((c ? '  ok   ' : '  FAIL ') + n + (c ? '' : '   ' + JSON.stringify(d).slice(0, 300))); if (!c) bad++; };
  const up = p => p.evaluate(() => document.getElementById('friend-request-modal').classList.contains('show'));
  let p = await S.open({ url: '?tx=KEY', signedIn: true, rpc: { bg_trip_guest_page: 'return null' } });
  await p.evaluate(() => showIncomingFriendRequest({ id: 'f9' }, 'Pat T')); await p.waitForTimeout(700);
  ok(!(await up(p)) && await p.$('#bgtxg'), 'page open first: the request waits');
  await p.click('.txg-x'); await p.waitForTimeout(700); ok(await up(p), 'page closed: the request comes up');
  await p.evaluate(() => { bgTxGuestOpen('KEY'); }); await p.waitForTimeout(900); ok(!(await up(p)), 'request up first: it steps aside for the page');
  await p.click('.txg-x'); await p.waitForTimeout(700); await p.click('#friend-request-ignore'); await p.waitForTimeout(700); ok(!(await up(p)), 'answered: it stays gone');
  await p.done();
  p = await S.open({ url: '?treq=' + E, signedIn: false, rpc: { bg_t2_req_info: "return window.__net ? { name: 'QA Cup', open: true, num_days: 1 } : { data: null, error: { message: 'TypeError: Failed to fetch', code: '' } };" } });
  let t = await p.evaluate(() => (document.getElementById('t2-req-ov') || {}).innerText || ''); ok(/check your connection/.test(t) && !/deleted/.test(t), 'no signal: says so', t);
  if (await p.$('#t2req-again')) { await p.evaluate(() => { window.__net = true; }); await p.click('#t2req-again'); await p.waitForTimeout(500); } t = await p.evaluate(() => (document.getElementById('t2-req-ov') || {}).innerText || ''); ok(/QA Cup/.test(t), 'Try again opens it', t); await p.done();
  p = await S.open({ url: '?treq=' + E, signedIn: false, rpc: { bg_t2_req_info: "return { data: null, error: { message: 'bad id', code: '22P02' } };" } });
  t = await p.evaluate(() => (document.getElementById('t2-req-ov') || {}).innerText || ''); ok(/may have been deleted/.test(t), 'the server says no: still the deleted message', t);
  const load = async (page, body) => { await page.context().route(/cdn\.jsdelivr\.net.*maplibre-gl@4\.7\.1/, r => { const css = /css$/.test(r.request().url()); r.fulfill({ status: 200, contentType: css ? 'text/css' : 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: css ? LIB('maplibre-gl.css') : body }); });
    return page.evaluate(() => new Promise(z => { const s = document.createElement('script'); _bgMapLibreLoad(s, 'js'); s.onload = () => z({ r: 'loaded', gl: typeof maplibregl, u: s.src }); s.onerror = () => z({ r: 'refused' }); document.head.appendChild(s); })); };
  t = await load(p, LIB('maplibre-gl.js')); ok(t.r === 'loaded' && t.gl === 'object', 'web: the real map library loads', t); await p.done();
  p = await S.open({ url: '', signedIn: false }); t = await load(p, Buffer.concat([LIB('maplibre-gl.js'), Buffer.from('\n;window.__evil=1')])); ok(t.r === 'refused' && !(await p.evaluate(() => window.__evil)), 'web: a changed file is refused', t);
  const h = await p.evaluate(() => _BG_MAPLIBRE_SRI); for (const k of ['js', 'css']) ok(h[k] === 'sha384-' + crypto.createHash('sha384').update(LIB('maplibre-gl.' + k)).digest('base64'), k + ' hash = the bundled file');
  await p.done(); p = await S.open({ url: '', native: 'warm0', signedIn: false }); t = await p.evaluate(() => { const s = document.createElement('script'); _bgMapLibreLoad(s, 'js'); return [s.getAttribute('src'), s.integrity]; }); ok(t[0] === 'lib/maplibre-gl.js' && !t[1], 'phone app: its own copy, no check', t); await p.done();
  await S.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0); })().catch(e => { console.log(e); process.exit(1); });
