#!/usr/bin/env python3
# v2159 (Tyler 12/02: "CTP still looks dated and not up to par with the others"): the Closest to Pin tile draws each
# hole as a modern row -- hole box, the winner's bubble, name with the distance under it, units big on the right
# (Hero Tax in red) -- and a hole nobody has logged yet as a quiet "Not logged yet" row. The Standard view keeps its
# text; the tile reads the hole from a data-ctp attribute.
import sys
EDITS = [
 ("""      if (e) div.innerHTML += `<div class="sub">H${e.hole}: ${escapeHtml(e.name)} +${bgWhole(e.amt)}</div>`;   // v2159: a hole row (player bubble on the tile)
      else div.innerHTML += `<div class="sub" style="color:var(--text-muted)">H${h} — not logged yet</div>`;""",
  """      /* v2159: the hole as data for the tile (every winner on a tied hole) */
      const _evs = ctp.events.filter(x => x.hole === h);
      let _dist = ''; try { const _hd = g.ctpData && g.ctpData[h]; if (_hd && _hd.ft != null && typeof ctpFmtDist === 'function') _dist = ctpFmtDist(_hd); } catch (e2) {}
      const _cj = escapeHtml(JSON.stringify({ hole: h, dist: _dist, w: _evs.map(x => ({ pid: x.playerId || '', name: String(x.name || '').replace(/\\s*\\(.*$/, ''), amt: Number(x.amt) || 0, hero: !!x.heroTax })) }));
      if (e) div.innerHTML += `<div class="sub" data-ctp="${_cj}">H${e.hole}: ${escapeHtml(e.name)} +${bgWhole(e.amt)}</div>`;
      else div.innerHTML += `<div class="sub" data-ctp="${_cj}" style="color:var(--text-muted)">H${h} — not logged yet</div>`;""", 1),
 ("""          if (isSub && ch.dataset && ch.dataset.mu) {""",
  """          if (isSub && ch.dataset && ch.dataset.ctp) { try { seg = null; T.rows.push(Object.assign({ t: 'ctp' }, JSON.parse(ch.dataset.ctp))); return; } catch (e) {} }   // v2159
          if (isSub && ch.dataset && ch.dataset.mu) {""", 1),
 ("""        else if (r.t === 'mu') h += bgGtMatchHtml(g, r, cols);   // v2158: two player bubbles""",
  """        else if (r.t === 'mu') h += bgGtMatchHtml(g, r, cols);   // v2158: two player bubbles
        else if (r.t === 'ctp') h += bgGtCtpHtml(g, r, cols);   // v2159""", 1),
 ("function bgGtMatchHtml(g, r, cols) {",
  """/* v2159: one Closest to Pin hole on the tile. */
function bgGtCtpHtml(g, r, cols) {
  try {
    const E = escapeHtml, TT = (typeof bgT === 'function') ? bgT : (x => x);
    const hb = '<span class="bg-gt-hole" data-noi18n>' + E(String((typeof bgHoleLbl === 'function') ? bgHoleLbl(g, r.hole) : r.hole)) + '</span>';
    if (!r.w || !r.w.length) return '<div class="bg-gt-line bg-gt-ctp bg-gt-ctp-none">' + hb + '<span class="bg-gt-ctp-m">' + E(TT('Not logged yet')) + '</span></div>';
    return r.w.map(w => {
      const p = ((g && g.players) || []).find(x => x && x.id === w.pid) || _bgGtPlayer(g, w.name) || { name: w.name };
      const nm = (p.id && typeof displayFull === 'function') ? displayFull(p) : w.name;
      const amt = Math.round(Number(w.amt) || 0);
      return '<div class="bg-gt-line bg-gt-ctp">' + hb + ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', (p.id && cols && cols[p.id]) || 'var(--accent)', false) : '')
        + '<span class="bg-gt-ctp-m"><b>' + E(nm) + '</b>' + ((r.dist || w.hero) ? '<small>' + E([r.dist, w.hero ? TT('Hero Tax \\u2014 worse than par') : ''].filter(Boolean).join(' \\u00b7 ')) + '</small>' : '') + '</span>'
        + '<span class="bg-gt-ctp-v ' + (amt < 0 ? 'neg' : 'pos') + '" data-noi18n>' + (amt > 0 ? '+' : (amt < 0 ? '\\u2212' : '')) + Math.abs(amt) + '</span></div>';
    }).join('');
  } catch (e) { return ''; }
}
function bgGtMatchHtml(g, r, cols) {""", 1),
 ("  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */\n",
  """  .bg-gt-ctp{align-items:center;gap:10px}
  .bg-gt-ctp .bg-gt-av{width:34px;height:34px;font-size:12px;flex:0 0 auto}
  .bg-gt-ctp-m{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;font-size:14px}
  .bg-gt-ctp-m b{font-weight:700;color:var(--bg-text);overflow-wrap:normal;word-break:normal}
  .bg-gt-ctp-m small{font-size:12.5px;color:var(--bg-text-muted)}
  .bg-gt-ctp-none .bg-gt-ctp-m{color:var(--bg-text-muted)}
  .bg-gt-ctp-v{flex:0 0 auto;font-size:18px;font-weight:800;font-variant-numeric:tabular-nums}
  .bg-gt-ctp-v.pos{color:var(--st-gt, #15803d)} .bg-gt-ctp-v.neg{color:var(--st-rt, #e11d48)}
  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */
""", 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:70], s.count(o)); s = s.replace(o, nw)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
