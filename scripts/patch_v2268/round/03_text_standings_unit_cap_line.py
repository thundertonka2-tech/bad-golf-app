#!/usr/bin/env python3
"""v2263 round 03 (decision #7) -- texted standings say when a unit cap applied.

With Unit restrictions on, the text showed the capped totals and never mentioned a cap. Now, only when the cap
actually changed somebody's total, one line is added: "Max loss 10 applied" (a plain round, above FINAL STANDINGS;
an event text names the group: "Max loss 10 applied (Group 2)"). Reads the engine's own 'unitcap' row -- no number
is worked out here and no payout changes.

    python3 03_text_standings_unit_cap_line.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

HELPER = r"""/* v2263 (Tyler #7): the texted standings say when Unit restrictions changed the totals. [] when no cap is set or
   nobody reached it. Reads the engine's own cap row (key 'unitcap', or 'grp:unitcap' for a cart's own games). */
function bgUnitCapTextLines(g, withGroup) {
  const out = [];
  try {
    if (!g || !Array.isArray(g.players) || typeof computeAllGameMoney !== 'function') return out;
    const cap = (typeof bgUnitCapOf === 'function') ? bgUnitCapOf(g) : 0; if (!(cap > 0)) return out;
    const ag = computeAllGameMoney(g);
    const hit = ((ag && ag.byGame) || []).some(b => b && /^(grp:)?unitcap$/.test(String(b.key)) && b.money && Object.keys(b.money).some(id => Math.abs(Number(b.money[id]) || 0) >= 0.005));
    if (!hit) return out;
    out.push('Max loss ' + cap + ' applied' + ((withGroup && g.t2 && g.t2.group != null) ? ' (Group ' + g.t2.group + ')' : ''));
  } catch (e) {}
  return out;
}
"""

EDITS = [
    ("function bgZeroCrossTextLines(t, rows) {",
     HELPER + "function bgZeroCrossTextLines(t, rows) {",
     'helper bgUnitCapTextLines'),
    ("  lines.push('FINAL STANDINGS', '');",
     "  try { const _ucl = bgUnitCapTextLines(g, false); if (_ucl.length) { _ucl.forEach(l => lines.push(l)); lines.push(''); } } catch (e) {}   // v2263 (Tyler #7)\n"
     "  lines.push('FINAL STANDINGS', '');",
     'plain round text: cap line above FINAL STANDINGS'),
    ("    bgZeroCrossTextLines(t, _rows).forEach(l => { if (_zl.indexOf(l) < 0) _zl.push(l); });",
     "    bgZeroCrossTextLines(t, _rows).forEach(l => { if (_zl.indexOf(l) < 0) _zl.push(l); });\n"
     "    try { _rows.forEach(r => { const d = r && r.data ? r.data : r; if (d && Array.isArray(d.players)) bgUnitCapTextLines(d, true).forEach(l => { if (_zl.indexOf(l) < 0) _zl.push(l); }); }); } catch (e) {}   // v2263 (Tyler #7)",
     'event text: cap line per group'),
]

if __name__ == '__main__':
    run(EDITS)
