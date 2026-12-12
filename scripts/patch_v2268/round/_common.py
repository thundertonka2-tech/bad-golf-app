# shared by the v2263 `round` patchers: apply (old, new, name) edits to every file given on the command line.
# Every anchor must be found exactly once. Must travel with the patchers.
import sys
CSS_ANCHOR = 'html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }'
def run(edits, argv=None):
    argv = sys.argv if argv is None else argv
    if len(argv) < 2: sys.exit('usage: %s <html> [<html> ...]' % argv[0])
    for path in argv[1:]:
        src = open(path, encoding='utf-8').read()
        for old, new, name in edits:
            assert src.count(old) == 1, '%s: anchor "%s" found %d times in %s' % (argv[0], name, src.count(old), path)
            src = src.replace(old, new)
        open(path, 'w', encoding='utf-8').write(src)
        print('patched', path, '(%d edits)' % len(edits))
def css(block):
    # put a CSS block just ahead of a small, unique top-level rule (the rule itself is kept, so several patchers can share it)
    return (CSS_ANCHOR, block.rstrip('\n') + '\n' + CSS_ANCHOR, 'css block ahead of the modal-lock rule')
