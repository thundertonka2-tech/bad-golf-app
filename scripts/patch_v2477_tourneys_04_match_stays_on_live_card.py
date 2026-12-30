#!/usr/bin/env python3
"""v2477 tourneys 04. Two-team tourney: a day whose Match type was picked and that also has a side game (Closest to the Pin...). Changing the day's games, moving a player to another group or adding a late player while a group was playing rebuilt
that group's games from the side games alone, so the day's match (Scramble, Best ball, Ryder Cup...) was gone from the card and its point with it. The match now stays, with the players who are in the group.
A day's Stroke pool is also marked as the whole field's on that rebuild, as it is at the start."""
R = [("          g.games = remapped;\n          g.t2 = g.t2 || {}; g.t2.dayGameKeys = Object.keys(remapped || {});",
"""          if (remapped.stroke) remapped.stroke.fieldOnly = true;   // v2477: as t2LaunchDayRounds
          try {   // v2477: the day's match (Match type) is not in the day's games -- it stays on the card
            const _fk = _T2_FMT_GAMES[String(g.t2.format || '').toLowerCase()] || [];
            if (_fk.length && bgT2MatchTypePicked(t, dayNumber) && !_fk.some(k => remapped[k] && !(k === 'shamble' && remapped[k].teamMode === '4man'))) _fk.forEach(k => {
              const c = g.games && g.games[k]; if (!c || typeof c !== 'object') return; const c2 = JSON.parse(JSON.stringify(c));
              if (Array.isArray(c2.teamA) && Array.isArray(c2.teamB) && Aids.length && Bids.length) { const flip = c2.teamAKey && c2.teamAKey === _kB; c2.teamA = (flip ? Bids : Aids).slice(); c2.teamB = (flip ? Aids : Bids).slice(); }
              if (k === 'stableford') { c2.participants = gp.map(p => p.id); c2.participantNames = gp.map(p => p.name); }
              remapped[k] = c2;
            });
          } catch (e) {}
          g.games = remapped;
          g.t2 = g.t2 || {}; g.t2.dayGameKeys = Object.keys(remapped || {});""")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if "the day's match (Match type) is not in the day's games" in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
