#!/usr/bin/env python3
"""v2446 (rules) -- patch 02: an exact half unit between two players ROUNDS UP (the winner gets the extra unit).

Tyler, 12/28. Whole units are worked out by bgSettleNets: each balance to the nearest unit, then the left-over unit walked back.
12.5 / -12.5 rounds to 13 / -12, one unit too many handed out, and the two players are tied on who gives it back; the tie went to
the lower internal id, so the same bet settled 12 one week and 13 the next. Now, on that exact-half tie between a player who is up
and a player who is down, the player who is DOWN takes it: 13 / -13, whatever the order. Nothing else in the rounding moves.

A UNITS RULE CHANGE, so it is behind the v2445 switch: `bgRuleOld(g, 2446)` rounds keep the rule they were settled with.
  * BG_RULE_AT[2446] is a PLACEHOLDER release time (when this patch was written). LEAD: set it to the v2446 commit time.
  * bgSettleNets / bgNetsWhole / calculateSettlements take an optional 3rd argument: the round. Without it they find the round
    from the money map or the players list (computeAllGameMoney marks both; t2ComputeCombinedPayouts marks an event's rows and
    players: an event is "old" when every group is in and every round in it was settled before v2446).
  * A set that is neither a round nor an event (league season balances, which the server also rounds; a caller this patch does
    not know) keeps the rule as it was.
The "round finished" notification already reads bgNetsWhole(combined, g.players) (v2443), so it prints the Board's figure.
No new wording.
Usage: python3 scripts/patch_v2446_rules_02_half_unit_rounds_up.py   (from the repo root)
"""
EDITS = [
 # 1. the switch: build 2446
 (" 2423: 1798316033000, 2425: 1798317933000, 2426: 1798318603000, 2437: 1798398352000, 2438: 1798400679000, 2439: 1798404002000, 2443: 1798456877000 };",
  " 2423: 1798316033000, 2425: 1798317933000, 2426: 1798318603000, 2437: 1798398352000, 2438: 1798400679000, 2439: 1798404002000, 2443: 1798456877000,\n"
  "  2446: 1798483000000 /* v2446 PLACEHOLDER release time: the lead sets the real one */ };",
  "BG_RULE_AT 2446"),
 # 2. bgSettleNets: which rule, and the tie
 ("function bgSettleNets(money, players) {\n  const out = {};\n  const rows = [];",
  "/* v2446 (Tyler 12/28: \"a half rounds up\"): which rule a set of balances is settled with. The round (or event) is given, or found from the\n"
  "   money map / the players list that computeAllGameMoney and t2ComputeCombinedPayouts mark. A round settled before v2446 (bgRuleOld), and a\n"
  "   set nobody marked (league season balances, which the server rounds too), keep the rule before v2446. */\n"
  "const _bgSettleRefs = (typeof WeakMap === 'function') ? new WeakMap() : null;\n"
  "function bgSettleTag(obj, ref) { try { if (_bgSettleRefs && obj && typeof obj === 'object' && ref != null) _bgSettleRefs.set(obj, ref); } catch (e) {} return obj; }\n"
  "function bgSettleLike(src, arr) { try { const r = (_bgSettleRefs && src && typeof src === 'object') ? _bgSettleRefs.get(src) : null; if (r != null) bgSettleTag(arr, r); } catch (e) {} return arr; }   // a copy of marked rows keeps the mark\n"
  "function bgHalfUp(ref, money, players) {\n"
  "  try {\n"
  "    let r = ref;\n"
  "    if (r == null && _bgSettleRefs) { if (money && typeof money === 'object') r = _bgSettleRefs.get(money); if (r == null && players && typeof players === 'object') r = _bgSettleRefs.get(players); }\n"
  "    if (r == null) return false;\n"
  "    if (r === true || r === false) return r;\n"
  "    if (typeof r === 'object' && typeof r.bgHalfUp === 'boolean') return r.bgHalfUp;   // an event\n"
  "    return !bgRuleOld(r, 2446);   // a round\n"
  "  } catch (e) { return false; }\n"
  "}\n"
  "try { window.bgHalfUp = bgHalfUp; window.bgSettleTag = bgSettleTag; } catch (e) {}\n"
  "function bgSettleNets(money, players, ref) {\n  const _halfUp = bgHalfUp(ref, money, players);   // v2446\n  const out = {};\n  const rows = [];",
  "bgSettleNets head"),
 ("    rows.forEach(x => { if (x.gain > pick.gain || (x.gain === pick.gain && _tieAfter(x, pick))) pick = x; });\n    pick.dollars -= 1; pick.gain -= 1; resid -= 1;",
  "    // v2446: an exact half each way (12.5 / -12.5 -> 13 / -12, one unit too many): the player who is DOWN takes it -> 13 / -13. A half rounds up.\n"
  "    rows.forEach(x => { if (x.gain > pick.gain || (x.gain === pick.gain && ((_halfUp && x.gain === 0.5 && (x.cents < 0) !== (pick.cents < 0)) ? x.cents < 0 : _tieAfter(x, pick)))) pick = x; });\n"
  "    pick.dollars -= 1; pick.gain -= 1; resid -= 1;",
  "bgSettleNets tie"),
 ("function calculateSettlements(money, players) {\n  const list = [];\n  const nets = bgSettleNets(money, players);",
  "function calculateSettlements(money, players, ref) {\n  const list = [];\n  const nets = bgSettleNets(money, players, ref);   // v2446: ref = the round, when the caller has it",
  "calculateSettlements"),
 # 3. bgNetsWhole
 ("function bgNetsWhole(netsMap, players) {\n  const out = {};",
  "function bgNetsWhole(netsMap, players, ref) {\n  const out = {};",
  "bgNetsWhole head"),
 ("    const sig = pl.map(p => String(p.id) + '=' + cents(p)).join('|');",
  "    const _hu = bgHalfUp(ref, netsMap, players);   // v2446: the round's own rule for a half unit\n"
  "    const sig = (_hu ? 'U|' : '') + pl.map(p => String(p.id) + '=' + cents(p)).join('|');",
  "bgNetsWhole sig"),
 ("{ try { sn = bgSettleNets(netsMap, pl); } catch (e) { sn = null; } }",
  "{ try { sn = bgSettleNets(netsMap, pl, _hu); } catch (e) { sn = null; } }",
  "bgNetsWhole call"),
 # 4. the marks
 ("  return { results, combined, byGame, labels };",
  "  try { bgSettleTag(combined, g); bgSettleTag(g.players, g); } catch (e) {}   // v2446: whoever rounds these to whole units reads this round's rule\n"
  "  return { results, combined, byGame, labels };",
  "computeAllGameMoney mark"),
 ("    return { eventPools: eventPools, rows: rows, allFinished: allFinished, roundsFinished: roundsFinished, roundsTotal: roundsTotal, players: players, byGame: byGame, pendingPots: Array.from(_pendingGameLabels),",
  "    try {   // v2446: an event keeps the half-unit rule it was settled with: every group in, and every round in it settled before v2446\n"
  "      const _fin = validRounds.map(row => row.data || row).filter(rg => rg && rg.finishedAt);\n"
  "      const _evRef = { bgHalfUp: !(allFinished && _fin.length > 0 && _fin.every(rg => bgRuleOld(rg, 2446))) };\n"
  "      bgSettleTag(rows, _evRef); bgSettleTag(players, _evRef);\n"
  "    } catch (e) {}\n"
  "    return { eventPools: eventPools, rows: rows, allFinished: allFinished, roundsFinished: roundsFinished, roundsTotal: roundsTotal, players: players, byGame: byGame, pendingPots: Array.from(_pendingGameLabels),",
  "event mark"),
 ("_t2PayoutBoardRowsHtml(dp.pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), { tiles: true })",
  "_t2PayoutBoardRowsHtml(bgSettleLike(dp.pay.rows, dp.pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 }))), { tiles: true })",
  "day rows copy"),
 ("_t2PayoutBoardRowsHtml(combinedPay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), { tiles: true })",
  "_t2PayoutBoardRowsHtml(bgSettleLike(combinedPay.rows, combinedPay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 }))), { tiles: true })",
  "event rows copy"),
 ("_t2PayoutBoardRowsHtml(pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), { tiles: true })",
  "_t2PayoutBoardRowsHtml(bgSettleLike(pay.rows, pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 }))), { tiles: true })",
  "tile rows copy"),
 ("_t2PayoutBoardRowsHtml(_dRows.map(function (r) {\n            return { id: r.id, name: r.name, first: r.first, net: r.net || 0 };\n          }), { tiles: true });",
  "_t2PayoutBoardRowsHtml(bgSettleLike(_dRows, _dRows.map(function (r) {\n            return { id: r.id, name: r.name, first: r.first, net: r.net || 0 };\n          })), { tiles: true });",
  "detail rows copy"),
 # 5. callers that round a stored or per-game map: they hand the round over
 ("    const w = bgNetsWhole(map, pl);",
  "    const w = bgNetsWhole(map, pl, g);   // v2446: the round's own half-unit rule",
  "history whole"),
 ("bgNetsWhole(sm.net, g.players || [])",
  "bgNetsWhole(sm.net, g.players || [], g)",
  "feed whole"),
 ("function _bgBkWhole(g, money) { try { return bgSettleNets(money, g.players); }",
  "function _bgBkWhole(g, money) { try { return bgSettleNets(money, g.players, g); }",
  "banker whole"),
]
MARK = "function bgHalfUp(ref, money, players) {"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
