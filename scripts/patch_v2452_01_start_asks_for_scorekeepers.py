#!/usr/bin/env python3
"""v2452 01 (Tyler 12/28: "I was also able to start that without ever assigning a score keeper") -- Start asks when a group has no scorekeeper:
Pick scorekeepers, or Start anyway (then whoever opens the group's card keeps score, as before). Run from the repo root; both html files; safe to run twice."""
EDITS = [
 ("  _t2StartCtx = { dayId: dayId, dayNumber: dayNumber, onlyGroupId: (opts && opts.onlyGroupId) || null };   // v1171\n  const t = _t2Current;\n",
  "  try { if (!(await bgStartKeepersOk(_t2Current, dayId, dayNumber, opts))) return false; } catch (e) {}   // v2452\n"
  "  _t2StartCtx = { dayId: dayId, dayNumber: dayNumber, onlyGroupId: (opts && opts.onlyGroupId) || null };   // v1171\n  const t = _t2Current;\n", 'ask'),
 ("async function t2StartDay(dayId, dayNumber, opts) {\n",
  "/* v2452 (Tyler 12/28): a day no longer starts quietly with groups nobody keeps score for. false = he went to pick them, or closed the question. */\n"
  "async function bgStartKeepersOk(t, dayId, day, opts) {\n"
  "  if (!t || !dayId || !t2CanManage(t) || t2IsBracket(t)) return true;\n"
  "  const one = opts && opts.onlyGroupId, gs = ((await t2GetGroups(dayId)) || []).filter(g => g && !g.game_code && g.captain !== undefined && (!one || g.id === one)); if (!gs.length) return true;\n"
  "  const mem = await t2GetMembersForGroups(gs), no = gs.filter(g => !g.captain && (mem[g.id] || []).length > 1).sort((a, b) => (a.group_number || 0) - (b.group_number || 0)); if (!no.length) return true;\n"
  "  const names = no.map(g => 'Group ' + g.group_number).join(', ');\n"
  "  const r = await uiConfirm(_sTf('No scorekeeper yet: {0}.', [names]) + '\\n\\n' + bgT('If you start now, whoever opens the scorecard first in each group can keep score.'), { title: 'Pick scorekeepers?', okLabel: 'Start anyway', cancelLabel: 'Pick scorekeepers', danger: false, dismissValue: null });\n"
  "  if (r === true) return true; if (r === false) openT2Carts(day, dayId); return false;\n"
  "}\n"
  "async function t2StartDay(dayId, dayNumber, opts) {\n", 'fn'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgStartKeepersOk(' in s: print('already applied:', f); continue
    for old, new, name in EDITS:
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
