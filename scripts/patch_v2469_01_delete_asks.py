#!/usr/bin/env python3
"""v2469 (Tyler 12/29): "I deleted the three team test but it is still showing up here." Delete round on a tourney's results screen took only that group's round and never said the tourney stays.
For someone who runs the tourney it now asks: the whole tourney, or only this round. A tap beside the last question no longer counts as "Just my list". Safe to run twice."""
R = [
 ("async function bgDeleteRoundFlow(code, courseName) {\n  if (!code) return false;\n  const where = courseName ? (' at ' + courseName) : '';\n  try {\n",
  """async function bgDeleteRoundFlow(code, courseName, g) {
  if (!code) return false;
  const where = courseName ? (' at ' + courseName) : '';
  try {
    // v2469: a tourney's round -- whoever runs the tourney picks what goes
    let _t = null; try { const _tid = g && g.t2 && g.t2.tournamentId; if (_tid) { _t = await t2Get(_tid); if (!_t || !t2CanManage(_t)) _t = null; } } catch (e) { _t = null; }
    if (_t) {
      const _grp = g.t2.group ? _sTf('Group {0}', [g.t2.group]) : bgT('One group');
      const all = await uiConfirm(_sTf('This is one round of \u201c{0}\u201d ({1}). Delete the whole tourney, or only this round? If you delete only this round, the tourney stays on your list.', [_t.name || 'Tourney', _grp]), { title: 'Delete what?', okLabel: 'Whole tourney', cancelLabel: 'Only this round', dismissValue: null });
      if (all === null) return false;
      if (all) {
        if (!(await uiConfirm('Delete "' + (_t.name || 'Tourney') + '"? This removes the tournament AND the rounds it launched (scores and games) for everyone \u2014 can\\'t be undone.', { title: 'Delete tournament?', okLabel: 'Delete', cancelLabel: 'Cancel', danger: true }))) return false;
        const ok = await t2Delete(_t.id);
        showToast(!ok ? 'Could not delete' : (_t2LastDeleteScope === 'me' ? 'Removed from your list \u2014 only the organizer can delete it for everyone' : 'Deleted'));
        if (!ok) return false;
        try { await loadRounds(); } catch (e) {}
        try { if (typeof renderHomeInvites === 'function') renderHomeInvites(); } catch (e) {}
        try { renderT2List(); } catch (e) {}
        return true;
      }
    }
"""),
 ("{ title: 'Delete round (admin)', okLabel: 'Delete for all', cancelLabel: 'Just my list' }\n      );\n", "{ title: 'Delete round (admin)', okLabel: 'Delete for all', cancelLabel: 'Just my list', dismissValue: null }\n      );\n      if (everyone === null) return false;   // v2469: no answer, nothing deleted\n"),
 ("await bgDeleteRoundFlow(g.code, g.course);", "await bgDeleteRoundFlow(g.code, g.course, g);"),
 ("<!--BGVER=v2026.11.2468-->", "<!--BGVER=v2026.11.2469-->"), ("const BG_BUILD = 'v2026.11.2468';", "const BG_BUILD = 'v2026.11.2469';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'v2469: a tourney' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
