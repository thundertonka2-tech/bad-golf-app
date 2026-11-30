#!/usr/bin/env python3
# v2115 (Tyler 11/30 06:39, Final standings screenshot from the round-complete screen): "one last change and I think we
# have it. Give this section the modern look as well."
# Final standings on the round-complete screen: a rounded tile per player - place, circle, name, gross / net under it,
# units as the big number (green ahead, red behind). Team rounds (scramble) and the remaining standings blocks in the
# same screen (a tournament round's Quota, Team Quota) get the same tile rows. Same figures, same order.
import sys
OLD_V, NEW_V = 'v2026.11.2114', 'v2026.11.2115'

CSS = r'''  /* v2115: round-complete Final standings, the tile look */
  .bg-fs-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; }
  .bg-fs-row { display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 10px 12px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-fs-row .bg-gt-av { width: 38px; height: 38px; font-size: 14px; flex: 0 0 auto; }
  .bg-fs-row .bg-fs-main { flex: 1 1 auto; min-width: 0; }
  .bg-fs-row .bg-fs-main strong { display: block; font-weight: 800; font-size: 16px; line-height: 1.2; overflow-wrap: break-word; }
  .bg-fs-row .bg-fs-main .small-text { font-size: 12.5px !important; color: var(--bg-text-muted); margin-top: 1px; }
  .bg-fs-row .bg-fs-amt { flex: 0 0 auto; font-weight: 800 !important; font-size: 22px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .bg-fs-row .bg-fs-amt.pos { color: var(--bg-success) !important; }
  .bg-fs-row .bg-fs-amt.neg { color: var(--bg-danger-text, var(--danger-text)) !important; }
'''

ROW = "<div style=\"display:flex;justify-content:space-between;align-items:center;padding:9px 12px;${i > 0 ? 'border-top:1px solid var(--border);' : ''}\">\n      <div style=\"flex:1\">"
WRAP = "<div style=\"border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:14px\">"

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('css', "  /* v2113: this hole's teams on a game tile's header; Putts & greens as tiles */\n", CSS + "  /* v2113: this hole's teams on a game tile's header; Putts & greens as tiles */\n")
    a = src.index("function buildRoundSummary(g) {\n"); b = src.index("\n}\n", a) + 3
    fn = src[a:b]
    # the players' rows: circle + money class
    old_p = ("    html += `" + ROW + "\n        <strong>${i + 1}. ${displayFull(p)}</strong>\n        <div class=\"small-text\" style=\"font-size:11px\">Gross ${grossStr} · Net ${netStr}</div>\n      </div>\n      <div style=\"font-weight:600;${cls}\">${fmt(m)}</div>\n    </div>`;")
    assert fn.count(old_p) == 1, (path, 'fs-players', fn.count(old_p))
    fn = fn.replace(old_p,
        "    const _fsAv = (function () { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', ((typeof bgScStandColors === 'function' ? bgScStandColors(g) : null) || {})[p.id] || null, false); } catch (e) { return ''; } })();   // v2115\n"
        "    html += `<div class=\"bg-fs-row\">${_fsAv}\n      <div class=\"bg-fs-main\">\n        <strong>${i + 1}. ${displayFull(p)}</strong>\n        <div class=\"small-text\">Gross ${grossStr} · Net ${netStr}</div>\n      </div>\n      <div class=\"bg-fs-amt ${m > 0.005 ? 'pos' : (m < -0.005 ? 'neg' : 'zero')}\" style=\"${cls}\" data-noi18n>${fmt(m)}</div>\n    </div>`;")
    # every other standings row in this screen (teams, quota, team quota): the same tile row
    n_rows = fn.count(ROW); assert n_rows >= 1, (path, 'rows', n_rows)
    fn = fn.replace(ROW, "<div class=\"bg-fs-row\">\n      <div class=\"bg-fs-main\">")
    n_wrap = fn.count(WRAP); assert n_wrap >= 1, (path, 'wrap', n_wrap)
    Q = "<div style=\"display:flex;justify-content:space-between;align-items:center;padding:9px 12px;${i > 0 ? 'border-top:1px solid var(--border);' : ''}\">\n          <div style=\"flex:1\">"
    assert fn.count(Q) == 1, (path, 'quota-row', fn.count(Q))
    fn = fn.replace(Q, "<div class=\"bg-fs-row\">\n          <div class=\"bg-fs-main\">")   # the Quota block a tournament round still shows
    fn = fn.replace(WRAP, "<div class=\"bg-fs-list\">")
    fn = fn.replace("<div style=\"font-weight:600;${cls}\">", "<div class=\"bg-fs-amt\" style=\"${cls}\" data-noi18n>")
    src = src[:a] + fn + src[b:]

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path, n_rows, n_wrap)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
