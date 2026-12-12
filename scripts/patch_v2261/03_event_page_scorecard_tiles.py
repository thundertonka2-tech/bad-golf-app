#!/usr/bin/env python3
"""v2261 (Tyler 12/12): "This page looks good but we need the new tiled scorecards here with the option to go back to
standard just like everything else."  The event page's Scorecard tab (the page the texted link opens) draws the same
player tiles as the Event Leaderboard's Full scorecard (bgEvScTiles), with the Standard switch on the heading."""
import sys
EDITS = [
("""    return { card: card, models: models, pay: pay, pools: pools, early: early };""",
"""    return { card: card, models: models, pay: pay, pools: pools, early: early, raw: raw };   // v2261: raw -> the Scorecard tab's tiles""", "calc keeps the rounds"),
("""      h += C.card ? ('<div class="evp-card evp-sc" style="padding:8px">' + C.card + '</div>') : '<p class="help-text" style="padding:20px 0;text-align:center">No scores yet. Check back once play starts.</p>';""",
"""      h += C.card ? ('<div class="evp-card evp-sc bg-evsc" style="padding:8px"><h3 class="bg-sec" id="rb-sc-head" style="margin:2px 4px 8px">Scorecard</h3><div class="bg-evsc-body">' + C.card + '</div></div>') : '<p class="help-text" style="padding:20px 0;text-align:center">No scores yet. Check back once play starts.</p>';   // v2261: tiles + Standard (bgEvScTiles below)""", "card tab wrapper"),
("""  const _sy = S.el.scrollTop; S.el.innerHTML = h; try { S.el.scrollTop = _sy; } catch (e) {}""",
"""  const _sy = S.el.scrollTop; S.el.innerHTML = h;
  try { if (S.tab === 'card' && S.calc && S.calc.raw && S.el.querySelector('.bg-evsc')) { const _w = S.el.querySelector('.evp-wrap') || S.el; bgEvScTiles(_w, S.calc.raw); } } catch (e) {}   // v2261
  try { S.el.scrollTop = _sy; } catch (e) {}""", "paint tiles"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
