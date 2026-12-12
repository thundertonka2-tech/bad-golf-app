#!/usr/bin/env python3
# v2263 crossbets SET 1 / patch 03 -- the scheduled tourney's details card (bgOpenT2Details, v2260).
#   The card listed cross bets one of my group is in, and only the organizer had a button ("Edit group games").
#   Now every signed-in player who is in a group that day (and the organizer) gets a "Cross bets" button under the
#   Cross bets list. It opens the one Cross bets screen; after Save or Done the card comes back with the list re-drawn.
#   The list also shows a bet I set between two other groups, so a save is always visible.
# Shared function changed: _bgT2DetGames (one anchor: the line that prints the Cross bets list). bgOpenT2Details itself
# is not touched.
# Usage: python3 03_details_card_cross_bets_button.py golf-app.html [www/index.html ...]
import sys

EDITS = [
 ("""      if (!b.names.some(n => mine.has(normalizeNameSegment(String(n || ''))))) return;
      let ic = ''; try { ic = (typeof bgGameIconTagged === 'function') ? bgGameIconTagged(b.kind, 28) : ''; } catch (e) { ic = ''; }""",
  """      if (!b.names.some(n => mine.has(normalizeNameSegment(String(n || '')))) && !(_xbMe && b.byUid === _xbMe)) return;   // v2263: + a bet I set
      let ic = ''; try { ic = (typeof bgGameIconTagged === 'function') ? bgGameIconTagged(b.kind, 28) : ''; } catch (e) { ic = ''; }""", "mine-or-set-by-me"),
 ("""    const mine = new Set((groupNames || []).map(n => normalizeNameSegment(String(n || ''))));
    const KIND = {""",
  """    const mine = new Set((groupNames || []).map(n => normalizeNameSegment(String(n || ''))));
    const _xbMe = (typeof _authUser !== 'undefined' && _authUser && _authUser.id) || '';   // v2263
    const KIND = {""", "me"),
 ("""    if (rows) html += h('Cross bets') + '<div class="bg-rd-bets">' + rows + '</div>';
""",
  """    const _xbCan = !!_xbMe && (!!d.myGid || canRun) && String((ev && ev.status) || '').toLowerCase() !== 'complete';   // v2263 (Tyler 12/12): every player in the event
    if (rows || _xbCan) html += h('Cross bets') + (rows ? '<div class="bg-rd-bets">' + rows + '</div>' : '<div class="help-text bg-rd-xbnone">No cross bets with your group yet.</div>');
    if (_xbCan) html += '<button type="button" class="bg-btn bg-btn--ghost bg-btn--full bg-rd-xb">Cross bets</button>';
""", "button"),
 ("""  const eb = sec.querySelector('.bg-rd-editgrp');
  if (eb) eb.onclick = async () => {""",
  """  const xbb = sec.querySelector('.bg-rd-xb');   // v2263
  if (xbb) xbb.onclick = async () => {
    if (xbb.disabled) return; xbb.disabled = true;
    const ov = document.getElementById('bg-rd-ov');
    const back = () => { try { if (ov) ov.style.display = 'flex'; _bgT2DetGames(ev, d, groupNames, canRun); } catch (e) {} };
    try {
      if (ov) ov.style.display = 'none';
      await openT2CrossBetsEditor(ev, Number(d.dayNum) || 1, back, { from: 'details', closeOnSave: true });
      if (!document.getElementById('t2-xbets-ov')) back();   // it did not open (not signed in / not on the roster): the card stays
    } catch (e) { back(); try { showToast('Could not open Cross bets'); } catch (e2) {} }
    finally { try { xbb.disabled = false; } catch (e) {} }
  };
  const eb = sec.querySelector('.bg-rd-editgrp');
  if (eb) eb.onclick = async () => {""", "wire"),
 ("""  .bg-rd-editgrp{ margin-top:10px; }
""", """  .bg-rd-editgrp{ margin-top:10px; }
  .bg-rd-xb{ margin-top:10px; }
""", "css"),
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
