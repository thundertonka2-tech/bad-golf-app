#!/usr/bin/env python3
"""v2460 (Tyler 12/29, on his one-day teams-of-three test): "we have team names here but then we show group names in other areas ... single day event would not [have] a cup standings" and "It also has a scramble in here
but we are not playing scramble". A tourney where each group is its own team (type 'group') has no Team A / B / C and no cup: the cup card, its made-up team names and the day's behind-the-scenes format label are gone
from the leaderboard, the Games sheet, the finish screen, Summary, the tourney home and the player card. A one-day tourney WITH two sides keeps its score, called Team score. Safe to run twice."""
R = [
 ("function t2IsGroup(t) { return !!(t && t.settings && t.settings.type === 'group'); }\n", "function t2IsGroup(t) { return !!(t && t.settings && t.settings.type === 'group'); }\nfunction t2NoSides(t) { return t2IsOneDay(t) || t2IsGroup(t); }   // v2460: no Team A / Team B, so no cup and none of their names\n"),
 ("    if (typeof t2IsOneDay === 'function' && t2IsOneDay(t)) return '';\n    const _cupData = await t2LoadCupStandings(t);", "    if (t2NoSides(t)) return '';   // v2460\n    const _cupData = await t2LoadCupStandings(t);"),
 ("let h = '<h3 style=\"margin:6px 0 0\">Cup standings</h3>", "let h = '<h3 style=\"margin:6px 0 0\">' + ((Number(t.num_days) || 1) > 1 ? 'Cup standings' : 'Team score') + '</h3>"),
 ("    if (typeof t2IsOneDay === 'function' && t2IsOneDay(t)) return;\n    const cup = await t2LoadCupStandings(t);", "    if (t2NoSides(t)) return;   // v2460\n    const cup = await t2LoadCupStandings(t);"),
 ("    if (!od || (standings.lines && standings.lines.length)) {\n", "    if (!t2IsGroup(t) && (!od || (standings.lines && standings.lines.length))) {   // v2460\n"),
 ("letter-spacing:0.05em\">Cup standings</div>' +", "letter-spacing:0.05em\">' + ((Number(t.num_days) || 1) > 1 ? 'Cup standings' : 'Team score') + '</div>' +"),
 ("        (od ? '<button class=\"bg-btn bg-btn--sm small\" id=\"t2-refresh-lb\"", "        (t2NoSides(t) ? '<button class=\"bg-btn bg-btn--sm small\" id=\"t2-refresh-lb\""),
 ("  if (od) {\n    html += renderTeam('Players', players);", "  if (t2NoSides(t)) {\n    html += renderTeam('Players', players);"),
 ("'Players & teams')) + '</h3>';", "(t2IsGroup(t) ? 'Players' : 'Players & teams'))) + '</h3>';"),
 # Summary
 ("async function openT2Summary(t) {\n  if (!t) return;\n  const od = t2IsOneDay(t);", "async function openT2Summary(t) {\n  if (!t) return;\n  const od = t2NoSides(t);   // v2460"),
 ("(od ? 'Individual event' : 'Team cup') + ' \u00b7 ' + (t.num_days || 1)", "(t2IsGroup(t) ? (Number((t.settings || {}).teamSize) === 3 ? 'Teams of 3' : 'Teams of 4') : od ? 'Individual event' : (Number(t.num_days) || 1) > 1 ? 'Team cup' : 'Team event') + ' \u00b7 ' + (t.num_days || 1)"),
 ("margin-top:3px\">Group ' + g.group_number + ' \u00b7 ' + (g.tee_time ?", "margin-top:3px\">Group ' + g.group_number + (bgGroupTeamName(t, g.id) ? ' \u00b7 <b data-noi18n>' + t2esc(bgGroupTeamName(t, g.id)) + '</b>' : '') + ' \u00b7 ' + (g.tee_time ?"),
 ("!(F.T.settings && F.T.settings.type === 'individual')) {", "!(F.T.settings && F.T.settings.type === 'individual') && !t2NoSides(F.T)) {"),
 ("<!--BGVER=v2026.11.2459-->", "<!--BGVER=v2026.11.2460-->"), ("const BG_BUILD = 'v2026.11.2459';", "const BG_BUILD = 'v2026.11.2460';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function t2NoSides(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:110], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
