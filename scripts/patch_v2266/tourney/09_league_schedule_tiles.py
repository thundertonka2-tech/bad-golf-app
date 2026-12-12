#!/usr/bin/env python3
# v2263 (tourney) 09 -- old look beside tiles: League schedule rows become tiles.
#  Before: on the League schedule screen each week's fixtures ("IDrive Bombs v Kevin Wells", a bye, a field week's
#  finishing order) were plain lines separated by hairlines inside the week card.
#  Now: each fixture is a tile row (the app's bg-et-row tile): who plays who on the left, the result on the right
#  ("3-1", "halved", "T3 . 71 net", "no card") exactly as before. Same fixtures, same order, same words; the week
#  card, its date line and its buttons are untouched. Display only.
#   python3 09_league_schedule_tiles.py golf-app.html www/index.html
import sys
EDITS = [
("""        return '<div style="display:flex;gap:10px;align-items:baseline;padding:6px 0;' +
               'border-top:1px solid var(--bg-border,var(--bg-border));font-size:14px">' +
               '<div style="flex:1;min-width:0">' + left + '</div>' +
               (right ? '<div style="flex:0 0 auto;font-size:12px;white-space:nowrap">' + right + '</div>' : '') +
               '</div>';
      };
      inner = list.map(function (m) {""",
"""        /* v2263: a fixture is a tile row (bg-et-row), not a hairline row */
        return '<div class="bg-et-row bg-lg-fx">' +
               '<div class="bg-lg-fxm">' + left + '</div>' +
               (right ? '<div class="bg-lg-fxr">' + right + '</div>' : '') +
               '</div>';
      };
      inner = '<div class="bg-et-list bg-lg-fxl">' + list.map(function (m) {""", 'fixture row'),
("""        return row(nameA + ' <span class="help-text" style="font-size:12px">v</span> ' + nameB, score);
      }).join('');""",
"""        return row(nameA + ' <span class="help-text" style="font-size:12px">v</span> ' + nameB, score);
      }).join('') + '</div>';   /* v2263: closes .bg-lg-fxl */""", 'list close'),
("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n",
 "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }\n"
 "  /* v2263: League schedule fixtures as tile rows */\n"
 "  .bg-lg-fxl { margin-top: 10px; }\n"
 "  .bg-lg-fx.bg-et-row { min-height: 48px; padding-top: 8px; padding-bottom: 8px; }\n"
 "  .bg-lg-fx .bg-lg-fxm { flex: 1 1 auto; min-width: 0; font-size: 15px; font-weight: 600; line-height: 1.3; overflow-wrap: break-word; }\n"
 "  .bg-lg-fx .bg-lg-fxr { flex: 0 0 auto; font-size: 13px; white-space: nowrap; text-align: right; }\n",
 'css'),
]
TAG = '09_league_schedule_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
