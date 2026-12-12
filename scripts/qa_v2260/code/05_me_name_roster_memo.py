#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2260 QA (code/speed) 05 -- "which saved player is me?" re-read the whole player list every time it was asked.

_meNameFromLocalRoster() (behind bgMyNames(), which Stats, Rounds, Home, the GPS pill and many "is this
me?" checks call) parsed the ENTIRE saved player list out of phone storage on every call. With a big
list (120 players x 20 rounds, ~1 MB) the Stats tab alone spent ~0.8-1.2 s of a 1.0-1.4 s freeze in
that one function at phone speed (profile: 2,355 ms of 3 Stats opens).

Fix: remember the answer for as long as the stored list text and the signed-in account are exactly
the same. The stored text is compared character-for-character, so any change to the list (a save, a
merge from the cloud, a sign-out) is seen at once -- same answer as before, just not recomputed.
"""
import sys
PATCH = '05_me_name_roster_memo'
EDITS = [
    ("""    const ros = JSON.parse(raw);
    if (!Array.isArray(ros)) return null;
    const mine = findMyRosterPlayer(ros, null);
    return (mine && mine.name) ? mine.name : null;
  } catch (e) { return null; }
}""",
     """    /* v2260 QA (speed): this parsed the whole saved-player list on EVERY call (bgMyNames sits on hot paths --
       ~1 s of the Stats tab at phone speed with a big list). Same stored text + same account = same answer. */
    let _who = '';
    try { _who = ((typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : '') + '|' + String((typeof currentUserEmail === 'function' && currentUserEmail()) || '').trim().toLowerCase(); } catch (e) { _who = null; }
    const _memo = window._bgMeNameRosterMemo;
    if (_who != null && _memo && _memo.who === _who && _memo.raw.length === raw.length && _memo.raw === raw) return _memo.name;
    const ros = JSON.parse(raw);
    if (!Array.isArray(ros)) return null;
    const mine = findMyRosterPlayer(ros, null);
    const _name = (mine && mine.name) ? mine.name : null;
    if (_who != null) { try { window._bgMeNameRosterMemo = { raw: raw, who: _who, name: _name }; } catch (e) {} }
    return _name;
  } catch (e) { return null; }
}""",
     '_meNameFromLocalRoster: memo'),
]

def apply(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (PATCH, name, src.count(old), path)
        src = src.replace(old, new, 1)
    open(path, 'w', encoding='utf-8').write(src)
    print('%s: %d edit(s) applied to %s' % (PATCH, len(EDITS), path))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('usage: python3 %s golf-app.html [www/index.html ...]' % sys.argv[0])
    for p in sys.argv[1:]:
        apply(p)
