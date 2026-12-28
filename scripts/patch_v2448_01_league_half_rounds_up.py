#!/usr/bin/env python3
"""v2448 01 (Tyler 12/28) -- league balances follow "a half rounds up" like rounds do (v2446).
 - the week and season blocks on League > Units settle an exact half the round's way
 - "Where everyone stands" prints the whole figure the server settled each member at, so it always agrees with who gives who what
Server half: supabase/v2448_league_half_rounds_up.sql.   Run from the repo root; patches both html files; safe to run twice."""
EDITS = [
 ("      const W = bgNetsWhole(byKey, ks.map(function (k) { return { id: k }; }));\n",
  "      const W = bgNetsWhole(byKey, ks.map(function (k) { return { id: k }; }), true);   // v2448: a half rounds up in leagues too\n", 'week / season blocks'),
 ("        try { W = bgNetsWhole(Object.fromEntries(members.map(function (m) { return [m.member_id, Number(m.net) || 0]; })), members.map(function (m) { return { id: m.member_id }; })); } catch (e) { W = null; }\n",
  "        try { W = bgNetsWhole(Object.fromEntries(members.map(function (m) { return [m.member_id, Number(m.net) || 0]; })), members.map(function (m) { return { id: m.member_id }; }), true); } catch (e) { W = null; }\n"
  "        /* v2448: the server settles these same balances (and what the league holds) for the list of who gives who what: print its whole figures */\n"
  "        try { (Array.isArray(st.members) ? st.members : []).forEach(function (x) { if (x && x.member_id && typeof x.whole === 'number' && isFinite(x.whole)) { W = W || {}; W[x.member_id] = x.whole; } }); } catch (e) {}\n", 'where everyone stands'),
 ("""   money map / the players list that computeAllGameMoney and t2ComputeCombinedPayouts mark. A round settled before v2446 (bgRuleOld), and a
   set nobody marked (league season balances, which the server rounds too), keep the rule before v2446. */""",
  """   money map / the players list that computeAllGameMoney and t2ComputeCombinedPayouts mark. A round settled before v2446 (bgRuleOld), and a
   set nobody marked, keep the rule before v2446. v2448: league balances pass `true` (the server's league_money_settle does the same). */""", 'note'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in s: done += 1; continue
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    if done == len(EDITS): print('already applied:', f); continue
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
