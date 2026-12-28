#!/usr/bin/env python3
"""v2446 (rules) -- patch 06: the PUBLIC event page shows a hidden player's cross game with his NAME hidden, so his opponent's
public Units total includes it.

Tyler, 12/28. A player can switch off "Show me on public event pages". v2443 (server) then took any cross game he is in off the
public page altogether, so his opponent's public Units total was short by that game. Tyler did not keep that.

THE SERVER DECIDES WHAT THE PAGE IS SENT, so this needs a server change too (NOT applied by this patch; it waits for Tyler's OK):
    /home/claude/overnight/v2446_sql/v2446_event_page_hidden_cross_game.sql   (+ UNDO_...sql)
With it the page is sent the cross game with "Private player" in place of his name, and his round carries `privatePlayers`: just
what the game needs to be settled (his id on the card, handicap, tee) under that alias.

This patch is the app's half, and it copes with BOTH shapes:
  * today's server (v2443): the cross game is not sent -> nothing changes, nothing breaks;
  * the new server: the cross-game engine (t2ComputeCrossGroupMatches -- Units and the Matches tab both read it) also seats the
    round's `privatePlayers`, so the game settles and counts. Only that engine reads them: he is still on no card, no player
    list, no leaderboard, no pool. In the app itself (signed-in players) nothing changes at all: those rounds have no such list.
No new wording in the app ("Private player" is the name the server sends).
Usage: python3 scripts/patch_v2446_rules_06_hidden_player_cross_game_public_page.py   (from the repo root)
"""
EDITS = [
 ("function t2ComputeCrossGroupMatches(t, rows) {\n",
  "/* v2446 (Tyler 12/28): the public event page. A player with \"Show me on public event pages\" off is on no card there, but a cross game he is in\n"
  "   is shown with his name hidden (\"Private player\") so his opponent's Units count it. The server sends such a player in the round's\n"
  "   `privatePlayers` (id, handicap, tee, the alias -- never his name); the cross-game engine seats them, on a copy. Rounds without the list\n"
  "   (the app itself; a server that does not send it yet) come back untouched. */\n"
  "function _bgEvpPrivRows(rows) {\n"
  "  try {\n"
  "    const priv = g => (g && Array.isArray(g.players) && Array.isArray(g.privatePlayers)) ? g.privatePlayers.filter(p => p && p.id != null && p.name && !g.players.some(q => q && q.id === p.id)) : [];\n"
  "    if (!Array.isArray(rows) || !rows.some(row => priv(row && row.data ? row.data : row).length)) return rows;\n"
  "    return rows.map(row => { const g = row && row.data ? row.data : row, add = priv(g); if (!add.length) return row;\n"
  "      const g2 = Object.assign({}, g, { players: g.players.concat(add) }); return (row && row.data) ? Object.assign({}, row, { data: g2 }) : g2; });\n"
  "  } catch (e) { return rows; }\n"
  "}\n"
  "function t2ComputeCrossGroupMatches(t, rows) {\n"
  "  rows = _bgEvpPrivRows(rows);   // v2446\n",
  "cross engine seats private players"),
 ("      if (amt) combined[key] = (combined[key] || 0) + amt;\n    };\n",
  "      if (amt) combined[key] = (combined[key] || 0) + amt;\n    };\n"
  "    // v2446: a hidden player in a cross game on the public page is listed under the alias the server sent (\"Private player\"), whole, not cut to a first name\n"
  "    try { validRounds.forEach(row => { const g = row.data || row; (Array.isArray(g.privatePlayers) ? g.privatePlayers : []).forEach(p => { if (!p || !p.name || p.id == null) return; const k = fold(normalizeNameSegment(String(p.name))); if (k && !display[k]) display[k] = { name: String(p.name), first: String(p.name) }; }); }); } catch (e) {}\n",
  "units row keeps the whole alias"),
]
MARK = "function _bgEvpPrivRows(rows) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
