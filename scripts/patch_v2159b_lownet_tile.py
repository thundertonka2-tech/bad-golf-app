#!/usr/bin/env python3
# v2159 (Tyler 12/02: "also make sure the low net pool tile uses the player bubble too"): the Low Net Pool tile said
# only "No units yet" until the pool settled at the end. Now, while it is being played, it shows every player in the
# pool as a bubble row with his net score to par and holes played, lowest first, and the leader in the header pill.
import sys
OLD = """      const live = vals.some(x => Math.abs(x.v) >= 0.005);
      if (!live) { T.pill = TT('No units yet');"""
NEW = """      const live = vals.some(x => Math.abs(x.v) >= 0.005);
      if (!live && k === 'lowNetPool' && bgGtLowNetRows(g, T, grp)) { out.push(T); return; }   // v2159: the standings while it is played
      if (!live) { T.pill = TT('No units yet');"""
HELP = """/* v2159: Low Net Pool before it settles -- net to par so far per player, lowest first, as player rows. */
function bgGtLowNetRows(g, T, grp) {
  try {
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const cfg = (grp ? (g.groupGames || {}) : (g.games || {})).lowNetPool || (typeof bgSideCfg === 'function' ? bgSideCfg(g, 'lowNetPool') : null) || {};
    const inIds = Array.isArray(cfg.participants) && cfg.participants.length ? cfg.participants : null;
    const M = bgScStandModel(g);
    const rows = (M.rows || []).filter(r => r && r.thru > 0 && (!inIds || inIds.indexOf(r.id) >= 0)).sort((a, b) => (a.netPar - b.netPar) || (a.order - b.order));
    if (!rows.length) return false;
    rows.forEach(r => T.rows.push({ t: 'player', p: r.p, val: TT('Net') + ' ' + bgScStandToPar(r.netPar) + ' \\u00b7 ' + TT('thru') + ' ' + r.thru, delta: '', cls: '' }));
    const lead = rows[0], tied = rows.filter(r => r.netPar === lead.netPar).length > 1;
    T.pill = tied ? TT('Tied') + ' ' + bgScStandToPar(lead.netPar) : (((typeof displayFirst === 'function') ? displayFirst(lead.p, g.players) : lead.p.name) + ' ' + bgScStandToPar(lead.netPar));
    return true;
  } catch (e) { return false; }
}
function bgGtUnitTiles(g, M) {"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    assert s.count(OLD) == 1 and s.count("function bgGtUnitTiles(g, M) {") == 1, p
    s = s.replace(OLD, NEW).replace("function bgGtUnitTiles(g, M) {", HELP)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
