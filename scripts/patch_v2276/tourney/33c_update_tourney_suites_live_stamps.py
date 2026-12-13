#!/usr/bin/env python3
# v2271 (tourney, SET B) 33c -- TEST updates, not an app change. Patches five suites (pass their paths):
#   qa/qa_v2179_tourney_fixes.js  qa/qa_v2182_tourney_misc.js  qa/qa_v2263_crossbets_midround_settle.js
#   qa/qa_v2263_crossbets_open_to_all.js  qa/qa_v2263_texted_standings_day_over.js
#  The first four model a cart that is STILL PLAYING with a card last touched on an earlier day. With Tyler's 12/12
#  decisions (patches 30-33) such a cart is one that never finished: its cross bets are closed out and the pools pay.
#  So each "still playing" fixture now carries a stamp from today, as a real live cart does; expected values are
#  untouched. The fifth (the v2266 texted-standings test) pinned two things these decisions change on purpose: on a
#  past day the open cross bet / the unpaid A-vs-B Team Quota were listed under "Not settled yet"; both now settle.
import sys, os
S = "/* v2271 (Tyler 12/12 decisions 1-4): a cart that is still playing was touched today -- a cart last touched on an earlier day is now closed out */"
EDITS = {
 'qa_v2179_tourney_fixes.js': [
  ("{ const { r } = await run('evB', 390, false, `state.game = raw[0].data; _t2BoardFilterScope[raw[0].code] = 'total'; switchTab('board'); renderBoard(); await wait(2600);",
   "{ const { r } = await run('evB', 390, false, `raw.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); " + S + " state.game = raw[0].data; _t2BoardFilterScope[raw[0].code] = 'total'; switchTab('board'); renderBoard(); await wait(2600);", 'case 09/10: the cart thru 9 is live'),
 ],
 'qa_v2182_tourney_misc.js': [
  ("{ const { r } = await run('evB', 390, false, `const pay = await t2ComputeCombinedPayouts(T); return (await buildCombinedSettleUpText(T, pay, { allowProvisional: true })).split('\\\\n').filter(l => /STANDINGS/.test(l));`);\n    ok(JSON.stringify(r) === '[\"STANDINGS (PROVISIONAL)\"]'",
   "{ const { r } = await run('evB', 390, false, `E.rows.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); " + S + " const pay = await t2ComputeCombinedPayouts(T); return (await buildCombinedSettleUpText(T, pay, { allowProvisional: true })).split('\\\\n').filter(l => /STANDINGS/.test(l));`);\n    ok(JSON.stringify(r) === '[\"STANDINGS (PROVISIONAL)\"]'", 'Q16d: the cart thru 9 is live'),
  ("{ const { r } = await run('evE', 390, false, `const pay = await t2ComputeCombinedPayouts(T); const sc = pay.byGame.find(x => x.key === 'Scramble (field)');",
   "{ const { r } = await run('evE', 390, false, `E.rows.forEach(x => { if (!x.data.finishedAt) x.data.updatedAt = Date.now(); }); " + S + " const pay = await t2ComputeCombinedPayouts(T); const sc = pay.byGame.find(x => x.key === 'Scramble (field)');", 'Q16c: the scramble cart thru 9 is live'),
 ],
 'qa_v2263_crossbets_midround_settle.js': [
  ("createdAt: START + ci, updatedAt: START, finishedAt: o.holes != null && o.holes < 18 ? null : START + 20000000 + ci,",
   "createdAt: START + ci, updatedAt: ((o.holes != null && o.holes < 18) ? Date.now() : START) " + S + ", finishedAt: o.holes != null && o.holes < 18 ? null : START + 20000000 + ci,", 'live stamp'),
 ],
 'qa_v2263_crossbets_open_to_all.js': [
  ("      other.games = {}; other.groupGames = null;\n", "      other.games = {}; other.groupGames = null; try { other.updatedAt = Date.now(); state.game.updatedAt = Date.now(); } catch (e) {} " + S + "\n", 'W: both carts are live'),
 ],
 'qa_v2263_texted_standings_day_over.js': [
  ("  T.ok(r1b.pending.includes('Cross-group games') && warn(r1b) === '\\u26a0\\ufe0f The day is over \\u2014 1 of 3 groups never finished. Not settled yet: ' + r1b.pending.join(', ') + '.', 'an open cross bet is named: \"Not settled yet: Cross-group games.\"', warn(r1b));\n  T.ok(head(r1b) === 'STANDINGS (PROVISIONAL)' && !/PROVISIONAL \\u2014/.test(r1b.text), 'with a bet still open the list keeps the heading STANDINGS (PROVISIONAL)', head(r1b));",
   "  // v2271 (Tyler 12/12 decision 4): that bet is closed out as it stands once the day is over, so nothing is left to name\n  T.ok(!r1b.pending.includes('Cross-group games') && warn(r1b) === '\\u26a0\\ufe0f The day is over \\u2014 1 of 3 groups never finished.', 'v2271: the cross bet against the stuck cart is closed out -- nothing is listed as not settled', [r1b.pending, warn(r1b)]);\n  T.ok(head(r1b) === 'FINAL STANDINGS' && !/PROVISIONAL/.test(r1b.text), 'v2271: and the list is headed FINAL STANDINGS', head(r1b));", '1b'),
  ("    T.ok(Array.isArray(r.open) && r.open.includes('Team Quota'), 'team cup: the A-vs-B Team Quota pool that has not paid is listed as open (it carries no pending mark of its own)', r.open);",
   "    T.ok(Array.isArray(r.open) && !r.open.includes('Team Quota') && !r.open.includes('Tournament prize pool'), 'v2271 (Tyler 12/12 decisions 1 + 2): on a past day the A-vs-B Team Quota and the prize pool have paid -- neither is listed as open', r.open);", '6'),
 ],
}
TAG = '33c_update_tourney_suites_live_stamps'
for path in sys.argv[1:]:
    b = os.path.basename(path); assert b in EDITS, '%s: no edits for %s' % (TAG, b)
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS[b]:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
