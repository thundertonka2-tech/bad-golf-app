#!/usr/bin/env python3
# v2443 (overnight speed test): tapping a round the phone has to fetch from the cloud showed NOTHING while it waited --
# 8-12 s on a slow line, 20 s+ when the request hung -- so it looked like the tap was ignored (and people tap again).
# Now a small "Loading the round…" spinner pill shows if the read takes longer than 0.6 s, and goes when it ends.
# A round already on the phone opens exactly as before (the pill never appears). No new wording: the string exists.
# Run from the repo root, no args. Applies the same edit to golf-app.html and www/index.html.
FILES = ['golf-app.html', 'www/index.html']
MARK = 'async function _bgOpenRecentNow('
E = [("""async function openRecent(r) {
  const g = await loadGame(r.code);
""", """async function openRecent(r) {
  // v2443: a slow cloud read used to wait here with nothing on screen
  let _orPill = null, _orOver = false;
  const _orT = setTimeout(function () { try { if (!_orOver) _orPill = bgBusyPill('Loading the round\\u2026'); } catch (e) {} }, 600);
  try { return await _bgOpenRecentNow(r); }
  finally { _orOver = true; try { clearTimeout(_orT); } catch (e) {} try { if (_orPill) _orPill.done(); } catch (e) {} }
}
async function _bgOpenRecentNow(r) {
  const g = await loadGame(r.code);
""", 'spinner pill while a round loads')]
for f in FILES:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in E:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
