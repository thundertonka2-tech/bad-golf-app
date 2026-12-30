#!/usr/bin/env python3
"""v2477 screens 01. Seen while looking at every new screen on the iPhone engine at 320 and 390:
 - the event page's round X was a blank circle (its own background rule painted over the picture of the X);
 - a team tile with a long player name pushed the team's score off the tile and off the phone, and a comma started a line;
 - player bubbles on the green tourney tiles had their coloured ring cut flat top and bottom;
 - the Match type and Matches sheets still had the old boxed X;
 - the leaderboard's cup tile said 14.5 where the day rows, the tourney card and the event page say 14 1/2;
 - the "move to another group" box cut a team's name off mid-letter.
Safe to run twice."""
import sys
R = [
 ("#bgevp #evp-x{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;z-index:30;background:var(--bg-surface,#16202c) !important;",
  "#bgevp #evp-x{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:12px;z-index:30}#bgevp #evp-x.bg-btn--icon{background:var(--bgx-i) center / 14px 14px no-repeat,var(--bg-surface,#16202c) !important}#bgevp #evp-x{"),
 (".bg-tst .bg-fs-main { min-width: 0; }   /* v2456 */", ".bg-fs-row.bg-tst .bg-fs-main { min-width: 0; }   /* v2456; v2477: one class more, a later rule for all rows won and a long name pushed the score off the tile */"),
 (".bg-rt-avs{max-width:100%;overflow:hidden}", ".bg-rt-avs{max-width:calc(100% + 6px);overflow:hidden;padding:3px;margin:-3px;box-sizing:border-box}   /* v2477: room for the ring round each bubble */"),
 ("""<button type="button" class="bg-btn bg-btn--sm small bgmt-x" aria-label="Close">""", """<button type="button" class="bg-btn bg-btn--ghost bg-btn--icon bgmt-x" aria-label="Close">"""),
 ("const fmtPts = (v) => (v == null ? '–' : (Math.round(v * 2) / 2).toString());\n    const ranked", "const fmtPts = (v) => (v == null ? '–' : _bgEvpPts(v));   // v2477: 14½ like everywhere else, not 14.5\n    const ranked"),
 ("first.map(n => '<span class=\"bg-tst-n\">' + E(n) + '</span>').join(', ')", "first.map((n, i) => '<span class=\"bg-tst-n\">' + E(n) + (i < first.length - 1 ? ',' : '') + '</span>').join(' ')"),
 ("ps.map(p => '<span class=\"bg-tst-n\">' + escapeHtml(displayFirst(p, z.g.players)) + '</span>').join(', ')", "ps.map((p, i) => '<span class=\"bg-tst-n\">' + escapeHtml(displayFirst(p, z.g.players)) + (i < ps.length - 1 ? ',' : '') + '</span>').join(' ')"),
 ("pl.map(p => '<span class=\"bg-tst-n\">' + escapeHtml(p.name || '') + '</span>').join(', ')", "pl.map((p, i) => '<span class=\"bg-tst-n\">' + escapeHtml(p.name || '') + (i < pl.length - 1 ? ',' : '') + '</span>').join(' ')"),
 ("x.pl.map(p => '<span class=\"bg-tst-n\">' + E(p.name || '') + '</span>').join(', ')", "x.pl.map((p, i) => '<span class=\"bg-tst-n\">' + E(p.name || '') + (i < x.pl.length - 1 ? ',' : '') + '</span>').join(' ')"),
 ("  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }", "  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; } #t2-carts-modal select.t2c-mv { text-overflow: ellipsis; }"),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
