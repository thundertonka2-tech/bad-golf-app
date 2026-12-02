#!/usr/bin/env python3
# v2151 (Tyler 12/02: "when leagues open ... the page should open them with them be collapsed"): every league
# starts as its one-line tile. Tap one to open it; it stays open while you are on the page (Details, Board,
# a week and back), and the page starts collapsed again the next time you come to it from another tab.
import sys
EDITS = [
 ("      return !_isDone(x) || !!window._lgExpanded[x.id];              /* v1434: finished folds itself */",
  "      return !!window._lgExpanded[x.id];   /* v2151 (Tyler 12/02): every league opens collapsed; a tap opens it */"),
 ("  try { if (name === 'league' && !bgCanSeeLeague()) name = 'home'; } catch (e) {}   // v1488\n",
  "  try { if (name === 'league' && !bgCanSeeLeague()) name = 'home'; } catch (e) {}   // v1488\n"
  "  /* v2151: arriving on Leagues from another tab starts every card collapsed again */\n"
  "  let _bgLgFresh = false; try { const _pl = document.getElementById('panel-league'); _bgLgFresh = name === 'league' && !!_pl && !_pl.classList.contains('active'); } catch (e) {}\n"),
 ("  if (name === 'league') { try { renderLeague(); }",
  "  if (name === 'league') { if (_bgLgFresh) { try { window._lgExpanded = {}; } catch (e) {} } try { renderLeague(); }"),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw in EDITS:
        assert s.count(o) == 1, (p, o[:50], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2150-->', '<!--BGVER=v2026.11.2151-->').replace("const BG_BUILD = 'v2026.11.2150';", "const BG_BUILD = 'v2026.11.2151';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
