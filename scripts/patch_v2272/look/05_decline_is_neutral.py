#!/usr/bin/env python3
"""v2263 look 05 -- approved #23 (Tyler 12/12): "Decline" on Friend request and Game invite is the neutral grey
secondary button (the same one as Cancel), not destructive red. Declining deletes nothing; red is for destructive
actions only. Three buttons: the Game invite pop-up, the Friend request pop-up, and the Decline beside each request
in the Friends tab's request list. Class change only -- same label, same ids, same handlers.
   python3 05_decline_is_neutral.py golf-app.html www/index.html"""
from _common import run
run([
 ('<button class="bg-btn bg-btn--danger" id="incoming-invite-decline"', '<button class="bg-btn bg-btn--ghost" id="incoming-invite-decline"', 'game invite Decline'),
 ('<button class="bg-btn bg-btn--danger" id="friend-request-ignore"', '<button class="bg-btn bg-btn--ghost" id="friend-request-ignore"', 'friend request Decline'),
 ("""'<button class="bg-btn bg-btn--danger bg-btn--sm small fr-decline" data-id="' + e.id + '" style="border-color:var(--danger)">""", """'<button class="bg-btn bg-btn--ghost bg-btn--sm small fr-decline" data-id="' + e.id + '">""", 'friends list request Decline'),
])
