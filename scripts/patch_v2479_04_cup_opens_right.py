#!/usr/bin/env python3
"""v2479, part 4. (a) An event that is being played opens on its Review page again (v1573): one setup step never filled in (a later day, handicap rules) dropped the organizer into
the setup wizard, even after the last day. (b) Only an organizer's phone stores the cup standings; every player's phone tried on each open and was refused by the server.
Safe to run twice."""
R = [
 ("    _t2WizStep = Math.max(0, Math.min(_t2WizStep, wFirst, wSteps.length - 1));\n", "    _t2WizStep = Math.max(0, Math.min(_t2WizStep, (_t2Played && !_t2ForceEdit) ? wSteps.length - 1 : wFirst, wSteps.length - 1));   // v2479: a step left open does not pull a live event back into setup\n"),
 ("      if (inserts.length) { try { await supa.from('tournament_matches').insert(inserts); }", "      if (inserts.length && t2CanManage(t)) { try { await supa.from('tournament_matches').insert(inserts); }"),
 ("    await t2UpsertStandings(rows);\n  } catch (e) { console.warn('t2 persist failed", "    if (t2CanManage(t)) await t2UpsertStandings(rows);   // v2479: the server takes these from an organizer only\n  } catch (e) { console.warn('t2 persist failed"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'v2479: a step left open does not pull' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:110], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
