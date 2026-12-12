#!/usr/bin/env python3
"""v2260 mobile 01 -- New round > Players: the tee picker was 15px text. iPhones zoom the whole page in when a
field under 16px gets focus, and the page stays zoomed (looks broken, sideways drag appears). 16px = no zoom."""
from _common import run
run([
 ('height: 44px; font-size: 15px !important; font-weight: 700; padding: 0 34px 0 12px !important;',
  'height: 44px; font-size: 16px !important; font-weight: 700; padding: 0 34px 0 12px !important;',
  'tee picker 15px -> 16px'),
])
