#!/usr/bin/env python3
# v2271 (tourney, SET A / display) 21 -- Tyler 12/12 decision 6: on the League standings screen the "Scorecards by
# week" rows and the Playoffs rows get the tile look.
#  Before: under the tiled standings table (v2266) the Playoffs card's fixtures and every match under "Scorecards by
#  week" were plain lines separated by hairlines.
#  Now: each is a tile row -- the same row the League schedule uses (bg-et-row / bg-lg-fx, v2266): who v who (with each
#  side's net and the result line) on the left; on the right the Playoffs result ("Kevin Wells won" / status) or the
#  Scorecard button. Same matches, same order, same words; the team picker still filters the rows; the week headings,
#  pills and buttons are untouched. Display only.
#   python3 21_league_scorecards_playoffs_tiles.py golf-app.html www/index.html
import sys
EDITS = [
# Playoffs card: a fixture
("""          return '<div style="display:flex;gap:8px;align-items:baseline;padding:6px 0;border-top:1px solid var(--bg-border,var(--bg-border))">' +
            '<div style="flex:1;min-width:0;font-size:14px;font-weight:600">' + lgEsc(a) + ' <span class="help-text" style="font-size:12px">v</span> ' + lgEsc(b) + '</div>' +
            '<div class="small-text" style="flex:0 0 auto;color:'""",
 """          return '<div class="bg-et-row bg-lg-fx bg-lg-po">' +   /* v2271 (Tyler 12/12 decision 6): a tile row, as on the League schedule */
            '<div class="bg-lg-fxm">' + lgEsc(a) + ' <span class="help-text" style="font-size:12px">v</span> ' + lgEsc(b) + '</div>' +
            '<div class="small-text bg-lg-fxr" style="color:'""", 'playoff fixture'),
("            mus.map(_fixLine).join('') +\n",
 "            '<div class=\"bg-et-list bg-lg-fxl\">' + mus.map(_fixLine).join('') + '</div>' +\n", 'playoff list'),
# Scorecards by week: a match
("""        return '<div class="lg-sc-row" data-ents="' + lgEsc(m.a_entrant_id) + ',' + lgEsc(m.b_entrant_id) + '" style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--bg-border,var(--bg-border));font-size:13px">' +
          '<div style="flex:1;min-width:0;line-height:1.4">' + side(a, an, aw)""",
 """        return '<div class="lg-sc-row bg-et-row bg-lg-fx bg-lg-scr" data-ents="' + lgEsc(m.a_entrant_id) + ',' + lgEsc(m.b_entrant_id) + '">' +   /* v2271 (decision 6): a tile row; lgScorecardsFilter still shows / hides it */
          '<div class="bg-lg-fxm">' + side(a, an, aw)""", 'scorecard match'),
("""(w.nine ? ' · ' + lgEsc(lgNineLabel(w.nine)) : '') + '</span></div>' + rows + '</div>';""",
 """(w.nine ? ' · ' + lgEsc(lgNineLabel(w.nine)) : '') + '</span></div><div class="bg-et-list bg-lg-fxl">' + rows + '</div></div>';""", 'scorecard list'),
("  .bg-lg-fx .bg-lg-fxr { flex: 0 0 auto; font-size: 13px; white-space: nowrap; text-align: right; }\n",
 "  .bg-lg-fx .bg-lg-fxr { flex: 0 0 auto; font-size: 13px; white-space: nowrap; text-align: right; }\n"
 "  /* v2271: Playoffs and Scorecards-by-week rows on the League standings screen */\n"
 "  .bg-lg-po .bg-lg-fxr { font-weight: 600; }\n"
 "  .bg-lg-scr .bg-lg-fxm { font-size: 14px; font-weight: 500; line-height: 1.4; }\n"
 "  .bg-lg-scr .bg-btn { flex: 0 0 auto; min-height: 44px; }\n"
 "  .lg-sc-week .bg-lg-fxl { margin-top: 8px; }\n",
 'css'),
]
TAG = '21_league_scorecards_playoffs_tiles'
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
