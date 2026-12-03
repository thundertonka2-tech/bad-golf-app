#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 06.
v983 / v2009 made every engine that bails (uneven teams after a player was removed, a 4-player game with 3 left, a Nassau whose
player is gone) push a "<Game> -- game dropped (<why>)" row into byGame "so the breakdown says the game was dropped and why,
instead of showing nothing at all". Since the tile Board (v2103+) nothing reads those rows: every tile builder skips
b.dropped, so Vegas / Team match / Ryder Cup / Scramble / Team low ball / Combo / Shamble / Nassau just vanished from the
Board and the Score screen again (measured: 4-player round, one player removed -> no tile, no word).
Fix: a dropped game with no tile of its own gets one small tile -- the game's name, "Dropped" and the reason. No units.
Also: 6's and Dynamic Vegas returned null with no "dropped" row when they lost a player (Vegas has always said so) -- they
now record the same row, so they get the same tile.
Usage: python3 06_dropped_game_keeps_a_tile.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("    by.forEach(b => { if (!b || b.dropped) return; push(String(b.key).replace(/^grp:/, ''), !!b.group, b.money); });\n",
  "    by.forEach(b => { if (!b || b.dropped) return; push(String(b.key).replace(/^grp:/, ''), !!b.group, b.money); });\n"
  "    // v2179 overnight QA: a game the engine DROPPED (uneven teams after a removal, ...) keeps a tile saying so -- v983/v2009's \"never vanish\"\n"
  "    try {\n"
  "      by.forEach(b => {\n"
  "        if (!b || !b.dropped) return;\n"
  "        const parts = String(b.label || b.key).split(' \\u2014 game dropped ('); const bk0 = String(b.key).replace(/^grp:/, ''); const nm = ({ teamMatch: 'Team match', teamLowball: 'Team low ball', matchPlay: 'Match play', dvegas: 'Dynamic Vegas', sixes: \"6's\" })[bk0] || parts[0].replace(/ \\(your group\\)$/, ''); const why = parts[1] ? parts[1].replace(/\\)( \\(your group\\))?$/, '') : '';\n"
  "        const id = (b.group ? 'grp:' : '') + nm.toLowerCase(); if (have[id] || done[id]) return; done[id] = 1;\n"
  "        const bk = String(b.key).replace(/^grp:/, '');\n"
  "        out.push({ key: (b.group ? 'grp:' : '') + 'd-' + bk.toLowerCase(), ci: -1, icon: (typeof bgGameIcon === 'function' ? bgGameIcon(bk === 'matchPlay' ? 'match' : bk) : '') || '\\u26f3', name: nm, terms: '', grp: !!b.group, pill: TT('Dropped'),\n"
  "          rows: [{ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('This game was dropped') + (why ? ' \\u2014 ' + why : '') + '. ' + TT('No units move.')) + '</span>' }] });\n"
  "      });\n"
  "    } catch (e) {}\n"),
 ("  const cfg = g.games.dvegas;\n  const participants = getParticipants(g, cfg);\n  if (participants.length !== 4) return null;\n",
  "  const cfg = g.games.dvegas;\n  const participants = getParticipants(g, cfg);\n  if (participants.length !== 4) { if (participants.length) _bgDropBet('dvegas', 'Dynamic Vegas needs exactly 4 players'); return null; }   // v2179 overnight QA: never vanish (same as Vegas)\n"),
 ("  const cfg = g.games.sixes;\n  const participants = getParticipants(g, cfg);\n  if (participants.length !== 4) return null;\n",
  "  const cfg = g.games.sixes;\n  const participants = getParticipants(g, cfg);\n  if (participants.length !== 4) { if (participants.length) _bgDropBet('sixes', \"6's needs exactly 4 players\"); return null; }   // v2179 overnight QA: never vanish (same as Vegas)\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
