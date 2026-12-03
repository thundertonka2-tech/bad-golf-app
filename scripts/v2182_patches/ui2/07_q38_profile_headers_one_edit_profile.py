#!/usr/bin/env python3
# v2182 Tyler decision Q38 (Profile screen):
#   - every section header is one style: bold, sentence case, 17px, the normal text colour. Before: "Appearance" /
#     "Language" big h2s, "HOME COURSE" / "ACCOUNT" small caps, "ADDITIONAL SETTINGS" / "PUSH NOTIFICATIONS" /
#     "TOURNAMENT NOTIFICATIONS" blue spaced caps, "My clubs" / "My shots" 16px bold.
#   - "Edit profile" showed twice for a signed-in player (the profile card at the top AND in Account). The top one
#     stays; the Account copy (and its help line) never shows. Ids and the onclick wiring are kept.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 07_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
CSS_AT = '  .bet-section > summary + * { margin-top: 10px; }'
EDITS = [
    (CSS_AT, CSS_AT + '''
  /* v2182 Tyler decision Q38: Profile section headers -- one style (bold, sentence case) for every card and disclosure */
  #panel-profile > .card > h2, #panel-profile > .card > h3, #panel-profile > details.card > summary, #panel-profile .bg-prof-h {
    font-size: 17px !important; font-weight: 700 !important; line-height: 1.3 !important; color: var(--bg-text) !important;
    text-transform: none !important; letter-spacing: 0 !important; }
  #panel-profile > .card > h2, #panel-profile > .card > h3 { margin: 0 0 6px !important; }'''),
    ('\'<div class="small-text" style="color:var(--text-muted);font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase">Home course</div>\' +',
     '\'<div class="bg-prof-h">Home course</div>\' +   // v2182 Tyler decision Q38: same header style as the other Profile cards'),
    ("    const _show = isSignedIn() ? 'block' : 'none';",
     "    const _show = 'none';   // v2182 Tyler decision Q38: one Edit profile -- the profile card at the top carries it (was shown here too when signed in)"),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
