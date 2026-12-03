# v2182 Tyler decision Q22: Guests -- the creator of a round on this phone owns it. A round a signed-out guest
# starts is recorded on the phone (golf:created-here); signed out, such a round can be reopened and removed from
# its Games sheet / Round complete, opens as the guest's own round, and is restored after a relaunch even when the
# guest is not one of its players (a scorekeeper) or has no name set. Signed in, nothing changes.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 ("async function bgRoundViewerAccess(g) {\n",
  "/* v2182 Tyler decision Q22: \"the creator of a round on this phone owns it\". Rounds a GUEST starts are listed on\n"
  "   the phone (personal localStorage key, newest 400). Only consulted while signed out -- an account keeps its\n"
  "   createdByUid / name rules. */\n"
  "const KEY_BG_CREATED_HERE = 'golf:created-here';\n"
  "function bgMarkCreatedHere(code) {\n"
  "  try {\n"
  "    if (!code) return;\n"
  "    let a = []; try { a = JSON.parse(localStorage.getItem(KEY_BG_CREATED_HERE) || '[]'); } catch (e) { a = []; }\n"
  "    if (!Array.isArray(a)) a = [];\n"
  "    a = a.filter(c => c !== String(code)); a.push(String(code)); if (a.length > 400) a = a.slice(-400);\n"
  "    localStorage.setItem(KEY_BG_CREATED_HERE, JSON.stringify(a));\n"
  "  } catch (e) {}\n"
  "}\n"
  "function bgCreatedHere(g) {\n"
  "  try {\n"
  "    if (!g || !g.code) return false;\n"
  "    if (typeof isSignedIn === 'function' && isSignedIn()) return false;\n"
  "    let a = []; try { a = JSON.parse(localStorage.getItem(KEY_BG_CREATED_HERE) || '[]'); } catch (e) { a = []; }\n"
  "    return Array.isArray(a) && a.indexOf(String(g.code)) >= 0;\n"
  "  } catch (e) { return false; }\n"
  "}\n"
  "async function bgRoundViewerAccess(g) {\n"),
 ("    try { out.manage = !!(_authUser && g.t2 && Array.isArray(g.t2.managerIds) && g.t2.managerIds.indexOf(_authUser.id) !== -1); } catch (e) {}\n",
  "    try { out.manage = !!(_authUser && g.t2 && Array.isArray(g.t2.managerIds) && g.t2.managerIds.indexOf(_authUser.id) !== -1); } catch (e) {}\n"
  "    try { if (!out.manage && bgCreatedHere(g)) out.manage = true; } catch (e) {}   // v2182 Tyler decision Q22: a guest owns the rounds started on this phone\n"),
 ("    if (typeof roundManagedByMe === 'function' && roundManagedByMe(g)) return true;\n    if (!g.createdBy) return true;",
  "    if (typeof roundManagedByMe === 'function' && roundManagedByMe(g)) return true;\n"
  "    if (bgCreatedHere(g)) return true;   // v2182 Tyler decision Q22\n"
  "    if (!g.createdBy) return true;"),
 ("  const mine = await gameHasMe(g);\n  if (!mine) {\n    state.game = g;",
  "  const mine = (await gameHasMe(g)) || bgCreatedHere(g);   // v2182 Tyler decision Q22: the guest who started it here plays / corrects it\n  if (!mine) {\n    state.game = g;"),
 ("  if (!(await gameHasMe(g))) {\n    try { await safeSet(KEY_LAST, '', false); } catch (e) {}\n    return;\n  }",
  "  if (!(await gameHasMe(g)) && !bgCreatedHere(g)) {   // v2182 Tyler decision Q22: a guest scorekeeper keeps the round he started here\n    try { await safeSet(KEY_LAST, '', false); } catch (e) {}\n    return;\n  }"),
 ("    let creatorName = null;\n    try { creatorName = await getMeName(); } catch (e) {}\n    const game = {\n      code,\n",
  "    let creatorName = null;\n    try { creatorName = await getMeName(); } catch (e) {}\n"
  "    try { if (typeof isSignedIn === 'function' && !isSignedIn()) bgMarkCreatedHere(code); } catch (e) {}   // v2182 Tyler decision Q22: a guest owns what he starts on this phone\n"
  "    const game = {\n      code,\n"),
]
run(E)
