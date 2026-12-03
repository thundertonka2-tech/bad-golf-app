import sys
JS = r'''/* ==========================================================================
   v2171 (Tyler 12/02, Bad Golf Wednesday): "Kevin started the tournament but we had not scored anything yet.
   Rambo moved from our group to the second group but since the tournament was started it would not let us move
   him ... make it to where they can change groups if needed." and "we need the ability to add another group".
   One move for every screen: the membership row moves, and when a group's round is already open the player is
   taken off that card and put on the other one (from the first hole nobody there has scored -- hole 1 when the
   group has not scored). Refused only when HE already has a score (his strokes live on the old card).
   ========================================================================== */
function t2DropFromRound(g, tp) {
  try {
    if (!g || !Array.isArray(g.players) || !tp) return { ok: false, why: 'Couldn’t read that card.' };
    const nk = s => normalizeNameSegment(String(s || ''));
    const p = g.players.find(x => x && ((tp.id && x.t2pid === tp.id) || nk(x.name) === nk(tp.display_name)));
    if (!p) return { ok: true, p: null };
    const arr = (g.scores && g.scores[p.id]) || [];
    if (arr.some(v => v != null && v !== '')) return { ok: false, why: String(tp.display_name || 'He').split(/\s+/)[0] + ' already has scores on that card — a player can only change groups before he has scored.' };
    g.players = g.players.filter(x => x !== p);
    try { delete g.scores[p.id]; } catch (e) {}
    const scrub = c => {
      if (!c || typeof c !== 'object') return;
      ['participants', 'teamA', 'teamB', 'teamC', 'teamD'].forEach(k => { if (Array.isArray(c[k])) c[k] = c[k].filter(x => x !== p.id); });
      if (Array.isArray(c.participantNames)) c.participantNames = c.participantNames.filter(x => nk(x) !== nk(p.name));
      if (Array.isArray(c.instances)) c.instances.forEach(scrub);
    };
    [g.games, g.groupGames].forEach(bag => { if (bag) Object.keys(bag).forEach(k => scrub(bag[k])); });
    ['puttsData', 'girData', 'fairwayData', 'sandData', 'penaltyData', 'mulliganData'].forEach(k => { try { if (g[k] && g[k][p.id] !== undefined) delete g[k][p.id]; } catch (e) {} });
    g.updatedAt = Date.now();
    return { ok: true, p: p };
  } catch (e) { return { ok: false, why: 'Couldn’t update that card.' }; }
}
async function t2MovePlayerGroup(t, memberId, toGid) {
  try {
    if (!memberId || !toGid) return false;
    const mr = await _bgRead(() => supa.from('tournament_group_members').select('id,group_id,tournament_player_id,team').eq('id', memberId).maybeSingle(), 't2Move:member');
    if (!mr.ok || !mr.data) { showToast('Couldn’t read that player — nothing was moved'); return false; }
    const fromGid = mr.data.group_id; if (fromGid === toGid) return true;
    const gr = await _bgRead(() => supa.from('tournament_groups').select('id,day_id,group_number,game_code').in('id', [fromGid, toGid]), 't2Move:groups');
    if (!gr.ok) { showToast('Couldn’t read the groups — nothing was moved'); return false; }
    const from = (gr.data || []).find(x => x.id === fromGid), to = (gr.data || []).find(x => x.id === toGid);
    if (!to) { showToast('That group is gone — nothing was moved'); return false; }
    const tpr = await _bgRead(() => supa.from('tournament_players').select('*').eq('id', mr.data.tournament_player_id).maybeSingle(), 't2Move:player');
    const tp = (tpr.ok && tpr.data) || { id: mr.data.tournament_player_id, display_name: '' };
    const fn = String(tp.display_name || 'Player').split(/\s+/)[0];
    const memR = await _bgRead(() => supa.from('tournament_group_members').select('slot').eq('group_id', toGid), 't2Move:slots');
    if (!memR.ok) { showToast('Couldn’t read that group — nothing was moved'); return false; }
    if ((memR.data || []).length >= T2_MAX_GROUP_SIZE) { showToast('Group ' + to.group_number + ' is full (' + T2_MAX_GROUP_SIZE + ' max)'); return false; }
    let src = null, dst = null;
    if (from && from.game_code) { try { src = await loadGame(from.game_code); } catch (e) { src = null; } if (!src) { showToast('Couldn’t read Group ' + from.group_number + '’s card — nothing was moved'); return false; } }
    if (to.game_code) { try { dst = await loadGame(to.game_code); } catch (e) { dst = null; } const why = t2LateAddRefusal(dst); if (why) { showToast(why, 'warn'); return false; } }
    if (src) { const d0 = t2DropFromRound(JSON.parse(JSON.stringify(src)), tp); if (!d0.ok) { showToast(d0.why, 'warn'); return false; } }
    if (src || dst) {
      const hole = dst ? t2LateJoinHole(dst) : 1;
      const msg = fn + ' moves to Group ' + to.group_number + (dst ? ((dst && bgPlayIdx(dst, hole) > 0) ? ' from hole ' + hole + ' (the holes that group already played don’t count for him)' : ' from the first hole') : '') + '.' + (src ? ' He comes off Group ' + (from ? from.group_number : '') + '’s card.' : '');
      if (!(await uiConfirm(msg, { title: 'Move ' + fn + '?', okLabel: 'Move', cancelLabel: 'Cancel' }))) return false;
    }
    const slot = (memR.data || []).reduce((mx, r) => Math.max(mx, parseInt(r && r.slot, 10) || 0), 0) + 1;
    const up = await supa.from('tournament_group_members').update({ group_id: toGid, slot: slot }).eq('id', memberId).select('id');
    if (!_bgWrote(up)) { showToast('Move failed — nothing changed'); return false; }
    let okAll = true;
    if (src) { try { const s2 = await loadGame(from.game_code); const d = t2DropFromRound(s2, tp); if (d.ok && d.p) okAll = (await saveGame(s2)) && okAll; } catch (e) { okAll = false; } }
    if (dst) { try { const d2 = await loadGame(to.game_code); const r = t2LateApplyToRound(t, d2, tp); if (r) { if (bgPlayIdx(d2, r.hole) <= 0) { try { delete r.p.joinedLate; } catch (e) {} } okAll = (await saveGame(d2)) && okAll; } } catch (e) { okAll = false; } }
    try {
      let dn = 1; try { const dr = await _bgRead(() => supa.from('tournament_days').select('day_number').eq('id', to.day_id).maybeSingle(), 't2Move:day'); if (dr.ok && dr.data) dn = dr.data.day_number; } catch (e) {}
      const tt = (_t2Current && _t2Current.id === t.id) ? _t2Current : t;
      if (dst) await t2ResyncLaunchedGroupsForDay(tt, to.day_id, dn, 'day', toGid);
      if (src) await t2ResyncLaunchedGroupsForDay(tt, to.day_id, dn, 'day', fromGid);
    } catch (e) {}
    try { if (typeof _t2InvalidateFieldRounds === 'function') _t2InvalidateFieldRounds(t.id); } catch (e) {}
    showToast(okAll ? (fn + ' is in Group ' + to.group_number + ' ✓') : (fn + ' moved — one card didn’t save; open it once to sync'), 4500);
    return true;
  } catch (e) { showToast('Move failed'); return false; }
}
// "+ New group": the next group number, with this player in it (an empty group is tidied away by the carts screen).
async function t2MoveToNewGroup(t, memberId, dayId) {
  try {
    const gs = await t2GetGroups(dayId, { strict: true });
    const n = (gs || []).reduce((mx, g) => Math.max(mx, Number(g.group_number) || 0), 0) + 1;
    const grp = await t2CreateGroup(dayId, { groupNumber: n, size: 1 });
    if (!grp) { showToast('Couldn’t add a group — try again'); return false; }
    const ok = await t2MovePlayerGroup(t, memberId, grp.id);
    if (!ok) { try { await supa.from('tournament_groups').delete().eq('id', grp.id); } catch (e) {} }
    return ok;
  } catch (e) { showToast('Couldn’t add a group'); return false; }
}
'''
def patch(path):
    s = open(path, encoding='utf-8').read()
    o = "// Move (not swap): tap a player chip, then \"⤵ here\" on another group."
    assert s.count(o) == 1; s = s.replace(o, JS + o)
    # t2MoveHere: launched groups go through the one move
    o = """  { const _why0 = t2MoveHereRefusal({ launched: btn.dataset.launched === '1', count: btn.dataset.n }); if (_why0) { showToast(_why0); return; } }   // v1811 (audit D8): what the card showed; re-checked against the cloud below"""
    n = """  { const _why0 = t2MoveHereRefusal({ launched: false, count: btn.dataset.n }); if (_why0) { showToast(_why0); return; } }   // v1811; v2171: a started group is fine (t2MovePlayerGroup)
  { // v2171: one move for started and not-started groups alike
    try { const _t = _t2Current; if (_t) { await t2MovePlayerGroup(_t, sel.mid, btn.dataset.gid); _t2SwapSel = null; await renderT2Home(); return; } } catch (e) {}
  }"""
    assert s.count(o) == 1; s = s.replace(o, n)
    o = """        ((canSwap && !g2.game_code) ? '<button class="bg-btn bg-btn--sm small t2-move-here" data-gid="' + g2.id + '" data-day="' + i + '" data-fmt="' + (d.format || 'stroke') + '" data-n="' + mem.length + '" data-launched="0\""""
    if s.count(o) != 1:
        o = """        ((canSwap && !g2.game_code) ? '<button class="bg-btn bg-btn--sm small t2-move-here" data-gid="' + g2.id + '" data-day="' + i + '" data-fmt="' + (d.format || 'stroke') + '" data-n="' + mem.length + '" data-launched="0"""
    assert s.count(o) == 1, 'movehere'
    s = s.replace(o, o.replace("(canSwap && !g2.game_code)", "(canSwap)"))   # v2171: started groups take a move too
    # carts editor: "+ New group" option and the one move
    o = """ordered.map((gg, _gj) => '<option value="' + gg.id + '"' + (gg.id === g.id ? ' selected' : '') + '>' + t2esc('Group ' + gg.group_number) + '</option>').join('') + '</select>'"""
    assert s.count(o) == 1
    s = s.replace(o, """ordered.map((gg, _gj) => '<option value="' + gg.id + '"' + (gg.id === g.id ? ' selected' : '') + '>' + t2esc('Group ' + gg.group_number) + '</option>').join('') + '<option value="__new">+ New group</option></select>'""")
    o = """      : '';
            const _inner = '<span class="t2c-pn">"""
    if s.count(o) == 1:
        s = s.replace(o, """      : (amCommish ? '<select class="t2c-move-sel t2c-mv" data-mid="' + m.id + '" data-cur="' + g.id + '" title="Move to another group" aria-label="Move to another group"><option value="' + g.id + '" selected>' + t2esc('Group ' + g.group_number) + '</option><option value="__new">+ New group</option></select>' : '');   // v2171: one group -> still a way to add a second
            const _inner = '<span class="t2c-pn">""")
    o = """    body.querySelectorAll('.t2c-move-sel').forEach(sel => sel.onchange = async () => { const to = sel.value; if (!to || to === sel.dataset.cur) return; if (!_moveOk(to)) { sel.value = sel.dataset.cur || ''; return; } sel.disabled = true; try { const _ok = _bgWrote(await supa.from('tournament_group_members').update({ group_id: to, slot: 99 }).eq('id', sel.dataset.mid).select('id')); showToast(_ok ? 'Moved ✓' : 'Move failed — nothing changed'); } catch (e) { showToast('Move failed'); } await render(); });"""
    n = """    body.querySelectorAll('.t2c-move-sel').forEach(sel => sel.onchange = async () => { const to = sel.value; if (!to || to === sel.dataset.cur) return;
      // v2171 (Tyler 12/02): "+ New group" adds the next group with this player in it; every move goes through t2MovePlayerGroup,
      // which also fixes the cards when a group's round is already open.
      if (to === '__new') { sel.disabled = true; try { await t2MoveToNewGroup(t, sel.dataset.mid, dayId); } catch (e) {} await render(); return; }
      if (!_moveOk(to)) { sel.value = sel.dataset.cur || ''; return; } sel.disabled = true; try { await t2MovePlayerGroup(t, sel.dataset.mid, to); } catch (e) { showToast('Move failed'); } await render(); });"""
    assert s.count(o) == 1; s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2170-->', '<!--BGVER=v2026.11.2171-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2170';", "const BG_BUILD = 'v2026.11.2171';", 1)
    assert 'BGVER=v2026.11.2171' in s and "BG_BUILD = 'v2026.11.2171'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
