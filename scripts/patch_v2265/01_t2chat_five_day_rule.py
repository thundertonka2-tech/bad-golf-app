#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Tournament chat: the message board's 5-day rule (Tyler 12/12: tournament chat gets "the same rule").

What the chat row is: games row 't2chat-<event id>' = one list of messages. 470 of the 472 messages stored
today are AUTOMATIC posts (birdie, long putt, closest to the pin, first place, long drive). Those posts are
also the "already announced" record: a second phone announcing the same birdie is ignored because a post
with that fixed id (bird:<round>|<hole>|<player>, lp:..., ctp:..., lead:<day>:...) is already in the row.

What this patch does (app side; the server side is migrations/04_prune_stamps_and_t2chat.sql):
  1. The tournament chat SHOWS only messages from the last 5 days (a message with no time is kept, exactly
     like the board's rule). No new wording: an empty chat reads "No messages yet" as it always has.
  2. The phone still never deletes anything when it saves. t2ChatPost has no copy of its own -- it re-reads
     the row from the server before every save and only saves if nobody changed the row in between -- so a
     phone cannot bring back messages the nightly job removed, and the "already announced" records of an
     event in progress are never dropped by a phone. (Unchanged; pinned by the test.)
  3. A round REOPENED more than 5 days after it was played no longer announces to the field. Its old
     birdie / long-putt / first-place posts have been cleaned up by then, so without this, stepping through
     the holes to correct a score would announce week-old birdies as new. Typed chat is not affected, and a
     round reopened inside 5 days behaves as before.

League chat (same rows, keyed by the season id) has its own feed (lgChatFeed) and is NOT changed.

usage: 01_t2chat_five_day_rule.py golf-app.html www/index.html
"""
import sys
PATCH = '01_t2chat_five_day_rule'
EDITS = [
    ("""function t2ChatCode(tid) { return 't2chat-' + tid; }
""",
     """function t2ChatCode(tid) { return 't2chat-' + tid; }
/* Tyler 12/12: tournament chat gets the message board's rule -- a message older than 5 days is not shown.
   The nightly server job (bg_t2chat_prune) is what deletes; the phone only HIDES and never drops a message when it
   saves, because the automatic posts double as the "already announced" record. No time on a message = keep it. */
const T2CHAT_TTL_MS = 5 * 24 * 60 * 60 * 1000;
function t2ChatFresh(msgs) {
  const cut = Date.now() - T2CHAT_TTL_MS;
  return (Array.isArray(msgs) ? msgs : []).filter(m => { if (!m) return false; const t = Number(m.ts) || 0; return !t || t >= cut; });
}
/* An automatic post carries a fixed id so the same moment is announced once. After 5 days that record is cleaned up,
   so a round REOPENED more than 5 days after it was played must not announce its old birdies to the field again. */
function t2ChatStaleReopen(tid, msg) {
  try {
    if (!msg || msg.kind !== 'system' || !msg.id) return false;
    const g = (typeof state !== 'undefined' && state) ? state.game : null;
    if (!g || !g.reopenedAt || !g.t2 || g.t2.tournamentId !== tid) return false;
    if (msg.code && g.code && msg.code !== g.code) return false;
    const born = Number(g.firstScoreAt) || Number(g.createdAt) || 0;
    return born > 0 && (Date.now() - born) > T2CHAT_TTL_MS;
  } catch (e) { return false; }
}
""",
     'chat: 5-day helper + reopened-old-round check'),
    ("""  const feed = document.getElementById('t2chat-feed-' + tid); if (!feed) return;
  msgs = Array.isArray(msgs) ? msgs : [];
""",
     """  const feed = document.getElementById('t2chat-feed-' + tid); if (!feed) return;
  msgs = t2ChatFresh(msgs);   /* last 5 days only (same rule as the message board) */
""",
     'chat feed: show the last 5 days'),
    ("""    const m = Object.assign({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now() }, msg);
""",
     """    const m = Object.assign({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now() }, msg);
    if (t2ChatStaleReopen(tid, msg)) return false;   /* a round reopened 5+ days later does not re-announce */
""",
     'chat post: a round reopened 5+ days later does not re-announce'),
]


def main(paths):
    if not paths:
        print(__doc__); return 2
    rc = 0
    for p in paths:
        src = open(p, encoding='utf-8').read()
        if 'function t2ChatFresh(' in src:
            print('%s: %s already applied' % (p, PATCH)); continue
        for old, new, name in EDITS:
            assert src.count(old) == 1, '%s: %s (found %d)' % (p, name, src.count(old))
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
        print('%s: %s applied (%d edits)' % (p, PATCH, len(EDITS)))
    return rc


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
