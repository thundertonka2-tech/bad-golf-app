import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    edits = []
    # 1) t2EditGroupTeeTime: no awaited full tournament render; report the result
    old1 = """  showToast(ok ? (t ? 'Tee time updated ✓' : 'Tee time cleared') : 'Couldn’t save — run Add_group_tee_time.sql');
  try { await renderT2Home(); } catch (e) {}
}"""
    new1 = """  showToast(ok ? (t ? 'Tee time updated ✓' : 'Tee time cleared') : 'Couldn’t save — run Add_group_tee_time.sql');
  // v2162 (Tyler: "set tee times ... going super slow ... I added the time but it did not show up here"):
  // this used to AWAIT a full renderT2Home() (every read on the event page) before the sheet could move,
  // even when that page was not open. Now the screens that show a tee time refresh in the background.
  try { bgT2TeeTimesChanged(); } catch (e) {}
  return ok ? t : false;
}
/* v2162: a tee time changed -> drop the Rounds list's last-known tournament rows (they painted the OLD
   time first) and refresh, without waiting, whichever screens show tee times: the event page if it is
   open, the Rounds tab's scheduled list and Home. */
function bgT2TeeTimesChanged() {
  try { window._bgSchedT2RowsLast = null; } catch (e) {}
  try { if (typeof _bgHomeFeedDrop === 'function') _bgHomeFeedDrop(); } catch (e) {}
  setTimeout(function () {
    try { const m = document.getElementById('t2-home-modal'); if (m && m.classList.contains('show') && typeof renderT2Home === 'function') Promise.resolve(renderT2Home()).catch(function () {}); } catch (e) {}
    try { if (document.getElementById('tourney-list') && typeof renderTourneyList === 'function') Promise.resolve(renderTourneyList()).catch(function () {}); } catch (e) {}
    try { if (typeof renderHomeInvites === 'function') renderHomeInvites(); } catch (e) {}
  }, 0);
}"""
    edits.append((old1, new1, 'edit-fn'))
    old2 = """    showToast(ok ? 'Tee times staggered ✓' : 'Saved on screen, but the tee_time column may be missing — run Add_group_tee_time.sql');
    try { await renderT2Home(); } catch (e) {}"""
    new2 = """    showToast(ok ? 'Tee times staggered ✓' : 'Saved on screen, but the tee_time column may be missing — run Add_group_tee_time.sql');
    try { bgT2TeeTimesChanged(); } catch (e) {}   // v2162: background refresh, not an awaited full event render"""
    edits.append((old2, new2, 'stagger'))
    old3 = """(g.tee_time ? '⏱ ' + t2esc(g.tee_time) : 'Set time') + '</button></div>';"""
    new3 = """(g.tee_time ? t2esc(g.tee_time) : 'Set time') + '</button></div>';"""
    edits.append((old3, new3, 'label'))
    old4 = """  ov.querySelectorAll('.t2tt-edit').forEach(bx => bx.onclick = async () => { try { await t2EditGroupTeeTime(bx.dataset.gid, bx.dataset.cur || ''); } catch (e) {} try { await openT2TeeTimes(day, dayId); } catch (e) {} });"""
    new4 = """  // v2162: the saved time goes straight onto the button. The sheet used to re-read every player, group
  // and cart and redraw itself after each time (on top of a full event-page render).
  ov.querySelectorAll('.t2tt-edit').forEach(bx => bx.onclick = async () => {
    if (bx.disabled) return;
    let r;
    try { bx.disabled = true; r = await t2EditGroupTeeTime(bx.dataset.gid, bx.dataset.cur || ''); } catch (e) { r = false; }
    finally { bx.disabled = false; }
    if (typeof r === 'string') { bx.dataset.cur = r; bx.textContent = r || 'Set time'; }
  });"""
    edits.append((old4, new4, 'sheet'))
    for old, new, name in edits:
        c = s.count(old)
        assert c == 1, (path, name, c)
        s = s.replace(old, new)
    s = s.replace('<!--BGVER=v2026.11.2161-->', '<!--BGVER=v2026.11.2162-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2161';", "const BG_BUILD = 'v2026.11.2162';", 1)
    assert 'BGVER=v2026.11.2162' in s and "BG_BUILD = 'v2026.11.2162'" in s
    open(path, 'w', encoding='utf-8').write(s)
    print('ok', path)
for p in sys.argv[1:]: patch(p)
