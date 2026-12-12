#!/usr/bin/env python3
# v2260 flows 01 -- Tyler's rule: "Only players in a round may text standings / reopen / delete; everyone else (admin
# included) is view-only."  The Games sheet already obeyed it (v2042/v2043, bgRoundViewerAccess); the Board did not:
#   - an app admin looking at a finished round he was not in got "Reopen round" (bgCanReopenRound said yes to every admin)
#   - anyone looking at a round he was not in got "Text Final Standings" and (finished rounds) "Delete"
# Now the Board asks the same question the Games sheet asks.
import sys
EDITS = [
 ("""    if (!g) return false;
    if (typeof isAdmin === 'function' && isAdmin()) return true;
    if (typeof roundManagedByMe === 'function' && roundManagedByMe(g)) return true;
    if (bgCreatedHere(g)) return true;""",
  """    if (!g) return false;
    /* v2260: not in the round and not running it -> view only, app admin included (same test as the Games sheet) */
    try { if (typeof state !== 'undefined' && state && state.viewOnlyMode) { const _va = await bgRoundViewerAccess(g); if (!(_va.member || _va.manage)) return false; } } catch (e) {}   // only when I am just looking at the round; the scorer's own phone keeps Reopen on the results sheet
    if (typeof isAdmin === 'function' && isAdmin()) return true;
    if (typeof roundManagedByMe === 'function' && roundManagedByMe(g)) return true;
    if (bgCreatedHere(g)) return true;""", 'reopen needs a seat in the round'),
 ("""  if (textBtn) textBtn.onclick = () => shareSettleUpSms('images');""",
  """  if (textBtn) textBtn.onclick = () => shareSettleUpSms('images');
  /* v2260: a round I am only looking at (state.viewOnlyMode) offers Text Final Standings / Delete only when I was in it
     or run it. Hidden first, shown once the check says yes, so a spectator never sees them flash. */
  try {
    const _vAb = $('btn-abandon-round');
    if (!state.viewOnlyMode) { if (textBtn) textBtn.style.display = ''; }
    else {
      const _vAbWas = !!(_vAb && _vAb.style.display !== 'none'), _vCode = g.code;
      if (textBtn) textBtn.style.display = 'none';
      if (_vAb) _vAb.style.display = 'none';
      bgRoundViewerAccess(g).then(function (a) {
        try {
          if (!state.game || state.game.code !== _vCode || !state.viewOnlyMode) return;
          if (!(a && (a.member || a.manage))) return;
          if (textBtn) textBtn.style.display = '';
          if (_vAb && _vAbWas) _vAb.style.display = '';
        } catch (e) {}
      }).catch(function () {});
    }
  } catch (e) {}""", 'board text/delete need a seat in the round'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + path + ')'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
