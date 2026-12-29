#!/usr/bin/env python3
"""v2472: tap a player on a tourney leaderboard and a scramble day said "No scores yet", and the scramble / alternate shot holes of a Ryder Cup day were blank. One ball was played there, so the team's score is what there is: it now shows, shaded, with who he played it with. His own Gross and Net still count only the holes on his own ball, and the sheet says so. Safe to run twice."""
R = [
 ("  const tot = { g: 0, n: 0, par: 0, holes: 0 };\n  const tiles = cards.map(c => {\n    let g = 0, n = 0, par = 0, holes = 0;\n    const cell = (i) => {\n      const v = Number(c.sc[i]); const pr = Number(c.pars[i]) || 0;\n",
  "  const tot = { g: 0, n: 0, par: 0, holes: 0, tm: 0 };\n  const fmtP = v => v > 0 ? '+' + v : v === 0 ? 'E' : '\\u2212' + Math.abs(v);\n  const tiles = cards.map(c => {\n    let g = 0, n = 0, par = 0, holes = 0, tg = 0, tpar = 0, th = 0;\n    const tb = (i) => { try { const v = bgTeamBallScore(c.g, c.p.id, i + 1); return v === undefined ? undefined : (Number(v) || 0); } catch (e) { return undefined; } };   // v2472: undefined = his own ball on this hole\n    const allTeam = c.pars.slice(0, c.nH).every((x, i) => tb(i) !== undefined);\n    const cell = (i) => {\n      const v = Number(c.sc[i]); const pr = Number(c.pars[i]) || 0; const tv = tb(i);\n      if (tv !== undefined) { if (!(tv > 0)) return '<td class=\"bgpc-s is-blank\">\\u2013</td>'; tg += tv; tpar += pr; th++; const td = tv - pr; return '<td class=\"bgpc-s is-team ' + (td <= -2 ? 'is-eagle' : td === -1 ? 'is-bird' : td === 0 ? 'is-par' : td === 1 ? 'is-bog' : 'is-dbl') + '\"><span>' + tv + '</span></td>'; }\n"),
 ("const v = Number(c.sc[i]); if (v > 0) { ss += v; any = true; } sRow += cell(i); }\n      return '<table class=\"bgpc-t\">",
  "const _tv = tb(i), v = _tv !== undefined ? _tv : Number(c.sc[i]); if (v > 0) { ss += v; any = true; } sRow += cell(i); }\n      return '<table class=\"bgpc-t\">"),
 ("    tot.g += g; tot.n += n; tot.par += par; tot.holes += holes;\n    const tp = n - par;\n",
  "    tot.g += g; tot.n += n; tot.par += par; tot.holes += holes; tot.tm += th;\n    const tp = n - par;\n"
  "    const thru = holes + th < c.pars.length ? ' \\u00b7 thru ' + (holes + th) : '';\n"
  "    let mates = ''; if (th) { try { const G = c.g.games || {}, x = G.scramble || G.ryderCup || {}; const ids = x.teamMode === '4man' ? c.g.players.map(q => q.id) : ((x.teamB || []).indexOf(c.p.id) >= 0 ? x.teamB : x.teamA) || []; mates = ids.filter(id => id !== c.p.id).map(id => c.g.players.find(q => q && q.id === id)).filter(Boolean).map(q => displayFirst(q)).join(', '); } catch (e) { mates = ''; } }\n"
  "    const teamL = th ? '<div class=\"bgpc-dsum bgpc-team\"><span class=\"bgpc-key\" aria-hidden=\"true\"></span>' + E(_sT('Team ball')) + ' <b>' + tg + '</b> \\u00b7 <b class=\"' + (tg < tpar ? 'is-under' : '') + '\">' + fmtP(tg - tpar) + '</b> \\u00b7 ' + th + ' ' + E(_sT('holes')) + (mates ? ' \\u00b7 ' + E(_sT('with')) + ' <span data-noi18n>' + E(mates) + '</span>' : '') + (holes ? '' : thru) + '</div>' : '';\n"),
 ("      + '<div class=\"bgpc-dsum\">' + (holes ? ((!c.off", "      + (th && !holes ? '' : '<div class=\"bgpc-dsum\">' + (holes ? (th && !allTeam ? E(_sT('Own ball')) + ' \\u00b7 ' : '') + ((!c.off"),
 ("'\\u2212' + Math.abs(tp)) + '</b> net' + (holes < c.pars.length ? ' \\u00b7 thru ' + holes : '') : 'No scores yet') + '</div>'\n",
  "'\\u2212' + Math.abs(tp)) + '</b> net' + thru : 'No scores yet') + '</div>') + teamL\n"),
 ("'\\u2212' + Math.abs(tp)) + '</b> to par' : '') + '</div></div></div>'\n    + (tiles.length",
  "'\\u2212' + Math.abs(tp)) + '</b> to par' : '') + '</div>' + (tot.tm && tot.holes ? '<div class=\"bgpc-tot bgpc-own\">' + E(_sT('Gross and net count only own-ball holes.')) + '</div>' : '') + '</div></div>'\n    + (tiles.length"),
 (".bgpc-s.is-bird span{", ".bgpc-s.is-team{background:color-mix(in srgb,var(--bg-brand) 20%,transparent)}\n.bgpc-key{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:6px;vertical-align:-2px;background:color-mix(in srgb,var(--bg-brand) 34%,transparent)}\n.bgpc-s.is-bird span{"),
]
import re
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2472: undefined = his own ball' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:90], s.count(a)); s = s.replace(a, b)
    assert s.count('v2026.11.2471') == 2, s.count('v2026.11.2471'); s = s.replace('v2026.11.2471', 'v2026.11.2472')
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
