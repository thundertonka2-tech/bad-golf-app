// qa/qa_v2333_team_avatars.js -- Tyler 12/21: team avatars (Team Coach, Team Rats + 20) in the team logo picker.
//   node qa/qa_v2333_team_avatars.js golf-app.html [shotdir]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const SHOT = process.argv[3] || '/tmp';
  const b = await chromium.launch(process.env.BG_CHROME ? { executablePath: process.env.BG_CHROME } : {}); const fails = []; let n = 0;
  const ok = (c, name, d) => { n++; if (!c) fails.push(name + '   ' + JSON.stringify(d).slice(0, 400)); };
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'dark' });
  await c.route(/supabase\.co|jsdelivr/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.BG_URL || ('file://' + FILE)); await p.waitForTimeout(1800);
  const dir = path.join(path.dirname(FILE), 'assets', 'team-avatars');
  const keys = await p.evaluate(() => T2_TEAM_AVATARS.map(a => a[0]));
  ok(keys.length === 22 && keys[0] === 'coach' && keys[1] === 'rats', '22 avatars, Team Coach and Team Rats first', keys.length);
  ok(keys.every(k => fs.existsSync(path.join(dir, k + '.webp'))), 'every avatar file is bundled', keys.filter(k => !fs.existsSync(path.join(dir, k + '.webp'))));
  const X = await p.evaluate(async () => {
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
    _t2Current = { id: 'E1', name: 'Cup', team_a_name: 'Team Rats', team_b_name: 'Team Coach', settings: { teamNames: { A: 'Team Rats', B: 'Team Coach' } } };
    window.__set = null; t2MergeSettings = async (id, fn) => { const s = {}; fn(s); window.__set = s; return true; }; renderT2Home = async () => {};
    t2OpenLogoPicker('A'); await new Promise(r => setTimeout(r, 600));
    const tiles = [...document.querySelectorAll('#t2-logo-panel .t2-av')];
    const loaded = tiles.filter(t => { const im = t.querySelector('img'); return im.complete && im.naturalWidth > 0; }).length;
    return { n: tiles.length, first: tiles[0] && tiles[0].dataset.k, loaded, w: Math.round(tiles[0].getBoundingClientRect().width) };
  });
  ok(X.n === 22 && X.first === 'rats' && X.w >= 56, 'picker shows 22 avatars, the one matching the team name first, big enough to tap', X);
  await p.waitForTimeout(800); await p.screenshot({ path: SHOT + '/v2333_avatar_picker.png' });
  if (!process.env.BG_URL) { console.log('  (file:// -- the canvas is tainted, so the tap-to-save step needs BG_URL=http://...; skipped)'); ok(!errs.length, 'no page errors', errs.slice(0, 4)); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n); await b.close(); process.exit(fails.length ? 1 : 0); }
  await p.click('#t2-logo-panel .t2-av[data-k="rats"]'); await p.waitForTimeout(800);
  const S = await p.evaluate(() => { const l = window.__set && window.__set.logoA; return { has: !!l, ok: !!(l && _bgSafeLogoImg(l.img)), len: l && l.img ? l.img.length : 0, closed: !document.getElementById('t2-logo-panel'), html: l ? t2LogoHtml(l, 40).length : 0 }; });
  ok(S.has && S.ok && S.len < 24000 && S.closed && S.html > 0, 'tapping Team Rats saves it as the team logo (a safe, small picture) and closes', S);
  ok(!errs.length, 'no page errors', errs.slice(0, 4));
  console.log(fails.length ? fails.map(f => '  \u2717 ' + f).join('\n') : ''); console.log((fails.length ? 'FAIL ' : 'PASS ') + (n - fails.length) + '/' + n);
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
