#!/usr/bin/env python3
"""v2443 (overnight full test, agent "screens") -- GPS while spectating: the strip of player chips at the top ("pick who to
follow") is pushed to the right edge with justify-content:flex-end. When the names do not fit (a small phone, a fivesome,
long first names) a flex-end row overflows off its LEFT end, where a scroller cannot go, so the first players were cut
off and could not be reached. The row now starts at the left and is pushed right with an auto margin instead: it looks the
same when everything fits and slides normally when it does not. Chips for short names ("Al", "Jo") were 36 px wide; 44 now.
CSS only.

Run from the repo root, no arguments. Patches golf-app.html and www/index.html identically. Safe to run twice."""
import io, sys

FILES = ['golf-app.html', 'www/index.html']
EDITS = [
    ('  #gps-spectate-bar .gps-spectate-chip.on { background: rgba(29,111,214,0.96); border-color: #fff; }\n',
     '  #gps-spectate-bar .gps-spectate-chip.on { background: rgba(29,111,214,0.96); border-color: #fff; }\n'
     '  /* v2443 (full test): a flex-end row that does not fit overflows off its left end, where it cannot be scrolled to -- the first\n'
     '     players were cut off on a small phone. Start at the left, push right with an auto margin; short-name chips are 44px wide. */\n'
     '  #gps-spectate-bar { justify-content: flex-start; }\n'
     '  #gps-spectate-bar > :first-child { margin-left: auto; }\n'
     '  #gps-spectate-bar .gps-spectate-chip { min-width: 44px; min-height: 44px; }\n',
     'spectator player strip: every chip reachable, 44px'),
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
    print('patch_v2443_screens_04: %d edit(s) applied' % done)

if __name__ == '__main__':
    sys.exit(main())
