# v2185 (Tyler 12/3): "I updated my logo for the senior Sunday tourney but it does not show on the page it still shows the
# date" / "the screen moves around like crazy here ... make sure they are all locked across the app" / "the text does not
# fit on mobile on this screen. Check this everywhere" / "instead of all that text at the bottom, collapse it and make it a
# details button".
import sys
root = sys.argv[1]
EDITS = [
 # 1. tournament card: the event's own picture leads the tile; the date block is the fallback (the date is on the line)
 ("""    const _hdD = bgT2xDate(_hdYmd) || ('<span class="bg-t2t-thumb" style="background-image:url(\\'' + _thumbSrc + '\\');width:42px;height:42px;border-radius:9px"></span>');""",
  """    const _hdD = img ? ('<span class="bg-t2x-logo" aria-hidden="true" style="background-image:url(\\'' + img + '\\')"></span>')   // v2185: the event's own logo wins
      : (bgT2xDate(_hdYmd) || ('<span class="bg-t2t-thumb" style="background-image:url(\\'' + _thumbSrc + '\\');width:42px;height:42px;border-radius:9px"></span>'));""", 'open card logo'),
 ("""          _t2db +
          '<span class="t2-crow-txt">' +
            '<span class="t2-crow-ttl">' + (_ci ? '<span class="bg-t2t-thumb" style="background-image:url(\\'' + _ci + '\\')"></span>' : '') + t2esc(t.name) + '</span>' +""",
  """          (_ci ? '<span class="bg-t2x-logo" aria-hidden="true" style="background-image:url(\\'' + _ci + '\\')"></span>' : _t2db) +   // v2185: own logo leads
          '<span class="t2-crow-txt">' +
            '<span class="t2-crow-ttl">' + t2esc(t.name) + '</span>' +""", 'collapsed row logo'),
 # 2. head-to-head quota rows: points + quota sit under the name, only the result on the right
 ("""'<span class="bg-et-nm">' + escapeHtml(displayFull(x.p)) + '</span> <span class="bg-et-amt" style="text-align:right;white-space:nowrap" data-noi18n><b class="' + (x.l.res > 0 ? 'positive' : (x.l.res < 0 ? 'negative' : 'zero')) + '">' + sg(x.l.res) + '</b> <small style="color:var(--text-muted);font-weight:600">' + x.l.pts + ' pts \\u00b7 quota ' + x.l.quota + '</small></span></div>').join('')""",
  """'<span class="bg-et-nm">' + escapeHtml(displayFull(x.p)) + '<small class="bg-et-sub" data-noi18n>' + x.l.pts + ' pts \\u00b7 quota ' + x.l.quota + '</small></span> <span class="bg-et-amt" data-noi18n><b class="' + (x.l.res > 0 ? 'positive' : (x.l.res < 0 ? 'negative' : 'zero')) + '">' + sg(x.l.res) + '</b></span></div>').join('')""", 'h2h rows'),
 # 3. prize-pool tiles: the explanation lines fold behind a Details toggle; the caption under the heading goes
 ("""    h += '<div class="small-text" style="color:var(--text-muted);margin-bottom:8px">One prize pool per row, and what the winner takes from it.</div>';
""", """    h += '<div style="height:6px"></div>';   // v2185 (Tyler 12/3): the caption was more text than the tiles needed
""", 'caption'),
 ("""        + ((r.note || det.length) ? '<div class="bg-pot-dets">' : '')
        + (r.note ? '<div class="bg-pot-det">' + escapeHtml(r.note) + '</div>' : '')
        + det.map(d => '<div class="bg-pot-det">' + escapeHtml(d) + '</div>').join('')
        + ((r.note || det.length) ? '</div>' : '')""",
  """        + ((r.note || det.length) ? '<details class="bg-pot-more"><summary>Details</summary><div class="bg-pot-dets">' : '')   // v2185: folded
        + (r.note ? '<div class="bg-pot-det">' + escapeHtml(r.note) + '</div>' : '')
        + det.map(d => '<div class="bg-pot-det">' + escapeHtml(d) + '</div>').join('')
        + ((r.note || det.length) ? '</div></details>' : '')""", 'pot details'),
 # CSS
 ("""  .bg-pot-list { display: flex; flex-direction: column; gap: 8px; }
""", """  .bg-pot-list { display: flex; flex-direction: column; gap: 8px; }
  /* v2185: a tile's explanation lines are folded behind "Details" */
  details.bg-pot-more { margin-top: 6px; border-top: 1px solid var(--bg-border); }
  details.bg-pot-more > summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 6px; min-height: 36px;
    font-size: 13px; font-weight: 700; color: var(--bg-brand); }
  details.bg-pot-more > summary::-webkit-details-marker { display: none; }
  details.bg-pot-more > summary::after { content: ''; width: 7px; height: 7px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor;
    transform: rotate(45deg) translateY(-2px); transition: transform .15s; }
  details.bg-pot-more[open] > summary::after { transform: rotate(-135deg) translateY(-1px); }
  details.bg-pot-more .bg-pot-dets { margin-top: 0; padding-bottom: 2px; }
  /* v2185: h2h quota rows -- points / quota under the name */
  .bg-et-nm .bg-et-sub { display: block; font-size: 13px; font-weight: 600; color: var(--bg-text-muted); margin-top: 2px; white-space: normal; }
  /* v2185: the event's own logo as the tournament tile's lead square */
  .bg-t2x-logo { flex: 0 0 auto; width: 46px; height: 46px; border-radius: 12px; background: var(--bg-surface) center/cover no-repeat; border: 1px solid var(--bg-border); }
  /* v2185 (Tyler 12/3: "the screen moves around like crazy ... make sure they are all locked across the app"): no sheet,
     card or page can be dragged sideways. Real horizontal scrollers (chip rows, wide scorecards) set their own overflow-x
     and keep working. clip (not hidden) on the page so sticky headers keep sticking. */
  html, body { overflow-x: clip; }
  .modal-overlay, .modal, .bdg-ov, .bdg-sheet, .bg-sheet, .sheet { overflow-x: hidden; overscroll-behavior-x: none; }
  .panel, .card { max-width: 100%; }
  .bg-pot-top > .bg-pot-nm { min-width: 0; }
""", 'css'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
