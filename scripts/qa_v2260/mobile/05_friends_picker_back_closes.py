#!/usr/bin/env python3
"""v2260 mobile 05 -- New round > Add players ("Bad Golf Users" picker): the phone's Back button (Android) / Escape did
nothing. The app's "close the top sheet" helper looked for a button that says Cancel, found the hidden Cancel of the
add-a-guest form and pressed that. The picker's own Done button is now marked as its close control."""
from _common import run
run([
 ('id="roster-done-top"', 'id="roster-done-top" data-esc-close', 'friends picker Done = close control'),
])
