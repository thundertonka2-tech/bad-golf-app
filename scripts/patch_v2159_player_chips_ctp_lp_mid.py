#!/usr/bin/env python3
# v2159 (Tyler 12/02): "player bubble for the buttons would look more modern" -- the name chips you tap to pick a
# player (Closest to the Pin, Long Putt, Par-3 Greenie, Junk, Bingo Bango Bongo) carry the player's picture circle.
# "Same here" -- the Closest to Pin tile's logged holes ("H4 🎯 Bad Golf (2' 6") +15") become hole rows that lead
# with the player's bubble (v2158). "on the long putt tile - show the length of the leading putt in the middle of the
# header".
import sys
EDITS = [
 ("""      html += `<span class="junk-chip ${active ? 'active' : ''}" data-junk-type="${jt}" data-pid="${p.id}">${displayFirst(p)}</span>`;""",
  """      html += `<span class="junk-chip bg-pchip ${active ? 'active' : ''}" data-junk-type="${jt}" data-pid="${p.id}">${bgPChipInner(p, g)}</span>`;""", 1),
 ("""      html += `<span class="junk-chip ${active ? 'active' : ''}" data-bbb-pt="${pt.key}" data-pid="${p.id}">${displayFirst(p)}</span>`;""",
  """      html += `<span class="junk-chip bg-pchip ${active ? 'active' : ''}" data-bbb-pt="${pt.key}" data-pid="${p.id}">${bgPChipInner(p, g)}</span>`;""", 1),
 ("""    html += `<span class="junk-chip ${active ? 'active' : ''}" data-p3g-action="winner" data-pid="${p.id}" style="${extraStyle}">${displayFirst(p)}</span>`;""",
  """    html += `<span class="junk-chip bg-pchip ${active ? 'active' : ''}" data-p3g-action="winner" data-pid="${p.id}" style="${extraStyle}">${bgPChipInner(p, g)}</span>`;""", 1),
 ("""    html += `<span class="junk-chip ${hd.pid === p.id ? 'active' : ''}" data-lp-pid="${p.id}">${displayFirst(p)}</span>`;""",
  """    html += `<span class="junk-chip bg-pchip ${hd.pid === p.id ? 'active' : ''}" data-lp-pid="${p.id}">${bgPChipInner(p, g)}</span>`;""", 1),
 ("""    html += `<span class="junk-chip ${hd.pid === p.id ? 'active' : ''}" data-ctp-pid="${p.id}">${displayFirst(p)}</span>`;""",
  """    html += `<span class="junk-chip bg-pchip ${hd.pid === p.id ? 'active' : ''}" data-ctp-pid="${p.id}">${bgPChipInner(p, g)}</span>`;""", 1),
 # helper
 ("function _bgGtLeadPlayer(g, text) {",
  """/* v2159: inside a player chip -- the picture circle, then the first name. */
function bgPChipInner(p, g) {
  try {
    const nm = (typeof displayFirst === 'function') ? displayFirst(p, (g && g.players) || []) : (p && p.name) || '?';
    let col = null; try { col = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {})[p.id] : null; } catch (e) { col = null; }
    return ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-ss-av bg-pchip-av', 'bg-ss-av-photo', col || 'var(--accent)', false) : '') + '<span class="bg-pchip-n">' + escapeHtml(String(nm)) + '</span>';
  } catch (e) { return escapeHtml(String((p && p.name) || '?')); }
}
function _bgGtLeadPlayer(g, text) {""", 1),
 # CTP board line -> a hole row
 ("""      if (e) div.innerHTML += `<div class="sub">H${e.hole} 🎯 ${escapeHtml(e.name)} +${bgWhole(e.amt)}</div>`;""",
  """      if (e) div.innerHTML += `<div class="sub">H${e.hole}: ${escapeHtml(e.name)} +${bgWhole(e.amt)}</div>`;   // v2159: a hole row (player bubble on the tile)""", 1),
 # Long Putt: the leading putt in the middle of the header
 ("""        const top = vals[0]; if (top && top.v > 0.005) T.pill = ((typeof displayFirst === 'function') ? displayFirst(top.p, g.players) : top.p.name) + ' ' + signed(top.v);
      }""",
  """        const top = vals[0]; if (top && top.v > 0.005) T.pill = ((typeof displayFirst === 'function') ? displayFirst(top.p, g.players) : top.p.name) + ' ' + signed(top.v);
      }
      /* v2159 (Tyler 12/02): the leading putt's length in the middle of the Long Putt header */
      try { const L = g.longPuttData; if (k === 'longPutt' && L && L.pid && L.ft != null && L.ft !== '') T.mid = Number(L.ft) + '\\u2032' + ((Number(L.in) || 0) ? ' ' + Number(L.in) + '\\u2033' : ''); } catch (e) {}""", 1),
 ("""      + (T.pill && !longPill ? '<span class="bg-gt-pill">' + E(T.pill) + '</span>' : '')""",
  """      + (T.mid ? '<span class="bg-gt-mid" data-noi18n>' + E(T.mid) + '</span>' : '')   /* v2159 */
      + (T.pill && !longPill ? '<span class="bg-gt-pill">' + E(T.pill) + '</span>' : '')""", 1),
 ("""    let h = '<div class="bg-gt-card' + (open ? ' bg-gt-open' : '') + '" data-gt-key="' + E(T.key) + '">'
      + '<button type="button" class="bg-btn bg-gt-row" data-gt-toggle=""",
  """    let h = '<div class="bg-gt-card' + (open ? ' bg-gt-open' : '') + '" data-gt-key="' + E(T.key) + '">'
      + '<button type="button" class="bg-btn bg-gt-row' + (T.mid ? ' bg-gt-hasmid' : '') + '" data-gt-toggle=""", 1),
 # CSS
 ("    const longPill = T.pill.length > 10;", "    const longPill = T.pill.length > 10 || !!T.mid;   // v2159: with a number in the middle the leader goes under the name", 1),
 ("  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */\n",
  """  /* v2159 (Tyler 12/02): player chips with the picture circle; Long Putt length in the tile header */
  .junk-chip.bg-pchip{display:inline-flex;align-items:center;gap:7px;padding:4px 14px 4px 4px;min-height:44px;border-radius:999px;font-size:14px;font-weight:700}
  .junk-chip.bg-pchip .bg-pchip-av{width:34px;height:34px;font-size:12px;flex:0 0 auto;box-shadow:0 0 0 2px var(--bg-surface)}
  .junk-chip.bg-pchip.active .bg-pchip-av{box-shadow:0 0 0 2px rgba(255,255,255,.85)}
  .junk-chip.bg-pchip .bg-pchip-n{white-space:nowrap}
  .bg-gt-row.bg-gt-hasmid .bg-gt-nm{flex:0 1 auto}
  .bg-gt-row.bg-gt-hasmid .bg-gt-name{white-space:nowrap}
  .bg-gt-mid{margin:0 auto;padding:0 8px;font-size:20px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums;white-space:nowrap}
  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */
""", 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:70], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2158-->', '<!--BGVER=v2026.11.2159-->').replace("const BG_BUILD = 'v2026.11.2158';", "const BG_BUILD = 'v2026.11.2159';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
