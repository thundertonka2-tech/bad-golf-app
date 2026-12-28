#!/usr/bin/env python3
# v2443 (overnight speed test): the big shared lists (the 3.2 MB course list above all) were downloaded again from the
# cloud on every launch and every few minutes after, even when nothing had changed (700 KB over the air each time).
# Now the phone first asks the cloud for a tiny stamp of each big list it already holds (one small call for all of
# them) and only downloads a list whose stamp is different. Any doubt (no stamp, old server, error, the copy on the
# phone is not the size it was when the stamp was taken) -> the full read, exactly as before.
# Run from the repo root, no args. Applies the same edit to golf-app.html and www/index.html.
import sys
FILES = ['golf-app.html', 'www/index.html']
MARK = 'function _bgStampedRead('
E = []
E.append(("""          _bgSingletonRead(rowCode)   // v1998 (06 P2-d): coalesced with the other boot reads
""", """          _bgStampedRead(key, rowCode, cached)   // v2443: a big list that has not changed is not downloaded again (was _bgSingletonRead)
""", 'refresh goes through the stamp gate'))
E.append(("""async function readSharedSingleton(key) {
""", """/* v2443: "has it changed?" before the big download. Resolves to what _bgSingletonRead gives, or to null when the copy
   on this phone is already the cloud's (the caller treats null as "nothing new"). */
const BG_STAMP_MIN = 20000, BG_STAMP_LS = 'golf:shared-stamps-v1';
const _bgStampBatch = { codes: [], waiters: {}, timer: null };
let _bgStampsDead = false;
function _bgStampMap() { try { const m = JSON.parse(localStorage.getItem(BG_STAMP_LS) || '{}'); return (m && typeof m === 'object') ? m : {}; } catch (e) { return {}; } }
function _bgStampAsk(rowCode) {
  return new Promise(function (resolve) {
    try {
      const B = _bgStampBatch;
      (B.waiters[rowCode] = B.waiters[rowCode] || []).push(resolve);
      if (B.codes.indexOf(rowCode) < 0) B.codes.push(rowCode);
      if (!B.timer) B.timer = setTimeout(function () {
        B.timer = null; const codes = B.codes.splice(0), waiters = B.waiters; B.waiters = {};
        const done = function (map) { codes.forEach(function (c) { (waiters[c] || []).forEach(function (fn) { try { fn(map && map[c] != null ? String(map[c]) : null); } catch (e) {} }); }); };
        try {
          if (!supa || _bgStampsDead) return done(null);
          _promiseTimeout(supa.rpc('bg_shared_stamps', { p_codes: codes.slice(0, 20) }), 6000, 'sharedStamps').then(function (r) {
            if (r && r.error) { try { if (_bgRpcMissing(r.error)) _bgStampsDead = true; } catch (e) {} return done(null); }
            done((r && r.data && typeof r.data === 'object') ? r.data : null);
          }).catch(function () { done(null); });
        } catch (e) { done(null); }
      }, 25);
    } catch (e) { resolve(null); }
  });
}
function _bgStampedRead(key, rowCode, cached) {
  try {
    if (_bgStampsDead || typeof cached !== 'string' || cached.length < BG_STAMP_MIN) return _bgSingletonRead(rowCode);
    return _bgStampAsk(rowCode).then(function (stamp) {
      if (stamp) {
        const had = _bgStampMap()[key];
        if (had && had.s === stamp && had.n === cached.length) return null;   // same list as last time: nothing to download
      }
      return _bgSingletonRead(rowCode).then(function (r) {
        // remember the stamp only when what the phone now holds IS that cloud copy (never for a merged / unsaved / untaken one)
        try {
          if (stamp && r && !r.error && r.data && r.data.data) setTimeout(function () {
            try {
              const now = localStorage.getItem(key), m = _bgStampMap();
              if (now != null && now === JSON.stringify(r.data.data)) m[key] = { s: stamp, n: now.length }; else delete m[key];
              localStorage.setItem(BG_STAMP_LS, JSON.stringify(m));
            } catch (e) {}
          }, 0);
        } catch (e) {}
        return r;
      });
    });
  } catch (e) { return _bgSingletonRead(rowCode); }
}
async function readSharedSingleton(key) {
""", 'the stamp gate'))
for f in FILES:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in E:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
