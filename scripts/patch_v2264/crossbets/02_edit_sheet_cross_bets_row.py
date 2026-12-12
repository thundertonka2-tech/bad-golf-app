#!/usr/bin/env python3
# v2263 crossbets SET 1 / patch 02 -- the in-round Edit sheet (Score pencil, Board "Edit settings", GPS gear).
#   Tyler 12/12: "add the option for cross bets when a user clicks the edit button ... open this up to all."
#   Tournament rounds only (g.t2.tournamentId); a regular round's Edit is untouched.
#   - organizer / event admin: Edit my group | Edit tournament | Cross bets
#   - every other signed-in player on the card: Edit my group | Cross bets   (was: straight to the group editor)
#   - signed-out, view-only and one-ball team rounds (scramble / alt shot have no cross bets): as before
#   The new row carries no icon, like its two neighbours on a phone (the app's button tidy strips their emoji).
#   After a save the Cross bets screen closes and the player is back where he was (opts.onCancel = back to the map
#   when Edit was opened from GPS).
# Shared function changed: bgRoundEditOpen (three small anchors; the two existing rows' lines are not touched).
# Usage: python3 02_edit_sheet_cross_bets_row.py golf-app.html [www/index.html ...]
import sys

EDITS = [
 ("""    if (!g || !g.code || !g.t2 || !g.t2.tournamentId || !bgRoundManagesEvent(g)) return _group();
""",
  """    if (!g || !g.code || !g.t2 || !g.t2.tournamentId) return _group();
    const _mgr = !!bgRoundManagesEvent(g);
    // v2263 (Tyler 12/12): every player on a tournament card gets the sheet -- Cross bets is open to all
    let _xb = false;
    try { _xb = !!(typeof _authUser !== 'undefined' && _authUser && _authUser.id) && !(typeof state !== 'undefined' && state && state.viewOnlyMode) && !g.finishedAt && !((typeof bgTeamBallRound === 'function') && bgTeamBallRound(g)); } catch (e) { _xb = false; }
    if (!_mgr && !_xb) return _group();
""", "gate"),
 ("""      + '<button type="button" class="bg-btn bg-btn--ghost bg-btn--full full" id="bg-redit-cancel">Cancel</button>'
      + '<button type="button" class="bg-redit-esc" data-esc-close aria-hidden="true" tabindex="-1"></button>'""",
  """      + (_xb ? row('crossbets', '', 'Cross bets', 'Games against players in other groups') : '')
      + '<button type="button" class="bg-btn bg-btn--ghost bg-btn--full full" id="bg-redit-cancel">Cancel</button>'
      + '<button type="button" class="bg-redit-esc" data-esc-close aria-hidden="true" tabindex="-1"></button>'""", "row"),
 ("""    ov.querySelector('[data-act="event"]').onclick = async () => {
      close(false);
      const tid = g.t2.tournamentId;""",
  """    if (!_mgr) { try { const _ev = ov.querySelector('[data-act="event"]'); if (_ev) _ev.remove(); } catch (e) {} }   // v2263: players see their group + Cross bets
    { const _xr = ov.querySelector('[data-act="crossbets"]'); if (_xr) _xr.onclick = () => {
      close(false);
      const _back = () => { if (opts && typeof opts.onCancel === 'function') { try { opts.onCancel(); } catch (e) {} } };
      try { Promise.resolve(bgT2OpenCrossBetsFor(g.t2.tournamentId, Number((g.t2 && g.t2.day) || 1), _back, { from: 'edit', closeOnSave: true })).catch(() => { _back(); }); } catch (e) { _back(); }
    }; }
    (ov.querySelector('[data-act="event"]') || {}).onclick = async () => {
      close(false);
      const tid = g.t2.tournamentId;""", "wire"),
]

def main():
    for path in sys.argv[1:]:
        src = open(path, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ') in ' + path
            src = src.replace(old, new)
        open(path, 'w', encoding='utf-8').write(src)
        print('patched', path, len(EDITS), 'edits')

if __name__ == '__main__':
    main()
