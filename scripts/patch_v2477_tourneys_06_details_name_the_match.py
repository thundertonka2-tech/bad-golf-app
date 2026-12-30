#!/usr/bin/env python3
"""v2477 tourneys 06. Details of a two-team tourney listed only the day's side games: a Ryder Cup or Scramble day with none said "No games set up yet". The day's match is now the first game. An Alternate shot day is called that on the
event page too (it said Foursomes there and Alternate shot on the itinerary, scorecards and match tiles)."""
R = [
 ("games = bgT2DayGameRows(t, n);\n    const hd", "games = bgT2DayMatchRow(t, n) + bgT2DayGameRows(t, n);   // v2477: the day's match first\n    const hd"),
 ("function bgT2DetailsHtml(t, players, days, grpByDay, memByGrp) {", "function bgT2DayMatchRow(t, day) {   // v2477: two-team tourney: the day's Match type as a game tile\n  try {\n    if (!bgT2MatchTypePicked(t, day)) return ''; const m = t.settings.dayMatchType, k = m[day] || m[String(day)], gk = BG_MT_GAME_KEYS[k] || k, G = (t.settings.dayGames || {})[day] || {}; if (G[gk]) return '';\n    const nm = _bgTxDayGame(t, day); if (!nm) return ''; let ic = ''; try { ic = bgGameIconTagged(gk, 28) || ''; } catch (e) {}\n    return '<div class=\"bg-rd-bet\"><span class=\"bg-rd-bic\" aria-hidden=\"true\">' + ic + '</span><span class=\"bg-rd-bn\">' + escapeHtml(nm) + '</span></div>';\n  } catch (e) { return ''; }\n}\nfunction bgT2DetailsHtml(t, players, days, grpByDay, memByGrp) {"),
 ("altshot: '2v2 Foursomes'", "altshot: 'Alternate shot'"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgT2DayMatchRow(' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
