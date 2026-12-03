#!/usr/bin/env python3
# v2182 Tyler decision Q33: More sheet tiles drop the outer border and background -- just the icon bubble with the label
# under it (the v1627 look; the label no longer sits on a frame's bottom border at 390 / 320). The tile stays a
# .bg-btn (tap area, focus ring and the tap guard are unchanged). Selector out-specifies
# html[data-btnsys="on"] .bg-btn:not(.bg-btn--seg), which comes later in the stylesheet.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 04_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
OLD = '  .bnav-sheet .s-item:active .sic { transform: scale(.94); }'
NEW = OLD + '''
  /* v2182 Tyler decision Q33: no outer frame on the More tiles -- the icon bubble and its label only */
  html[data-btnsys="on"] .bnav-sheet .s-item.bg-btn.bg-btn,
  html[data-btnsys="on"] .bnav-sheet .s-item.bg-btn.bg-btn:hover,
  html[data-btnsys="on"] .bnav-sheet .s-item.bg-btn.bg-btn:active,
  .bnav-sheet .s-item.bg-btn { background: transparent; border-color: transparent; box-shadow: none; padding: 2px 2px 4px; justify-content: flex-start; }
  html[data-btnsys="on"] .bnav-sheet .s-item.bg-btn.bg-btn:active { transform: none; }'''
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print(f, 'ok')
