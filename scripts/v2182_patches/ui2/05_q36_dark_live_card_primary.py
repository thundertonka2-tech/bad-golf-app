#!/usr/bin/env python3
# v2182 Tyler decision Q36 (dark mode contrast):
#   - the blue live-round card on Home is #2f6fb0 (was the dark brand #3f8fd6: white text 3.4:1 -> 5.2:1); its white
#     "Resume scoring" / "Join round" button and the white tag pill write their blue text in the same #2f6fb0
#   - the primary button fill is #3585cc (was #2f7fc4: #06121f text 4.45:1, just under AA -> 4.8:1)
# Light mode is unchanged. Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.
#   Usage: python3 05_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
RL = '  .bg-rl > .bg-btn.bg-btn{background:#fff !important;color:var(--bg-brand) !important;border-color:#fff !important;font-weight:800;min-height:46px;width:100%;font-size:15px}'
EDITS = [
    ('    --bgb-primary-bg:    #2f7fc4;', '    --bgb-primary-bg:    #3585cc;   /* v2182 Tyler decision Q36: was #2f7fc4 (4.45:1 under the dark ink) -> 4.8:1 */'),
    (RL, RL + '\n  /* v2182 Tyler decision Q36: dark live-round card #2f6fb0 so white text reads (5.2:1); the white button / tag text matches */\n'
         '  :root[data-theme="dark"] .bg-rl{background:#2f6fb0}\n'
         '  :root[data-theme="dark"] .bg-rl > .bg-btn.bg-btn{color:#2f6fb0 !important}\n'
         '  :root[data-theme="dark"] .bg-rl:not(.bg-rl--t):not(.bg-rl--l) .bg-rl-tag{color:#2f6fb0}'),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
