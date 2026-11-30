#!/usr/bin/env python3
# v2111 (Tyler 11/29 18:52: "2 - Yes"): "Tournament total - every game, every group" and "Each group's own games" on
# the Games sheet / event screens take the tile look: a rounded row per player (place, circle, name, big +/- units),
# and a rounded tile per group with its players inside. Figures are the same rows as before (bgEventTotalRows /
# bgGroupBetRows).
import sys
OLD_V, NEW_V = 'v2026.11.2110', 'v2026.11.2111'

CSS = r'''  /* v2111: Tournament total / each group's own games, the tile look */
  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }
  .bg-et-row { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 12px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-et-pos { flex: 0 0 22px; text-align: center; font-weight: 800; font-size: 15px; color: var(--bg-text-muted); }
  .bg-et-row .bg-gt-av { width: 34px; height: 34px; font-size: 13px; flex: 0 0 auto; }
  .bg-et-nm { flex: 1 1 auto; min-width: 0; font-weight: 800; font-size: 16px; color: var(--bg-text); overflow-wrap: break-word; line-height: 1.2; }
  .bg-et-amt { flex: 0 0 auto; font-weight: 800; font-size: 22px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .bg-et-grp { padding: 12px; background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .bg-et-ghd { font-weight: 800; font-size: 14.5px; color: var(--bg-brand-dark, var(--bg-text)); overflow-wrap: break-word; line-height: 1.3; margin-bottom: 4px; }
  .bg-et-grp .bg-et-row { min-height: 44px; padding: 6px 0; background: none; border: 0; border-top: 1px solid var(--bg-border); border-radius: 0; box-shadow: none; }
  .bg-et-grp .bg-et-row:first-of-type { border-top: 0; }
  .bg-et-grp .bg-et-row .bg-gt-av { width: 28px; height: 28px; font-size: 11px; }
  .bg-et-grp .bg-et-nm { font-size: 15px; font-weight: 700; }
  .bg-et-grp .bg-et-amt { font-size: 17px; }
'''

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)

    rep('css', "  /* v2110: the Games sheet's tiles;", CSS + "  /* v2110: the Games sheet's tiles;")
    rep('cell', "' + sg(_cv(r)) + '</span>';\n    const tot = bgEventTotalRows(pay);\n    if (tot.length) {",
        "    // v2111 (Tyler): the tile look. One row = [place] circle, name, big signed units.\n"
        "    const _avOf = nm => { try { let p = null; try { p = (state.game && typeof _bgGtPlayer === 'function') ? _bgGtPlayer(state.game, nm) : null; } catch (e) { p = null; } const col = (p && typeof bgScStandColors === 'function') ? ((bgScStandColors(state.game) || {})[p.id] || null) : null; return bgAvCircleHtml(p || { id: 'n:' + nm, name: nm }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', col, false); } catch (e) { return ''; } };\n"
        "    const trow = (r, pos) => '<div class=\"bg-et-row\">' + (pos != null ? '<span class=\"bg-et-pos\" data-noi18n>' + esc(pos) + '</span>' : '') + _avOf(r.name) + '<span class=\"bg-et-nm\">' + esc(r.name) + '</span> <span class=\"rt-bd-money bg-et-amt ' + (_cv(r) > 0 ? 'positive' : (_cv(r) < 0 ? 'negative' : 'zero')) + '\" data-noi18n>' + sg(_cv(r)) + '</span></div>';\n"
        "    const tot = bgEventTotalRows(pay);\n    if (tot.length) {")
    src = src.replace("    // v2111 (Tyler): the tile look. One row", "' + sg(_cv(r)) + '</span>';\n    // v2111 (Tyler): the tile look. One row", 1)
    rep('tot', "        + '<div class=\"rt-bd-row\" style=\"flex-direction:column;align-items:stretch;gap:5px\"><div style=\"display:flex;flex-wrap:wrap;gap:5px 14px\">'\n        + tot.map(cell).join('') + '</div></div>';",
        "        + '<div class=\"bg-et-list\" id=\"bg-et-total\">' + (function () { const s = tot.slice().sort((a, b) => _cv(b) - _cv(a)); let place = 0, prev = null; return s.map((r, i) => { if (prev == null || _cv(r) !== prev) { place = i + 1; prev = _cv(r); } const tied = s.filter(x => _cv(x) === _cv(r)).length > 1; return trow(r, (tied ? 'T' : '') + place); }).join(''); })() + '</div>';")
    rep('grp-open', "      grps.forEach(x => {\n        h += '<div class=\"rt-bd-row\" style=\"flex-direction:column;align-items:stretch;gap:5px\">'\n          + '<div class=\"rt-bd-game\">'",
        "      h += '<div class=\"bg-et-list\" id=\"bg-et-groups\">';\n      grps.forEach(x => {\n        h += '<div class=\"bg-et-grp\">'\n          + '<div class=\"bg-et-ghd\">'")
    rep('grp-rows', "              ? ('<div style=\"display:flex;flex-wrap:wrap;gap:5px 14px\">' + x.rows.map(cell).join('') + '</div>')",
        "              ? x.rows.slice().sort((a, b) => _cv(b) - _cv(a)).map(r => trow(r, null)).join('')")
    rep('grp-close', "          + '</div>';\n      });\n    }\n  } catch (e) {}\n  return h;\n}", "          + '</div>';\n      });\n      h += '</div>';\n    }\n  } catch (e) {}\n  return h;\n}")

    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
