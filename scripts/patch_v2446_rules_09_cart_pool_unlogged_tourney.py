#!/usr/bin/env python3
"""v2446 (rules) -- patch 09: a cart's OWN unlogged pool in a tourney also reads "Nobody logged -- no units" when the cart finishes.

Tyler, 12/28 2:28 PM (answer 3 to the v2446 rules questions). Patch 05 left every tourney round on the old wording, because a
cart finishing does not mean the field has. A pool that belongs to the cart alone is closed when the cart is:
  * a pool in "Your group's games" (groupGames), or
  * a pool on the cart's card that is not one of the day's field games (not fieldOnly, not in t2.dayGameKeys; Long Drive in a
    tourney is always the field's).
The field's own pools are unchanged: the field Closest to the Pin hole still changes only once every group is in, and a field
pool keeps "No units yet" while groups are out. Ordinary rounds are as patch 05 left them. Wording only; no units move.
Applies on top of patches 01-08 (it edits lines patch 05 wrote). No new wording.
Usage: python3 scripts/patch_v2446_rules_09_cart_pool_unlogged_tourney.py   (from the repo root)
"""
EDITS = [
 ("function bgLoggingOver(g) { try { return !!(g && g.finishedAt) && !(g.t2 && g.t2.tournamentId); } catch (e) { return false; } }\n",
  "function bgLoggingOver(g) { try { return !!(g && g.finishedAt) && !(g.t2 && g.t2.tournamentId); } catch (e) { return false; } }\n"
  "/* v2446 (Tyler 12/28, answer 3): the same for one pool `k`. In a tourney a pool that is the cart's own (\"Your group's games\", or on the card and not one of\n"
  "   the day's field games) is closed when the cart finishes; the field's pools wait for the field. */\n"
  "function bgPoolLoggingOver(g, k, grp) {\n"
  "  try {\n"
  "    if (!g || !g.finishedAt) return false;\n"
  "    if (!(g.t2 && g.t2.tournamentId)) return true;\n"
  "    if (grp) return true;\n"
  "    const cfg = (g.games || {})[k]; if (!cfg || typeof cfg !== 'object' || cfg.fieldOnly || k === 'longDrive') return false;\n"
  "    return !(Array.isArray(g.t2.dayGameKeys) && g.t2.dayGameKeys.indexOf(k) >= 0);\n"
  "  } catch (e) { return false; }\n"
  "}\n",
  "helper"),
 ("      if (!live && bgLoggingOver(g) && (k === 'longDrive' || k === 'longPutt' || k === 'ctp')) {",
  "      if (!live && (k === 'longDrive' || k === 'longPutt' || k === 'ctp') && bgPoolLoggingOver(g, k, grp)) {",
  "pool tile"),
 ("((r.fin != null ? r.fin : bgLoggingOver(g)) ? 'Nobody logged \u2014 no units' : 'Not logged yet')",
  "((r.fin != null ? r.fin : bgPoolLoggingOver(g, 'ctp', false)) ? 'Nobody logged \u2014 no units' : 'Not logged yet')",
  "ctp hole on the tile"),
 ("      else if (bgLoggingOver(g)) div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\"",
  "      else if (bgPoolLoggingOver(g, 'ctp', false)) div.innerHTML += `<div class=\"sub\" data-ctp=\"${_cj}\"",
  "ctp hole on the Standard list"),
]
MARK = "function bgPoolLoggingOver(g, k, grp) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
