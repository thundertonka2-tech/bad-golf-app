// qa/qa_v2443_speed_shared_stamp.js -- v2443 (overnight speed test): a big shared list the phone already holds is not
// downloaded again unless the cloud copy changed. Before: the 3.2 MB course list (700 KB over the air) came down on every
// launch and every few minutes after. Runs the app's own code in a VM against a stand-in cloud that counts every read.
//   node qa/qa_v2443_speed_shared_stamp.js golf-app.html      (exit 1 on failure)
'use strict';
const path = require('path'); const { loadApp } = require('./app.js');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'golf-app.html'));
const fails = []; let n = 0; const ok = (c, name, d) => { n++; if (!c) fails.push(name + (d !== undefined ? '   ' + JSON.stringify(d).slice(0, 400) : '')); };
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const _ce = console.error, _cw = console.warn; console.error = console.warn = () => {};   // the app's own boot chatter (no DOM here)
  const { ctx, qa } = loadApp(FILE); const ls = ctx.localStorage; await W(300); console.error = _ce; console.warn = _cw;
  const K = 'golf:course-library-additions', C = 'shared:course-library-additions', K2 = 'golf:multinine-configs', K3 = 'golf:course-name-overrides';
  const mk = (cnt, tag) => { const a = []; for (let i = 0; i < cnt; i++) a.push({ id: 'c' + i, name: 'Made-up Course ' + i + (tag || ''), city: 'Nowhere', st: 'TX', lat: 32.1 + i / 1000, lng: -97.2 }); return a; };
  const hash = v => { const s = JSON.stringify(v); let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); };
  const cloud = {}; const log = { reads: [], stamps: [] }; let rpcMode = 'ok';
  const q = (codes, single) => Promise.resolve().then(() => { log.reads.push(codes.slice()); const rows = codes.filter(c => cloud[c] !== undefined).map(c => ({ code: c, data: JSON.parse(JSON.stringify(cloud[c])) })); return single ? { data: rows[0] ? { data: rows[0].data } : null, error: null } : { data: rows, error: null }; });
  const supa = { from: () => ({ select: () => ({ eq: (k, v) => ({ maybeSingle: () => q([v], true) }), in: (k, a) => q(a, false) }) }),
    rpc: (f, a) => { if (f !== 'bg_shared_stamps') return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } });
      log.stamps.push(a.p_codes.slice());
      if (rpcMode === 'missing') return Promise.resolve({ data: null, error: { code: 'PGRST202', message: 'Could not find the function public.bg_shared_stamps' } });
      if (rpcMode === 'error') return Promise.resolve({ data: null, error: { message: 'TypeError: Failed to fetch' } });
      if (rpcMode === 'throw') return Promise.reject(new Error('boom'));
      const o = {}; a.p_codes.forEach(c => { if (cloud[c] !== undefined) o[c] = hash(cloud[c]); }); return Promise.resolve({ data: o, error: null }); } };
  qa.install({ supa, loadGame: async () => null, roster: () => [], meName: () => 'QA' });
  const has = typeof qa.fn('_bgStampedRead') === 'function';
  ok(has, 'the stamp gate exists (red before v2443)');
  const read = qa.fn('readSharedSingleton'), fresh = () => { const r = qa.fn('_singletonRefreshedAt'); Object.keys(r).forEach(k => delete r[k]); log.reads.length = 0; log.stamps.length = 0; };
  const big = c => log.reads.filter(r => r.indexOf(c) >= 0).length;
  const stamps = () => { try { return JSON.parse(ls.getItem('golf:shared-stamps-v1') || '{}'); } catch (e) { return {}; } };

  // 1. first launch after the update: a copy is on the phone, no stamp yet -> one download, stamp remembered
  cloud[C] = mk(400); ls.setItem(K, JSON.stringify(cloud[C])); ok(ls.getItem(K).length > 20000, 'the made-up list is a big one', ls.getItem(K).length);
  fresh(); let v = await read(K); await W(120);
  ok(v === JSON.stringify(cloud[C]), 'the read still answers at once with the copy on the phone');
  ok(big(C) === 1, 'no stamp yet: the list is downloaded once', log.reads);
  ok(has && stamps()[K] && stamps()[K].s === hash(cloud[C]) && stamps()[K].n === ls.getItem(K).length, 'and its stamp is remembered', stamps());

  // 2. every launch after that, nothing changed -> one tiny question, NO download  (red before v2443: a download each time)
  for (let i = 0; i < 3; i++) { fresh(); await read(K); await W(120); ok(big(C) === 0, 'launch ' + (i + 2) + ': unchanged list is not downloaded again', log.reads); ok(log.stamps.length === 1, 'launch ' + (i + 2) + ': one small stamp question', log.stamps); }

  // 3. a course is added in the cloud -> the very next refresh downloads it and the phone has it
  cloud[C] = mk(401); fresh(); await read(K); await W(120);
  ok(big(C) === 1 && ls.getItem(K) === JSON.stringify(cloud[C]), 'a changed list is downloaded and kept', [big(C), JSON.parse(ls.getItem(K)).length]);
  ok(stamps()[K] && stamps()[K].s === hash(cloud[C]), 'with its new stamp', stamps()[K]);
  // a rename (same size class, different content) is seen too
  cloud[C] = mk(401, '!'); fresh(); await read(K); await W(120); ok(big(C) === 1 && /Course 0!/.test(ls.getItem(K)), 'an edit inside the list is seen');
  fresh(); await read(K); await W(120); ok(big(C) === 0, 'and then it is quiet again', log.reads);

  // 4. the copy on the phone is not the one the stamp was taken for -> full download
  ls.setItem(K, JSON.stringify(mk(399))); fresh(); await read(K); await W(120);
  ok(big(C) === 1 && ls.getItem(K) === JSON.stringify(cloud[C]), 'a phone copy of another size is replaced from the cloud', big(C));

  // 5. the stamp answer is missing for a list this login cannot read / error / throw -> exactly the old full read
  for (const m of ['error', 'throw']) { rpcMode = m; fresh(); await read(K); await W(120); ok(big(C) === 1, 'stamp call "' + m + '": falls back to the full read', log.reads); }
  rpcMode = 'ok'; fresh(); await read(K); await W(120); ok(big(C) === 0, 'stamp answers again: quiet again', log.reads);
  const keep = cloud[C]; delete cloud[C]; cloud['shared:other'] = 1; fresh(); await read(K); await W(120); ok(big(C) === 1, 'no stamp for this list in the answer: full read (as before)', log.reads); cloud[C] = keep;
  fresh(); await read(K); await W(120);

  // 6. small lists never ask for a stamp
  cloud['shared:course-name-overrides'] = { a: 'A name' }; ls.setItem(K3, JSON.stringify({ a: 'Old' })); fresh(); await read(K3); await W(120);
  ok(log.stamps.length === 0 && big('shared:course-name-overrides') === 1, 'a small list is simply read, no stamp question', [log.stamps, log.reads]);

  // 7. two big lists in the same moment -> ONE stamp question for both
  const mn = {}; for (let i = 0; i < 300; i++) mn['course-' + i] = { nines: ['A', 'B', 'C'], names: ['North nine', 'South nine', 'West nine'], updatedAt: 1 }; cloud['shared:multinine-configs'] = mn; ls.setItem(K2, JSON.stringify(mn));
  fresh(); await Promise.all([read(K), read(K2)]); await W(150);
  ok(log.stamps.length === 1 && log.stamps[0].length === 2, 'two big lists: one stamp question carrying both', log.stamps);
  fresh(); await Promise.all([read(K), read(K2)]); await W(150); ok(log.reads.length === 0, 'next launch: neither is downloaded', log.reads);

  // 8. an unsaved change on this phone is never thrown away, and its stamp is dropped (so the next check downloads)
  const dirty = qa.fn('_singletonDirty'); if (dirty) { dirty[K] = 1; cloud[C] = mk(402); fresh(); const local = ls.getItem(K); await read(K); await W(120);
    ok(ls.getItem(K) === local, 'unsaved local change: the phone copy is left alone'); ok(!stamps()[K], 'and no stamp is kept for it', stamps()[K]); delete dirty[K];
    fresh(); await read(K); await W(120); ok(ls.getItem(K) === JSON.stringify(cloud[C]), 'once saved, the next check brings the cloud copy'); }

  // 9. a server without the new call (older database copy) -> asked once, then never again this session
  rpcMode = 'missing'; fresh(); await read(K); await W(120); ok(big(C) === 1, 'call missing on the server: full read', log.reads);
  fresh(); await read(K); await W(120); ok(log.stamps.length === 0 && big(C) === 1, 'and it stops asking for stamps', [log.stamps, log.reads]);

  console.log((fails.length ? 'FAIL' : 'PASS') + '  qa_v2443_speed_shared_stamp  ' + (n - fails.length) + '/' + n); fails.forEach(f => console.log('  x ' + f)); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
