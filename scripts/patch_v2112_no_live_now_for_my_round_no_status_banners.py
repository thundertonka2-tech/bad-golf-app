#!/usr/bin/env python3
# v2112 (Tyler 11/29 19:28, two TestFlight screenshots):
#  1. "If I am part of the round the spectating tile should not show. Just the one below it when I join the round under
#     the your round tab. It's confusing showing both."  -> Home > Live now lists friends' rounds only; a round I am in
#     is left to Your rounds (its LIVE row with Join now).
#  2. "remove all the stuff at the top except the huckle ... boxes for Nassau, Match Play and Quota, and any other games
#     we have this for. The new tiles replace this now."  -> the Score screen no longer paints a status box per game
#     (Nassau, Match play, Split 6's, Bingo Bango Bongo, Stableford, Quota, Team Quota, Ryder Cup, Scramble, Team match /
#     low ball / combo / shamble). Boxes you ACT in stay: Huckle, Banker, Wolf / Captain pick, 11's keep or toss,
#     + Cross bet, warnings. The 6's / Vegas / Dynamic Vegas boxes stay too - they say who your partner is on this hole.
import sys
OLD_V, NEW_V = 'v2026.11.2111', 'v2026.11.2112'

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    # ---- 1. Live now: not for a round I am in ----
    rep('live-filter', "    .filter((x, i, arr) => !bgLiveSupersededBy(x, arr));      // v1834: a restart of the same round hides the old one\n",
        "    .filter((x, i, arr) => !bgLiveSupersededBy(x, arr))       // v1834: a restart of the same round hides the old one\n"
        "    .filter(x => { try { return !(typeof bgAmInRound === 'function' && bgAmInRound(x.g)); } catch (e) { return true; } });   // v2112 (Tyler): my own round is in Your rounds (Join now) - not here as well\n")
    rep('live-snap', "        el.innerHTML = _ls; _bgCrewLiveWire(el);\n        const _c0 = document.getElementById('home-livenow-card'); if (_c0) _c0.style.display = '';",
        "        el.innerHTML = _ls; try { el.querySelectorAll('.crew-live-row[data-mine=\"1\"]').forEach(r => r.remove()); } catch (e) {}   // v2112: a snapshot saved by an older build may still hold my own round\n        _bgCrewLiveWire(el);\n        const _c0 = document.getElementById('home-livenow-card'); if (_c0) _c0.style.display = el.querySelector('.crew-live-row') ? '' : 'none';")

    # ---- 2. Score screen: no status box per game ----
    a = src.index("function renderGameBanners() {\n"); b = src.index("\n}\n", a) + 3
    fn = src[a:b]
    assert 60000 < len(fn) < 140000, (path, 'fn', len(fn))
    def frep(name, old, new):
        nonlocal fn
        c = fn.count(old)
        assert c == 1, (path, name, c)
        fn = fn.replace(old, new)
    frep('flag', "function renderGameBanners() {\n", "function renderGameBanners() {\n  // v2112 (Tyler): \"The new tiles replace this now.\" The per-game STATUS boxes are off; window._bgStatusBanners = true brings them back (tests of the retired boxes use it).\n  const _stat = !!window._bgStatusBanners;\n")
    frep('nassau', "      if (partIds.length < 2) return;\n      const v = inst.value || 0;\n      const idxLabel = instances.length > 1", "      if (partIds.length < 2) return;\n      if (!_stat) return;   // v2112: the Nassau tile carries this\n      const v = inst.value || 0;\n      const idxLabel = instances.length > 1")
    for key, cond in [('match', "  if (g.games.match) {"), ('splix', "  if (g.games.splixSixes) {"), ('bbb', "  if (g.games.bingoBangoBongo) {"), ('stableford', "  if (g.games.stableford) {"), ('quota', "  if (g.games.quota) {"), ('teamQuota', "  if (g.games.teamQuota) {"), ('ryder', "  if (g.games.ryderCup) {"), ('scramble', "  if (g.games.scramble) {"), ('team', "  if (g.games.teamMatch || g.games.teamLowball || g.games.comboScore || g.games.shamble) {")]:
        frep(key, "\n" + cond + "\n", "\n" + cond.replace("  if (", "  if (_stat && (", 1).replace(") {", ")) {") + "\n")
    src = src[:a] + fn + src[b:]

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
