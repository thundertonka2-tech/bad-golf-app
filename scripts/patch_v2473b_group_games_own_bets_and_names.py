#!/usr/bin/env python3
"""v2473, part 2. Tyler 12/29: "The scramble is not the group game, that is the tournament game we are playing. The group game would be any individual bets they make in the groups." The tourney page's Group games list leaves out the day's own games (its format and what Configure Day turned on) and shows a group's own CTP / long putt, which it used to skip.
And "Team 11's is spelled wrong" (it said "Team 1levens"): a missing $ in the fallback name turned the capital into a 1, also in High & Low, Hot Potato and the GIR / Putts / Low Net pools. Fixed, and those games now have proper names. And "should just be Ryder Cup", not "Ryder Cup mix". Run after v2473. Safe to run twice."""
R = [
 ("  ['rydercup', 'Ryder Cup mix', ", "  ['rydercup', 'Ryder Cup', "),
 ("rydercup: 'Ryder Cup mix', singles:", "rydercup: 'Ryder Cup', singles:"),
 ("snake:'Snake', ryderCup:'Ryder Cup', scramble:'Scramble' };\n  return L[k] || String(k).replace(/([A-Z])/g, ' 1')", "snake:'Snake', ryderCup:'Ryder Cup', scramble:'Scramble', elevens:\"11's\", teamElevens:\"Team 11's\", highLow:'High & Low', hotPotato:'Hot Potato', potofgold:'Pot of Gold', girPool:'Most GIRs', puttsPool:'Fewest Putts', lowNetPool:'Low Net Pool' };\n  return L[k] || String(k).replace(/([A-Z])/g, ' $1')"),
 ("SKIP.has(k) || cfg.fieldOnly || cfg._t2field) return; items.push({ group: (g.t2", "(b === 'games' && (SKIP.has(k) || dayOwn(g).has(k))) || cfg.fieldOnly || cfg._t2field) return; items.push({ group: (g.t2"),
 ("const who = cfg => { let p = []; if (Array.isArray(cfg.participantNames) && cfg.participantNames.length) p", "const pairs = cfg => Array.isArray(cfg.instances) ? cfg.instances.map(i => (i && (i.participantNames || i.pair)) || []).filter(z => z.length === 2) : [];   // v2473: two Nassaus or matches in a group listed only the first pair\n    const who = cfg => { let p = []; if (Array.isArray(cfg.instances) && cfg.instances.length > 1) cfg.instances.forEach(i => { p = p.concat((i && (i.participantNames || i.pair)) || []); }); else if (Array.isArray(cfg.participantNames) && cfg.participantNames.length) p"),
 ("o.push(cfg.segments === 'fb' ? 'front & back' : 'front, back & overall'); return o.join(' · '); };", "o.push(cfg.segments === 'fb' ? 'front & back' : 'front, back & overall'); pairs(cfg).forEach(z => o.push(z.map(n => shortNameList(n)).join(' v '))); return o.join(' · '); };"),
 ("    const items = [];   // { group, day, k, cfg }\n", "    const items = [];   // { group, day, k, cfg }\n    const dayOwn = g => { const x = g.t2 || {}, dg = ((D.game_settings || {}).dayGames || {})[x.day || 1] || {}; return new Set((_T2_FMT_GAMES[String(x.format || '')] || []).concat(Array.isArray(x.dayGameKeys) ? x.dayGameKeys : Object.keys(dg))); };   // v2473: the tourney's own games are not a group's bet\n"),
 ("if (!cfg || typeof cfg !== 'object' || SKIP.has(k)) return; const ws = who(cfg).map(K);", "if (!cfg || typeof cfg !== 'object') return; const ws = who(cfg).map(K);"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'const dayOwn = g =>' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:90], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
