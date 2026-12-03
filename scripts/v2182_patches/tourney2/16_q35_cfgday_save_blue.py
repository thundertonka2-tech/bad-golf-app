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
# v2182 Tyler decision Q35: Configure Day's Save is the normal blue primary button (it was the tournament red and read
# like Delete). The red stays on the section frame (heading, top border, title).
apply([
("  body.t2-day-config:not(.t2-group-config) #btn-save-day { background: var(--bg-danger); border-color: var(--bg-danger); }\n",
 "  /* v2182 Tyler decision Q35: Save keeps the normal primary blue (was background/border var(--bg-danger)) */\n"),
], '16_q35_cfgday_save_blue')
