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
# v2182 Tyler decision Q34: the tournament wizard's step dots are 28px circles again (the button system had made them
# 34x44 rounded squares, so a 16-step event wrapped to three rows at 320), with an invisible 44px tap area centred on each.
apply([
("  .t2-wiz-dots .t2-wiz-dsep {",
 "  /* v2182 Tyler decision Q34: 28px circles, the 44px tap area is an invisible ::after centred on the dot */\n"
 "  .t2-wiz-dots { gap: 8px; }\n"
 "  html .t2-wiz-dots .bg-btn.t2-wiz-dot, html[data-btnsys=\"on\"] .t2-wiz-dots .bg-btn.t2-wiz-dot { width: 28px !important; height: 28px !important; min-width: 28px !important; min-height: 28px !important; max-width: 28px; padding: 0 !important; border-radius: 50% !important; flex: 0 0 28px; position: relative; font-size: 12px !important; line-height: 1 !important; box-sizing: border-box; }\n"
 "  html .t2-wiz-dots .bg-btn.t2-wiz-dot::after, html[data-btnsys=\"on\"] .t2-wiz-dots .bg-btn.t2-wiz-dot::after { content: \"\"; position: absolute; left: 50%; top: 50%; right: auto; width: 44px; height: 44px; min-width: 44px; transform: translate(-50%, -50%); border-radius: 50%; background: transparent; pointer-events: auto; }\n"
 "  .t2-wiz-dots .t2-wiz-dsep {"),
], '15_q34_wizard_dots')
