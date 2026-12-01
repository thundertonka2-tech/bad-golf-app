#!/usr/bin/env python3
"""v2136 part 2: plain labels (no emoji) on the buttons inside a group tile, and the Event page row
stacks its buttons under the title on a narrow phone instead of squeezing."""
import sys
EDITS = [
('    if (!url) {\n      return \'<div class="t2wl" data-tid=', '    if (!url && tile) {   // v2136: tile row -- globe, title, a Make link button on the right\n      return \'<div class="t2wl bg-t2x-wl" data-tid="\' + t2esc(String(t.id)) + \'">\' + bgT2xIco(\'web\')\n        + \'<span class="bg-t2x-wm"><span class="t2wl-t">Event page</span><span class="t2wl-s">One link anyone can open</span></span>\'\n        + \'<div class="t2wl-btns"><button type="button" class="bg-btn bg-btn--primary primary t2wl-b t2wl-make" data-tid="\' + t2esc(String(t.id)) + \'">Make link</button></div></div>\';\n    }\n    if (!url) {\n      return \'<div class="t2wl" data-tid="', 'wl make tile'),
("(info.finished ? '🏆 Group Results' : 'Join now')", "(info.finished ? 'Group Results' : 'Join now')", 'results'),
(">\\u23F1 End the event early (all groups)</", ">End the event early (all groups)</", 'early'),
(">🔒 Force finish this group</button>", ">Force finish this group</button>", 'force'),
("(info.noShow ? '↩️ Undo no-show'", "(info.noShow ? 'Undo no-show'", 'noshow'),
(": '🚫 Mark group as no-show')", ": 'Mark group as no-show')", 'noshow2'),
("  .bg-t2x-wl .t2wl-btns{display:flex;gap:6px;margin:0;flex:0 0 auto}",
 "  .bg-t2x-wl .t2wl-btns{display:flex;gap:6px;margin:0;flex:0 0 auto}\n  @media (max-width: 374px){ .t2wl.bg-t2x-wl .bg-btn.t2wl-b{padding:0 9px !important;font-size:12.5px} .bg-t2x-wl .t2wl-s{display:none} }", 'wl narrow'),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        assert s.count(o) == 1, f"{p}: {name}: {s.count(o)}"; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
