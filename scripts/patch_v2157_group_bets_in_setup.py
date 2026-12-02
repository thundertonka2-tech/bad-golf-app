#!/usr/bin/env python3
# v2157 (Tyler 12/02, for Kevin): "Could we add an option in the tournament setup screen here to configure group
# bets? Right now you have to save the tournament then go into your group to configure the bets for just your
# group." -> a "Group bets" row on the setup checklist (and the classic hub), next to Cross bets. It lists the day's
# groups with what each has set; tapping one opens the SAME pre-launch group games screen a scorer uses
# (openT2GroupGamesConfig -> t.settings.groupGames[gid], merged into that group's round at launch). Save / Back /
# Cancel return to the setup checklist instead of the Tournaments list. Optional: never gates Start.
import sys, re

def _rx(old):
    out = []
    for ch in old:
        if ord(ch) < 128: out.append(re.escape(ch)); continue
        b = ch.encode('utf-16-be'); units = [int.from_bytes(b[i:i + 2], 'big') for i in range(0, len(b), 2)]
        esc = ''.join(r'\\u' + ''.join('[%s%s]' % (c.lower(), c.upper()) if c.isalpha() else c for c in '%04x' % u) for u in units)
        out.append('(?:' + re.escape(ch) + '|' + esc + ')')
    return re.compile(''.join(out))

HELPER = r'''/* v2157 (Tyler 12/02, for Kevin): Group bets from the tournament setup screen. Each group of the day with a
   one-line summary of what it has set; tap one -> the group's own games screen. */
function bgT2GroupBetsCount(t, groups, membersByGroup) {
  try {
    const gg = (t && t.settings && t.settings.groupGames) || {};
    const manned = (groups || []).filter(g => ((membersByGroup || {})[g.id] || []).length > 0);
    return { n: manned.length, set: manned.filter(g => gg[g.id] && Object.keys(gg[g.id]).length > 0).length };
  } catch (e) { return { n: 0, set: 0 }; }
}
function _bgT2GroupGamesLine(cfg) {
  try {
    const ks = Object.keys(cfg || {}).filter(k => cfg[k]);
    if (!ks.length) return '';
    const nm = k => { try { if (typeof BG_GAME_LABELS !== 'undefined' && BG_GAME_LABELS[k]) return BG_GAME_LABELS[k]; } catch (e) {}
      return String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase()); };
    return ks.map(nm).join(' · ');
  } catch (e) { return ''; }
}
async function openT2GroupBetsPicker(t, day, after) {
  try {
    t = t || _t2Current; if (!t || !t.id) return;
    day = Number(day) || 1;
    const old = document.getElementById('t2-gbets-ov'); if (old) { try { old.remove(); } catch (e) {} }
    const gg = Object.assign({}, (t.settings && t.settings.groupGames) || {});   // read before the awaits below
    let groups = [], members = {}, players = [];
    try {
      const days = (await t2GetDays(t.id)) || [];
      const dObj = days.find(x => x.day_number === day);
      if (dObj && dObj.id) { groups = (await t2GetGroups(dObj.id)) || []; members = await t2GetMembersForGroups(groups); }
      players = (await t2GetPlayers(t.id)) || [];
    } catch (e) {}
    const pName = {}; players.forEach(p => { pName[p.id] = String(p.display_name || '').trim(); });
    const manned = groups.filter(g => (members[g.id] || []).length > 0).sort((a, b) => (a.group_number || 0) - (b.group_number || 0));
    if (!manned.length) { showToast('Set up the groups first'); return; }
    const esc = t2esc;
    const ov = document.createElement('div');
    ov.id = 't2-gbets-ov'; ov.className = 'modal-overlay show'; ov.style.cssText = 'z-index:100070';
    const rows = manned.map(g => {
      const names = (members[g.id] || []).map(m => pName[m.tournament_player_id]).filter(Boolean);
      const line = _bgT2GroupGamesLine(gg[g.id]);
      return '<button type="button" class="bg-btn bg-btn--full full bg-t2x-row bg-lgx-r t2gb-row" data-gid="' + esc(g.id) + '">'
        + '<span class="bg-lgx-rt"><span>Group ' + esc(String(g.group_number || '')) + (line ? ' <span class="bg-pill bg-pill-final" style="font-size:11px;vertical-align:2px">Set</span>' : '') + '</span>'
        + '<small>' + esc(names.join(', ')) + '</small>'
        + '<small style="color:' + (line ? 'var(--bg-text)' : 'var(--bg-text-muted)') + ';font-weight:' + (line ? '600' : '400') + '">' + (line ? esc(line) : 'No group bets yet — tap to add') + '</small></span>'
        + (typeof bgT2xIco === 'function' ? bgT2xIco('chev', 'bg-t2x-chev') : '') + '</button>';
    }).join('');
    ov.innerHTML = '<div class="modal" style="max-width:460px;width:94%;max-height:90vh;display:flex;flex-direction:column;padding:0">'
      + '<div style="padding:16px 18px 6px;flex:0 0 auto"><h2 style="margin:0;font-size:19px">Group bets</h2>'
      + '<p class="help-text" style="margin:4px 0 0">Each group’s own games — Skins, Nassau, Wolf and the rest — played only inside that group. Set them now and they’re ready when the round starts.</p></div>'
      + '<div style="flex:1;overflow-y:auto;padding:4px 18px 12px">' + rows + '</div>'
      + '<div style="flex:0 0 auto;padding:12px 18px;border-top:1px solid var(--border);background:var(--surface)"><button type="button" class="bg-btn bg-btn--full full" id="t2gb-done">Done</button></div></div>';
    document.body.appendChild(ov);
    const close = () => { try { ov.remove(); } catch (e) {} };
    ov.querySelector('#t2gb-done').onclick = () => { close(); try { if (typeof after === 'function') after(); } catch (e) {} };
    ov.addEventListener('click', e => { if (e.target === ov) { close(); try { if (typeof after === 'function') after(); } catch (e2) {} } });
    ov.querySelectorAll('.t2gb-row').forEach(b => b.onclick = async () => {
      close();
      try { document.querySelectorAll('.modal-overlay.show').forEach(m => { if (m.querySelector('#t2sh-scroll')) m.remove(); }); } catch (e) {}
      try { await openT2GroupGamesConfig(t.id, b.dataset.gid, day, { fromHub: true }); } catch (e) { console.warn('group bets', e); showToast('Could not open that group'); }
    });
  } catch (e) { console.warn('openT2GroupBetsPicker', e); showToast('Could not open group bets'); }
}
/* v2157: leaving a group's games screen that was opened from the setup checklist goes back to the checklist. */
function _bgT2BackToHub(tid) {
  try { switchTab('tourneys'); } catch (e) {}
  setTimeout(async () => { try { let t = (_t2Current && String(_t2Current.id) === String(tid)) ? _t2Current : null; if (!t) t = await t2Get(tid); if (t) { _t2Current = t; renderT2SettingsHub(t); } } catch (e) {} }, 60);
}
async function openT2GroupGamesConfig(tid, gid, dayNumber, _opts) {'''

EDITS = [
 ("async function openT2GroupGamesConfig(tid, gid, dayNumber) {", HELPER, 'helper'),
 ("    state._t2GroupGamesConfig = { tid: tid, gid: gid, dayNumber: dayNumber };",
  "    state._t2GroupGamesConfig = { tid: tid, gid: gid, dayNumber: dayNumber, fromHub: !!(_opts && _opts.fromHub) };   // v2157", 'state'),
 # quick-setup checklist row
 ("""      h += row('crossbets|' + d, '&#9876;&#65039;', 'Cross bets',""",
  """      /* v2157 (Kevin): every group's own bets from here too */
      { const _gb = bgT2GroupBetsCount(t, gs, membersByGroup);
        h += row('groupbets|' + d, '&#127922;', 'Group bets', _gb.set ? ('<span>' + _gb.set + ' of ' + _gb.n + ' group' + (_gb.n === 1 ? '' : 's') + ' set</span> &middot; <span>tap to change</span>') : 'Each group&rsquo;s own games &mdash; Skins, Nassau, Wolf&hellip;', _gb.set ? 'ok' : ''); }
      h += row('crossbets|' + d, '&#9876;&#65039;', 'Cross bets',""", 'qs row'),
 # classic hub row
 ("""  h += b('crossbets|' + day, '&#9876;&#65039;', 'Cross bets' + dtag,""",
  """  h += b('groupbets|' + day, '&#127922;', 'Group bets' + dtag, 'Each group&rsquo;s own games &mdash; set before the start');   // v2157
  h += b('crossbets|' + day, '&#9876;&#65039;', 'Cross bets' + dtag,""", 'hub row'),
 # dispatcher
 ("""      if (act === 'crossbets') { return openT2CrossBetsEditor(t, d, () => { try { renderT2SettingsHub(_t2Current || t); } catch (e) {} }); }   // v2053""",
  """      if (act === 'groupbets') { return openT2GroupBetsPicker(t, d, () => { try { renderT2SettingsHub(_t2Current || t); } catch (e) {} }); }   // v2157
      if (act === 'crossbets') { return openT2CrossBetsEditor(t, d, () => { try { renderT2SettingsHub(_t2Current || t); } catch (e) {} }); }   // v2053""", 'dispatch'),
 # Back
 ("""    if (state._t2GroupGamesConfig) { if (await saveT2GroupGames()) { _t2NoAutoStep = true; showToast('Saved ✓'); switchTab('tourneys'); try { await renderT2List(); } catch (e) {} } return; }""",
  """    if (state._t2GroupGamesConfig) { const _gcH = state._t2GroupGamesConfig; if (await saveT2GroupGames()) { _t2NoAutoStep = true; showToast('Saved ✓'); if (_gcH.fromHub) { _bgT2BackToHub(_gcH.tid); return; } switchTab('tourneys'); try { await renderT2List(); } catch (e) {} } return; }   // v2157: fromHub -> the checklist""", 'back'),
 # Save
 ("""      try { if (await saveT2GroupGames()) { showToast('Group games saved ✓'); switchTab('tourneys'); try { await renderT2List(); } catch (e) {} } }""",
  """      try { const _gcS = state._t2GroupGamesConfig; if (await saveT2GroupGames()) { showToast('Group games saved ✓'); if (_gcS && _gcS.fromHub) { _bgT2BackToHub(_gcS.tid); return; } switchTab('tourneys'); try { await renderT2List(); } catch (e) {} } }   // v2157""", 'save'),
 # Cancel
 ("""    if (state._t2GroupGamesConfig) {
      state._t2GroupGamesConfig = null; state._t2GroupConfig = null;""",
  """    if (state._t2GroupGamesConfig) {
      const _gcC = state._t2GroupGamesConfig;   // v2157
      state._t2GroupGamesConfig = null; state._t2GroupConfig = null;""", 'cancel1'),
 ("""      $('setup-no-game').style.display = 'block';
      switchTab('tourneys');
      try { renderT2List(); } catch (e) {}
      return;
    }""",
  """      $('setup-no-game').style.display = 'block';
      if (_gcC && _gcC.fromHub) { _bgT2BackToHub(_gcC.tid); return; }   // v2157
      switchTab('tourneys');
      try { renderT2List(); } catch (e) {}
      return;
    }""", 'cancel2'),
]

def patch(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        ms = list(_rx(old).finditer(src)); assert len(ms) == 1, (path, name, len(ms))
        src = src[:ms[0].start()] + new + src[ms[0].end():]
    src = src.replace('<!--BGVER=v2026.11.2156-->', '<!--BGVER=v2026.11.2157-->').replace("const BG_BUILD = 'v2026.11.2156';", "const BG_BUILD = 'v2026.11.2157';")
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for p in sys.argv[1:]: patch(p)
