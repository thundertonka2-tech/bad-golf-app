#!/usr/bin/env python3
# v2443 testgaps 01 -- after "Delete account" the whole screen is covered with "Your account has been deleted." for a second
# before the app restarts. The cover used the page background with WHITE words: in the light look (the default) that is white
# on pale blue, so the line could not be read. The words now take the normal text colour, readable in both looks.
#   python3 scripts/patch_v2443_testgaps_01_delete_cover_readable.py        (run from the repo root; patches both files)
import sys
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("_cov.style.cssText = 'position:fixed;inset:0;z-index:100090;background:var(--bg);color:#fff;display:flex;",
  "_cov.style.cssText = 'position:fixed;inset:0;z-index:100090;background:var(--bg);color:var(--text);display:flex;",   # v2443: white on the light page could not be read
  'delete-account cover text colour'),
]
done = 0
for path in FILES:
    src = open(path, encoding='utf-8').read()
    if all(new in src and old not in src for old, new, _ in EDITS):
        print('already applied: ' + path); done += 1; continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: expected exactly 1 of "%s" in %s, found %d' % (name, old[:60], path, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched: ' + path)
sys.exit(0)
