#!/usr/bin/env python3
"""v2471, part 2: seen on the AZ 2028 test tourney (scores like 17 1/2): on a phone the tourney card's cup bar ran the team names and scores into each other. On a phone each team is now stacked: logo, name, score.
Also: a match opened from the leaderboard says its team names, not Team A / Team B; seven bubbles fit a 320 px day tile. Safe to run twice."""
R = [
 ("  @media (max-width:420px){.bg-t2x-cbt{gap:8px}.bg-t2x-cbl{width:52px;height:52px}.bg-t2x-cbn{font-size:13.5px}.bg-t2x-cbt b{font-size:34px}}\n  @media (max-width:350px){.bg-t2x-cbt{gap:6px}.bg-t2x-cbl{width:40px;height:40px}.bg-t2x-cbn{font-size:12.5px}.bg-t2x-cbt b{font-size:30px}}\n",
  "  @media (max-width:480px){.bg-t2x-cbt,.bg-t2x-cbt.is-b{flex-direction:column;justify-content:flex-start;align-items:flex-start;gap:6px}.bg-t2x-cbt.is-b{flex-direction:column-reverse;justify-content:flex-end;align-items:flex-end}.bg-t2x-cbl{width:60px;height:60px}.bg-t2x-cbn{font-size:14px}.bg-t2x-cbt.is-b .bg-t2x-cbn{align-items:flex-end}.bg-t2x-cbn > span[data-noi18n]{overflow-wrap:break-word}.bg-t2x-cbt b{font-size:34px;white-space:nowrap}}   /* v2471: stacked, so a half point never runs into the logo */\n  @media (max-width:350px){.bg-t2x-dm .bg-t2x-gav .bg-ss-av{width:22px !important;height:22px !important}}\n"),
 ("_t2Current.id === g.t2.tournamentId ? _t2Current : null) || { team_a_name: '', team_b_name: '', settings: {} };\n    const nm = k => { try { return (window._bgCupNmFn",
  "_t2Current.id === g.t2.tournamentId ? _t2Current : null) || ((window._bgCupDays || {})[String((g.t2 && g.t2.tournamentId) || '')] || {}).t || { team_a_name: '', team_b_name: '', settings: {} };\n    const nm = k => { try { return (window._bgCupNmFn"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'a half point never runs into the logo' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:80], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
