#!/usr/bin/env python3
"""v2477 checker 02. tourneys_04 keeps the day's match on a card already in play, with the group's players as they are now. After a late player joined (3 against 2) every two-man match type stopped counting:
those games need two a side, so the match stayed on the card and never gave its point. With uneven sides the two pairs that were playing now go on with their match; even sides are filled in as before. Safe to run twice."""
R = [("if (Array.isArray(c2.teamA) && Array.isArray(c2.teamB) && Aids.length && Bids.length) { const flip", "if (Array.isArray(c2.teamA) && Array.isArray(c2.teamB) && Aids.length && (Aids.length === Bids.length || (Bids.length && !(c2.teamA.length && c2.teamA.length === c2.teamB.length)))) { /* v2477: uneven = the pairs in play go on */ const flip"),
 ("              if (k === 'stableford') { c2.participants = gp.map(p => p.id);", "              if (k === 'vegas') { const q = (c2.teamA || []).concat(c2.teamB || []); if (q.length) { c2.participants = q; c2.participantNames = q.map(id => (gp.find(p => p.id === id) || {}).name).filter(Boolean); } }   // v2477: Vegas counts its four\n              if (k === 'stableford') { c2.participants = gp.map(p => p.id);")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'uneven = the pairs in play go on' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
