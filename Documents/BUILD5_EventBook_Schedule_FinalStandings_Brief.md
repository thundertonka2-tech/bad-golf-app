# Build 5 brief — Max's "Michigan 2026" book in the app (2026-12-19)

Source: Max's hand-made PDF (6 pages, Dirty Dozen, May 31 – June 4): a cover (event + team logos, dates, each day's course logo + format, both rosters with HCPs, house floor plan with who sleeps where) and one page per day (course logo, Course / Format / Tee times / CTP holes, van bands "VAN FOR MATCHES 1-3 DEPARTS AT 7:40 AM (D-TILE)", each match with time, both sides in team colours, result 1 UP / 7&6 / A/S / quota +/-, winner bold, Day points + Overall with team logos).
Tyler: support everything on it in the app, produce a PDF like it (or better), show daily schedules on the live leaderboard, and after the trip show day-by-day + overall team standings.
Base: v2308. Run each part in a fresh chat with the bad-golf-deploy skill.

## Tyler's calls (2026-12-19)
- 2v2 Quota and 2v2 Vegas become team match types: **1 point per match** (better team quota +/- or Vegas total wins; tie = ½ each).
- **Course logos: uploaded per day** on the Course step, then reused for that course everywhere.
- **Vans pick matches** on a tourney day (riders fill in from those players); driver can be a nickname (D-Tile, Boo).
- Rooming: **both** — room tiles (room name + who's in it, from the trip) drawn as a room grid, plus an optional floor-plan picture.
- Live leaderboard daily schedule: **vans (time, driver, matches), matches (tee time + players, HCPs, team colours, your match highlighted), course / format / CTP holes**. Not plan items.
- Final view: **team totals + points by day, every match result by day, player records (W-L-H, points won)**.
- Event book PDF: **printable any time, fills in as it goes** (blank result boxes before, results + points after).

## Part 5a — setup gaps
1. Match types: add `quota2` (2v2 Quota) and `vegas2` (2v2 Vegas) to BG_MATCH_TYPES / BG_MT_GAME_KEYS; match engine + Matches board (2v2) + team points (1 / ½). Check existing quota & Vegas engines for the per-team number.
2. Course logo upload per day (storage bucket, crop square, reuse by course id).
3. Van ↔ matches on tourney days: van editor shows the day's matches as chips; riders = those players; `data.matches[]`, `data.driverName` free text.
4. Stay rooms: structured `rooms_list` [{name, members[]}] (keep the text), optional floor-plan image.

## Part 5b — event page (live leaderboard)
- **Schedule** tab: per day header (course logo, course, format, tee times range, CTP holes), van bands with their matches, match rows (tee time, both sides, HCP, team colours, result when played). Works signed-out on the texted link; no money, no door codes.
- **Standings / Final**: big team score, day-by-day points both teams, every match result per day, player records.

## Part 5c — Event book PDF (jsPDF printables, letter)
- Cover: event logo, name, dates, day list (course logo + format), two rosters with team logos and HCPs, room grid (+ floor plan picture).
- One page per day: course logo + Course / Format / Tee times / CTPs, van bands, match blocks in team colours, results (winner bold), Day points + Overall with team logos.
- Button on the tourney page (commissioner + players) and on the trip Summary.
