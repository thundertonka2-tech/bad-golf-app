#!/usr/bin/env python3
"""v2179 overnight QA (code review): tee-time buttons put player / friend NAMES inside a JS string literal inside an
onclick attribute, escaped with the HTML escaper _timesEsc. The browser decodes &#39; back to ' before compiling the
handler, so (1) a name with an apostrophe ("O'Brien") is a syntax error -> the Verify / Invite button silently does
nothing, and (2) a name like  x');alert(1);('  runs script when the organizer taps it (names come from other users'
profiles / tee-time joins). Same bug class v1448 fixed for leagues with lgJs(); use lgJs here.
  * Tee time detail: Verify button  -> timesVerifyPlayer(tid, p.name)
  * Invite-a-friend sheet: Invite   -> timesDoInvite(id, f.id, friendName)
Usage: python3 06_teetime_onclick_js_escape.py <repo-root>"""
import sys, os
ROOT = sys.argv[1]
EDITS = [
    ("onclick=\"timesVerifyPlayer(\\''+tid+'\\',\\''+_timesEsc(p.name)+'\\')\">Verify</button>'):'';",
     "onclick=\"timesVerifyPlayer(\\''+lgJs(tid)+'\\',\\''+lgJs(p.name)+'\\')\">Verify</button>'):'';   // v2179 overnight QA: JS-string escape (O'Brien / script in a name)"),
    ("onclick=\"timesDoInvite(\\''+_timesEsc(id)+'\\',\\''+_timesEsc(f.id)+'\\',\\''+_timesEsc(_timesFriendName(f))+'\\')\">",
     "onclick=\"timesDoInvite(\\''+lgJs(id)+'\\',\\''+lgJs(f.id)+'\\',\\''+lgJs(_timesFriendName(f)) /* v2179 overnight QA: JS-string escape (O'Brien / script in a name) */ +'\\')\">"),
]
for rel in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, rel)
    src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (rel, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', rel)
