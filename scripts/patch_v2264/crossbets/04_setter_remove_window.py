#!/usr/bin/env python3
# v2265+ crossbets / patch 04 -- Tyler 12/12 15:35: "whoever set a cross bet can remove it for a short window even if
# he is not in it" -- 15 minutes from when it was set, remove only.
#   The server decides (migrations/02_setter_remove_window.sql, the server's own clock). The app only SHOWS the button:
#   on a bet this account set, that he is not in, that carries the server's `setterUntil` stamp, while the stamp is in
#   the future -- with the minutes left under it. A bet without the stamp (every bet until migration 02 is applied,
#   and older bets) shows nothing new, so before the migration the screen is exactly today's.
#   The list repaints every 20 s while the screen is open, so the line counts down and the button goes away.
# Shared function changed: openT2CrossBetsEditor (the list row, the remove messages). Apply on v2265.
# Usage: python3 04_setter_remove_window.py golf-app.html [www/index.html ...]
import sys

EDITS = [
 ("""    const canRemove = b => mgr || inBet(b);   // v2263 (Tyler 12/12): the players in that bet + the organizer
""",
  """    const canRemove = b => mgr || inBet(b);   // v2263 (Tyler 12/12): the players in that bet + the organizer
    // v2266 (Tyler 12/12 15:35): whoever SET a bet he is not in may remove it for 15 minutes. Minutes left, or 0.
    const setterLeft = b => { try { if (mgr || !meUid || !b || b.byUid !== meUid || inBet(b)) return 0; const u = Number(b.setterUntil) || 0; if (!u) return 0; const ms = u - Date.now(); return ms > 0 ? Math.min(15, Math.ceil(ms / 60000)) : 0; } catch (e) { return 0; } };
""", "helper"),
 ("""(b.by ? ' · set by ' + esc(String(b.by).split(/\\s+/)[0]) : '') + '</span></span>' + (canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-ed""",
  """(b.by ? ' · set by ' + esc(String(b.by).split(/\\s+/)[0]) : '') + '</span>' + (setterLeft(b) ? '<span class="bg-xb-setter">You set this — you can remove it for ' + setterLeft(b) + ' more min</span>' : '') + '</span>' + (canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-ed""",
  "line"),
 ("""(canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-rm bg-xb-rm" data-id="'""",
  """((canRemove(b) || setterLeft(b) > 0) ? '<span role="button" tabindex="0" class="t2xb-rm bg-xb-rm" data-id="'""", "button"),
 ("""showToast(why === 'round_finished' ? 'Your round is finished — ask the commissioner to remove it' : why === 'not_yours' ?""",
  """showToast(why === 'window_passed' ? 'The 15 minutes to remove a bet you set are up — ask a player in it or the organizer' : why === 'round_finished' ? 'Your round is finished — ask the commissioner to remove it' : why === 'not_yours' ?""",
  "msg"),
 ("""    q('t2xb-close').onclick = () => { if (editing) { endEdit(); return; } close(); }; q('t2xb-x').onclick = close;
""",
  """    q('t2xb-close').onclick = () => { if (editing) { endEdit(); return; } close(); }; q('t2xb-x').onclick = close;
    try {   // v2266: the setter's minutes count down; the button leaves when they are up
      const _tick = setInterval(() => {
        try {
          if (!document.body.contains(ov)) { clearInterval(_tick); return; }
          if (editing || !bgT2CrossBetsFor(t, day).some(b => b.byUid === meUid && Number(b.setterUntil) > 0 && !inBet(b))) return;
          q('t2xb-list').innerHTML = renderList(); wireRemove();
        } catch (e) {}
      }, 20000);
    } catch (e) {}
""", "tick"),
 ("""  .bg-xb-bet.editing {""",
  """  .bg-xb-setter { display: block; font-size: 13px; font-weight: 600; color: var(--bg-brand, var(--accent)); white-space: normal; }
  .bg-xb-bet.editing {""", "css"),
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
