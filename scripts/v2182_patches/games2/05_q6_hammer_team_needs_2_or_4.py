#!/usr/bin/env python3
"""v2182 Tyler decision Q6 (games2): Hammer only offers "Team (2v2)" when the card has 2 or 4 players. With 3, 5, 6...
the option is hidden, and if it was picked the Format falls back to Individual (if only the count moved it -- e.g. adding
players one by one passes 3 -- it goes back to Team when the count is 2 or 4 again; a player's own tap is never undone). Runs every time the setup's player count
is re-read (updateGameVisibilityForPlayerCount) and after a saved Hammer is reopened. Event Configure Day keeps its
per-cart rule (not touched). The v2179 save-time message stays as a backstop.
Usage: python3 05_q6_hammer_team_needs_2_or_4.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 # 1) the helper + call at the end of the player-count gate
 ("""  try { updateNaturalBoostVisibility(); } catch (e) {}
  try { enforceFormatExclusivity(); } catch (e) {}   // v1539: a player-count change can untick a format
}
""",
  """  try { updateNaturalBoostVisibility(); } catch (e) {}
  try { enforceFormatExclusivity(); } catch (e) {}   // v1539: a player-count change can untick a format
  try { bgHammerModeSync(); } catch (e) {}   // v2182 Tyler decision Q6
}
// v2182 Tyler decision Q6: Hammer "Team (2v2)" only with 2 or 4 players -- hidden otherwise, and a picked Team falls
// back to Individual. A count under 2 is the roster mid-rebuild (v1033), so it changes nothing.
function bgHammerModeSync() {
  try {
    if (state && state._t2DayConfig) return;
    const tm = document.getElementById('hammer-mode-team'), ind = document.getElementById('hammer-mode-individual');
    if (!tm || !ind) return;
    const n = (typeof getCurrentSetupPlayers === 'function') ? (getCurrentSetupPlayers() || []).length : 0;
    if (n < 2) return;
    const ok = (n === 2 || n === 4);
    const lab = tm.closest('label');
    if (lab) lab.style.display = ok ? '' : 'none';
    tm.disabled = !ok;
    if (!tm.dataset.bgHmWired) {   // a tap on either choice is the player's own pick: no automatic switch back
      tm.dataset.bgHmWired = '1';
      [tm, ind].forEach(r => r.addEventListener('change', function () { try { delete tm.dataset.bgHmAuto; } catch (e) {} }));
    }
    if (!ok && tm.checked) { tm.checked = false; ind.checked = true; tm.dataset.bgHmAuto = '1'; }
    // the count fits again and only the count had moved it off Team (adding players one by one passes 3): back to Team
    else if (ok && ind.checked && tm.dataset.bgHmAuto === '1') { ind.checked = false; tm.checked = true; delete tm.dataset.bgHmAuto; }
  } catch (e) {}
}
"""),
 # 2) reopening a saved Hammer re-applies the rule
 ("""    if ($('hammer-mode-individual')) $('hammer-mode-individual').checked = (_hmMode === 'individual');
""",
  """    if ($('hammer-mode-individual')) $('hammer-mode-individual').checked = (_hmMode === 'individual');
    try { if ($('hammer-mode-team')) delete $('hammer-mode-team').dataset.bgHmAuto; bgHammerModeSync(); } catch (e) {}   // v2182 Tyler decision Q6: the saved mode is the group's pick
"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
