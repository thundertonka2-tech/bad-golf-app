#!/usr/bin/env python3
# v2026.11.2100 -- Tyler, 11/29 (Sr Sunday, round WEDGE67, Gregory keeping score): "it was not advancing the holes
# for me, kept taking me to 18."
# The group's hole marker (g.groupHole) only ever moves FORWARD (v1506), and five different controls move it -- the
# Score screen's next arrow, auto-advance, a forward swipe on GPS, the GPS next arrow and the GPS hole tabs. So anyone
# on the card who LOOKS AHEAD on GPS (say at 18) pushes the marker to 18, and from then on every real advance is
# "behind" it and is not announced: the marker sits on 18 all round and every idle phone that wakes is taken there.
# v1506 called this an accepted edge ("stands until the group genuinely reaches that hole").
# Now a marker has to be believable: the group can only be on hole H if H is the starting hole, or somebody has a
# score on H or on the hole before it.
#   - sending: looking ahead at a hole nobody has reached does not move the marker;
#   - sending: a marker that is not believable no longer blocks the real one (it is replaced on the next advance);
#   - receiving (live follow and the wake-up catch-up): a marker that is not believable is ignored.
import io
OLD_V, NEW_V = 'v2026.11.2099', 'v2026.11.2100'
HELP = r'''// v2100: can the group really be on hole h? Only if it is the starting hole, or somebody has a score on h or on the
// hole before it (play order). Used by the sender and both receivers of g.groupHole.
function bgGroupHolePlausible(g, h) {
  try {
    h = Number(h);
    if (!g || !(h >= 1 && h <= 18)) return false;
    const n = (typeof roundHoles === 'function') ? (roundHoles(g) || 18) : 18;
    if (h === bgPlayStart(g)) return true;
    const has = x => {
      try {
        if ((g.players || []).some(p => p && g.scores && Array.isArray(g.scores[p.id]) && g.scores[p.id][x - 1] != null)) return true;
        return (typeof isHoleComplete === 'function') ? !!isHoleComplete(g, x) : false;
      } catch (e) { return false; }
    };
    return has(h) || has(((h - 2 + n) % n) + 1);
  } catch (e) { return true; }
}
// v2100: the hole a phone may follow the group to -- the marker, when it is believable; otherwise nothing.
function bgGroupHoleTarget(g) {
  try {
    const h = (g && g.groupHole && g.groupHole.hole >= 1 && g.groupHole.hole <= 18) ? g.groupHole.hole : null;
    return (h && bgGroupHolePlausible(g, h)) ? h : null;
  } catch (e) { return null; }
}
try { window.bgGroupHolePlausible = bgGroupHolePlausible; window.bgGroupHoleTarget = bgGroupHoleTarget; } catch (e) {}
'''
def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)
    rep('helper', "// Scorer side: broadcast the group's new hole, only if every player has a score\n", HELP + "// Scorer side: broadcast the group's new hole, only if every player has a score\n")
    rep('send', "    if (g.reopenedAt) _bgSkipMarker = true;   // v1877: backfilling a reopened round is not the group moving\n",
        "    try {   // v2100: looking ahead is not the group moving; and a marker nobody can be on must not block the real one\n"
        "      const _mk = (g.groupHole && g.groupHole.hole >= 1 && g.groupHole.hole <= 18) ? g.groupHole.hole : null;\n"
        "      if (!bgGroupHolePlausible(g, state.currentHole)) _bgSkipMarker = true;\n"
        "      else if (_mk !== null && !bgGroupHolePlausible(g, _mk)) _bgSkipMarker = false;\n"
        "    } catch (e) {}\n"
        "    if (g.reopenedAt) _bgSkipMarker = true;   // v1877: backfilling a reopened round is not the group moving\n")
    rep('recv-live', "      if (Date.now() - a.at <= 90000) _pendingGroupHole = a.hole;", "      if (Date.now() - a.at <= 90000 && bgGroupHolePlausible(g, a.hole)) _pendingGroupHole = a.hole;   // v2100: never follow a marker nobody can be on")
    rep('recv-wake', "const target = (g && g.groupHole && g.groupHole.hole >= 1 && g.groupHole.hole <= 18) ? g.groupHole.hole : null;", "const target = bgGroupHoleTarget(g);   // v2100: the marker only when somebody can really be on that hole")
    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)
for p in ('golf-app.html', 'www/index.html'):
    patch(p)
