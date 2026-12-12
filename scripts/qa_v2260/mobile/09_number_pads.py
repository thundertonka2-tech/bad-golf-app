#!/usr/bin/env python3
"""v2260 mobile 09 -- number boxes that opened the phone's full keyboard (letters row + tiny numbers) now open the big
number pad: the Banker value box on the score screen, the stake boxes in round setup (Skins / Quota / Nassau / Match /
Banker default) and Enter a past round (total score, slope, course rating). Only the keyboard hint changes
(inputmode); what gets typed, saved and paid out is untouched. Halves are allowed where the box already allowed them."""
from _common import run
E = []
for old, mode, name in [
  ('<input type="number" id="past-total"', 'numeric', 'past round total'),
  ('<input type="number" id="past-slope"', 'numeric', 'past round slope'),
  ('<input type="number" id="past-rating"', 'decimal', 'past round rating'),
  ('<input type="number" id="skin-value"', 'decimal', 'skins stake'),
  ('<input type="number" id="quota-value"', 'decimal', 'quota stake'),
  ('<input type="number" id="banker-default-bet"', 'decimal', 'banker default value'),
  ('<input type="number" class="banker-pbet-input"', 'decimal', 'banker value on the score screen'),
  ('<input type="number" class="nassau-value"', 'decimal', 'nassau stake'),
  ('<input type="number" class="match-value-all"', 'decimal', 'match stake (all)'),
  ('<input type="number" class="match-value" data-idx', 'decimal', 'match stake'),
]:
    E.append((old, old.replace('<input type="number"', '<input type="number" inputmode="%s"' % mode), name))
run(E)
