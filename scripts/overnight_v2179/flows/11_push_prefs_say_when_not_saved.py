#!/usr/bin/env python3
"""11 — Push-notification switches (np-*) never pretend to save.

Bug: wireNotifPrefs() returned before wiring anything when signed out, so a guest could flip
"A friend starts a round" etc. and they looked saved — and silently came back ON after a reload.
Signed in, the change was a fire-and-forget upsert: offline it failed with no message and the
switch kept the new position until the next launch put it back. Now: signed out -> "Sign in to
change this" and the switch goes back (same as Show my highlights / public event pages); signed in
-> the upsert result is checked and a failure puts the switch back with "Couldn't save that".
Usage: python3 11_push_prefs_say_when_not_saved.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("""    try { const ar = document.getElementById('np-admin-remap-row'); if (ar && typeof isAdmin === 'function' && isAdmin()) ar.style.display = 'flex'; } catch (e) {}
    if (!isSignedIn() || !supa || !_authUser) return;
    let row = null;""",
  """    try { const ar = document.getElementById('np-admin-remap-row'); if (ar && typeof isAdmin === 'function' && isAdmin()) ar.style.display = 'flex'; } catch (e) {}
    if (!isSignedIn() || !supa || !_authUser) {
      // v2179 overnight QA: signed out these switches saved nothing and came back ON after a reload -- say so and undo the tap
      Object.keys(map).forEach(function (id) { const el = document.getElementById(id); if (!el) return; el.onchange = function () { try { if (isSignedIn() && supa && _authUser) { wireNotifPrefs(); return; } } catch (e) {} el.checked = !el.checked; try { showToast('Sign in to change this'); } catch (e) {} }; });
      return;
    }
    let row = null;"""),
 ("""          patch[map[id]] = !!el.checked;
          supa.from('notif_prefs').upsert(patch, { onConflict: 'user_id' }).catch(function () {});""",
  """          patch[map[id]] = !!el.checked;
          // v2179 overnight QA: a failed save (offline) used to be silent -- put the switch back and say so
          const _want = !!el.checked;
          Promise.resolve(supa.from('notif_prefs').upsert(patch, { onConflict: 'user_id' })).then(function (r) { if (r && r.error) { el.checked = !_want; try { showToast('Couldn\\u2019t save that \\u2014 try again'); } catch (e) {} } }, function () { el.checked = !_want; try { showToast('Couldn\\u2019t save that \\u2014 try again'); } catch (e) {} });"""),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        if new in src: continue
        assert src.count(old) == 1, (f, old[:60], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print('patched', f)
