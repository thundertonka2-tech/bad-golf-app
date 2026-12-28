#!/usr/bin/env python3
"""v2446 (rules) -- patch 07: adding a league sub with the same name as someone already in the league asks "same person?" first.

Tyler, 12/28. Two ACCOUNTS with one name were already told apart (v2357: a nickname). But when either one has no Bad Golf account
the server quietly treated them as the same person and handed back the existing seat (and tied the new account to it).
Now, before the sub is added, the app looks at the league's roster. A member with the same name, where the two cannot be told
apart by account, brings up:
    "There is already a Joe Smith in this league. Is this the same person?"     [Same person]  [Someone else]
  * Same person  -> exactly as before (the existing seat is used). Remembered on this phone for that league, so a regular sub is
    not asked about every week.
  * Someone else -> asks for a nickname (the v2357 prompt); he goes in under it as a new sub. Closing that prompt adds nobody.
Same account on both sides: no question. Two different accounts: the v2357 path, unchanged. Roster cannot be read: as before.
Client only; no server change.
New wording (es / ko / ja / zh added): "Same person?", "Same person", "Someone else",
"There is already a {0} in this league. Is this the same person?".
Usage: python3 scripts/patch_v2446_rules_07_league_sub_same_name.py   (from the repo root; then scripts/i18n/build_i18n.py)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2446_rules_i18n
EDITS = [
 ("async function _rosterLgSubPick(name, phoneHint, hcpHint, pickedUid) {\n",
  "/* v2446 (Tyler 12/28): a sub with the same name as someone already in this league. Two accounts are told apart by v2357; when either one has no\n"
  "   account the server handed back the existing seat without a word. Ask first. Returns null = no question to ask (go on as before),\n"
  "   { same: true } = the same person, { nick } = someone else, goes in under this nickname, false = closed without an answer (add nobody). */\n"
  "async function _lgSubSameName(sid, name, uid) {\n"
  "  let ms = null;\n"
  "  try { const r = await supa.from('league_members').select('id,display_name,status,role,user_id').eq('season_id', sid); ms = (r && !r.error && Array.isArray(r.data)) ? r.data : null; } catch (e) { ms = null; }\n"
  "  if (!ms) return null;                                   // the roster could not be read: as before\n"
  "  const k = _bgPK(name), live = ms.filter(m => m && ['invited', 'requested', 'active'].indexOf(m.status) >= 0);\n"
  "  const hit = live.find(m => _bgPK(m.display_name) === k); if (!hit || !k) return null;\n"
  "  if (uid && hit.user_id) return null;                    // two accounts: the same one is the same person, two different ones are v2357's nickname\n"
  "  const key = 'golf:lg-same:' + sid; let seen = {}; try { seen = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { seen = {}; }\n"
  "  if (seen[k] && seen[k] === hit.id) return { same: true };   // answered \"same person\" for this seat before, on this phone\n"
  "  const who = String(hit.display_name || name);\n"
  "  const yes = await uiConfirm('There is already a ' + who + ' in this league. Is this the same person?', { title: 'Same person?', okLabel: 'Same person', cancelLabel: 'Someone else', danger: false });\n"
  "  if (yes) { try { seen[k] = hit.id; localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {} return { same: true }; }\n"
  "  const skip = {}; live.forEach(m => { const mk = _bgPK(m.display_name); skip[mk] = 1; skip[mk.replace(/ /g, '')] = 1; });   // a nickname is one word: \"JoeSmith\" is still Joe Smith\n"
  "  if (uid) { try { await bgNicksLoad(); } catch (e) {} const nk = await bgTellApart({ _uid: uid, name: name }, skip); return nk ? { nick: nk } : false; }\n"
  "  let cur = '';\n"
  "  for (;;) {   // a guest: the same nickname box, nothing to remember it against\n"
  "    let v = null; try { v = await uiPrompt('There is already a ' + name + ' here. This nickname shows instead of the name.', { title: 'Nickname', okLabel: 'Add', value: cur, defaultValue: cur }); } catch (e) {} if (v == null) return false;\n"
  "    v = bgNickFmt(v).trim(); const bad = bgNickBad(v, skip); if (bad) { try { showToast(bad); } catch (e) {} cur = v; continue; }\n"
  "    return { nick: v };\n"
  "  }\n"
  "}\n"
  "async function _rosterLgSubPick(name, phoneHint, hcpHint, pickedUid) {\n",
  "helper"),
 ("    let add = null;\n    try {\n      add = await supa.rpc('league_add_sub', { p_season_id: sid, p_display_name: name,\n",
  "    try {   // v2446: same name as someone already in the league -> ask before the server treats them as one person\n"
  "      const _sn = await _lgSubSameName(sid, name, uid);\n"
  "      if (_sn === false) return false;                    // closed without an answer: nobody is added\n"
  "      if (_sn && _sn.nick) name = _sn.nick;               // someone else: a new sub under his nickname\n"
  "    } catch (e) {}\n"
  "    let add = null;\n    try {\n      add = await supa.rpc('league_add_sub', { p_season_id: sid, p_display_name: name,\n",
  "ask before adding"),
]
MARK = "async function _lgSubSameName(sid, name, uid) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
v2446_rules_i18n.add({
 'Same person?': {'es': '\u00bfLa misma persona?', 'ko': '\uac19\uc740 \uc0ac\ub78c\uc778\uac00\uc694?', 'ja': '\u540c\u3058\u4eba\u3067\u3059\u304b\uff1f', 'zh': '\u662f\u540c\u4e00\u4e2a\u4eba\u5417\uff1f'},
 'Same person': {'es': 'La misma persona', 'ko': '\uac19\uc740 \uc0ac\ub78c', 'ja': '\u540c\u3058\u4eba', 'zh': '\u540c\u4e00\u4e2a\u4eba'},
 'Someone else': {'es': 'Otra persona', 'ko': '\ub2e4\ub978 \uc0ac\ub78c', 'ja': '\u5225\u306e\u4eba', 'zh': '\u53e6\u4e00\u4e2a\u4eba'},
 'There is already a {0} in this league. Is this the same person?': {
   'es': 'Ya hay un {0} en esta liga. \u00bfEs la misma persona?', 'ko': '\uc774 \ub9ac\uadf8\uc5d0 \uc774\ubbf8 {0} \ub2d8\uc774 \uc788\uc5b4\uc694. \uac19\uc740 \uc0ac\ub78c\uc778\uac00\uc694?',
   'ja': '\u3053\u306e\u30ea\u30fc\u30b0\u306b\u306f\u3059\u3067\u306b{0}\u3055\u3093\u304c\u3044\u307e\u3059\u3002\u540c\u3058\u4eba\u3067\u3059\u304b\uff1f', 'zh': '\u8fd9\u4e2a\u8054\u8d5b\u91cc\u5df2\u7ecf\u6709\u4e00\u4f4d{0}\u3002\u662f\u540c\u4e00\u4e2a\u4eba\u5417\uff1f'}})
