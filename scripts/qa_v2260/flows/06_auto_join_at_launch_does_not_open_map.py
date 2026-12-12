#!/usr/bin/env python3
# v2260 flows 06 -- Tyler's rule (v2182 Q39): the GPS map never opens by itself at startup. One door was left: a player
# the host added BY ACCOUNT is joined to the round automatically (v2032, no second prompt) when the app checks its
# invites -- and that join force-opened the map. Opening the app with such an invite waiting therefore went straight to
# the map and its "Turn on location" card. Now an AUTOMATIC join in the first 30 seconds after launch still joins and
# lands on the Score screen ("You're in Kevin's round"), but leaves the map closed until GPS is tapped. A join the
# player taps himself, and an automatic join later in the session, open the map exactly as before.
import sys
EDITS = [
 ("""  if (!state.viewOnlyMode) {
    try { if (typeof gpsView !== 'undefined' && gpsView.open) { await gpsView.open({}); } else { openPlayGps(); } }
    catch (e) { try { openPlayGps(); } catch (e2) {} }
  }
}
async function declineIncomingInvite() {""",
  """  let _bgAtLaunch = false;   // v2260: an automatic join while the app is still starting never opens the map (Q39)
  try { _bgAtLaunch = !!(_auto && typeof performance !== 'undefined' && performance.now && performance.now() < 30000); } catch (e) { _bgAtLaunch = false; }
  if (!state.viewOnlyMode && !_bgAtLaunch) {
    try { if (typeof gpsView !== 'undefined' && gpsView.open) { await gpsView.open({}); } else { openPlayGps(); } }
    catch (e) { try { openPlayGps(); } catch (e2) {} }
  }
}
async function declineIncomingInvite() {""", 'auto-join at launch keeps the map closed'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
