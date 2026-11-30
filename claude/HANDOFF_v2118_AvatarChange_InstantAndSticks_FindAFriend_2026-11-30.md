# v2118 — photo / avatar change shows instantly and sticks; "Find a Friend" (2026-11-30)

**Tyler, 11/30 09:51:** "I tried changing my photo and my avatar but nothing happens once i select them"
**Tyler, 11/30 09:52:** "Change this title from Friend request to Find a Friend"

## What was wrong (photo / avatar)
Reproduced in a browser. `bgApplyMyAvatar` awaited the whole cloud roster read-merge-write, then the profile write, BEFORE touching the screen — the picker stayed open with no confirmation for as long as that took (about 40 s with the cloud unreachable). Afterwards the old picture could still show because:
- the by-name photo map (`_bgAvatarByName`) was built once per session and never rebuilt;
- a round's players carry a copy of the photo from when the round was made, and the new tiles prefer that copy;
- any save from an older roster snapshot (this device or another) wrote the old photo back, and the launch-time heal only filled in a MISSING photo.

Checked in the database: Tyler's account photo and roster photo are identical and are not one of the 20 Bad Golf avatars — so the avatar pick he made never reached the cloud (or was overwritten). Which of the causes above hit him on the day is not proven; all are fixed.

## What changed
- Tap → the picture changes straight away (profile preview, Home, crew, pickers, tiles, open round), picker closes, toast. Save runs behind (`bgMyAvSaveBehind`).
- The choice is pinned on the device (`localStorage bg_my_av_pin` = uid, name, picture, pending). `_getPlayerRosterUncached` applies the pin to every read, so an older snapshot can't put the old picture back. `bgAvCircleHtml` uses the pin for my circle (same account, or same name with no account id), over a round's old copy.
- `saveMyAvatarToCloud` now returns success; a failed send keeps `pending` and toasts "Saved on this device — it will sync when you are back online".
- `healMyAvatarFromCloud` (launch): a pending change is sent first; otherwise the account row is the photo of record — a photo changed on another device is adopted and the pin cleared.
- Avatar picker uses the picture already on screen (no second download); the tapped avatar gets a ring.
- Card title "👥 Friend requests" → "👥 Find a Friend" (and the "No friends yet" hint that names it). Translated es/ko/ja/zh.

## Code / QA
- `scripts/patch_v2118_avatar_change_instant_and_sticks_find_a_friend.py` (both html files)
- `qa/qa_v2118_avatar_change_instant_sticks_find_a_friend.js` — 26 checks, 390 light / 320 dark, both files; serves the app over http and blocks the cloud. First test coverage this flow has had. Takes ~110 s per file (waits out the blocked save).

## Not checked
- Not run against the live cloud or on a real phone — Tyler to confirm on his account.
- A finished round saved to the cloud keeps the photo copy it was made with; other people viewing that round see my new photo only through their own profile list refresh.
- Another person's device still shows my old photo until its profile list refreshes (60 s cache).

## Still open (Tyler testing, unchanged)
1. Own scorecard tile closed on the Score screen and leaderboard?
2. Keep or remove "Tournament total" on a tournament round's round-complete screen?
- App Store text still covers only through v2113.
