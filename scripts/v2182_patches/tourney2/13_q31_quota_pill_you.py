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
# v2182 Tyler decision Q31: the Quota pool tile drops its leader pill ("Tied 0" / "MC +9") when the tile has my "You:"
# line -- the pill describes the leaders, not me, and squeezed my line to four lines at 320. Spectators keep the pill.
apply([
("    T.pill = lead.length > 1 ? TT('Tied') + ' ' + _bgSg(lead[0].result) : (String(lead[0].name || '').split(/\\s+/)[0] + ' ' + _bgSg(lead[0].result));\n",
 "    T.pill = lead.length > 1 ? TT('Tied') + ' ' + _bgSg(lead[0].result) : (String(lead[0].name || '').split(/\\s+/)[0] + ' ' + _bgSg(lead[0].result));\n"
 "    if (T.now) T.pill = '';   // v2182 Tyler decision Q31: my \"You:\" line is the header; no leader pill beside it\n"),
], '13_q31_quota_pill_you')
