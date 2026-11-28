#!/usr/bin/env python3
# v2026.11.2095 -- Tyler, 11/28 11:20am, after the Kerbo Saturday round:
#  1. "In Kevin's group they wanted to play split 6's with just the three of them but we would not allow them to
#     only select three players in the group; it was forcing everything to a 4 man game."
#     A cart's own games greyed Splix 6's (and Niners) with "Needs exactly 3 players in the group - this group has 4",
#     although the game's own participant picker already takes exactly three names.
#  2. "We were tracking putts ... once the last score went in it triggered the pop up for 11's. I still needed to add
#     putts so I had to go back every time ... If we are tracking putts, trigger the 11's pop on the click to advance."
# What changed:
#  * Splix 6's and Niners are offered to any cart of 3 OR MORE; the picker under the game picks the three who play
#    (it already enforced exactly three and saves only with three). A cart of 2 still sees why not.
#  * The 11's keep / toss sheet no longer opens on the last score while the hole still needs putts, fairways, a greenie
#    or a closest-to-the-pin. It opens once the rest of the hole is in, and always when you tap Next.
import sys, io
OLD_V, NEW_V = 'v2026.11.2094', 'v2026.11.2095'
def patch(path):
    src = io.open(path, encoding='utf-8').read()
    if NEW_V in src: print(path, 'already patched'); return
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    n = [0]
    def rep(name, old, new, cnt=1):
        nonlocal src
        c = src.count(old); assert c == cnt, (path, name, c)
        src = src.replace(old, new); n[0] += c
    # ---- 1. three-player games in a bigger cart ----
    rep('niners rule', "  'niners':       { size: 3 },              // Niners — groups of 3 only",
        "  'niners':       { size: 3, groupMin: 3 }, // Niners — three players; v2095: a bigger cart picks its three")
    rep('splix rule', "  'splix-sixes':  { size: 3 },              // Splix 6's — groups of 3 only",
        "  // v2095 (Tyler, Kerbo 11/28: Kevin's cart of 4 \"wanted to play split 6's with just the three of them\" and the tile was\n"
        "  // greyed as \"needs exactly 3 players in the group\"). The game's participant picker already takes exactly three names,\n"
        "  // so a cart of 3 or more is offered it and picks who plays. groupMin = the smallest cart that can run it.\n"
        "  'splix-sixes':  { size: 3, groupMin: 3 }, // Splix 6's — three players; a bigger cart picks its three")
    rep('why', "    if (r.size != null) return (scope === 'group' && n !== r.size)\n      ? ('Needs exactly ' + r.size + ' players in the group — ' + who + n + '.') : '';",
        "    if (r.size != null && r.groupMin != null && scope === 'group') return (n < r.groupMin) ? ('Needs ' + r.groupMin + ' players in the group — ' + who + n + '.') : '';   // v2095\n"
        "    if (r.size != null) return (scope === 'group' && n !== r.size)\n      ? ('Needs exactly ' + r.size + ' players in the group — ' + who + n + '.') : '';")
    rep('fits', "    if (scope === 'group') return n === r.size;\n",
        "    if (scope === 'group') return (r.groupMin != null) ? (n >= r.groupMin) : (n === r.size);   // v2095: a 3-player game in a cart of 4 or 5 picks its three\n")
    # ---- 2. the 11's sheet waits for the rest of the hole ----
    rep('fully sig', "function bgHoleFullyEntered(g, h) {", "function bgHoleFullyEntered(g, h, _skipElevens) {")
    rep('fully skip', "    if (typeof bgElevensPendingOnHole === 'function' && bgElevensPendingOnHole(g, h)) return false;   // v2078",
        "    if (!_skipElevens && typeof bgElevensPendingOnHole === 'function' && bgElevensPendingOnHole(g, h)) return false;   // v2078 (v2095: the 11's sheet asks \"is everything ELSE in?\")")
    rep('arm wait', "    if (!bgElevensSheetDue(g, h)) return;\n    const _once",
        "    if (!bgElevensSheetDue(g, h)) return;\n"
        "    /* v2095 (Tyler, 11/28: \"once the last score went in it triggered the pop up for 11's. I still needed to add putts so I\n"
        "       had to go back every time\"). The sheet is the LAST thing a hole asks: it waits until the putts, fairways, greenie\n"
        "       and closest-to-the-pin this round tracks are in. Tapping Next always asks (bgElevensNextGate), entered or not. */\n"
        "    try { if (delayMs == null && typeof bgHoleFullyEntered === 'function' && !bgHoleFullyEntered(g, h, true)) return; } catch (e) {}   // (the typed-scorecard entry passes its own delay and has no putt boxes: unchanged)\n"
        "    const _once")
    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print(path, 'patched', n[0], 'edits')
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']): patch(f)
