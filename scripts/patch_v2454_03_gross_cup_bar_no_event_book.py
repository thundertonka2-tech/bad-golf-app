#!/usr/bin/env python3
"""v2454, part 3 (Tyler 12/29). Run after patches 01 and 02. Safe to run twice.
1. An opened group on the Tourneys tab: "they should all show the gross score. If there is no score, then default to the main pool game being played or whatever game the group is playing."
2. The team score card: "Doesn't seem like we are using this space all the way, the team logo looks really small as well."
3. "get rid of the event book PDF everywhere in the app"."""
import re
FB = r'''/* v2454: a player with no strokes on the card shows his figure in the group's main game instead: the pool game first (Quota, Stableford, points), then 11's, match, the other games, units */
function _bgGrpGameFig(g) {
  const F = {}; try { const L = bgGcList(g); ['quota', 'pts', 'low', 'match', 'game', 'units'].forEach(k => L.filter(x => x.kind === k).forEach(X => { _bgGcView(g, X).rows.forEach(r => { const id = r.p && r.p.id, t = String(r.tot == null ? '' : r.tot).replace(/<[^>]*>/g, '').replace(/ thru .*$/, '').trim(); if (!id || F[id] || !t || t === '\u2013' || !r.c.some(Boolean)) return; F[id] = { big: t, lab: X.label, sub: r.small || '' }; }); })); } catch (e) {}
  return F;
}
'''
BAR = r'''    const side = (k, c) => { const lg = '<span class="bg-t2x-cbl">' + t2TeamLogoOrBg(t, k, 64) + '</span>', tx = '<span class="bg-t2x-cbn"><span data-noi18n>' + t2esc(_t2CupTeamNm(t, k)) + '</span><b class="is-' + c + '">' + _t2PtsTxt(s[k]) + '</b></span>'; return '<div class="bg-t2x-cbt' + (c === 'b' ? ' is-b' : '') + (lead === k ? ' is-lead' : '') + '">' + (c === 'b' ? tx + lg : lg + tx) + '</div>'; };   // v2454: logo, name and score fill the card
    return '<div class="bg-t2x-cupbar">' + side('A', 'a') + '<div class="bg-t2x-cbm">' + (s.open ? '<span class="bg-pill bg-pill-live"><span class="dot"></span>Live</span>' : '<span class="bg-pill bg-pill-final">Final</span>') + '</div>' + side('B', 'b')
      + (s.open ? '<div class="bg-t2x-cbp">Projected ' + _t2PtsTxt(s.pA) + ' \u2013 ' + _t2PtsTxt(s.pB) + ' with ' + s.open + (s.open === 1 ? ' match' : ' matches') + ' on the course</div>' : '') + '</div>';
'''
CSS = r'''  .bg-t2x-cbt{display:flex;align-items:center;gap:12px;min-width:0}
  .bg-t2x-cbt.is-b{justify-content:flex-end;text-align:right}
  .bg-t2x-cbl{flex:none;display:flex;width:64px;height:64px}.bg-t2x-cbl > *{width:100% !important;height:100% !important}
  .bg-t2x-cbn{display:flex;flex-direction:column;gap:4px;min-width:0;font-weight:700;font-size:15px;line-height:1.15}
  .bg-t2x-cbn > span[data-noi18n]{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere}
  .bg-t2x-cbm{align-self:center}
  .bg-t2x-cbt b{font-size:40px;font-weight:800;line-height:1}
  @media (max-width:420px){.bg-t2x-cbt{gap:8px}.bg-t2x-cbl{width:52px;height:52px}.bg-t2x-cbn{font-size:13.5px}.bg-t2x-cbt b{font-size:34px}}
  @media (max-width:350px){.bg-t2x-cbt{gap:6px}.bg-t2x-cbl{width:40px;height:40px}.bg-t2x-cbn{font-size:12.5px}.bg-t2x-cbt b{font-size:30px}}
'''
GONE = ['BG_BOOK_A', 'bgEventBookData', 'bgBookGroupMatches', '_bgBookGames', '_bgBookTime', '_bgBookImg', '_bgBookHeader', '_bgBookFooter', 'bgEventBookPdf', 'bgEventBookBtnHtml']
def cut_fn(s, name):   # a top-level function runs to the first line that is just "}" (or it is one line), its own comment lines stay
    m = re.search(r'\n((?:async )?function ' + re.escape(name) + r'\([^\n]*\n)', s); assert m, name
    a = m.start(1); first = m.group(1).rstrip('\n')
    if first.endswith('}') and first.count('{') == first.count('}'): return s[:a] + s[m.end(1):]
    b = s.index('\n}\n', a) + 3; return s[:a] + s[b:]
def once(s, o, n, w): assert s.count(o) == 1, (w, s.count(o)); return s.replace(o, n)
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if '_bgGrpGameFig' in s: print('already applied:', f); continue
    # 1 gross
    s = once(s, "function bgGrpTeamTiles(g, info) {\n", FB + "function bgGrpTeamTiles(g, info) {\n", 'fb')
    s = once(s, "      if (!M.rows.some(r => r && (r.thru || r.gross))) return '';\n", "      const FG = M.rows.every(r => r && r.thru) ? {} : _bgGrpGameFig(g);   // v2454\n      if (!M.rows.some(r => r && (r.thru || r.gross || FG[r.id]))) return '';\n", 'some')
    s = once(s, "        const has = !!r.thru, done = r.thru >= nH;\n", "        const has = !!r.thru, done = r.thru >= nH, fig = has ? null : FG[r.id];\n", 'has')
    s = once(s, "(has ? ('Net ' + r.net + ' \\u00b7 Gross ' + r.gross + (done ? '' : ' \\u00b7 thru ' + r.thru)) : 'No score yet')", "(has ? ('Net ' + r.net + ' (' + tp(r.netPar) + ')' + (done ? '' : ' \\u00b7 thru ' + r.thru)) : fig ? (fig.sub ? t2esc(fig.sub) : '') : 'No score yet')", 'line')
    s = once(s, "(has ? '<span class=\"t2-grp-pt-big' + (r.netPar < 0 ? ' is-under' : '') + '\"><b>' + tp(r.netPar) + '</b><small>Net</small></span>' : '')", "(has ? '<span class=\"t2-grp-pt-big\"><b>' + r.gross + '</b><small>Gross</small></span>' : fig ? '<span class=\"t2-grp-pt-big\"><b data-noi18n>' + t2esc(fig.big) + '</b><small>' + t2esc(fig.lab) + '</small></span>' : '')", 'big')
    s = once(s, "'<small>' + (gr.n ? 'Team score ' + gr.s + (gr.n < 18 ? ' \\u00b7 thru ' + gr.n : '') : '') + (won != null ? (gr.n ? ' \\u00b7 ' : '') + won + (won === 1 ? ' hole won' : ' holes won') : '') + '</small></span>'\n", "'<small>' + [gr.n && gr.n < 18 ? 'thru ' + gr.n : '', gr.n && won != null ? won + (won === 1 ? ' hole won' : ' holes won') : ''].filter(Boolean).join(' \\u00b7 ') + '</small></span>'\n        + (gr.n ? '<span class=\"t2-grp-pt-big\"><b>' + gr.s + '</b><small>Gross</small></span>' : won != null ? '<span class=\"t2-grp-pt-big\"><b>' + won + '</b><small>' + (won === 1 ? 'hole won' : 'holes won') + '</small></span>' : '')\n", 'team')
    # 2 the team score card
    a = s.index("    return '<div class=\"bg-t2x-cupbar\">'\n"); b = s.index("  } catch (e) { return ''; }\n", a); s = s[:a] + BAR + s[b:]
    a = s.index("  .bg-t2x-cbt{display:flex;flex-direction:column;"); e = "  .bg-t2x-cbt b{font-size:32px;font-weight:800;line-height:1}\n"; b = s.index(e, a) + len(e); s = s[:a] + CSS + s[b:]
    s = once(s, "  .bg-t2x-cupbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);", "  .bg-t2x-cupbar{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);", 'grid')
    s = once(s, "(_hasCard ? (t2GrpTilesHtml(info) || t2GrpPlayersHtml(info)) : '') +", "(_hasCard ? (t2GrpTilesHtml(info) || t2GrpPlayersHtml(info)) : (info.rd && info.started && !(info.rd.games && (info.rd.games.scramble || info.rd.games.ryderCup))) ? t2GrpTilesHtml(info) : '') +", 'no strokes yet')
    # 3 the event book
    s = once(s, "  .bg-btn.bg-ebook-btn{margin:2px 0 10px}\n", "", 'css'); s = once(s, ".bgtx-sum-acts .bg-ebook-btn{margin:0 !important}\n", "", 'css2')
    s = once(s, "      (groupLine ? bgEventBookBtnHtml(t) : '') +   // v2310: the printable event book\n", "", 'card button')
    a = s.index("      h += '<button type=\"button\" class=\"bg-btn bg-btn--full full\" data-pdoc=\"book\""); s = s[:a] + s[s.index('\n', a) + 1:]
    s = once(s, "          else if (k === 'book') await bgEventBookPdf(t);   // v2310\n", "", 'printables')
    a = s.index("const BG_BOOK_A = "); s = s[:a] + s[s.index('\n', a) + 1:]
    a = s.index("/* ---------- v2310 Build 5c: the event book"); s = s[:a] + s[s.index('*/\n', a) + 3:]
    a = s.index("/* v2335 (Tyler 12/21: \"very dated and not modern at all"); s = s[:a] + s[s.index('*/\n', a) + 3:]
    a = s.index("/* v2311 (Tyler 12/19: \"add our logo ... make the PDF look more professional\"): the event book's own"); s = s[:a] + s[s.index('*/\n', a) + 3:]
    for n in GONE[1:]: s = cut_fn(s, n)
    a = s.index("document.addEventListener('click', async ev => {\n  const b = ev.target && ev.target.closest && ev.target.closest('.bg-ebook-btn');"); s = s[:a] + s[s.index('}, true);\n', a) + 10:]
    s = once(s, "try { window.bgEventBookPdf = bgEventBookPdf; } catch (e) {}\n", "", 'window')
    for n in GONE: assert not re.search(r'(?<![\w$])' + n + r'(?![\w$])', s), n
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
