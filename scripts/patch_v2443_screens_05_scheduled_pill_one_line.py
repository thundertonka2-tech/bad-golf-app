#!/usr/bin/env python3
"""v2443 (overnight full test, agent "screens") -- Rounds tab, the card for a scheduled round you were invited to: on a
320-wide phone the small "SCHEDULED" pill broke in the middle of the word ("SCHEDULE" / "D"), because the line it sits on
is allowed to break anywhere so that the player list can wrap. The pill itself now stays on one line.

Run from the repo root, no arguments. Patches golf-app.html and www/index.html identically. Safe to run twice."""
import io, sys

FILES = ['golf-app.html', 'www/index.html']
EDITS = [
    ('letter-spacing:.4px;padding:1px 7px;border-radius:999px;margin-right:6px">SCHEDULED</span>',
     'letter-spacing:.4px;padding:1px 7px;border-radius:999px;margin-right:6px;white-space:nowrap;overflow-wrap:normal">SCHEDULED</span>',
     'SCHEDULED pill stays on one line'),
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
    print('patch_v2443_screens_05: %d edit(s) applied' % done)

if __name__ == '__main__':
    sys.exit(main())
