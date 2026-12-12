#!/usr/bin/env python3
"""v2260 mobile 07 -- GPS with the phone turned sideways: the left-hand game bubbles (Who's closest?, match chips, units)
stacked up from the bottom and covered the Wind / temperature / Radar box, which could then not be read or tapped.
On a short, wide screen the bubbles now sit just to the right of the Wind box. Also the "Turn on location for GPS" card
was taller than a sideways screen with its top cut off; it now scrolls inside itself. Upright phones are unchanged."""
from _common import run, css
BLOCK = '''/* v2260 mobile QA: GPS on a short, wide screen (phone turned sideways) */
@media (orientation: landscape) and (max-height: 500px) {
  #gps-overlay #gps-moneymatch { left: 82px; max-width: min(38vw, 300px); }
}
#gps-denied-panel > div { max-height: 100%; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
@media (max-height: 500px) { #gps-denied-panel { padding: 10px 24px !important; } }
'''
old, new = css(BLOCK)
run([(old, new, 'css anchor (gps sideways)')])
