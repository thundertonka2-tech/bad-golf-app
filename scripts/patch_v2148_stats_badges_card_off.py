#!/usr/bin/env python3
# v2148 (Tyler 12/02): "lets get rid of this from the stats tab" -- the Bad Golf Badges card on Stats.
# Retired at the renderer, the way v1694 took it off Home: every caller still calls bgRenderBadgesCard
# and gets a hidden card back. The Badges tab, pop-ups and nav count are untouched.
import sys
OLD = "  if (where !== 'stats') { try { el.style.display = 'none'; el.innerHTML = ''; } catch (e) {} return; }\n"
NEW = ("  /* v2148 (Tyler 12/02: \"lets get rid of this from the stats tab\"): the Stats card is retired the same way --\n"
       "     hidden for every caller. The Badges tab (More) is where badges live now. */\n"
       "  { try { el.style.display = 'none'; el.innerHTML = ''; } catch (e) {} return; }\n")
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    assert s.count(OLD) == 1, (p, s.count(OLD))
    s = s.replace(OLD, NEW)
    s = s.replace('<!--BGVER=v2026.11.2147-->', '<!--BGVER=v2026.11.2148-->').replace("const BG_BUILD = 'v2026.11.2147';", "const BG_BUILD = 'v2026.11.2148';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
