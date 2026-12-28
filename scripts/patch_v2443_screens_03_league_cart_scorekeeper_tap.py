#!/usr/bin/env python3
"""v2443 (overnight full test, agent "screens") -- League > Configure carts: the round "scorekeeper" dot beside each
player was the only thing you could tap, and it is 20 x 20 px (the rule is 44). CSS only: the dot keeps its look and gets
an invisible 44 x 44 tap pad, and its row is 44 px tall so two pads never overlap. (Phones without :has() keep the old
36 px row and still get the wider pad.)

Run from the repo root, no arguments. Patches golf-app.html and www/index.html identically. Safe to run twice."""
import io, sys

FILES = ['golf-app.html', 'www/index.html']
EDITS = [
    ('  .lg-crow-del svg{width:20px;height:20px}\n',
     '  .lg-crow-del svg{width:20px;height:20px}\n'
     '  /* v2443 (full test): League carts -- the 20px scorekeeper dot gets a 44px tap pad; its row is 44px so pads never overlap */\n'
     '  .lg-cart-cap{position:relative}\n'
     '  .lg-cart-cap::after{content:"";position:absolute;left:-8px;top:-14px;width:44px;height:44px}\n'
     '  #lg-carts-body div:has(> .lg-cart-cap){min-height:44px;box-sizing:border-box}\n',
     'league carts: scorekeeper dot has a 44px tap area'),
]

def main():
    done = 0
    for path in FILES:
        with io.open(path, 'r', encoding='utf-8', newline='') as f:
            src = f.read()
        for old, new, name in EDITS:
            if new in src:
                print('%s: already applied -- %s' % (path, name)); continue
            assert src.count(old) == 1, '%s: anchor for "%s" found %d times (expected 1)' % (path, name, src.count(old))
            src = src.replace(old, new); done += 1
            print('%s: applied -- %s' % (path, name))
        with io.open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(src)
    print('patch_v2443_screens_03: %d edit(s) applied' % done)

if __name__ == '__main__':
    sys.exit(main())
