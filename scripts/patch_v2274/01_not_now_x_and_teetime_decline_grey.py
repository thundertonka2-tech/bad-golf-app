#!/usr/bin/env python3
# v2274 -- Tyler 12/12 18:12 ("1 - yes 2 - yes"):
#  1. Game invite and Friend request pop-ups get the boxed X top-right meaning "not now": the pop-up closes, nothing is
#     answered, and that same invite/request does not pop up again until the app is reopened (it stays in Inbox / Friends).
#  2. The tee-time "Decline" buttons are the grey secondary button, like the other Declines. "Cancel tee time" stays red.
#     python3 01_not_now_x_and_teetime_decline_grey.py golf-app.html www/index.html
import sys
TAG = '01_not_now_x_and_teetime_decline_grey'
X = '<button type="button" class="bg-btn bg-btn--ghost bg-btn--icon bg-shx" aria-label="Not now" onclick="bgInviteNotNow(\'%s\')"></button>'
EDITS = [
 ('<div class="modal-overlay" id="incoming-invite-modal">\n  <div class="modal" style="max-width:420px">\n    <h2 id="incoming-invite-title">Game invite</h2>\n',
  '<div class="modal-overlay" id="incoming-invite-modal">\n  <div class="modal bg-shx-box" style="max-width:420px">\n    <h2 id="incoming-invite-title" class="bg-shx-ttl">Game invite</h2>\n    ' + X % 'invite' + '\n', 1, 'invite X'),
 ('<div class="modal-overlay" id="friend-request-modal">\n  <div class="modal" style="max-width:420px">\n    <h2>Friend request</h2>\n',
  '<div class="modal-overlay" id="friend-request-modal">\n  <div class="modal bg-shx-box" style="max-width:420px">\n    <h2 class="bg-shx-ttl">Friend request</h2>\n    ' + X % 'friend' + '\n', 1, 'friend X'),
 ("function showIncomingFriendRequest(edge, fromName) {\n  if (!edge) return false;\n",
  "/* v2274 (Tyler 12/12): the X on the Game invite / Friend request pop-up = \"not now\". Nothing is answered; that one\n"
  "   stays quiet until the app is reopened and is still in Inbox / Friends. */\n"
  "const _bgNotNow = new Set();\n"
  "function bgInviteNotNow(kind) {\n"
  "  try {\n"
  "    if (kind === 'friend') {\n"
  "      const e = _pendingFriendReq; _pendingFriendReq = null;\n"
  "      if (e && e.id != null) _bgNotNow.add('f:' + e.id);\n"
  "      const m = document.getElementById('friend-request-modal'); if (m) m.classList.remove('show');\n"
  "    } else {\n"
  "      const inv = _pendingInvite; _pendingInvite = null;\n"
  "      if (inv) _bgNotNow.add('i:' + (inv.id != null ? inv.id : String(inv.game_code || '')));\n"
  "      const m = document.getElementById('incoming-invite-modal'); if (m) m.classList.remove('show');\n"
  "      setTimeout(function () { try { checkPendingInvites(); } catch (e) {} }, 700);   // the next waiting invite, if any\n"
  "    }\n"
  "  } catch (e) {}\n"
  "}\n"
  "function showIncomingFriendRequest(edge, fromName) {\n  if (!edge) return false;\n"
  "  if (edge.id != null && _bgNotNow.has('f:' + edge.id)) return false;   // v2274: \"not now\"\n", 1, 'not-now helper'),
 ("  { const _m = document.getElementById('incoming-invite-modal'); if (_m && _m.classList.contains('show')) return false; }\n  const code0 = String(inv.game_code || '');\n",
  "  { const _m = document.getElementById('incoming-invite-modal'); if (_m && _m.classList.contains('show')) return false; }\n"
  "  try { if (_bgNotNow.has('i:' + (inv.id != null ? inv.id : String(inv.game_code || '')))) return false; } catch (e) {}   // v2274: \"not now\"\n"
  "  const code0 = String(inv.game_code || '');\n", 1, 'invite guard'),
 ('<button class="bg-btn bg-btn--danger times-act times-act-danger" onclick="timesDecline(', '<button class="bg-btn bg-btn--ghost times-act times-act-ghost" onclick="timesDecline(', 2, 'tee time Decline'),
 ('<button class="bg-btn bg-btn--danger times-act times-act-danger" onclick="timesDeclineSched(', '<button class="bg-btn bg-btn--ghost times-act times-act-ghost" onclick="timesDeclineSched(', 1, 'tee time Decline (scheduled)'),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, cnt, name in EDITS:
        assert src.count(old) == cnt, '%s: %s: %s expected %d match(es), got %d' % (TAG, path, name, cnt, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s (%d edits)' % (TAG, len(EDITS)), path)
