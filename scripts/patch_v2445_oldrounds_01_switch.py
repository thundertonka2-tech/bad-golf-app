#!/usr/bin/env python3
"""v2445 (old rounds keep the units they were settled with) -- patch 01: the switch.

v2352 (12/23) made the rule "rounds already settled are LEFT AS PLAYED" and built bgLeaveRuleOld(g) for the leaver fixes of that day.
The rule changes of 12/25-12/27 (v2403-v2443) did not use it, so an old round opened today recomputed some games with the new rules.
This adds the general form: bgRuleOld(g, n) = "this finished round was settled before build n changed a rule".
  - the build stamped on the stored result (g.settledMoney.build) decides: older than n = old rule;
  - no stamp: the finish time against the time build n went out (BG_RULE_AT, the commit times);
  - a stamp from v2445 on can be written long after the round (first opened later, an event published again): the finish time decides there too,
    so the result does not flip the moment it is stored. bgLeaveRuleOld gets the same clause.
A live round, an unfinished round and a round reopened and finished again (a new finish time, a new stamp) take the new rules.
Usage: python3 scripts/patch_v2445_oldrounds_01_switch.py   (from the repo root)
"""
EDITS = [
 (r"""    if (m && m.net && m.build && (m.final === true || m.at === g.finishedAt)) { const b = parseInt((String(m.build).match(/(\d+)\D*$/) || [])[1], 10); if (b > 0) return b < 2352; }
    return Number(g.finishedAt) < BG_LEAVE_RULE_FROM;
  } catch (e) { return false; }
}
""",
  r"""    if (m && m.net && m.build && (m.final === true || m.at === g.finishedAt)) { const b = parseInt((String(m.build).match(/(\d+)\D*$/) || [])[1], 10); if (b > 0) return b < 2352 || (b >= 2445 && Number(g.finishedAt) >= 1e12 && Number(g.finishedAt) < BG_LEAVE_RULE_FROM); }   // v2445: a result stored later for a round finished before the change (see bgRuleOld)
    return Number(g.finishedAt) < BG_LEAVE_RULE_FROM;
  } catch (e) { return false; }
}
/* v2445 (Tyler 12/28: "old rounds keep the units they were settled with"): the same switch for EVERY rule change since. bgRuleOld(g, n) = this finished round was
   settled before build n changed a rule, so it keeps the rule of its day -- on the tiles, the Board, the GPS chips, the scorecard, the finish screen and the texts.
   Read from the build stamped on the stored result; with no stamp, from the finish time against the time build n went out (BG_RULE_AT). A result stored by
   v2445 or later can be written long after the round (first opened later, an event published again), so there the finish time decides too. A live round, and a
   round reopened and finished again, take today's rules. (1e12: a real clock time.) */
const BG_RULE_AT = { 2403: 1798243457000, 2407: 1798248495000, 2408: 1798249361000, 2409: 1798251034000, 2414: 1798283416000, 2419: 1798290171000, 2420: 1798309965000, 2422: 1798313434000,
  2423: 1798316033000, 2425: 1798317933000, 2426: 1798318603000, 2437: 1798398352000, 2438: 1798400679000, 2439: 1798404002000, 2443: 1798456877000 };
function bgRuleOld(g, n) {
  try {
    if (g && g._bgRuleRef) g = g._bgRuleRef;   // a hole-by-hole copy of a finished round (the scorecard's Units tab): the round's own finish and stamp
    if (!g || !g.finishedAt) return false;
    const fa = Number(g.finishedAt), early = fa >= 1e12 && fa < (BG_RULE_AT[n] || 0), m = g.settledMoney;
    if (m && m.net && m.build && (m.final === true || m.at === g.finishedAt)) { const b = parseInt((String(m.build).match(/(\d+)\D*$/) || [])[1], 10); if (b > 0) return b < n || (b >= 2445 && early); }
    return early;
  } catch (e) { return false; }
}
/* The scorecard's Units tab and the points cards settle the round again after each hole on a copy with the finish taken off (v1807), so a match does not pay on
   hole 1. The copy keeps the round's finish and stamp here, so every hole is worked out with the rule the round was settled with. */
function _bgUnfinish(S) { try { if (S && S.finishedAt) { S._bgRuleRef = { finishedAt: S.finishedAt, settledMoney: S.settledMoney }; delete S.finishedAt; } } catch (e) {} return S; }
try { window.bgRuleOld = bgRuleOld; } catch (e) {}
""", "bgRuleOld + the late-stamp clause on bgLeaveRuleOld"),
 ("if (i < played.length && _gs && _gs.finishedAt) delete _gs.finishedAt;",
  "if (i < played.length && _gs && _gs.finishedAt) _bgUnfinish(_gs);   // v2445: keeps the round's own rules", "Units tab: hole-by-hole copies"),
 ("if (i < played.length && S && S.finishedAt) delete S.finishedAt;",
  "if (i < played.length && S && S.finishedAt) _bgUnfinish(S);   // v2445", "points cards: hole-by-hole copies"),
]
MARK = "function bgRuleOld(g, n) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
