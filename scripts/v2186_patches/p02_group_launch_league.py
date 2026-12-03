# v2186: a launched cart round carries its group's Unit restrictions; the league side-games screen hides the card
# (league settles have their own rules).
import sys
root = sys.argv[1]
EDITS = [
 ("""      groupGames: (groupGamesObj && Object.keys(groupGamesObj).length) ? groupGamesObj : undefined,""",
  """      groupGames: (groupGamesObj && Object.keys(groupGamesObj).length) ? groupGamesObj : undefined,
      unitCap: (function () { try { const _uc = t.settings && t.settings.groupUnitCap; const n = _uc ? Math.floor(Number(_uc[grp.id])) : 0; return n > 0 ? n : undefined; } catch (e) { return undefined; } })(),   // v2186""", 'launch'),
 ("""    document.body.classList.add('t2-day-config');
    document.body.classList.add('t2-group-config');
    document.body.classList.add('t2-has-course-step');""",
  """    document.body.classList.add('t2-day-config');
    document.body.classList.add('t2-group-config');
    document.body.classList.add('t2-has-course-step');
    document.body.classList.add('lg-side-config');   // v2186: no Unit restrictions card on a league's side games""", 'lg add'),
 ("""function lgExitSideGames() {
  state._lgSideGamesCfg = null;""", """function lgExitSideGames() {
  state._lgSideGamesCfg = null;
  try { document.body.classList.remove('lg-side-config'); } catch (e) {}   // v2186""", 'lg exit'),
 ("""  try { if (!state._t2DayConfig && !state._t2GroupConfig && !state._lgSideGamesCfg) { document.body.classList.remove('t2-day-config');""",
  """  try { if (!state._lgSideGamesCfg) document.body.classList.remove('lg-side-config'); } catch (e) {}   // v2186
  try { if (!state._t2DayConfig && !state._t2GroupConfig && !state._lgSideGamesCfg) { document.body.classList.remove('t2-day-config');""", 'lg reset'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
