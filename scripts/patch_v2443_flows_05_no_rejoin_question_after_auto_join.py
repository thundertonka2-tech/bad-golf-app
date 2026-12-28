#!/usr/bin/env python3
"""v2443 overnight QA (flows) -- patch 05: no "Rejoin your round?" question on top of a round the app just put you in.

A player added by account opens the app. Two things start at once: the auto-join (v2032: "join with no prompt") and the
"a round you're in is live -- Rejoin?" finder (v2298 made every recent invite a candidate). The finder checked "already
in it?" BEFORE it read the round from the cloud and asked AFTER, so on a slow connection the auto-join landed in
between and the player sat on the score screen with a "Rejoin your round? Join now / Dismiss" box over it.
Tapping Join now then swapped the round on screen for the finder's older copy.
Now: the finder looks again after the read; if the question is already up when the auto-join lands it is dismissed;
and "Join now" on a round the phone is already in changes nothing.
Usage: python3 scripts/patch_v2443_flows_05_no_rejoin_question_after_auto_join.py   (from the repo root)
"""
EDITS = [
 ("      if (!iAmPlayer(g) || declinedByMe(g)) continue;   // not my round / I opted out\n      _rejoinPrompted.add(code);",
  "      if (!iAmPlayer(g) || declinedByMe(g)) continue;   // not my round / I opted out\n      if (state.game && state.game.code === code && !state.viewOnlyMode) continue;   // v2443: the auto-join landed while the round was being read -- no second question\n      _rejoinPrompted.add(code);",
  "look again after the read"),
 ("      const ok = await uiConfirm(\n        'A round you\\'re in is live right now at ' + course + '.' + (who ? '\\n\\n' + who : '') + '\\n\\nJump back in?',\n        { title: 'Rejoin your round?', okLabel: 'Join now', cancelLabel: 'Dismiss', danger: false }\n      );\n      if (ok) {\n        state.game = g;",
  "      const _rjP = uiConfirm(\n        'A round you\\'re in is live right now at ' + course + '.' + (who ? '\\n\\n' + who : '') + '\\n\\nJump back in?',\n        { title: 'Rejoin your round?', okLabel: 'Join now', cancelLabel: 'Dismiss', danger: false }\n      );\n      try { window._bgRejoinAsk = { code: code, fn: document.getElementById('ui-confirm-ok').onclick }; } catch (e) {}   // v2443: which question is up (so the auto-join can take down this one and no other)\n      const ok = await _rjP;\n      try { window._bgRejoinAsk = null; } catch (e) {}\n      if (ok && state.game && state.game.code === code && !state.viewOnlyMode) return;   // v2443: already in it (auto-join) -- keep the newer copy on screen\n      if (ok) {\n        state.game = g;",
  "remember the question; Join now on a round I am already in"),
 ("  try { await acceptIncomingInvite(inv, { auto: true }); } catch (e) { try { console.warn('[BG v2032] auto-join', e); } catch (e2) {} }\n  return true;   // handled either way -- never fall through to a second screen",
  "  try { await acceptIncomingInvite(inv, { auto: true }); } catch (e) { try { console.warn('[BG v2032] auto-join', e); } catch (e2) {} }\n  try {   // v2443: the \"Rejoin your round?\" question for this very round is up -- the player is in now, take it down\n    const _ra = window._bgRejoinAsk;\n    if (_ra && _ra.code === code0 && state.game && state.game.code === code0 && !state.viewOnlyMode) {\n      const _rm = document.getElementById('ui-confirm-modal'), _ro = document.getElementById('ui-confirm-ok'), _rc = document.getElementById('ui-confirm-cancel');\n      if (_rm && _rm.classList.contains('show') && _ro && _ra.fn && _ro.onclick === _ra.fn && _rc) _rc.click();\n    }\n  } catch (e) {}\n  return true;   // handled either way -- never fall through to a second screen",
  "auto-join takes the question down"),
]
MARK = "// v2443: the auto-join landed while the round was being read"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
