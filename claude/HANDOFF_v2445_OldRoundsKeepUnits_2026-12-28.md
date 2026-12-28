# v2445 — old rounds keep the units they were settled with (2026-12-28)

Tyler, 12/28: "Do this — old rounds keep the units they were settled with."

**What it does.** A finished round keeps the game rules of the build that settled it, on every screen (game tiles, Board, GPS chips, scorecard
Units tab, round-complete screen, texted standings). Live rounds, and rounds finished on the current build, use today's rules. A round reopened
and finished again is a new result: today's rules. No stored data changes; no current rule changes.

**Why.** v2352 (12/23) made the rule and built `bgLeaveRuleOld(g)` for that day's leaver fixes. The rule changes of v2403–v2443 did not use it.

**How.** `bgRuleOld(g, n)` = this finished round was settled before build n changed a rule: the build stamped on the stored result
(`g.settledMoney.build`), else the finish time against `BG_RULE_AT[n]` (the commit time of build n). A result stored by v2445+ for a round
that finished before the change stays old (a round first opened later, an event published again); `bgLeaveRuleOld` got the same clause.
Hole-by-hole copies of a finished round (`_bgUnfinish`, the scorecard Units tab) carry the round's finish and stamp in `_bgRuleRef`.

**Rules behind the switch** (build that changed each): team handicap off the lowest + one-team Scramble strokes (2403); Banker closest-to-the-pin
before a pick, Hammer fold value (2407); Wolf turns and picks, Hammer pots (2408); Pot of Gold void carry (2409); 6's early finish (2414);
Scramble side that left, High & Low / Umbrella on a nine (2419); High & Low partner who left (2420); Par 3 Greenie 3 putts off the card, taps
after a player left in Greenie and Hot Potato (2422); Niners dropped row (2423); Closest to the Pin pool leavers (2425); Marks head to head (2426);
Scramble 3 v 3 (2437); one-team Shamble (2438); one-team Team Quota (2439); Wolf / Umbrella dropped row (2443).
Each old rule is the code of the build before the change, marked `v2445: left as played — rule before vNNNN`.

**A future rule change:** add the build and its release time to `BG_RULE_AT`, keep the old branch behind `bgRuleOld(g, <build>)`, and add rounds
to the golden file of `qa/qa_v2445_old_rounds_keep_units.js`.

**Files.** scripts/patch_v2445_oldrounds_01_switch.py, _02_games.py, _03_wolf_banker_hammer.py, _04_version.py;
qa/qa_v2445_old_rounds_keep_units.js (+ qa/fixtures/v2445_old_rounds_golden.json.gz, answers from the real builds in git history),
qa/qa_v2445_old_rounds_screens.js; qa/qa_v2352_games_old_rounds_screens.js (tile wording check brought up to the redrawn tiles).

**Not behind the switch (event level, no real event affected):** a cup match won before a side leaves (2403), long-putt ties across the field
and the field Closest to the Pin list (2425). Open question for Tyler: should an event keep the rules of the build that published it.
