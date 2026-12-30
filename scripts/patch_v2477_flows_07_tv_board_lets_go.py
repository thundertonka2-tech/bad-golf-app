#!/usr/bin/env python3
"""v2477: closing the TV board left it in the phone's memory (its window-size listener was only taken off at the next size change), about 4,000 page parts each time it was opened; one closed while
it was still loading also left its 30-second timer and the keep-awake lock running. Closing now lets go of everything. Safe to run twice."""
R = [
 ("    clearInterval(_bgTv.timer); clearInterval(_bgTv.scroll);\n", "    clearInterval(_bgTv.timer); clearInterval(_bgTv.scroll); if (_bgTv.onSize) window.removeEventListener('resize', _bgTv.onSize);   // v2477\n"),
 ("    _bgTv = { opts: opts, el: el, timer: null, scroll: null, wake: null };\n    try { if (navigator.wakeLock && navigator.wakeLock.request) _bgTv.wake = await navigator.wakeLock.request('screen'); } catch (e) {}\n",
  "    const S = _bgTv = { opts: opts, el: el, timer: null, scroll: null, wake: null };\n    try { if (navigator.wakeLock && navigator.wakeLock.request) S.wake = await navigator.wakeLock.request('screen'); } catch (e) {}\n    if (_bgTv !== S) { try { if (S.wake) S.wake.release(); } catch (e) {} return; }   // v2477: closed meanwhile\n"),
 ("    await _bgTvRender();\n    wake();\n    _bgTv.timer = setInterval(", "    await _bgTvRender();\n    if (_bgTv !== S) return;   // v2477\n    wake();\n    _bgTv.timer = setInterval("),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "if (_bgTv.onSize) window.removeEventListener('resize', _bgTv.onSize);" in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
