#!/usr/bin/env python3
"""v2182 Tyler decision Q2 (games2): Group Nassau (3+ players) -- setup option "Ties: Push | Carry", default Push.
Push = a side tied for low pays nobody. Carry = a tied front carries to the back, a tied back to the overall, a tied
overall is a push. The engine already had this switch (v2061 `carry`, labelled "Carry overs"); on a group Nassau it now
reads "Ties" with Push / Carry, the group note and the "?" help no longer say "ties carry" when the game pushes, and a
group Nassau saved before v2061 (no `carry` key, so it carried) reopens on Carry, so an edit + re-save keeps its totals.
Usage: python3 01_q2_nassau_ties_push_carry.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 # 1) the setup card: "Ties" with Push / Carry on a group Nassau (2-player keeps Carry overs Off / On)
 ("""        <label>Carry overs</label>
        <select class="nassau-carry" data-idx="${idx}">
          <option value="off" ${inst.carry === true ? '' : 'selected'}>Off — a tied side is a wash</option>
          <option value="on" ${inst.carry === true ? 'selected' : ''}>On — a tied side carries to the next</option>
        </select>""",
  """        <label>${isGroupMode ? 'Ties' : 'Carry overs'}</label>${/* v2182 Tyler decision Q2: a group Nassau says Ties: Push | Carry */ ''}
        <select class="nassau-carry" data-idx="${idx}">
          <option value="off" ${inst.carry === true ? '' : 'selected'}>${isGroupMode ? 'Push — a tied side pays nobody' : 'Off — a tied side is a wash'}</option>
          <option value="on" ${inst.carry === true ? 'selected' : ''}>${isGroupMode ? 'Carry — front to back, back to overall (a tied overall is a push)' : 'On — a tied side carries to the next'}</option>
        </select>"""),
 # 2) the group note said "Ties carry to the next segment." even on Push
 ("every other player gives up u/side. Ties carry to the next segment.</div>`",
  "every other player gives up u/side. ${inst.carry === true ? 'A tie for low carries to the next side (a tied overall is a push).' : 'A tie for low is a push \\u2014 nobody pays that side.'}</div>`   /* v2182 Tyler decision Q2 */"),
 # 3) the "?" help
 ("With 3+ players it becomes group stroke: lowest net wins each segment and takes u/side from every other player. Ties carry to the next segment.'",
  "With 3+ players it becomes group stroke: lowest net wins each segment and takes u/side from every other player. Ties: Push (the default) means a side tied for low pays nobody; Carry means a tied front carries to the back, a tied back carries to the overall, and a tied overall is a push.'   // v2182 Tyler decision Q2"),
 # 4) reopening a saved Nassau: a pre-v2061 group game (no carry key) carried -- keep that on an edit
 ("""        carry: inst.carry === true,   // v2061: carry overs, off unless switched on
        birdiePay: inst.birdiePay || 0,
        eaglePay: inst.eaglePay || 0,
        hioPay: inst.hioPay || 0,
        savedAt: inst.savedAt || undefined,""",
  """        carry: (inst.carry != null) ? inst.carry === true : _bgNassauCarry(inst, (Array.isArray(inst.participants) && inst.participants.length) ? inst.participants.length : pair.length),   // v2182 Tyler decision Q2: a game saved before the switch keeps the rule it was played under (3+ carried), so re-saving keeps its totals
        birdiePay: inst.birdiePay || 0,
        eaglePay: inst.eaglePay || 0,
        hioPay: inst.hioPay || 0,
        savedAt: inst.savedAt || undefined,"""),
 # 5) changing Ties repaints the card so the group note follows the choice
 ("  wireField('nassau-carry', 'carry', el => el.value === 'on');   // v2061\n",
  "  container.querySelectorAll('.nassau-carry').forEach(el => { el.onchange = () => { const idx = parseInt(el.dataset.idx); if (state.nassauInstances[idx]) state.nassauInstances[idx].carry = (el.value === 'on'); renderNassauInstances(); }; });   // v2061; v2182 Tyler decision Q2: repaint so the note follows Ties\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
