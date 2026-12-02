#!/usr/bin/env python3
# v2158 (Tyler 12/02: "can we use the player bubbles here too instead of the dry text"): the Match play tile shows each
# match as two player bubbles (picture circle + first name) facing each other -- the leader's bubble green with
# "1 up" (or "Won 3&2"), all square on both -- and one plain line under it: "Thru 3 · 5 units". The Standard view
# keeps its text line; the tile reads the match from a data-mu attribute on that line.
import sys
EDITS = [
 # Tyler 12/02: "Remove (Units) from this." -- the Quota / whole-field pool lines read "Pool (units)80"
 ("('Pool (units)' + (qBuyin * parts.length) + ' · ' + qBuyin + ' entry')", "('Pool ' + (qBuyin * parts.length) + ' · ' + qBuyin + ' entry')", 1),
 ("' · Pool (units)' + fieldStbl.pool", "' · Pool ' + fieldStbl.pool", 1),
 ("' · Pool (units)' + fieldQuota.pool", "' · Pool ' + fieldQuota.pool", 1),
 # 1. the board line carries the match as data
 ("""        line = `${escapeHtml(m.a)} vs ${escapeHtml(m.b)}: ${lbl} (thru ${m.played})${valStr}${provTag}`;
      }
      div.innerHTML += `<div class="sub">${line}</div>`;""",
  """        line = `${escapeHtml(m.a)} vs ${escapeHtml(m.b)}: ${lbl} (thru ${m.played})${valStr}${provTag}`;
      }
      /* v2158: the same match as data, for the tile's player bubbles */
      let _mu = '';
      try {
        const _L = m.complete ? 0 : (Number(m.finalUp) || 0);
        _mu = JSON.stringify({ a: m.a, b: m.b, done: !!m.complete, as: m.complete ? m.winner === 'AS' : _L === 0,
          lead: m.complete ? (m.winner === 'AS' ? '' : (m.winner === m.a ? 'a' : 'b')) : (_L > 0 ? 'a' : (_L < 0 ? 'b' : '')),
          up: Math.abs(_L), score: m.closedScore || '', thru: m.played || 0, val: m.value != null ? m.value : null, prov: !!(m.provisional && _L !== 0) });
      } catch (e) { _mu = ''; }
      div.innerHTML += `<div class="sub"${_mu ? ' data-mu="' + escapeHtml(_mu) + '"' : ''}>${line}</div>`;""", 1),
 # 2. the tile model reads it
 ("""          const isSub = ch.classList && ch.classList.contains('sub');
          const txt = _bgGtNorm(ch.textContent);""",
  """          const isSub = ch.classList && ch.classList.contains('sub');
          if (isSub && ch.dataset && ch.dataset.mu) { try { seg = null; T.rows.push(Object.assign({ t: 'mu' }, JSON.parse(ch.dataset.mu))); return; } catch (e) {} }   // v2158
          const txt = _bgGtNorm(ch.textContent);""", 1),
 # 3. the tile draws it
 ("""        else if (r.t === 'seg') h += '<div class="bg-gt-seg">'""",
  """        else if (r.t === 'mu') h += bgGtMatchHtml(g, r, cols);   // v2158: two player bubbles
        else if (r.t === 'seg') h += '<div class="bg-gt-seg">'""", 1),
 ("function bgGtHtml(g, M, where) {",
  """/* v2158: one match play match as two player bubbles facing each other + a plain line under them. */
function bgGtMatchHtml(g, r, cols) {
  try {
    const E = escapeHtml, TT = (typeof bgT === 'function') ? bgT : (x => x);
    const tagOf = side => {
      if (r.as) return r.done ? TT('Halved') : TT('All square');
      if (r.lead !== side) return r.done ? TT('Lost') : '';
      return r.done ? (TT('Won') + (r.score ? ' ' + r.score : '')) : (r.up + ' ' + TT('up'));
    };
    const chip = (nm, side) => {
      const p = _bgGtPlayer(g, nm) || { name: String(nm || '?') };
      const first = (p.id && typeof displayFirst === 'function') ? displayFirst(p, (g && g.players) || []) : String(nm || '?').trim().split(/\\s+/)[0];
      const cls = r.as ? ' is-as' : (r.lead === side ? ' is-lead' : (r.done ? ' is-lost' : ''));
      const tag = tagOf(side);
      return '<span class="bg-gt-mu-p' + cls + '">' + ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-ss-av bg-gt-mu-av', 'bg-ss-av-photo', (p.id && cols && cols[p.id]) || 'var(--accent)', false) : '')
        + '<span class="bg-gt-mu-n">' + E(first) + '</span>' + (tag ? '<span class="bg-gt-mu-t">' + E(tag) + '</span>' : '') + '</span>';
    };
    const foot = [r.done ? TT('Final') : (r.thru ? TT('Thru') + ' ' + r.thru : TT('Not started')), (r.val != null && r.val !== '') ? (r.val + ' ' + TT('units')) : '', r.prov ? TT('provisional') : ''].filter(Boolean).join(' \\u00b7 ');
    return '<div class="bg-gt-mu">' + chip(r.a, 'a') + '<span class="bg-gt-mu-vs">' + E(TT('vs')) + '</span>' + chip(r.b, 'b') + '</div>'
      + '<div class="bg-gt-mu-f">' + E(foot) + '</div>';
  } catch (e) { return ''; }
}
function bgGtHtml(g, M, where) {""", 1),
 # 4. CSS
 ("  /* v2155 (Tyler 12/02): Hammer panel in the tile look + hole history */\n",
  """  /* v2158 (Tyler 12/02): Match play tile -- player bubbles */
  .bg-gt-mu{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch;gap:8px;margin:4px 0 0}
  .bg-gt-mu + .bg-gt-mu-f + .bg-gt-mu{margin-top:12px}
  .bg-gt-mu-p{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px 6px;border:1px solid var(--bg-border);border-radius:14px;background:var(--bg-surface);min-width:0;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bg-gt-mu-p.is-lead{border:1.5px solid var(--st-g1, #22c55e);background:var(--st-gtint, #dcfce7)}
  .bg-gt-mu-p.is-as{border-color:var(--st-b1, #3b82f6);background:var(--st-btint, #e0ecfb)}
  .bg-gt-mu-p .bg-gt-mu-av{width:44px;height:44px;font-size:15px}
  .bg-gt-mu-n{font-size:14.5px;font-weight:700;color:var(--bg-text);text-align:center;line-height:1.2;overflow-wrap:normal;word-break:normal}
  .bg-gt-mu-t{font-size:13px;font-weight:800;color:var(--st-gt, #15803d)}
  .bg-gt-mu-p.is-as .bg-gt-mu-t{color:var(--st-bt, #1d5fb0)}
  .bg-gt-mu-p.is-lost .bg-gt-mu-t{color:var(--bg-text-muted);font-weight:700}
  .bg-gt-mu-vs{align-self:center;font-size:12px;font-weight:800;color:var(--bg-text-muted);text-transform:uppercase;letter-spacing:.04em}
  .bg-gt-mu-f{text-align:center;font-size:12.5px;color:var(--bg-text-muted);margin-top:6px}
  /* v2155 (Tyler 12/02): Hammer panel in the tile look + hole history */
""", 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:60], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2157-->', '<!--BGVER=v2026.11.2158-->').replace("const BG_BUILD = 'v2026.11.2157';", "const BG_BUILD = 'v2026.11.2158';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
