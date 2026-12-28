#!/usr/bin/env python3
"""v2443 (overnight full test, agent "screens") -- two phone-layout fixes, CSS only.

1. "Show all 11 holes (5 earlier)" / "Show only last 6 holes" / "Remove this game" inside a game tile were 36 px tall.
   The tile rule `.bg-gt-card .bg-gt-btn { min-height: 44px }` (v2103) has always asked for 44, but the button-system rule
   `html[data-btnsys="on"] .bg-btn.bg-btn--sm { min-height: 36px }` is more specific and won. (The invisible 44 px pad the
   button system relies on is clipped by the button's own overflow, so the real tap area was 36.) Same fix as v2017 made
   for the Banker banner buttons: height only.
2. On the GPS map the map library's little (i) credit button sat ON TOP of every bottom sheet (Scorecard, Wind, Weather,
   Find): z-index 40 against the sheets' 36 / 37, so it showed on the right end of "Back to map" and a tap there opened the
   credit instead of closing the card. It now sits at 35: still above the round bottom buttons (34), under the sheets.

Run from the repo root, no arguments. Patches golf-app.html and www/index.html identically. Safe to run twice."""
import io, sys

FILES = ['golf-app.html', 'www/index.html']
EDITS = [
    ('html[data-btnsys="on"] #game-banners .bg-btn.bg-btn--sm{ min-height: 44px; }\n',
     'html[data-btnsys="on"] #game-banners .bg-btn.bg-btn--sm{ min-height: 44px; }\n'
     '  /* v2443 (full test): the small buttons inside a game tile (Show all 11 holes / Show only last 6 holes / Remove this game)\n'
     '     were 36px - the tile rule (.bg-gt-card .bg-gt-btn, 44px) lost to the rule above it. Height only. */\n'
     '  html[data-btnsys="on"] .bg-gt-card .bg-btn.bg-btn--sm.bg-gt-btn{ min-height: 44px; }\n',
     'game tile small buttons are 44px tall'),
    ('  #gps-overlay .maplibregl-ctrl-bottom-right { bottom: calc(max(env(safe-area-inset-bottom), 8px) + 10px); right: 6px; z-index: 40; }\n',
     '  #gps-overlay .maplibregl-ctrl-bottom-right { bottom: calc(max(env(safe-area-inset-bottom), 8px) + 10px); right: 6px; z-index: 40; }\n'
     '  /* v2443 (full test): at 40 the map credit (i) showed on top of the bottom sheets (Scorecard 36, Find 37, Wind / Weather 36),\n'
     '     on the right end of "Back to map". 35 keeps it above the round bottom buttons (34) and under every sheet. */\n'
     '  #gps-overlay .maplibregl-ctrl-bottom-right { z-index: 35; }\n',
     'map credit (i) sits under the GPS sheets'),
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
    print('patch_v2443_screens_01: %d edit(s) applied' % done)

if __name__ == '__main__':
    sys.exit(main())
