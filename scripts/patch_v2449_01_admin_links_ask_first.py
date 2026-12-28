#!/usr/bin/env python3
"""v2449 01 (Tyler 12/28) -- the admin maintenance links (?stateimport=, ?statsreset=, ?sweepimport= ...) no longer start by themselves for whoever
opens them. One gate: the link is held, the account must be an app admin, and he is asked once; then the page reloads and the tool runs as before.
Run from the repo root; both html files; safe to run twice."""
EDITS = [
 ("function isSignedIn() { return !!_authUser; }\n",
  "/* v2449 (Tyler 12/28): admin maintenance links ask first. This runs before any tool reads the address: a link nobody has OK'd is taken out of the\n"
  "   address (so nothing starts), then bgAdminLinkAsk() checks the account and asks; a yes reloads the same address once, with the OK in this tab. */\n"
  "const BG_ADMIN_LINK_RX = /[?&](courseimport|courseoverride|stateimport|osmimport|nextstate|coursecheck|coursegaps|courselist|contactimport|coursecleanup|multinine|dupcleanup|mergeplayer|statsreset|statecheck|statefill|gpsimport|courseremove|verifystate|finalize|sweepimport)(=|&|#|$)/i;\n"
  "const BG_ADMIN_LINK = (() => {\n"
  "  try {\n"
  "    const full = (location.search || '') + (location.hash || ''), m = BG_ADMIN_LINK_RX.exec(full);\n"
  "    if (!m || DEV_ADMIN_OVERRIDE) return null;\n"
  "    let okd = ''; try { okd = sessionStorage.getItem('bg_admin_link_ok') || ''; sessionStorage.removeItem('bg_admin_link_ok'); } catch (e) {}\n"
  "    if (okd && okd === full) return null;\n"
  "    history.replaceState(history.state, '', location.pathname);\n"
  "    return { full: full, name: m[1].toLowerCase() };\n"
  "  } catch (e) { return null; }\n"
  "})();\n"
  "async function bgAdminLinkAsk() {\n"
  "  const L = BG_ADMIN_LINK; if (!L || L.asked) return; L.asked = true;\n"
  "  try {\n"
  "    for (let i = 0; i < 240 && !_authUser; i++) await new Promise(r => setTimeout(r, 500));   // time to sign in first\n"
  "    if (!_authUser) return;\n"
  "    for (let i = 0; i < 3 && !isAdmin(); i++) { try { await fetchMyRole(); } catch (e) {} if (!isAdmin()) await new Promise(r => setTimeout(r, 700)); }\n"
  "    if (!isAdmin()) { showToast('That link is for admins only.', 'warn'); return; }\n"
  "    if (!(await uiConfirm('This link starts an admin tool: ' + L.name, { title: 'Start this admin tool?', okLabel: 'Start', cancelLabel: 'Cancel' }))) return;\n"
  "    sessionStorage.setItem('bg_admin_link_ok', L.full); location.replace(location.pathname + L.full); if (/^#/.test(L.full)) location.reload();\n"
  "  } catch (e) {}\n"
  "}\n"
  "if (BG_ADMIN_LINK) setTimeout(bgAdminLinkAsk, 1500);\n"
  "function isSignedIn() { return !!_authUser; }\n", 'the gate'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read(); done = 0
    for old, new, name in EDITS:
        if new in s: done += 1; continue
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    if done == len(EDITS): print('already applied:', f); continue
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
