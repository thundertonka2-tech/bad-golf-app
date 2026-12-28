// qa/qa_v2443_speed_profiles_stamp.js -- v2443 (overnight speed test): the player directory (510 KB with pictures) is not
// downloaded again while it has not changed. Before: Home re-read all of it about once a minute, through two caches.
// Runs the app's own code in a VM against a stand-in cloud that counts every read. Made-up names.
//   node qa/qa_v2443_speed_profiles_stamp.js golf-app.html      (exit 1 on failure)
'use strict';
const path = require('path'); const { loadApp } = require('./app.js');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'golf-app.html'));
const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const _ce = console.error, _cw = console.warn; console.error = console.warn = () => {};
  const { ctx, qa } = loadApp(FILE); await W(300);
  let dir = []; for (let i = 0; i < 1500; i++) dir.push({ id: 'u' + String(i).padStart(5, '0'), display_name: 'Made Up ' + i, my_player: 'Made Up ' + i, avatar: i % 3 ? null : 'data:image/jpeg;base64,' + 'A'.repeat(200), hcp_index: i % 30, share_highlights: true, is_test_user: false });
  const stampOf = () => { const s = JSON.stringify(dir); let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return dir.length + ':' + h; };
  const log = { full: 0, pages: 0, stamp: 0, filtered: 0 }; let mode = 'ok';
  const supa = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }), in: () => Promise.resolve({ data: [], error: null }), not: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }),
    rpc: (f) => {
      if (f === 'bg_profiles_stamp') { log.stamp++; if (mode === 'missing') return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'Could not find the function public.bg_profiles_stamp' } }); if (mode === 'error') return Promise.resolve({ data: null, error: { message: 'Failed to fetch' } }); if (mode === 'hang') return new Promise(() => {}); return Promise.resolve({ data: stampOf() + ':' + (qa.fn('_authUser') || {}).id, error: null }); }
      if (f === 'bg_profiles_public') { const b = { range: (a, z) => { log.pages++; if (a === 0) log.full++; return Promise.resolve(mode === 'readfail' ? { data: null, error: { message: 'x' } } : { data: JSON.parse(JSON.stringify(dir.slice(a, z + 1))).map(r => Object.assign(r, { seenBy: (qa.fn('_authUser') || {}).id })), error: null }); }, eq: () => { log.filtered++; return { maybeSingle: () => Promise.resolve({ data: null, error: null }) }; }, ilike: () => { log.filtered++; return { limit: () => Promise.resolve({ data: [], error: null }) }; } }; return b; }
      return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } }); } };
  qa.install({ supa, loadGame: async () => null, roster: () => [], meName: () => 'Made Up 0' });
  ctx.__setUser = qa.fn('(function (u) { _authUser = u; })'); ctx.__setUser({ id: 'u00000' });
  console.error = _ce; console.warn = _cw;
  const all = qa.fn('bgProfilesAll'), fetchP = qa.fn('fetchProfiles'), names = qa.fn('refreshBgUserNames'), bust = qa.fn('_bgSocialCacheBust');
  const has = typeof qa.fn('_bgProfilesStamp') === 'function'; ok(has, 'the directory stamp exists (red before v2443)');
  const age = qa.fn('(function () { try { _bgProfStampAt = 0; } catch (e) {} try { _profilesCacheAt = 0; } catch (e) {} try { _bgUserNamesAt = 0; } catch (e) {} })');   // "a minute later"
  const reset = () => { log.full = log.pages = log.stamp = 0; };

  // 1. first read: everything comes down once (2 pages: 1,500 accounts), and every row is there
  reset(); let a = await all(); ok(a.length === 1500 && log.full === 1 && log.pages === 2, 'first read downloads the whole directory, both pages', [a.length, log]);
  // 2. a minute later, nothing changed: no download, same rows  (red before v2443)
  for (let i = 0; i < 3; i++) { age(); reset(); const b2 = await all(); ok(log.full === 0, 'unchanged directory, read ' + (i + 2) + ': not downloaded again', log); ok(JSON.stringify(b2.map(r => { const o = Object.assign({}, r); delete o.seenBy; return o; })) === JSON.stringify(dir), 'and the rows are the same ones', b2.length); }
  // 3. each caller gets its own copy (changing one must not change the next one's)
  age(); const c1 = await all(); c1[0].display_name = 'CHANGED'; c1.pop(); age(); const c2 = await all(); ok(c2.length === 1500 && c2[0].display_name === 'Made Up 0', 'a caller that edits its rows does not affect the next caller', [c2.length, c2[0].display_name]);
  // 4. both caches inside the same minute share ONE read  (red before v2443: one each)
  dir[5].hcp_index = 9.9; await W(60); age(); reset(); await Promise.all([fetchP(), names(true)]); ok(log.full === 1, 'the friends list and the name cache share one download', log); ok(has && log.stamp === 1, 'and one stamp question', log);
  // 5. somebody changes a picture / handicap / name, or a new account appears -> the next read brings it
  dir[7].avatar = 'data:image/jpeg;base64,' + 'B'.repeat(300); await W(60); age(); reset(); a = await all(); ok(log.full === 1 && a[7].avatar.indexOf('BBB') > 0, 'a changed picture is downloaded on the next read', log);
  dir.push({ id: 'u99999', display_name: 'Brand New', my_player: 'Brand New', avatar: null, hcp_index: 12, share_highlights: true, is_test_user: false }); await W(60); age(); reset(); a = await all(); ok(log.full === 1 && a.length === 1501, 'a new account shows on the next read', [log, a.length]);
  age(); reset(); a = await all(); ok(log.full === 0 && a.length === 1501, 'then quiet again', log);
  // 6. my own profile / friend change asks again at once (no 10 s wait)
  dir[0].display_name = 'Renamed Me'; await W(60); bust(); reset(); const f = await fetchP(); ok(log.full === 1 && f.some(p => p.display_name === 'Renamed Me'), 'after my own change the list is fresh at once', log);
  // 7. stamp trouble -> the plain full read, every time
  for (const m of ['error', 'hang']) { mode = m; await W(60); age(); reset(); const t = Date.now(); a = await all(); ok(log.full === 1 && a.length === 1501, 'stamp "' + m + '": full read as before', log); if (m === 'hang') ok(Date.now() - t < 7000, 'a stamp that never answers costs at most ~5 s, once', Date.now() - t); }
  mode = 'ok'; await W(60); age(); reset(); a = await all(); ok(log.full === 0, 'stamp back: quiet again', log);
  // 8. a failed directory read is never remembered
  mode = 'readfail'; dir[3].hcp_index = 1.1; await W(60); age(); reset(); a = await all(); ok(a === null, 'the read failing still answers null (callers tell "broke" from "empty")', a && a.length); ok(!has || (qa.fn('_bgProfMemo') || {}).st !== stampOf() + ':u00000', 'and nothing is remembered under the new stamp');
  mode = 'ok'; await W(60); age(); reset(); a = await all(); ok(a.length === 1501 && a[3].hcp_index === 1.1, 'and the next good read has the new rows', [log, a[3].hcp_index]);
  // 9. another login on this phone never gets the first login's copy
  ctx.__setUser({ id: 'u00001' }); await W(60); age(); reset(); a = await all(); ok(a.length === 1501 && a.every(r => r.seenBy === 'u00001'), 'a different login gets its own directory, never the first login\'s copy', [log, a[0] && a[0].seenBy]); ctx.__setUser({ id: 'u00000' });
  // 10. one-person look-ups are untouched
  reset(); log.filtered = 0; await supa.rpc('bg_profiles_public').eq('id', 'u00002').maybeSingle(); ok(log.stamp === 0 && log.filtered === 1, 'single look-ups do not use the stamp');
  // 11. a server without the call: asked once, never again
  mode = 'missing'; await W(60); age(); reset(); a = await all(); age(); await all(); ok(log.full === 2 && log.stamp === 1, 'call missing on the server: full reads, and it stops asking', log);

  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2443_speed_profiles_stamp  ' + (n - fails.length) + '/' + n); fails.forEach(f2 => console.log('  x ' + f2)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
