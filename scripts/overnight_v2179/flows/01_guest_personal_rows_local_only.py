#!/usr/bin/env python3
"""01 — signed-out (guest / pre-auth) reads of the PER-USER singleton rows stay on the device.

Bug: golf:my-round-tombstones, golf:my-player-tombstones and golf:my-badges route to a
per-user cloud row ('mytomb:<uid>' ...) only when signed in; signed out, singletonRowCode
falls back to the GLOBAL 'shared:my-round-tombstones' name. _isLegacyGlobalRow (the v1139
guard that keeps signed-out reads localStorage-only) only knew the roster and recent rows,
so a guest's first read of these went to the cloud for a global row: (a) a data-pooling
read of a row no one owns, cached into this device, and (b) offline it blocks the UI —
the guest "Save player" button sat on "Saving..." for ~6-12 s on the first add
(getMyRoundTombstones / getMyPlayerTombstones each waited on the failed cloud read).
Fix: treat those three keys' 'shared:' fallback as a legacy global row -> localStorage only.
Usage: python3 01_guest_personal_rows_local_only.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """    if (key === KEY_RECENT && _rc === LEGACY_RECENT_ROW) return true;
  } catch (e) {}
  return false;
}"""
NEW = """    if (key === KEY_RECENT && _rc === LEGACY_RECENT_ROW) return true;
    // v2179 overnight QA: the per-user personal rows (round/player tombstones, badges) fall back to a GLOBAL
    // 'shared:' name when signed out -- that is never a real row for a guest; read the device copy instead of
    // the cloud (a guest's first "Save player" waited ~6-12 s offline on this read).
    if ((key === 'golf:my-round-tombstones' || key === 'golf:my-player-tombstones' || key === 'golf:my-badges') && /^shared:/.test(String(_rc || ''))) return true;
  } catch (e) {}
  return false;
}"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already applied', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    src = src.replace(OLD, NEW); open(p, 'w', encoding='utf-8').write(src); print('patched', f)
