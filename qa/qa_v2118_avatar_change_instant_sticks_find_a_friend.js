// qa/qa_v2118_avatar_change_instant_sticks_find_a_friend.js -- real Chromium, phone widths, light and dark.
// Tyler 11/30 09:51: "I tried changing my photo and my avatar but nothing happens once i select them"
// Tyler 11/30 09:52: "Change this title from Friend request to Find a Friend"
//   node qa/qa_v2118_avatar_change_instant_sticks_find_a_friend.js golf-app.html
// Served over http (the avatar pictures are fetched), cloud blocked: the save behind the tap is as slow as it gets.
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
(async () => {
  const FILE = path.resolve(process.argv[2] || 'golf-app.html'); const ROOT = path.dirname(FILE);
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
  const srv = http.createServer((q, s) => { try { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); } catch (e) { s.writeHead(500); s.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/' + path.basename(FILE);
  const b = await chromium.launch(); const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 700) : '')); };
  for (const [W, dark] of [[390, false], [320, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/supabase\.co/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.goto(URL0); await p.waitForTimeout(2500); await p.addStyleTag({ content: '#edit-name-modal,#auth-modal{display:none!important}' });
    const tag = W + 'px' + (dark ? ' dark' : '');
    // ---------- set up: signed in, my player has an OLD picture everywhere ----------
    await p.evaluate(async (dark) => { if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      const mk = col => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 96, 96); return c.toDataURL('image/jpeg', 0.7); };
      const OLD = mk('#c00'), OTHER = mk('#06c'); window.__A = { OLD, OTHER, toasts: [], saves: 0 };
      const _st = showToast; showToast = (m) => { window.__A.toasts.push([String(m), Date.now()]); try { _st(m); } catch (e) {} };
      const roster = [{ id: 'me1', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', hcp: 5, uid: 'u-me', email: 'me@x.com', avatar: OLD }, { id: 'p2', name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells', hcp: 14 }];
      localStorage.removeItem('bg_my_av_pin'); localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(roster)); invalidatePlayerRosterCache();
      _authUser = { id: 'u-me', email: 'me@x.com' }; getMeName = async () => 'Tyler OConnor';
      window._rosterAllProfiles = [{ id: 'u-me', my_player: 'Tyler OConnor', display_name: 'Tyler OConnor', avatar: OLD }];
      _bgAvatarByName = null; bgAvatarForName('Tyler OConnor');
      state.game = { code: 'QAV', players: [{ id: 'g1', name: 'Tyler OConnor', firstName: 'Tyler', lastName: 'OConnor', uid: 'u-me', avatar: OLD }, { id: 'g2', name: 'Kevin Wells', firstName: 'Kevin', lastName: 'Wells' }], scores: {}, pars: [], games: {} };
      await openEditProfile(); await new Promise(r => setTimeout(r, 500));
    }, dark);
    // ---------- A. pick a Bad Golf avatar ----------
    await p.evaluate(() => document.getElementById('edit-profile-avatar-pick').click()); await p.waitForSelector('#bg-avatar-pick-ov .bg-av-cell img'); await p.waitForFunction(() => { const i = document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell img')[2]; return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    const t0 = Date.now(); await p.evaluate(() => { window.__A.t0 = Date.now(); document.querySelectorAll('#bg-avatar-pick-ov .bg-av-cell')[2].click(); });
    await p.waitForFunction(() => window.__A.toasts.length > 0, null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    let S = await p.evaluate(() => { const A = window.__A; const lv = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER)); const me = lv.find(x => x.id === 'me1'); const NEW = me.avatar; A.NEW = NEW; const pin = JSON.parse(localStorage.getItem('bg_my_av_pin') || 'null');
      const ov = document.getElementById('bg-avatar-pick-ov'); const ea = document.getElementById('edit-profile-avatar');
      return { toast: A.toasts[0] && A.toasts[0][0], ms: A.toasts[0] ? A.toasts[0][1] - A.t0 : null, ov: getComputedStyle(ov).display, changed: NEW !== A.OLD && /^data:image\/jpeg/.test(NEW), len: NEW.length,
        preview: ea.style.backgroundImage.indexOf(NEW.slice(-80)) >= 0, map: _bgAvatarByName[normalizeNameSegment('Tyler OConnor')] === NEW, prof: window._rosterAllProfiles[0].avatar === NEW, round: state.game.players[0].avatar === NEW, kevin: state.game.players[1].avatar == null,
        pin: pin && pin.av === NEW && pin.uid === 'u-me' && pin.pending === true,
        circleSnap: bgAvCircleHtml({ id: 'zz', name: 'Tyler OConnor', uid: 'u-me', avatar: A.OLD }, 'bg-ss-av', 'bg-ss-av-photo', null, false).indexOf(NEW.slice(-80)) >= 0,
        circleOtherUid: bgAvCircleHtml({ id: 'zy', name: 'Tyler OConnor', uid: 'someone-else', avatar: A.OTHER }, 'bg-ss-av', 'bg-ss-av-photo', null, false).indexOf(A.OTHER.slice(-80)) >= 0,
        circleKevin: (h => h.indexOf(NEW.slice(-80)) < 0 && h.indexOf(A.OLD.slice(-80)) < 0)(bgAvCircleHtml({ id: 'g2', name: 'Kevin Wells' }, 'bg-ss-av', 'bg-ss-av-photo', null, false)) }; });   // v2369: no picture = the default golfer (12/21), never mine
    ok(S.toast === 'Avatar set' && S.ms != null && S.ms < 1500, 'A1 ' + tag + ' the tap is confirmed straight away ("Avatar set" inside 1.5 s) with the cloud unreachable', { toast: S.toast, ms: S.ms });
    ok(S.ov === 'none', 'A2 ' + tag + ' the picker closes on the tap', S.ov);
    ok(S.changed && S.preview, 'A3 ' + tag + ' the profile preview and this device\'s roster carry the new picture', { changed: S.changed, preview: S.preview, len: S.len });
    ok(S.map && S.prof && S.round && S.kevin, 'A4 ' + tag + ' the by-name photo map, the profile list and the open round all show the new picture (and nobody else\'s changed)', S);
    ok(S.pin, 'A5 ' + tag + ' the choice is pinned on this device, marked not-yet-delivered', S.pin);
    ok(S.circleSnap && S.circleOtherUid && S.circleKevin, 'A6 ' + tag + ' a tile circle for me uses the new picture even over a round\'s old copy; a different account with my name and other players are untouched', { snap: S.circleSnap, other: S.circleOtherUid, kevin: S.circleKevin });
    // ---------- B. an older copy of the roster cannot put the old picture back ----------
    S = await p.evaluate(async () => { const A = window.__A; const lv = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER)); lv.find(x => x.id === 'me1').avatar = A.OLD; localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(lv)); invalidatePlayerRosterCache();
      const r = await getPlayerRoster(); return { me: r.find(x => x.id === 'me1').avatar === A.NEW, kevin: r.find(x => x.id === 'p2').avatar == null }; });
    ok(S.me && S.kevin, 'B1 ' + tag + ' a roster read that comes back with the OLD picture is corrected to the one I chose', S);
    // ---------- C. a photo from the library ----------
    S = await p.evaluate(async () => { const A = window.__A; A.toasts.length = 0; const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#0a0'; x.fillRect(0, 0, 300, 200); const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const t0 = Date.now(); await handleCrewPhoto({ target: { files: [blob], value: 'x' } }); const ms = Date.now() - t0; const lv = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER)); const av = lv.find(x => x.id === 'me1').avatar; const pin = JSON.parse(localStorage.getItem('bg_my_av_pin'));
      const ea = document.getElementById('edit-profile-avatar'); const out = { toast: A.toasts[0] && A.toasts[0][0], ms, changed: av !== A.NEW && av !== A.OLD, preview: ea.style.backgroundImage.indexOf(av.slice(-80)) >= 0, pin: pin.av === av, map: _bgAvatarByName[normalizeNameSegment('Tyler OConnor')] === av }; A.PHOTO = av; return out; });
    ok(S.toast === 'Photo updated' && S.ms < 1500 && S.changed && S.preview && S.pin && S.map, 'C1 ' + tag + ' choosing a photo: confirmed and on screen straight away, pinned', S);
    // ---------- D. the save behind it reports honestly when the cloud never answers ----------
    await p.waitForFunction(() => !_bgMyAvSaving, null, { timeout: 90000 }).catch(() => {});
    S = await p.evaluate(() => { const A = window.__A; const pin = JSON.parse(localStorage.getItem('bg_my_av_pin')); return { done: !_bgMyAvSaving, toasts: A.toasts.map(t => t[0]), pending: pin.pending, av: pin.av === A.PHOTO }; });
    ok(S.done && S.pending === true && S.av && S.toasts.some(t => /Saved on this device/.test(t)), 'D1 ' + tag + ' cloud unreachable: the change stays pending and says it is saved on this device', S);
    // ---------- E. next launch: the pending change goes up first; later, a change from another device is adopted ----------
    S = await p.evaluate(async () => { const A = window.__A; const calls = []; let PROFILE = A.OLD;
      supa = { from: (t) => ({ update: (v) => ({ eq: async () => { calls.push(['update', t, v.avatar === A.PHOTO]); PROFILE = v.avatar; return { error: null }; } }), select: () => ({ eq: () => ({ maybeSingle: async () => { calls.push(['select', t]); return { data: { avatar: PROFILE }, error: null }; } }) }) }) };
      supaReady = true; supaOnline = true; let saved = 0; savePlayerRoster = async (r) => { saved++; localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(r)); return true; };
      await healMyAvatarFromCloud(); const pin1 = JSON.parse(localStorage.getItem('bg_my_av_pin')); const r1 = await getPlayerRoster();
      const out = { sent: calls.some(c => c[0] === 'update' && c[2]), pending1: pin1.pending, kept1: r1.find(x => x.id === 'me1').avatar === A.PHOTO };
      PROFILE = A.OTHER; invalidatePlayerRosterCache(); await healMyAvatarFromCloud(); const r2 = await getPlayerRoster();
      out.pinGone = localStorage.getItem('bg_my_av_pin') == null; out.adopted = r2.find(x => x.id === 'me1').avatar === A.OTHER; out.preview = document.getElementById('edit-profile-avatar').style.backgroundImage.indexOf(A.OTHER.slice(-80)) >= 0; out.saved = saved; return out; });
    ok(S.sent && S.pending1 === false && S.kept1, 'E1 ' + tag + ' next launch: the undelivered picture is sent to the account and stays mine', S);
    ok(S.pinGone && S.adopted && S.preview, 'E2 ' + tag + ' a picture changed on another device afterwards is adopted here (the pin steps aside)', S);
    // ---------- F. the card title ----------
    S = await p.evaluate(() => { const c = document.getElementById('crew-friends-count'); const h = c && c.parentElement; const t = h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; return { t, body: /Friend requests <span id="crew-friends-count"/.test(document.body.innerHTML) }; });
    ok(/Find a friend/.test(S.t) && !/Friend requests/.test(S.t) && !S.body, 'F1 ' + tag + ' the card reads "Find a Friend"', S);
    ok(errs.length === 0, 'Z ' + tag + ' no page errors', errs);
    await ctx.close();
  }
  await b.close(); srv.close();
  fails.forEach(f => console.log('  FAIL  ' + f));
  console.log(fails.length ? ('FAILED ' + (n - fails.length) + '/' + n) : ('ALL ' + n + '/' + n + ' CHECKS PASSED'));
  process.exit(fails.length ? 1 : 0);
})();
// v2263 words: test-only fix -- the wording asserted above follows Tyler's decisions #25-#27 (sentence case, "Unit totals", "Leaderboard").
