#!/usr/bin/env python3
"""v2479, part 1. Found in the live log of 12/30: an organizer who is not an app admin could never save a tourney logo ("Couldn't save the picture"). The save went up as
"insert or replace"; the server checks the insert half against an empty list, so every other tourney's logo looked like one he was adding. It is now a plain update of the
row, and one more try on the newest list when somebody else saved a logo in the same moment. A scheduled round's picture that can't be saved says so. Safe to run twice."""
R = [
 ("""    const before = JSON.stringify(m); m = Object.assign({}, m); m[id] = url || '';
    try { bgLsSet(KEY_EVENT_IMGS, before); } catch (e) {}
    const ok = await safeSet(KEY_EVENT_IMGS, JSON.stringify(m), true);
""", """    let before = JSON.stringify(m), ok = false; m = Object.assign({}, m); m[id] = url || '';
    // v2479: update, never insert-or-replace: the server's check on the insert half refused every organizer who is not an app admin
    let rowThere = true;
    for (let i = 0; i < 2 && !ok && rowThere; i++) {
      if (i) { const r2 = await _promiseTimeout(supa.from('games').select('data').eq('code', 'shared:event-images').maybeSingle(), 7000, 'eventImgs'), d2 = r2 && !r2.error && r2.data && r2.data.data; if (!d2 || typeof d2 !== 'object') break; before = JSON.stringify(d2); m = Object.assign({}, d2); m[id] = url || ''; }
      const u = await _promiseTimeout(supa.from('games').update({ data: m, updated_at: new Date().toISOString() }).eq('code', 'shared:event-images').select('code'), 9000, 'eventImg');
      if (u && !u.error) { ok = !!(u.data && u.data.length); rowThere = ok; }
    }
    if (ok) { try { _singletonWroteAt[KEY_EVENT_IMGS] = Date.now(); bgLsSet(KEY_EVENT_IMGS, JSON.stringify(m)); _singletonDirty[KEY_EVENT_IMGS] = false; _persistDirty(); } catch (e) {} }
    else if (!rowThere) { try { bgLsSet(KEY_EVENT_IMGS, before); } catch (e) {} ok = await safeSet(KEY_EVENT_IMGS, JSON.stringify(m), true); }   // the very first picture ever: no row to update yet
"""),
 ("""    try { await setEventImg(existingId || _newTourneyId, state.pendingEventImg || ''); } catch (e) {}
""", """    try { if (!(await setEventImg(existingId || _newTourneyId, state.pendingEventImg || '')) && state.pendingEventImg) showToast("Couldn't save the picture \\u2014 check your connection"); } catch (e) {}
"""),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'v2479: update, never insert-or-replace' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
