#!/usr/bin/env python3
"""v2464 (Tyler 12/29): the tourney's page shows each group's own team name and logo. The server's bg_event_page now sends groupTeam, teamSize and each group's id. Tee times and Quota by player say the team name instead of "Group 1". Safe to run twice."""
R = [
 ("esc(g.time || bgEvpTeeOff(D, d, g) || '\\u2014')) + '</b><span>Group ' + esc(g.n) + '</span></div>", "esc(g.time || bgEvpTeeOff(D, d, g) || '\\u2014')) + '</b>' + (() => { const t = cup ? null : bgEvpT(), nm = t && bgGroupTeamName(t, g.id), lg = t ? bgGroupTeamLogo(t, g.id, 28) : ''; return nm || lg ? '<span class=\"evp-gtn\">' + lg + (nm ? '<span data-noi18n>' + esc(nm) + '</span>' : '<span>Group ' + esc(g.n) + '</span>') + '</span>' : '<span>Group ' + esc(g.n) + '</span>'; })() + '</div>"),
 ("+ st + (grp(a) ? ' \\u00b7 <span>Group ' + grp(a) + '</span>' : ''),", "+ st + (() => { const nm = bgGroupTeamName(bgTourOf(a.z.g), a.z.g.t2 && a.z.g.t2.groupId); return nm ? ' \\u00b7 <span data-noi18n>' + escapeHtml(nm) + '</span>' : grp(a) ? ' \\u00b7 <span>Group ' + grp(a) + '</span>' : ''; })(),   // v2464"),
 ("  .evp-gt-h{", "  .evp-gtn{display:inline-flex;align-items:center;gap:6px;min-width:0;text-align:right}.evp-gtn > span{overflow-wrap:anywhere}\n  .evp-gt-h{"),
 ("<!--BGVER=v2026.11.2463-->", "<!--BGVER=v2026.11.2464-->"), ("const BG_BUILD = 'v2026.11.2463';", "const BG_BUILD = 'v2026.11.2464';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'evp-gtn' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
