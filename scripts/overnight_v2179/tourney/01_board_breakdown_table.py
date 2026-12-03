# v2179 overnight QA (tourney) 01: the Board's Tournament-total Per-game breakdown tiles were built from the FIRST table in
# #money-breakdown. With a Best Ball Pool (or a bracket card) that table is the pool standings, so the Board showed garbage
# tiles ("T1"/"T1" for 55 v 56, a broken-emoji bubble, the Thru column "F" as Units) and left the real breakdown as the old
# wide table. Pick the breakdown table itself (Player ... Total).
import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
apply([(
"    const tbl = bd.querySelector('table'); const old = bd.querySelector('.bg-bd-tiles');",
"    let tbl = bd.querySelector('table'); const old = bd.querySelector('.bg-bd-tiles');\n"
"    // v2179 overnight QA: the per-game breakdown is the Player ... Total table -- a Best Ball Pool / bracket table can sit above it\n"
"    try { const _all = Array.from(bd.querySelectorAll('table')); const _bt = _all.filter(x => { const th = Array.from(x.querySelectorAll('thead th')); return th.length >= 3 && /^Player$/i.test(String(th[0].textContent || '').trim()) && /^Total/i.test(String(th[th.length - 1].textContent || '').trim()); }).pop(); if (_bt) tbl = _bt; } catch (e) {}"
)], '01_board_breakdown_table')
