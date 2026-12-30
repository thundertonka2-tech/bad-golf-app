#!/usr/bin/env python3
"""v2478, part 3 (Tyler 12/30, question 8). On the public event page a player who turned off "Show me on public event pages" counts in the tourney's prize pools as "Private player", so
everybody else's units are what the app says. He is still off the scorecards and the player list. Needs supabase/v2478_event_page_hidden_in_pools.sql for the tourney's own pools (without it the page is as before). Safe to run twice."""
R = [
 ("try { models = t2EventMatchModels(t, raw) || []; } catch (e) {}\n    let pay = null;",
  "try { models = t2EventMatchModels(t, raw) || []; } catch (e) {}\n    /* v2478 (Tyler 12/30): from here on a hidden player is seated as \"Private player\": the pools count him, like in the app. The card and the match list above leave him off. */\n    const seated = _bgEvpPrivRows(raw), _S = window._bgEvpPre;\n    if (seated !== raw && _S) { const more = {}; seated.forEach(r => ((r.data || {}).privatePlayers || []).forEach(p => { if (p && p.name && !more[p.name]) more[p.name] = { id: 'private:' + p.name, tournament_id: S.tid, display_name: p.name, team: p.team || null, handicap: p.rawHcp != null ? p.rawHcp : p.hcp, private: true }; }));\n      window._bgEvpPre = Object.assign({}, _S, { rows: seated, players: _S.players.concat(Object.values(more)) }); try { _t2TeamMapCache = { id: '', at: 0, map: null }; } catch (e) {} }\n    let pay = null;"),
 ("_bgPotTableHtml(bgPotRowsForEvent(t, raw), 'Event prize pools \u2014 who won what')", "_bgPotTableHtml(bgPotRowsForEvent(t, seated), 'Event prize pools \u2014 who won what')"),
 ("early: early, raw: _bgEvpPrivRows(raw), unitsTiles", "early: early, raw: seated, unitsTiles"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'const seated = _bgEvpPrivRows(raw)' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:120], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
