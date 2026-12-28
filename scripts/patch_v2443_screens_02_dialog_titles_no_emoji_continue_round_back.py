#!/usr/bin/env python3
"""v2443 (overnight full test, agent "screens") -- three in-app pop-up titles still began with an emoji, and one
question treated "no answer" as an answer.

1. Standing rule (Tyler 12/03): no leading emoji on in-app titles. The v2179 sweep took them off the section titles;
   these three dialog titles were built in script and were missed:
       "⛳ Continue your round?"  ->  "Continue your round?"      (Play button, a round is live)
       "⛳ League round?"         ->  "League round?"             (finishing a round that fits a league week)
       "📣 Brag to friends"       ->  "Brag to friends"           (post a round to the friends feed)
   Translations still match: BG_I18N's loose index compares the words with the emoji stripped from both sides
   (the same reason the v2179 patch needed no dictionary change).
2. "Continue your round?" has two answers: "Continue round" and "No -- new round". The X, the phone's Back button and a
   tap outside the box all counted as "No -- new round" and opened the new-round question on top. Not answering now
   does nothing (dismissValue: null, the v1448 pattern); the two buttons are unchanged.

Run from the repo root, no arguments. Patches golf-app.html and www/index.html identically. Safe to run twice."""
import io, sys

FILES = ['golf-app.html', 'www/index.html']
EDITS = [
    ("          { title: '⛳ Continue your round?', okLabel: 'Continue round', cancelLabel: 'No — new round', danger: false });\n"
     "      } catch (e) { ok = true; }\n",
     "          { title: 'Continue your round?', okLabel: 'Continue round', cancelLabel: 'No — new round', danger: false, dismissValue: null });   // v2443: no emoji; X / Back / a tap outside is not an answer\n"
     "      } catch (e) { ok = true; }\n"
     "      if (ok === null) return;   // v2443: closed without answering -- stay where you are\n",
     'Continue your round?: no emoji, closing it is not "new round"'),
    ("{ title: '⛳ League round?', okLabel: 'Post it', cancelLabel: 'Not this one', danger: false });",
     "{ title: 'League round?', okLabel: 'Post it', cancelLabel: 'Not this one', danger: false });",
     'League round?: no emoji'),
    ("{ title: '📣 Brag to friends', okLabel: 'Post', cancelLabel: 'Cancel', placeholder: 'Add a brag (optional)…' });",
     "{ title: 'Brag to friends', okLabel: 'Post', cancelLabel: 'Cancel', placeholder: 'Add a brag (optional)…' });",
     'Brag to friends: no emoji'),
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
    print('patch_v2443_screens_02: %d edit(s) applied' % done)

if __name__ == '__main__':
    sys.exit(main())
