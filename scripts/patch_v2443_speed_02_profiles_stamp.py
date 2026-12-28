#!/usr/bin/env python3
# v2443 (overnight speed test): the whole player directory (510 KB, most of it profile pictures) was downloaded again
# about once a minute while Home was open, and by two separate caches. Now the phone asks the cloud for a short stamp of
# the directory and re-uses the copy it already holds in memory while the stamp is the same. A changed stamp, no stamp,
# an error, a different login -> the full read, exactly as before. Every caller still gets its own fresh copy of the rows.
# Run from the repo root, no args. Applies the same edit to golf-app.html and www/index.html.
FILES = ['golf-app.html', 'www/index.html']
MARK = 'function _bgProfilesStamp('
E = []
E.append(("""async function bgProfilesAll(opts) {
  const PAGE = 1000, MAX = (opts && opts.max) || 20000;
  let out = null, from = 0;
""", """/* v2443: a short stamp of the directory as this login sees it; null = unknown (then the full read runs as before). */
let _bgProfMemo = null, _bgProfStamp = null, _bgProfStampAt = 0, _bgProfStampP = null, _bgProfStampDead = false;
function _bgProfilesStamp() {
  try {
    if (_bgProfStampDead || !supa) return Promise.resolve(null);
    if (_bgProfStamp && Date.now() - _bgProfStampAt < 10000) return Promise.resolve(_bgProfStamp);   // a burst of callers shares one question
    if (_bgProfStampP) return _bgProfStampP;
    _bgProfStampP = _promiseTimeout(supa.rpc('bg_profiles_stamp'), 5000, 'profilesStamp').then(function (r) {
      _bgProfStampP = null;
      if (r && r.error) { try { if (_bgRpcMissing(r.error)) _bgProfStampDead = true; } catch (e) {} return null; }
      const s = (r && typeof r.data === 'string' && r.data) ? r.data : null;
      if (s) { _bgProfStamp = s; _bgProfStampAt = Date.now(); }
      return s;
    }).catch(function () { _bgProfStampP = null; return null; });
    return _bgProfStampP;
  } catch (e) { return Promise.resolve(null); }
}
/* v2443: two callers asking for the whole directory in the same moment share one download; each still gets its own rows. */
let _bgProfAllP = null;
async function bgProfilesAll(opts) {
  if (opts) return _bgProfilesAllNow(opts);
  const _uid = (typeof _authUser !== 'undefined' && _authUser) ? _authUser.id : null;
  if (!_bgProfAllP || _bgProfAllP.uid !== _uid) {
    const p = _bgProfilesAllNow(null).then(function (rows) { let j = null; try { j = rows == null ? null : JSON.stringify(rows); } catch (e) { j = null; } return { rows: rows, json: j }; });
    p.uid = _uid; _bgProfAllP = p;
    const done = function () { if (_bgProfAllP === p) _bgProfAllP = null; }; p.then(done, done);
  }
  const r = await _bgProfAllP;
  if (r.json == null) return r.rows;
  try { return JSON.parse(r.json); } catch (e) { return r.rows; }
}
async function _bgProfilesAllNow(opts) {
  const PAGE = 1000, MAX = (opts && opts.max) || 20000;
  let out = null, from = 0;
  let _st = null; const _uid = (typeof _authUser !== 'undefined' && _authUser) ? _authUser.id : null;
  if (!opts && _uid) {
    try { _st = await _bgProfilesStamp(); } catch (e) { _st = null; }
    if (_st && _bgProfMemo && _bgProfMemo.uid === _uid && _bgProfMemo.st === _st) { try { return JSON.parse(_bgProfMemo.json); } catch (e) {} }   // same directory as last time: nothing to download
  }
""", 'stamp + memo + shared in-flight read in bgProfilesAll'))
E.append(("""    if (r.data.length < PAGE || out.length >= MAX) break;
    from += PAGE;
  }
  return out || [];
}
""", """    if (r.data.length < PAGE || out.length >= MAX) break;
    from += PAGE;
  }
  try { if (_st && _uid && out) _bgProfMemo = { uid: _uid, st: _st, json: JSON.stringify(out) }; } catch (e) {}   // v2443: only a complete read is kept
  return out || [];
}
""", 'remember a complete read'))
E.append(("""function _bgSocialCacheBust() { try { _profilesCacheAt = 0; _friendshipsCacheAt = 0; window._bgDeclAt = 0; } catch (e) {} }""",
"""function _bgSocialCacheBust() { try { _profilesCacheAt = 0; _friendshipsCacheAt = 0; window._bgDeclAt = 0; } catch (e) {} try { _bgProfStampAt = 0; } catch (e) {} }   // v2443: + ask for a new directory stamp""", 'a profile / friend write asks for a new stamp'))
for f in FILES:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in E:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
