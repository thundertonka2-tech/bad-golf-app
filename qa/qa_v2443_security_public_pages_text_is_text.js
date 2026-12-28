'use strict';
/* qa_v2443_security_public_pages_text_is_text.js -- overnight full test 2026-12-27.
   The public group / league stats page (site/static/group.js: /kerbo/, /group/?k=, a league's page) is open to anyone
   with the link, signed in or not. Every name, course, team, game name and picture address the database hands it gets
   an awkward string ( O'Brien "quoted" <tag> ) and every tab, row and sheet is opened. The text has to stay text.
   Made-up players only (the builders are the ones in qa_v2440_group_page.js and qa_v2442_league_page.js).
   node qa/qa_v2443_security_public_pages_text_is_text.js        exit 0 = clean */
const fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.resolve(__dirname, '..');
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('/opt/npm-tools/node_modules/playwright').chromium; }
const MARK = ' O\'Brien<i data-bgxss=1></i>"data-bgxssq=1 x="\'data-bgxssq=2 x=\'<img src=x onerror=__xh(1)>\');__xh(2);//&lt;</script>';
const URLS = ['javascript:__xh(5)//', 'https://x.test/a.png" data-bgxssq="3" onerror="__xh(6)', '/img/x.png\'" data-bgxssq=4 onload=__xh(7) z=\''];
/* the made-up data builders of the two page tests, taken from their files so there is one copy */
const grab = (file, from, to) => { const s = fs.readFileSync(path.join(__dirname, file), 'utf8'); const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw new Error('builder not found in ' + file); return s.slice(a, b); };
const groupData = new Function(grab('qa_v2440_group_page.js', 'const P18 =', 'const DATA =') + '; return fake();')();
const leagueMake = new Function(grab('qa_v2442_league_page.js', 'const P = [', '(async () =>') + '; return make;')();
/* every string that is not a date, an id or a kind gets the awkward text; names used as keys get it too, the same way */
const KEEP = /^(id|date|d|kind|race|t|k|hl)$/;
const evil = (o, key) => { if (typeof o === 'string') return (KEEP.test(key || '') || /^\d{4}-\d\d-\d\d$/.test(o)) ? o : (key === 'logo' ? URLS[1] : o + MARK);
  if (Array.isArray(o)) return o.map(x => evil(x, key)); if (!o || typeof o !== 'object') return o;
  const out = {}; Object.keys(o).forEach(k => { const nk = (key === 'players' || key === 'gd' || key === 'gu') && !/^\d+$/.test(k) ? k + MARK : k; out[nk] = evil(o[k], k); }); return out; };
const scan = () => { const out = [], cut = e => (e.outerHTML || '').replace(/\s+/g, ' ').slice(0, 240);
  document.querySelectorAll('[data-bgxss],[data-bgxssq]').forEach(e => out.push(['text became part of the page', cut(e.hasAttribute('data-bgxss') && e.parentElement ? e.parentElement : e)]));
  document.querySelectorAll('a[href],iframe[src],form[action]').forEach(a => { const h = a.getAttribute('href') || a.getAttribute('src') || a.getAttribute('action') || ''; if (/^\s*(javascript|vbscript|data:text)/i.test(h)) out.push(['a link that is not a web address', cut(a)]); });
  document.querySelectorAll('*').forEach(e => { for (const a of [...e.attributes]) if (/^on/i.test(a.name)) out.push(['a built-in action on the public page', a.name + ' ' + cut(e)]); });
  (window.__ran || []).forEach(f => out.push(['the text ran', String(f)])); window.__ran = [];
  return { out, shown: (document.body.innerText.match(/data-bgxss/g) || []).length }; };

(async () => {
  const PAGE = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/static/group.css"></head><body><main><div id="gp" data-api="https://db.invalid" data-key="k" data-slug="kerbo"></div></main><script>window.__ran=[];window.__xh=function(f){window.__ran.push(f)};</script><script src="/static/group.js"></script></body></html>';
  const srv = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (/^\/static\/group\.(js|css)$/.test(u)) { s.writeHead(200, { 'content-type': u.endsWith('.js') ? 'text/javascript' : 'text/css' }); s.end(fs.readFileSync(path.join(ROOT, 'site', u))); } else { s.writeHead(200, { 'content-type': 'text/html' }); s.end(PAGE); } }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const hits = {}; let looked = 0, shown = 0; const notes = [];
  const CASES = [['group', evil(groupData)], ['league, units', evil(leagueMake('units'))], ['league, field', evil(leagueMake('field'))], ['league, teams', evil(leagueMake('team'))]];
  for (const [name, DATA] of CASES) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx.route(u => !String(u).startsWith(base), r => /bg_group_page/.test(r.request().url()) ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(DATA) }) : r.abort());
    const p = await ctx.newPage(); let at = 'loading'; p.on('pageerror', e => notes.push(name + ', after ' + at + ' -- page error: ' + String(e.message || e).slice(0, 160)));
    const look = async where => { at = where; const r = await p.evaluate(scan); looked++; if (r.shown) shown++; r.out.forEach(x => { const k = x[0] + ' :: ' + x[1].replace(/\d+/g, '#').slice(0, 200); (hits[k] = hits[k] || []).push(name + ': ' + where); }); };
    await p.goto(base + '/kerbo/?k=' + encodeURIComponent('test-0123456789' + MARK)); try { await p.waitForSelector('#gp .gp-hero', { timeout: 15000 }); } catch (e) { notes.push(name + ' -- the page did not draw'); }
    await p.waitForTimeout(400); await look('first view');
    await ctx.route(u => String(u).startsWith(base), r => r.request().isNavigationRequest() ? r.abort() : r.continue());   /* a tap must not leave the page under test */
    await p.evaluate(() => { window.open = () => null; try { navigator.share = () => Promise.reject(new Error('qa')); } catch (e) {} });
    const tabs = await p.evaluate(() => [...document.querySelectorAll('#gp [data-t]')].map(e => e.getAttribute('data-t')));
    for (const t of [...new Set(tabs)]) { await p.evaluate(t => { const e = document.querySelector('#gp [data-t="' + t + '"]'); if (e) e.click(); }, t); await p.waitForTimeout(250); await look('tab ' + t);
      /* open what this tab lists: up to 8 rows, then anything tappable inside each sheet */
      const nRows = await p.evaluate(() => document.querySelectorAll('#gp .gp-out button, #gp .gp-out [data-p], #gp .gp-out [data-e], #gp .gp-ld button').length);
      for (let i = 0; i < Math.min(nRows, 8); i++) { await p.evaluate(i => { const l = document.querySelectorAll('#gp .gp-out button, #gp .gp-out [data-p], #gp .gp-out [data-e], #gp .gp-ld button'); if (l[i]) l[i].click(); }, i); await p.waitForTimeout(200); await look('tab ' + t + ', row ' + (i + 1));
        const inner = await p.evaluate(() => document.querySelectorAll('.gp-ov button:not(.gp-x), .gp-ov [data-p], .gp-ov [data-e], .gp-ov .gp-ln').length);
        for (let j = 0; j < Math.min(inner, 4); j++) { await p.evaluate(j => { const l = document.querySelectorAll('.gp-ov button:not(.gp-x), .gp-ov [data-p], .gp-ov [data-e], .gp-ov .gp-ln'); if (l[j]) l[j].click(); }, j); await p.waitForTimeout(150); await look('tab ' + t + ', row ' + (i + 1) + ', inside ' + (j + 1)); }
        for (let n = 0; n < 5; n++) { const open = await p.evaluate(() => { const l = document.querySelectorAll('.gp-ov'), x = l.length && l[l.length - 1].querySelector('.gp-x'); if (x) x.click(); return l.length; }); if (!open) break; await p.waitForTimeout(160); }   /* each sheet closes the way a player closes it (it steps the phone's Back) */ }
      /* the filters and the sort */
      await p.evaluate(() => document.querySelectorAll('#gp select').forEach(s => { if (s.offsetParent && s.options.length > 1) { s.selectedIndex = s.options.length - 1; s.dispatchEvent(new Event('change', { bubbles: true })); } })); await p.waitForTimeout(200); await look('tab ' + t + ', filtered');
      await p.evaluate(() => document.querySelectorAll('#gp select').forEach(s => { if (!s.offsetParent) return; s.selectedIndex = 0; s.dispatchEvent(new Event('change', { bubbles: true })); })); await p.waitForTimeout(120); }
    await ctx.close(); }
  await b.close(); srv.close();
  const keys = Object.keys(hits); keys.forEach(k => console.log('  x ' + k + '\n      first seen on: ' + [...new Set(hits[k])].slice(0, 3).join(' | ')));
  if (process.argv.includes('--v')) notes.forEach(x => console.log('  note: ' + x));   /* page errors while tapping everything: not this test's subject, listed with --v */
  if (shown < 20) { console.log('  x the awkward text showed on only ' + shown + ' views: the test is not reaching the page'); keys.push('reach'); }
  console.log((keys.length ? 'FAIL ' + keys.length + ' problems' : 'PASS') + '  --  ' + looked + ' views looked at (4 kinds of page), the awkward text was on ' + shown + ', ' + notes.length + ' notes');
  process.exit(keys.length ? 1 : 0);
})();
