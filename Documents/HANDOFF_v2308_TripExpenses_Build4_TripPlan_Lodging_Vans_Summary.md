# HANDOFF v2308 — Trip Expenses Build 4: Trip plan, lodging by night, vans, summary, copy trip (2026-12-19)

Base v2026.11.2307 → **v2026.11.2308** (BGVER + BG_BUILD, both files). In the local clone; app scripts byte-identical; guards "All clear"; not committed. Patch + module: scripts/_to_delete/v2308/ (patch8.py, b4.js, b4.css, t4_stay_tests.js, i18n_v2308.json).

## Tyler's calls
- Old tourney "Trip" sheet → moved into the Trip plan; the tourney's Trip button opens the plan when the tourney has a trip.
- Stay payer: commissioner by default, with a Who paid pick.
- Rides: cars + flying in, plus vans to / from the course (leave time, direction, who rides which van, both ways).
- Copy for next year: 52 weeks later (same weekdays), plain trip; not copied: payments, stay prices, door codes, rides.

## Database (live, additive)
- trips.plan_imported; trip_stays (cost_cents, paid_by, everyone_every_night, who_stayed {night:[ids]}, adjustments, door_code, rooms, expense_id; members read, admins write); trip_plan_items (day 'before'|'1'..|null, time, kind travel/tee/stay/food/other/car/flight, data jsonb: car {driver, riders, dir to|from|''}, flight {who}; members add, creator/admin edit).
- RPC trip_tee_times(trip) (members) and trip_import_tourney_plan(trip) (admins, once).

## Math (26 node tests)
- Stay cost by person-nights, pennies → commissioner; room adjustment +/− moves to the other stayers by nights, total unchanged; "more than the others' share" blocks save.
- A stay with a cost = ONE Housing expense, split_type 'nights' {amounts, stay}; existing money math unchanged; a stay ends the cost-per-player estimate; tagged Lodging, opens the stay.
- Add expense: By nights stayed. People added after a stay is saved join it when the stay is saved again.

## Screens
Tabs Expenses · Trip plan · Summary (ended trip opens on Summary). Trip plan: stays (nights, N stayed · $X each, Directions, Door code, rooms), day cards (tourney tee times + your group, check in/out, vans with your van highlighted, items), Rides (by day, To/Back from the course · leaves time, driver, riders; Flying in). Van editor with Same riders ride back. Lodging + Housing per player; stay editor (per-night chips, adjustments). Summary: totals, category bars, players, Text it, Save picture, Print / PDF, Copy for next year. Home tile + tourney Expenses tab get Trip plan buttons.

## Tested
qa/qa_v2308_trip_plan_lodging_summary.js 38/38 on both files (390 px dark, mock DB with writes). v2307 team matches 24/24. v2304 (2) / v2305 (1) checks fail identically on v2307 (stale form checks / icon file), not regressions.

## Docs
67 strings translated (overrides.json → build_i18n). Feature Inventory SOURCE: Trip Plan, Lodging, Trip Summary sections. PDFs not regenerated.
