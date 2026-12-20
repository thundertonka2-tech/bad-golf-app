# HANDOFF v2310 — Build 5a + 5c: event book PDF, course logos, vans by group, room tiles, 2v2 Quota / Vegas

Build `v2026.11.2310` (BGVER + BG_BUILD bumped in both files). Base: v2309 (committed "v2309").
Module: `/* v2310 Build 5a */` block after the v2309 block (b6.js in the build workspace) + scripted hooks (patch10.py / patch10_extra.py).

## DATABASE — APPLIED 2026-12-19 (migration `v2310_course_logos_rooms_van_groups`)
`scripts/_to_delete/v2310/v2310_course_logos_rooms_van_groups.sql` (Supabase migration `v2310_course_logos_rooms_van_groups`):
- `course_logos(course_id pk, img data-URL ≤24000 b64 chars, updated_by, updated_at)` — RLS: anyone reads; signed-in inserts as self; only the uploader updates.
- `trip_stays.rooms_list jsonb default '[]'`, `trip_stays.floor_plan text` (storage path in the private `trip-receipts` bucket, `<tripId>/floorplan-<ts>.jpg`).
- `bg_event_page`: `days[].courseLogo` (event's settings.courseLogos[cid], else course_logos); vans get `groups`, `driverName`; **van day is matched to the golf day by date** (trip day N = trips.start_date + N-1 → tournament_days.play_date), so a trip that starts before the golf no longer shifts the vans.
Without it, saving a stay fails (unknown column rooms_list).

## What shipped
1. **2v2 Quota / 2v2 Vegas** — `BG_MATCH_TYPES` += `teamquota` (existing Team Quota day format) and `vegas2` (new): `T2_FORMATS`, `_T2_FMT_GAMES`, launch `games.vegas = { rotate:'fixed', teamA, teamB, t2cup:true }`, `t2FormatFromGames` (only `t2cup` Vegas), `_t2CartCupMatches` Vegas block via `bgVegasCupTotals(g)` (Vegas points per side from calcVegas holeResults), `_h2h`, team-day lists, `BG_EVP_FMT.vegas2`.
2. **Course logos** — `bgCourseLogoPicker(t, cid, name, after)` from the quick-setup checklist row "Course logo" (`clogo|d`). `_bgFitLogoDataUrl` fits the whole logo on white (no square crop) under the safe-picture rule. Saved to `settings.courseLogos[cid]` + `course_logos`. `bgCourseLogoAdopt` copies a shared logo when a day's course is picked. Shown on event page Schedule info card and the book.
3. **Vans by group** — van editor (`_bgTxItemPaint`): "Driver nickname" + "Groups in this van" (from `trip_tee_times`, matched by date via `_bgTxTeeDay`). `bgTxVanGroupToggle` adds/removes that group's players (by account, else name) as riders. Saves `data.groups[]`, `data.driverName`. Plan list: "Van driver · D-Tile", "Groups 1–3".
4. **Room tiles + floor plan** — stay editor `bgTxRoomsEditHtml` / `bgTxRoomsWire` (one room per player), `bgTxStayRoomsRec` uploads the floor plan; stay card `bgTxRoomGridHtml` + "Floor plan" opens a signed-URL sheet. Copy-for-next-year copies rooms_list (not the picture).
5. **Event book** — `bgEventBookPdf(t)` (data: `bgEventBookData(t)` — players, days, groups/members, rounds via loadTourneyRawRounds, cup via `bgEvpCupModel`, trip vans/rooms/floor plan). Buttons: `.bg-ebook-btn` under the Days-list cup bar, Printables "📖 Event book", trip Summary. jsPDF letter portrait; team A blue / team B burnt orange; emoji team logos drawn to PNG.
6. `bgCupLblWin(m)` — result hole counts from the winner's side (in-app result line + book).

## Checks
- node --check; web/iOS app scripts identical; tags balanced.
- qa/qa_v2310_build5a.js 9/9 both files (van groups → riders, nickname save, plan list, rooms one-per-player, floor plan upload path, stay card, no sideways scroll, course logo to event + shared table).
- qa_v2308 38/38 both; t4 stay 26/26; Vegas cup unit check (win 1–0, tie ½–½, side-game Vegas not a cup format).
- Book rendered from the Michigan test event: 10 pages — cover (19–22, projected 19½–22½, day points 4–2, 2–4, 3½–8½, 2–4, 7½–3½), rosters, rooms, 5 day pages with van bands + results, standings + player records.
- Guards: stale-base All clear (161029 / 161032 lines), button-inline, merge-registry All clear. 24 overrides added + build_i18n.

## Follow-up done the same night
- **Test event loaded**: 5 course name-badge logos in the TEST event's `settings.courseLogos` only (NOT in the shared `course_logos` table, so real events at those courses don't get them); Lake house `rooms_list` = Max's 8 rooms (24 players); vans renamed Van 1/2/3 with `groups` [1,2] / [3,4] / [5,6] and nicknames D-Tile / Boo / Gordo. `bg_event_page` verified: 5 course logos, 30 vans with groups + nicknames on the right days.
- **Test scores**: Tyler's unrealistic scores capped (D2G2 h12 7→5, D4G2 h7 6→4, D5G4 h2 7→5, h7 7→5); cup unchanged 19–22 (same day points). Blanking Day 1 scramble per-player scores was refused by the games guard (an entered score is never erased) — left as is; scramble scoring uses the team score.
- **User docs**: Player Guide (140 pp) + Admin Guide (24 pp) rebuilt at v2026.11.2310 into `Documents/`. Team Cup + Event Book sections moved under the Tourney tab. **Generator bug fixed in the run copy**: `callouts()` regex `<p><em>(.*?)</em></p>` spanned paragraphs and turned ~40 pages into one italic Note; now `<p><em>((?:(?!</?p>|<em>).)*?)</em></p>`. The bad-golf-user-docs skill's bundled script still has the old regex — update the skill.
- **Translations**: 178 backlog strings added to overrides (es/ko/ja/zh; game names per game_names.py; no betting words), build_i18n + game_names + backfill run. MISSING now 7, all code fragments (CSS / font list / HTML pieces) — leave.
- **Project**: removed the stale Oct-2 `claude/Bad_Golf_Feature_Inventory_SOURCE.md` (repo `Documents/` copy is the source of truth) to get under the size cap; v2308–v2310 handoffs + Build 5 brief added.

## Notes / open
- Nothing blocking. Commit + push v2310 (Feature Inventory, guides, i18n, handoffs included).
