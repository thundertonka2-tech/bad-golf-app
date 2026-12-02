#!/usr/bin/env python3
# v2158 (Tyler 12/02: "use the player bubble here as well"): a game tile's hole rows ("3  Bingo Bongo +45 (incl. 10
# carry)") lead with the player's bubble and name when the line starts with a player; "Tied — carries" stays text.
import sys
EDITS = [
 ("""        else if (r.t === 'hole') h += '<div class="bg-gt-line bg-gt-hl"><span class="bg-gt-hole" data-noi18n>' + E(r.hole) + '</span><span class="bg-gt-ht">' + E(r.text) + (r.note ? ' <small>(' + E(r.note) + ')</small>' : '') + '</span></div>';""",
  """        else if (r.t === 'hole') { const _lp = _bgGtLeadPlayer(g, r.text);   // v2158: a player's bubble when the line starts with one
          h += '<div class="bg-gt-line bg-gt-hl' + (_lp ? ' bg-gt-hlp' : '') + '"><span class="bg-gt-hole" data-noi18n>' + E(r.hole) + '</span>'
            + (_lp ? ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(_lp.p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[_lp.p.id] || 'var(--accent)', false) : '') + '<span class="bg-gt-ht"><b class="bg-gt-hn">' + E(_lp.name) + '</b> ' + E(_lp.rest) + (r.note ? ' <small>(' + E(r.note) + ')</small>' : '') + '</span>'
                   : '<span class="bg-gt-ht">' + E(r.text) + (r.note ? ' <small>(' + E(r.note) + ')</small>' : '') + '</span>') + '</div>'; }""", 1),
 ("function bgGtMatchHtml(g, r, cols) {",
  """/* v2158: the player a hole line starts with ("Bingo Bongo +45 (incl. 10 carry)") -> { p, name, rest }, or null. Longest name wins. */
function _bgGtLeadPlayer(g, text) {
  try {
    const t = String(text || ''); const ps = (g && g.players) || []; let best = null;
    ps.forEach(p => { if (!p) return;
      [p.name, (typeof displayFull === 'function') ? displayFull(p) : null, (typeof displayFirst === 'function') ? displayFirst(p, ps) : null].filter(Boolean).forEach(nm => {
        nm = String(nm).trim(); if (!nm) return;
        if (t.length >= nm.length && t.slice(0, nm.length).toLowerCase() === nm.toLowerCase() && (t.length === nm.length || /[\\s:,(+\\u2212-]/.test(t.charAt(nm.length))) && (!best || nm.length > best.name.length))
          best = { p: p, name: t.slice(0, nm.length), rest: t.slice(nm.length).replace(/^\\s*[:,]?\\s*/, '') };
      }); });
    return best;
  } catch (e) { return null; }
}
function bgGtMatchHtml(g, r, cols) {""", 1),
 ("  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */\n",
  "  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */\n  .bg-gt-hlp{align-items:center}\n  .bg-gt-hlp .bg-gt-av{width:28px;height:28px;font-size:10.5px;flex:0 0 auto}\n  .bg-gt-hlp .bg-gt-hn{font-weight:700;color:var(--bg-text)}\n", 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:60], s.count(o)); s = s.replace(o, nw)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
