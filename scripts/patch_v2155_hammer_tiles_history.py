#!/usr/bin/env python3
# v2155 (Tyler 12/02: "Can you update this as well and show the history from the last hole at the bottom."):
# the Hammer panel in the tile look -- header with the game value big, Throw / Undo as real buttons, fold tiles,
# a status tile -- and a hole-by-hole history underneath, newest first (from calcHammer's holeResults).
import sys, re

def _rx(old):
    out = []
    for ch in old:
        if ord(ch) < 128: out.append(re.escape(ch)); continue
        b = ch.encode('utf-16-be'); units = [int.from_bytes(b[i:i + 2], 'big') for i in range(0, len(b), 2)]
        esc = ''.join(r'\\u' + ''.join('[%s%s]' % (c.lower(), c.upper()) if c.isalpha() else c for c in '%04x' % u) for u in units)
        out.append('(?:' + re.escape(ch) + '|' + esc + ')')
    return re.compile(''.join(out))

CSS_ANCHOR = "  /* v2143 (Tyler 12/01): Banker panel in the tile look -- v2145: top level (was inside @media (pointer: coarse)) */\n"
CSS = r'''  /* v2155 (Tyler 12/02): Hammer panel in the tile look + hole history */
  .bg-hm{margin-top:12px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:12px;display:flex;flex-direction:column;gap:10px}
  .bg-hm-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
  .bg-hm-t{font-size:16px;font-weight:800;color:var(--bg-text)}
  .bg-hm-s{font-size:12.5px;color:var(--bg-text-muted);margin-top:2px}
  .bg-hm .bg-t2x-big b{color:#b7791f}
  :root[data-theme="dark"] .bg-hm .bg-t2x-big b{color:#f6c453}
  .bg-hm-acts{display:flex;gap:8px}
  html .bg-hm .bg-btn.bg-hm-throw,html[data-btnsys="on"] .bg-hm .bg-btn.bg-hm-throw{flex:1 1 0;min-height:46px;height:auto;border-radius:12px !important;font-size:14.5px !important;font-weight:800 !important;background:linear-gradient(180deg,#f6c453,#e0a84a) !important;border:1px solid #d69a35 !important;color:#3a2400 !important;box-shadow:0 1px 3px rgba(0,0,0,.12) !important}
  html .bg-hm .bg-btn.bg-hm-undo,html[data-btnsys="on"] .bg-hm .bg-btn.bg-hm-undo{flex:0 0 auto;min-height:46px;height:auto;padding:0 14px !important;border-radius:12px !important;font-size:13.5px !important;font-weight:700 !important;background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;color:var(--bg-text) !important}
  .bg-hm-lbl{font-size:12px;font-weight:700;color:var(--bg-text-muted);margin:2px 2px -4px}
  .bg-hm-folds{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}
  html .bg-hm .bg-btn.bg-hm-fold,html[data-btnsys="on"] .bg-hm .bg-btn.bg-hm-fold{display:flex;align-items:center;gap:8px;justify-content:flex-start;text-align:left;min-height:48px;height:auto;padding:6px 10px !important;border-radius:12px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;color:var(--bg-text) !important;font-size:14px !important;font-weight:700 !important;white-space:normal;line-height:1.2;box-shadow:0 1px 2px rgba(15,27,45,.06) !important}
  html .bg-hm .bg-btn.bg-hm-fold.active,html[data-btnsys="on"] .bg-hm .bg-btn.bg-hm-fold.active{border:1.5px solid var(--st-r1, #fb7185) !important;background:var(--st-rtint, #ffe4e6) !important}
  .bg-hm-fold .bg-ss-av{width:30px;height:30px;font-size:11px;flex:0 0 auto}
  .bg-hm-fold small{display:block;font-size:11.5px;font-weight:600;color:var(--bg-text-muted)}
  .bg-hm-fold.active small{color:var(--st-rt, #e11d48)}
  .bg-hm-st{border-radius:12px;padding:9px 12px;font-size:13px;line-height:1.4;background:var(--bg-surface-sunk);color:var(--bg-text)}
  .bg-hm-st.win{background:var(--st-gtint, #dcfce7);color:var(--st-gt, #15803d);font-weight:700}
  .bg-hm-hist{display:flex;flex-direction:column;gap:6px}
  .bg-hm-hr{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--bg-border);border-radius:12px;background:var(--bg-surface)}
  .bg-hm-hr.is-last{border:1.5px solid #e0a84a}
  .bg-hm-hn{flex:0 0 auto;width:34px;height:34px;border-radius:10px;background:var(--bg-brand-tint);color:var(--bg-brand);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:15px;line-height:1}
  .bg-hm-hn small{font-size:8.5px;font-weight:700;letter-spacing:.04em}
  .bg-hm-hw{flex:1 1 auto;min-width:0;font-size:13.5px;font-weight:700;color:var(--bg-text);overflow-wrap:normal;word-break:normal}
  .bg-hm-hw small{display:block;font-size:12px;font-weight:500;color:var(--bg-text-muted)}
  .bg-hm-hr > b{flex:0 0 auto;font-size:17px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums}
  .bg-hm-x{display:inline-block;font-size:11px;font-weight:800;padding:0 6px;border-radius:999px;background:#fdecc8;color:#8a5a00;vertical-align:1px}
  :root[data-theme="dark"] .bg-hm-x{background:#3d3214;color:#fcd34d}
'''

HELPER_ANCHOR = "function renderHammerEntry() {"
HELPER = r'''/* v2155 (Tyler 12/02): "show the history from the last hole at the bottom" -- every hole the Hammer has
   settled before this one, newest first: who won it, what it was worth, doubled / folded / halved. */
function _bgHmHistHtml(g, h, fmt, sides) {
  try {
    let r = null; try { r = calcHammer(g); } catch (e) { r = null; }
    const rows = ((r && r.holeResults) || []).filter(x => x && x.hole < h).sort((a, b) => b.hole - a.hole);
    if (!rows.length) return '';
    const HD = (g.hammerData && g.hammerData.holes) || {};
    const lbl = x => (typeof bgHoleLbl === 'function') ? bgHoleLbl(g, x) : x;
    return '<div class="bg-hm-lbl">History</div><div class="bg-hm-hist">' + rows.map((x, i) => {
      const d = HD[x.hole] || {};
      let why = '';
      if (sides && d.result === 'foldA') why = sides.aNames + ' folded';
      else if (sides && d.result === 'foldB') why = sides.bNames + ' folded';
      else if (Array.isArray(x.folded) && x.folded.length) why = x.folded.map(id => { const p = (g.players || []).find(q => q && q.id === id); return p ? displayFirst(p) : ''; }).filter(Boolean).join(', ') + ' declined';
      const head = x.winner ? (escapeHtml(String(x.winner)) + ' won') : 'Halved';
      const sub = [why ? escapeHtml(why) : '', !x.winner ? 'no units' : ''].filter(Boolean).join(' · ');
      return '<div class="bg-hm-hr' + (i === 0 ? ' is-last' : '') + '"><span class="bg-hm-hn"><small>HOLE</small>' + lbl(x.hole) + '</span>'
        + '<span class="bg-hm-hw">' + head + ((x.stake || 1) > 1 ? ' <span class="bg-hm-x">×' + x.stake + '</span>' : '') + (sub ? '<small>' + sub + '</small>' : '') + '</span>'
        + '<b>' + (x.winner ? fmt(x.amt) : '—') + '</b></div>';
    }).join('') + '</div>';
  } catch (e) { return ''; }
}
function renderHammerEntry() {'''

TEAM_START = "    let html = '<div class=\"junk-section\" style=\"border-top:1px solid var(--border);padding-top:10px;margin-top:10px\">'\n      + '<div class=\"lbl\" style=\"color:var(--accent)\">"
TEAM_END = "         : '<div class=\"help-text\" style=\"margin-top:6px\">Not conceded — low ' + netTxt + 'score wins the ' + fmt(cur) + ' this hole.</div>')\n      + '</div>';"
TEAM_NEW = r'''    /* v2155: the tile look */
    const _sideBtn = (k, names, on) => '<button type="button" class="bg-btn bg-hm-fold' + (on ? ' active' : '') + '" data-hammer="' + k + '"><span>' + escapeHtml(names) + '<small>' + (on ? 'Folded' : 'Tap if they folded') + '</small></span></button>';
    let html = '<div class="bg-hm">'
      + '<div class="bg-hm-hd"><div><div class="bg-hm-t">Hammer</div><div class="bg-hm-s">' + fmt(base) + ' per hole · ' + (_hmcfg.net === false ? 'gross' : 'net') + '</div></div>'
      +   '<span class="bg-t2x-big"><b>' + fmt(cur) + '</b><small>' + (hd.stake > 1 ? 'This hole ×' + hd.stake : 'This hole') + '</small></span></div>'
      + '<div class="bg-hm-acts"><button type="button" class="bg-btn bg-hm-throw" data-hammer="throw">Throw the hammer</button>'
      +   (hd.stake > 1 ? '<button type="button" class="bg-btn bg-hm-undo" data-hammer="undo">Undo</button>' : '') + '</div>'
      + '<div class="bg-hm-lbl">Declined the hammer? Tap the side that folded</div>'
      + '<div class="bg-hm-folds">' + _sideBtn('foldA', sides.aNames, foldedA) + _sideBtn('foldB', sides.bNames, foldedB) + '</div>'
      + (foldedA ? '<div class="bg-hm-st win">' + escapeHtml(sides.bNames) + ' wins this hole — ' + fmt(cur) + '</div>'
         : foldedB ? '<div class="bg-hm-st win">' + escapeHtml(sides.aNames) + ' wins this hole — ' + fmt(cur) + '</div>'
         : '<div class="bg-hm-st">Not conceded — low ' + netTxt + 'score wins the ' + fmt(cur) + ' this hole.</div>')
      + _bgHmHistHtml(g, h, fmt, sides)
      + '</div>';'''

IND_START = "  let html = '<div class=\"junk-section\" style=\"border-top:1px solid var(--border);padding-top:10px;margin-top:10px\">'\n    + '<div class=\"lbl\" style=\"color:var(--accent)\">"
IND_END = "    + statusHtml\n    + '</div>';"
IND_NEW = r'''  /* v2155: the tile look -- a tile per player (circle + name) to mark who declined */
  const _pBtn = p => '<button type="button" class="bg-btn bg-hm-fold' + (folded.has(p.id) ? ' active' : '') + '" data-hammer="fold" data-pid="' + escAttr(p.id) + '">'
    + ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-ss-av', 'bg-ss-av-photo') : '')
    + '<span>' + escapeHtml(displayFirst(p)) + '<small>' + (folded.has(p.id) ? 'Declined' : 'Still in') + '</small></span></button>';
  let html = '<div class="bg-hm">'
    + '<div class="bg-hm-hd"><div><div class="bg-hm-t">Hammer</div><div class="bg-hm-s">' + fmt(base) + ' per hole · ' + (_hmcfg.net === false ? 'gross' : 'net') + ' · every player</div></div>'
    +   '<span class="bg-t2x-big"><b>' + fmt(cur) + '</b><small>' + (hd.stake > 1 ? 'Per player ×' + hd.stake : 'Per player') + '</small></span></div>'
    + '<div class="bg-hm-acts"><button type="button" class="bg-btn bg-hm-throw" data-hammer="throw">Throw the hammer</button>'
    +   (hd.stake > 1 ? '<button type="button" class="bg-btn bg-hm-undo" data-hammer="undo">Undo</button>' : '') + '</div>'
    + '<div class="bg-hm-lbl">Anyone decline? They concede at the current value</div>'
    + '<div class="bg-hm-folds">' + players.map(_pBtn).join('') + '</div>'
    + statusHtml.replace('<div class="help-text" style="margin-top:6px">', '<div class="bg-hm-st">').replace('<div style="font-size:12px;color:var(--gold);margin-top:6px;font-weight:700">', '<div class="bg-hm-st win">')
    + _bgHmHistHtml(g, h, fmt, null)
    + '</div>';'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    for st, en, new, name in [(TEAM_START, TEAM_END, TEAM_NEW, 'team'), (IND_START, IND_END, IND_NEW, 'ind')]:
        ms = list(_rx(st).finditer(src)); assert len(ms) == 1, (path, name, 'start', len(ms))
        me = _rx(en).search(src, ms[0].end()); assert me, (path, name, 'end')
        src = src[:ms[0].start()] + new + src[me.end():]
    for old, new, name in [(CSS_ANCHOR, CSS + CSS_ANCHOR, 'css'), (HELPER_ANCHOR, HELPER, 'helper')]:
        ms = list(_rx(old).finditer(src)); assert len(ms) == 1, (path, name, len(ms))
        src = src[:ms[0].start()] + new + src[ms[0].end():]
    src = src.replace('<!--BGVER=v2026.11.2154-->', '<!--BGVER=v2026.11.2155-->').replace("const BG_BUILD = 'v2026.11.2154';", "const BG_BUILD = 'v2026.11.2155';")
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for p in sys.argv[1:]: patch(p)
