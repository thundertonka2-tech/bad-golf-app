# shared by the v2260 mobile patchers: apply (old, new, name) edits to every file given on the command line
import sys
CSS_ANCHOR = 'html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }'
def run(edits):
    if len(sys.argv) < 2: sys.exit('usage: patch.py <file> [<file> ...]')
    for path in sys.argv[1:]:
        src = open(path, encoding='utf-8').read()
        for old, new, name in edits:
            assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (sys.argv[0], name, src.count(old), path)
            src = src.replace(old, new)
        open(path, 'w', encoding='utf-8').write(src)
        print('patched', path, '(%d edits)' % len(edits))
def css(block):
    # put a CSS block just ahead of a small, unique top-level rule (the rule itself is kept)
    return (CSS_ANCHOR, block.rstrip('\n') + '\n' + CSS_ANCHOR)
