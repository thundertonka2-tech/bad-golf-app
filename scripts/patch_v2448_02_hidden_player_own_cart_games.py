#!/usr/bin/env python3
"""v2448 02 (Tyler 12/28) -- the public event page: a hidden player's match in his own cart counts, with his name hidden ("Private player"),
like his cross games since v2446. He is seated only on the copy a cart's own games are settled on; still on no card, list or field pool.
Server half: supabase/v2448_event_page_hidden_own_cart_games.sql.  Run from the repo root; both html files; safe to run twice."""
EDITS = [
 ("function t2ComputeCrossGroupMatches(t, rows) {\n",
  "// v2448: one round (not a row), seated the same way: for the games a cart settles among itself. A round without the list comes back as it is.\n"
  "function _bgEvpPrivRound(g) { try { return (g && Array.isArray(g.privatePlayers) && g.privatePlayers.length) ? _bgEvpPrivRows([{ data: g }])[0].data : g; } catch (e) { return g; } }\n"
  "function t2ComputeCrossGroupMatches(t, rows) {\n", 'seat one round'),
 ("        const c = JSON.parse(JSON.stringify(g));\n        if (own) {",
  "        const c = JSON.parse(JSON.stringify(_bgEvpPrivRound(g)));   // v2448: public page -- a hidden player's cart games count, under his alias\n        if (own) {", 'cart games in the event totals'),
 ("      const map = {}; (g.players || []).forEach(p => { if (p && p.name) map[p.id] = canonOf[nm(p.name)]; });\n      const combined = {}, byGame = [];",
  "      const map = {}; (_bgEvpPrivRound(g).players || []).forEach(p => { if (p && p.name) map[p.id] = canonOf[nm(p.name)]; });   // v2448\n      const combined = {}, byGame = [];", 'who is who in them'),
 ("    if (allIds.length < 2) return null;\n    const base = rounds.find(g => Array.isArray(g.pars)) || rounds[0];",
  "    if (allIds.length < 2) return null;\n"
  "    // v2448: public page -- a hidden player gets an id for his cart's own games only: he is not in allIds, so in no field pool\n"
  "    rounds.forEach(g => { const s = _bgEvpPrivRound(g); if (s === g) return; s.players.forEach(p => { const k = p && p.name ? nm(p.name) : ''; if (!k || canonOf[k]) return; const id = 'tw_private_' + Object.keys(canonPlayer).length; canonOf[k] = id; canonPlayer[id] = { id, name: p.name, firstName: p.name, lastName: '', hcp: p.hcp, rawHcp: p.rawHcp, baseHcp: p.baseHcp, playsGross: p.playsGross, teeLabel: p.teeLabel }; }); });\n"
  "    const base = rounds.find(g => Array.isArray(g.pars)) || rounds[0];", 'his id in the event totals'),
 ("        const map = {}; (g.players || []).forEach(p => { if (p && p.name) map[p.id] = canonOf[nm(p.name)]; });\n        const gpl = (g.players || []).map(",
  "        const _seat = _bgEvpPrivRound(g).players || [], map = {}; _seat.forEach(p => { if (p && p.name) map[p.id] = canonOf[nm(p.name)]; });   // v2448\n        const gpl = _seat.map(", 'who plays the cart games'),
 ("          try { pools += _bgPotTableHtml(bgPotRowsForRound(g), head) || ''; } catch (e) {}",
  "          try { pools += _bgPotTableHtml(bgPotRowsForRound(_bgEvpPrivRound(g)), head) || ''; } catch (e) {}   // v2448", 'who won what'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in s: done += 1; continue
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    if done == len(EDITS): print('already applied:', f); continue
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
