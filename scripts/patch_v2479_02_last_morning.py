#!/usr/bin/env python3
"""v2479, part 2. Found by playing a two-day tourney on the real server rules: on the LAST morning, before anybody teed off, the event was marked complete (every group that had
STARTED was finished). It then left every player's Home, the start did not bring it back, and open invites expired. An event is over when its last day has passed, or when every
group of every day still to be played today has gone out and finished. The server has the same rule in bg_t2_publish_settled (supabase/v2479_event_over_rule.sql, to be applied);
until then an organizer's phone puts the event back to live and players' Home keeps showing the day. Safe to run twice."""
R = [
 # one rule, used everywhere
 ("""const _t2AutoCompleteTried = new Set();
""", """/* v2479: is there golf still to be played? A day dated today or later that is not canceled and has a group that has not gone out (or no groups yet). */
function bgT2DaysLeft(t, days, groups) {
  try {
    const s = (t && t.settings) || {}; if (s.canceled || s.bracketChampion) return false;
    const n = new Date(), today = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    return (days || []).some(d => { if (!d || !d.play_date || String(d.play_date).slice(0, 10) < today || bgT2DayOff(s, d.day_number)) return false;
      const gs = (groups || []).filter(g => g && g.day_id === d.id); return !gs.length || gs.some(g => !g.game_code); });
  } catch (e) { return false; }
}
/* A finished event as players' screens see it. One that was closed by itself in the last days, with more than one day, is looked at again: the server could close it a day early. */
function bgT2EvOver(ev) {
  try { if (!ev || ev.status !== 'complete') return false; const s = ev.settings || {}; if (s.endedByHand || s.canceled || s.bracketChampion || (Number(ev.num_days) || 1) < 2) return true;
    const u = Date.parse(ev.updated_at || ''); return !(u && Date.now() - u < 3 * 864e5); } catch (e) { return true; }
}
async function bgT2BackToLive(t, days, groups) {   // an organizer's phone: closed too early -> live again
  try {
    if (!t || !t.id || t.status !== 'complete' || bgT2EvOver(t) || !supa || (typeof t2CanManage === 'function' && !t2CanManage(t))) return false;
    if (!days) days = await t2GetDays(t.id); if (!days || !days.length) return false;
    if (!groups) { const r = await supa.from('tournament_groups').select('id,day_id,game_code').in('day_id', days.map(d => d.id)); if (!r || r.error) return false; groups = r.data || []; }
    if (!bgT2DaysLeft(t, days, groups)) return false;
    if (!(await t2Update(t.id, { status: 'live' }))) return false;
    t.status = 'live'; if (typeof _t2Current !== 'undefined' && _t2Current && _t2Current.id === t.id) _t2Current.status = 'live'; return true;
  } catch (e) { return false; }
}
const _t2AutoCompleteTried = new Set();
"""),
 ("""    if (dayIds.length) { try { const { data } = await supa.from('tournament_groups').select('id,game_code').in('day_id', dayIds); groups = data || []; } catch (e) { return; } }
    const started = groups.filter(g => g && g.game_code);
""", """    if (dayIds.length) { try { const { data, error } = await supa.from('tournament_groups').select('id,day_id,game_code').in('day_id', dayIds); if (error) return; groups = data || []; } catch (e) { return; } }
    const started = groups.filter(g => g && g.game_code);
    if (bgT2DaysLeft(t, ds, groups)) return;                      // v2479: the last day is today and somebody has not teed off yet
"""),
 ("""  if (!(await t2Update(t.id, { status: 'complete' }))) { showToast('Could not finish the event — try again'); return; }
""", """  if (!(await t2Update(t.id, { status: 'complete' }))) { showToast('Could not finish the event — try again'); return; }
  try { await t2MergeSettings(t.id, s => { s.endedByHand = Date.now(); }); } catch (e) {}   // v2479: the organizer closed it, so nothing opens it again
"""),
 # starting a day always makes the event live
 ("""(made > 0 || _lostGroups > 0) && t.status !== 'live' && !/complete|completed/.test(String(t.status || ''))) {""", """(made > 0 || _lostGroups > 0) && t.status !== 'live') {   // v2479: also when it had been closed too early"""),
 ("""  try { t2MaybeAutoComplete(t, days); } catch (e) {}
  // Write decided""", """  try { if (t.status === 'complete') { if (await bgT2BackToLive(t, days, [].concat.apply([], days.map(d => (groupsByDay[d.day_number] || []).map(g => Object.assign({ day_id: d.id }, g)))))) {} } else t2MaybeAutoComplete(t, days); } catch (e) {}   // v2479
  // Write decided"""),
 ("""      window._bgT2Published[tid] = sig;
      // Adopt the published""", """      window._bgT2Published[tid] = sig;
      setTimeout(() => { t2Get(tid).then(x => bgT2BackToLive(x)).catch(() => {}); }, 400);   // v2479
      // Adopt the published"""),
 # players' Home
 ("""(_mine || []).filter(ev => ev && ev.status !== 'complete' &&""", """(_mine || []).filter(ev => ev && !bgT2EvOver(ev) /* v2479 */ &&"""),
 ("""          .filter(ev => ev && ev.status !== 'complete' && !(ev.settings && ev.settings.bracketChampion) && !(typeof bgIsDeadEvent""", """          .filter(ev => ev && !bgT2EvOver(ev) /* v2479 */ && !(ev.settings && ev.settings.bracketChampion) && !(typeof bgIsDeadEvent"""),
 ("""supa.from('tournaments').select('id,status,settings').in('id', _sr.map(r => r.tid));""", """supa.from('tournaments').select('id,status,settings,num_days,updated_at').in('id', _sr.map(r => r.tid));"""),
 ("""return !!e && (e.status === 'complete' || !!(e.settings && e.settings.canceled) ||""", """return !!e && (bgT2EvOver(e) || !!(e.settings && e.settings.canceled) ||"""),
]
import re
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'function bgT2DaysLeft(' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:110], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
