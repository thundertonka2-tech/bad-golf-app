import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2212';""", """const BG_BUILD = 'v2026.11.2213';""", 'build')
add("""<!--BGVER=v2026.11.2212-->""", """<!--BGVER=v2026.11.2213-->""", 'bgver')

# row carries what the details card + start need
add("""              t2Tile: { name: (ev.name || 'Tournament') + (_multi ? ' \\u00B7 Day ' + _day.day_number : ''), tee: _tee,""",
"""              t2Det: { ev: ev, dayId: _day.id, dayNum: _day.day_number, date: _day.play_date || '', myGid: _myG ? _myG.id : '', grp: _myG ? _myG.group_number : 0 },   // v2213: details card + Start tourney / Start group
              t2Tile: { name: (ev.name || 'Tournament') + (_multi ? ' \\u00B7 Day ' + _day.day_number : ''), tee: _tee,""", 'row det')

# Home tap -> details card
add("""        if (r.evKind === 't2') { try { openT2Home(r.tid); } catch (e) { try { bgOpenT2Event(r.tid); } catch (e2) {} } }""",
"""        if (r.evKind === 't2') { try { if (r.t2Det && typeof bgOpenT2Details === 'function') bgOpenT2Details(r); else openT2Home(r.tid, { view: true }); } catch (e) { try { openT2Home(r.tid, { view: true }); } catch (e2) {} } }   // v2213: details card first""", 'home tap')

# openT2Home view mode: organizers of a quick event see the event, not the setup hub
add("""  if (_t2Current && bgT2IsQuick(_t2Current) && t2CanManage(_t2Current) && !_t2ForceEdit) {""",
"""  if (_t2Current && bgT2IsQuick(_t2Current) && t2CanManage(_t2Current) && !_t2ForceEdit && !(_opts && _opts.view)) {""", 'view mode')

# details sheet: start button label / handler / more button can be overridden
add("""    + (t.status === 'complete' ? '' : '<button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-start">' + ((t.status === 'live' && t.activeCode) ? 'Join round now' : 'Start round') + '</button>')""",
"""    + (t._startLabel === '' ? (t._startNote ? '<div class="help-text bg-rd-note">' + escapeHtml(t._startNote) + '</div>' : '') : (t.status === 'complete' ? '' : '<button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-start">' + escapeHtml(t._startLabel || ((t.status === 'live' && t.activeCode) ? 'Join round now' : 'Start round')) + '</button>'))""", 'start label')
add("""    + '<div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-more">Round options</button>""",
"""    + '<div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-more">' + escapeHtml(t._moreLabel || 'Round options') + '</button>""", 'more label')
add("""function bgOpenRoundDetails(t) {
  if (!t) return;""",
"""function bgOpenRoundDetails(t, hooks) {
  if (!t) return;
  hooks = hooks || {};""", 'hooks sig')
add("""  const m = ov.querySelector('.bg-rd-more'); if (m) m.onclick = () => { close(); _bgRdPrevOpen(t); };""",
"""  const m = ov.querySelector('.bg-rd-more'); if (m) m.onclick = () => { close(); if (hooks.more) hooks.more(); else _bgRdPrevOpen(t); };""", 'hooks more')
add("""      if (t.type === 'teetime' && typeof timesStartRound === 'function') await timesStartRound(t.id);""",
"""      if (hooks.start) await hooks.start();
      else if (t.type === 'teetime' && typeof timesStartRound === 'function') await timesStartRound(t.id);""", 'hooks start')

add("""try { window.bgOpenRoundDetails = bgOpenRoundDetails; } catch (e) {}""",
"""try { window.bgOpenRoundDetails = bgOpenRoundDetails; } catch (e) {}
/* v2213 (Tyler 12/4): a tournament on Home opens the same details card. Its button:
     - event not started, I run it    -> "Start tourney": starts every group; if I keep a group's card I land in it
                                         (t2StartDay opens the starter's own round), so my group starts with it.
     - event started, my group hasn't -> "Start group": my group only.
     - not started and not mine to run -> no button, a line saying the organizer starts it.
   "Tournament page" opens the event as every player sees it. */
async function _bgT2DetFull(id) { try { const r = await t2GetX(id); if (r && r.data) return r.data; } catch (e) {} return null; }
function bgOpenT2Details(r) {
  const d = (r && r.t2Det) || {}; const ev = d.ev || {}; const tl = r.t2Tile || {};
  let canRun = false; try { canRun = t2CanManage(ev); } catch (e) {}
  const live = String(ev.status || '').toLowerCase() === 'live';
  const label = live ? (d.myGid ? 'Start group' + (d.grp ? ' ' + d.grp : '') : '') : (canRun ? 'Start tourney' : '');
  let games = {}; try { games = (ev.settings && ev.settings.dayGames && ev.settings.dayGames[d.dayNum]) || {}; } catch (e) {}
  const t = {
    id: ev.id, name: tl.name || ev.name || 'Tournament', course: r.course || '', date: d.date || '', time: tl.tee || '',
    playersList: String(tl.who || '').split(',').map(s => s.trim()).filter(Boolean).map(n => ({ name: n })),
    savedConfig: { games: games }, status: 'scheduled', createdBy: '',
    _startLabel: label, _startNote: label ? '' : (live ? 'Your group isn\\u2019t set yet.' : 'The organizer starts the tourney.'),
    _moreLabel: 'Tournament page'
  };
  bgOpenRoundDetails(t, {
    more: () => { try { openT2Home(ev.id, { view: true }); } catch (e) {} },
    start: async () => {
      const full = await _bgT2DetFull(ev.id);
      if (!full) { showToast('Could not load the tourney \\u2014 try again'); return; }
      _t2Current = full;
      if (live) { await t2StartDay(d.dayId, d.dayNum, { onlyGroupId: d.myGid }); return; }
      if (Number(d.dayNum) === 1) await t2StartEventNow(); else await t2StartDay(d.dayId, d.dayNum);
    }
  });
  try { const h = document.querySelector('#bg-rd-ov .bg-rd-h'); if (h && d.grp) h.textContent = 'Group ' + d.grp + ' (' + t.playersList.length + ')'; } catch (e) {}
}
try { window.bgOpenT2Details = bgOpenT2Details; } catch (e) {}""", 't2 details')
add("""  .bg-rd-sheet .bg-rd-start{ margin-top:14px; }""",
"""  .bg-rd-sheet .bg-rd-start{ margin-top:14px; }
  .bg-rd-sheet .bg-rd-note{ margin-top:12px; }""", 'css')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
# follow-up applied after this script: _bgRdPrevOpen -> the creator goes straight to openTourneySettingsEditor
# (button reads "Edit round"); others get openTourneyActions. _bgRdIsMine compares localStorage golf:me-name with createdBy.
# follow-up 2: tournament card -- organizer's second button reads "Edit tourney" -> switchTab('rounds') + bgOpenT2Event(id)
# (the Rounds-tab tile's edit path); players keep "Tournament page" -> openT2Home(id, {view:true}).
