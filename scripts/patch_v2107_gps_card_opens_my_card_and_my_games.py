#!/usr/bin/env python3
# v2107 (Tyler 11/29 16:14, GPS Card screenshot): "don't collapse the games here, if I click card from GPS have my
# score card unclasped along with any game I am part of."
#   - every time the Card sheet is opened from the map: my own player tile is open, and the open/closed taps made on
#     the sheet last time are forgotten
#   - on the sheet, every game tile I am in starts open (a game that names other players on the card but not me
#     starts closed); a tap still closes / opens one
import sys
OLD_V, NEW_V = 'v2026.11.2106', 'v2026.11.2107'

JS = r'''// v2107: is this viewer in the game on this tile? Asked of the game's own set-up (its participants / teams / match
// pairs). A game with no list is the whole card's. A cross-bet tile is asked by the names in its title.
var _BG_GT_KEYS = { 'skins': 'skins', 'nassau': 'nassau', 'match play': 'match', 'stroke prize pool': 'stroke', 'banker': 'banker', 'wolf': 'wolf', 'hammer': 'hammer', 'vegas': 'vegas', 'dynamic vegas': 'dvegas', "6's": 'sixes', "splix 6's": 'splixSixes', 'niners': 'niners', 'high & low': 'highLow', 'animals': 'animals', 'marks': 'marks', 'hot potato': 'hotPotato', 'stableford': 'stableford', 'quota': 'quota', 'team quota': 'teamQuota', 'team match': 'teamMatch', 'team low ball': 'teamLowball', 'ryder cup': 'ryderCup', 'scramble': 'scramble', 'shamble': 'shamble', 'combo score': 'comboScore', 'umbrella': 'umbrella', 'par 3 greenie': 'p3greenie', 'birdie bump': 'birdiePool', 'low net pool': 'lowNetPool', 'gir pool': 'girPool', 'fewest putts pool': 'puttsPool', 'pot of gold': 'potofgold', 'long drive': 'longDrive', 'closest to pin': 'ctp', 'long putt': 'longPutt', 'junk': 'junk', 'bingo bango bongo': 'bingoBangoBongo', "11's": 'elevens', "team 11's": 'teamElevens' };
function bgGtMine(g, T) {
  try {
    let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
    const ps = (g && g.players) || []; const mp = ps.find(p => p && p.id === me); if (!mp) return true;
    const myName = String(mp.name || '').toLowerCase().trim(), myFirst = myName.split(/\s+/)[0];
    if (T.cross) {   // "Match: Tyler vs Kevin" / "Quota: Tyler, Larry, Britt"
      const who = String(T.name || '').replace(/^[^:]*:/, '').toLowerCase().split(/\s+vs\s+|,/).map(x => x.trim()).filter(Boolean);
      let f = myFirst; try { f = String(displayFirst(mp, ps) || myFirst).toLowerCase().trim(); } catch (e) {}
      return !who.length || who.indexOf(f) >= 0 || who.indexOf(myFirst) >= 0 || who.indexOf(myName) >= 0;
    }
    const k = _BG_GT_KEYS[String(T.name || '').toLowerCase().trim()]; if (!k) return true;
    const cfg = (T.grp ? (g.groupGames || {})[k] : null) || (g.games || {})[k] || (g.groupGames || {})[k]; if (!cfg || typeof cfg !== 'object') return true;
    const inList = c => { let any = false, hit = false;
      [c.participants, c.teamA, c.teamB, c.teamC, c.teamD].forEach(a => { if (Array.isArray(a) && a.length) { any = true; if (a.indexOf(me) >= 0) hit = true; } });
      if (!any) [c.participantNames, c.pair].forEach(a => { if (Array.isArray(a) && a.length) { any = true; if (a.some(n => String(n || '').toLowerCase().trim() === myName)) hit = true; } });
      if (!any && Array.isArray(c.teams)) c.teams.forEach(t => { const a = Array.isArray(t) ? t : (t && (t.players || t.ids)); if (Array.isArray(a) && a.length) { any = true; if (a.indexOf(me) >= 0) hit = true; } });
      return any ? hit : null; };
    if (Array.isArray(cfg.instances) && cfg.instances.length) { const r = cfg.instances.map(i => (i && typeof i === 'object') ? inList(i) : null); if (r.some(x => x === true)) return true; if (r.every(x => x === false)) return false; return true; }
    const r = inList(cfg); return r === null ? true : r;
  } catch (e) { return true; }
}
// The Card button on the map was just tapped: my card open, and the games as they start (mine open).
function bgGpsCardOpened() {
  try {
    const g = state.game; if (!g) return;
    _bgGT.openGps = {};
    let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
    if (me != null && (g.players || []).some(p => p && p.id === me)) { _bgScStand.open[me] = 1; _bgScStand.seeded[String(g.code || '')] = 1; }
  } catch (e) {}
}
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('js', "function bgGtHtml(g, M, where) {\n", JS + "function bgGtHtml(g, M, where) {\n")
    rep('open', "const open = where === 'board' ? !_bgGT.closedBoard[T.key] : (_os[T.key] === 1 || (M.length === 1 && _os[T.key] !== 0));",
        "const open = where === 'board' ? !_bgGT.closedBoard[T.key] : (_os[T.key] === 1 || (_os[T.key] !== 0 && (M.length === 1 || (where === 'gps' && bgGtMine(g, T)))));   // v2107: on the GPS Card my games start open")
    rep('opened', "        // It also owns the v851 field-skins repaint for the group view.\n        try { bgPaintGpsScorecard(); } catch (e) {}",
        "        // It also owns the v851 field-skins repaint for the group view.\n        try { bgGpsCardOpened(); } catch (e) {}   // v2107\n        try { bgPaintGpsScorecard(); } catch (e) {}")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
