# v2182 Tyler decision Q24: signed out, the push-notification switches are greyed out (off, disabled) under a
# "Sign in to turn on notifications" line. Signing in re-enables them (wireNotifPrefs runs again for the account).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("async function wireNotifPrefs() {\n",
  "/* v2182 Tyler decision Q24: guests get the push switches greyed out (off + disabled) with a \"Sign in to turn on\n"
  "   notifications\" line right above the first one. lock=false undoes exactly what lock=true did. */\n"
  "function _bgPushGuestLock(ids, lock) {\n"
  "  try {\n"
  "    (ids || []).forEach(function (id) {\n"
  "      const el = document.getElementById(id); if (!el) return;\n"
  "      const lb = el.closest ? el.closest('label') : null;\n"
  "      if (lock) { el.checked = false; el.disabled = true; el.setAttribute('aria-disabled', 'true'); if (lb) lb.classList.add('bg-np-locked'); }\n"
  "      else if (lb && lb.classList.contains('bg-np-locked')) { el.disabled = false; el.removeAttribute('aria-disabled'); lb.classList.remove('bg-np-locked'); }\n"
  "    });\n"
  "    const first = document.getElementById('np-friend-starts'); const lb0 = first && first.closest ? first.closest('label') : null;\n"
  "    let note = document.getElementById('np-signin-note');\n"
  "    if (lock && lb0 && lb0.parentNode && !note) {\n"
  "      note = document.createElement('div'); note.id = 'np-signin-note'; note.className = 'small-text bg-np-signin';\n"
  "      note.textContent = (typeof bgT === 'function') ? bgT('Sign in to turn on notifications') : 'Sign in to turn on notifications';\n"
  "      lb0.parentNode.insertBefore(note, lb0);\n"
  "    }\n"
  "    if (!lock && note) note.remove();\n"
  "  } catch (e) {}\n"
  "}\n"
  "async function wireNotifPrefs() {\n"),
 ("      return;\n    }\n    let row = null;\n    try { const r = await supa.from('notif_prefs')",
  "      try { _bgPushGuestLock(Object.keys(map), true); } catch (e) {}   // v2182 Tyler decision Q24\n"
  "      return;\n    }\n"
  "    try { _bgPushGuestLock(Object.keys(map), false); } catch (e) {}   // v2182 Tyler decision Q24: signed in -> live switches again\n"
  "    let row = null;\n    try { const r = await supa.from('notif_prefs')"),
 ("  /* v2124: Friends card - message board panel + highlight tiles */",
  "  /* v2182 Tyler decision Q24: greyed-out push switches for guests */\n"
  "  label.bg-np-locked { opacity: .45; cursor: default !important; }\n"
  "  label.bg-np-locked input.bg-sw { cursor: default; }\n"
  "  .bg-np-signin { color: var(--text-muted); font-weight: 600; margin: 0 0 8px; }\n"
  "  /* v2124: Friends card - message board panel + highlight tiles */"),
]
run(E)
