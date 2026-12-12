#!/usr/bin/env python3
# v2265+ crossbets / patch 05 -- a tournament day with only ONE group has nobody to cross-bet with, yet the in-round
# Edit sheet and the details card offered "Cross bets" (found in the v2263 pass).
#   bgT2DayOneGroup(tid, day): true only when the day's groups were read and exactly one has players. Anything else
#   (two or more, or the read failed / timed out) is "not known to be one group" and the option stays.
#   - Edit sheet: the Cross bets row is left out; a player who is not the organizer then goes straight to his group
#     editor, as he did before v2264.
#   - Details card: the "Cross bets" button and its empty line are left out (bets already listed stay listed).
#   The Edit sheet never waits on the network for this: 150 ms for an answer already known, otherwise it opens with
#   the row and takes it out when the answer lands (remembered for the next tap).
# Shared functions changed: bgRoundEditOpen (three lines added), _bgT2DetGames (one line added). Apply on v2265.
# Usage: python3 05_one_group_day_hides_cross_bets.py golf-app.html [www/index.html ...]
import sys

EDITS = [
 ("""    if (!_mgr && !_xb) return _group();
""",
  """    let _xbLate = null;   // v2266: one group that day = nobody to cross-bet. Never holds the sheet up: 150 ms for a known answer, else the row is taken out when the answer lands
    if (_xb) { try { const _og = bgT2DayOneGroup(g.t2.tournamentId, Number((g.t2 && g.t2.day) || 1)); const _a = await Promise.race([_og, new Promise(r => setTimeout(() => r(null), 150))]); if (_a === true) _xb = false; else if (_a === null) _xbLate = _og; } catch (e) {} }
    if (!_mgr && !_xb) return _group();
""", "sheet"),
 ("""function bgRoundManagesEvent(g) {""",
  """// v2266: is this tournament day ONE group? true only when the groups were read and exactly one has players.
var _bgT2OneGrpMemo = {};
async function bgT2DayOneGroup(tid, day) {
  try {
    if (!tid) return false;
    day = Number(day) || 1;
    const k = String(tid) + '|' + day, m = _bgT2OneGrpMemo[k];
    if (m && (Date.now() - m.at) < (m.one ? 60000 : 600000)) return m.one;
    const days = (await t2GetDays(tid)) || [];
    const dObj = days.find(x => x && Number(x.day_number) === day);
    if (!dObj || !dObj.id) return false;
    const groups = (await t2GetGroups(dObj.id)) || [];
    if (!groups.length) return false;
    const mem = (await t2GetMembersForGroups(groups)) || {};
    const manned = groups.filter(gr => gr && (mem[gr.id] || []).length > 0).length;
    if (!manned) return false;
    const one = manned === 1;
    _bgT2OneGrpMemo[k] = { at: Date.now(), one: one };
    return one;
  } catch (e) { return false; }
}
try { window.bgT2DayOneGroup = bgT2DayOneGroup; } catch (e) {}
function bgRoundManagesEvent(g) {""", "helper"),
 ("""    if (!_mgr) { try { const _ev = ov.querySelector('[data-act="event"]'); if (_ev) _ev.remove(); } catch (e) {} }   // v2263: players see their group + Cross bets
""",
  """    if (!_mgr) { try { const _ev = ov.querySelector('[data-act="event"]'); if (_ev) _ev.remove(); } catch (e) {} }   // v2263: players see their group + Cross bets
    if (_xbLate) { try { _xbLate.then(one => { try { if (one === true && document.body.contains(ov)) { const _r = ov.querySelector('[data-act="crossbets"]'); if (_r) _r.remove(); } } catch (e) {} }).catch(() => {}); } catch (e) {} }   // v2266
""", "sheet-late"),
 ("""  const xbb = sec.querySelector('.bg-rd-xb');   // v2263
""",
  """  const xbb = sec.querySelector('.bg-rd-xb');   // v2263
  if (xbb) { try { xbb.style.display = 'none'; Promise.race([bgT2DayOneGroup(ev.id, Number(d.dayNum) || 1), new Promise(r => setTimeout(() => r(false), 2500))]).then(one => { try { if (!sec.contains(xbb)) return; if (one) { const nn = sec.querySelector('.bg-rd-xbnone'); if (nn) { const hd = nn.previousElementSibling; if (hd && hd.classList.contains('bg-rd-h')) hd.remove(); nn.remove(); } xbb.remove(); } else xbb.style.display = ''; } catch (e) {} }).catch(() => { try { xbb.style.display = ''; } catch (e) {} }); } catch (e) { try { xbb.style.display = ''; } catch (e2) {} } }   // v2266: one group that day = no button
""", "card"),
]

def main():
    for path in sys.argv[1:]:
        src = open(path, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ') in ' + path
            src = src.replace(old, new)
        open(path, 'w', encoding='utf-8').write(src)
        print('patched', path, len(EDITS), 'edits')

if __name__ == '__main__':
    main()
