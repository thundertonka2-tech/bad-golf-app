# HANDOFF v2309 — Team cup standings, day results, player scorecard tiles, event Schedule

Build: `v2026.11.2309` (BGVER + BG_BUILD bumped in golf-app.html and www/index.html). Base: v2308 (committed as "V2308").

## What Tyler asked for (12/19)
1. Days list: show the team score, which team won each match, and the points.
2. Roster cards: team logos, or the Bad Golf circle when none.
3. Opened group: "give each player their own tile so we can open the full scorecard from here."
4. Day results: "don't limit it to just CTP — show all the results for individual day games", in the app's tile look.
5. (Build 5 part b) Event page: daily schedule with vans and tee times; standings per day + total after the trip.

## What shipped
**In-app Days list (renderT2List)**
- `t2CupBarHtml(t, infos)` — team score bar above the Days label (logo + name over big score; Live pill + projected in the bottom row).
- `t2DayCupHtml(t, st.gs)` — per-day points in the Day header.
- `t2GrpCupHtml(t, info)` — group result line (wins · pts · holes / Halved · ½ pt each / Live). Points: 1 per match, ½ each tie (Tyler's answer).
- `t2GrpTilesHtml(info)` — replaces the Net/Gross table for groups with a card:
  - stroke/match rounds → `.t2-grp-pt` player tiles (avatar, full name, Net · Gross · HCP, big net-to-par). Tap → `t2GrpScSheet(code, pid)`: a bottom sheet with `bgScStandHtml` for the whole group, that player opened. The sheet wrapper carries `bg-lv-tiles` so it picks up the bgss container query styles (without it the card is crushed).
  - scramble / ryder rounds → `.t2-grp-team` tiles (team score, holes won) that open the round.
- `t2DayGamesHtml(t, st.gs)` — "Day games" tile at the end of each day fold: `bgPotRowsForEvent(t, dayRounds)` (field skins, CTP per hole with distance, long putt, side pools, birdie bump, quota pools, long drive, Nassau) + `bgPotRowsForRound` for every group (labelled "— Group N"), rendered with `_bgPotTableHtml`. Same rows as the "every game" breakdown screen, limited to that day.
- `t2TeamLogoOrBg(t, k, size)` — roster cards in openT2Summary use the team logo or `BadGolfIcon.jpg` circle.

**Event page (bgEventPageOpen)**
- Leaderboard tab: `bgEvpCupHtml(D)` cup card — logos, totals, projected, day table, "Every match result", "Player records" (W-L-H, pts).
- Tee tab → **Schedule** when the event has vans or a cup: `bgEvpScheduleHtml` — per day Course / Format · match play / Tee times / CTPs, van cards (time, To the course / Ride back, Van driver, seats, riders), groups with team-colored names + results.
- DB: migration `v2309_event_page_schedule_vans_teams` — `bg_event_page` now returns days[].format/mtype/ctp, groups[].teams, settings logos, vans[] (from trip_plan_items kind='car').

**Labels**: van direction is "Ride back" and the person is "Van driver" (plain "Back"/"Driver" translated as "go back"/the golf club).

## Test event (live DB)
"TEST — Michigan 2026" (join MICMCS, id 5c255955-89a6-4616-8604-fc6d53d3b449), Dec 15–19, 24 players (Tyler + 23 "-Test"), 30 groups MI26D{day}G{group}. Days 1–4 complete; Day 5 Tyler's group (MI26D5G4) has hole 18 blank for all four. Cup 19–22, projected 19½–22½. Whole-field CTP on two holes a day; every group now has a closest ball logged on every CTP hole (60 entries; Tyler's group hole 18 not a CTP hole). Trip 5154ed77… has 3 vans/day (8 seats) to and from the course.

## Checks run
- node --check; web/iOS app scripts identical; script open/close counts; ends with </html>.
- Playwright at 390px: 96 player tiles, 12 team tiles, 5 Day games tiles (CTP winners per day), sheet opens/toggles/closes, no page errors; event page tabs + cup + no horizontal overflow.
- qa_v2308 38/38 both files; t4 stay tests 26/26.
- Guards: stale-base All clear (160433 / 160436 lines), button-inline All clear, merge-registry All clear, i18n warn-only (4 new "2v2 …" format names stay English per glossary).
- 21 translation overrides added (es/ko/ja/zh) + build_i18n run.

## Still open (Build 5)
- 5a: quota2 / vegas2 team match types; course logo upload per day; vans pick matches + driver nickname; structured rooms + floor-plan picture.
- 5c: Event book PDF (cover with logos, rosters, rooms; one page per day with vans, matches, results, day + overall points).
- Player/Admin Guide PDFs not regenerated since v2307.
