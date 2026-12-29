#!/usr/bin/env python3
"""v2455 (Tyler 12/29, on a game tab with one player: "this doesn't look like a good use of this space"). A summary box with room to spare lies flat: picture and name on the left, the figure big on the
right, like the player tiles. Narrow boxes (three or four across a phone) stay as they were. Run after patch_v2455_01. Safe to run twice."""
A = "  .bg-gc-cap { margin: 10px 4px 8px;"
CSS = """  .bg-gc-s { container: bggs / inline-size; } @container bggs (min-width: 200px) { .bg-gc-si { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: 12px; padding: 2px 10px; text-align: left; } .bg-gc-s .bg-gc-si > :first-child { grid-row: 1 / 3; } .bg-gc-s .bg-gc-si .bg-ss-av { width: 48px; height: 48px; font-size: 16px; } .bg-gc-s .bg-gc-si b { grid-column: 3; grid-row: 1 / 3; margin: 0; font-size: 30px; } .bg-gc-s .bg-gc-si b.txt { font-size: 20px; } .bg-gc-s .bg-gc-si small { grid-column: 2; font-size: 14px; } .bg-gc-s .bg-gc-si b + small { grid-row: 1; align-self: end; font-size: 18px; font-weight: 800; color: var(--bg-text); } .bg-gc-s .bg-gc-si b + small:last-child { grid-row: 1 / 3; align-self: center; } }   /* v2455 */
"""
EDITS = [(A, CSS + A), ("? ' lead' : '') + '\\\">' + avs + '<b class=\\\"' + (x.cls".replace('\\\"', '"'), "? ' lead' : '') + '\"><div class=\"bg-gc-si\">' + avs + '<b class=\"' + (x.cls"), ("(x.small ? '<small>' + E(x.small) + '</small>' : '') + '</div>';\n  let h = '<div class=\"bg-gc-sum\"", "(x.small ? '<small>' + E(x.small) + '</small>' : '') + '</div></div>';\n  let h = '<div class=\"bg-gc-sum\"")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-gc-si' in s: print('already applied:', f); continue
    for o, n in EDITS: assert s.count(o) == 1, (f, o[:60], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
