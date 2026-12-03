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
# v2182 Tyler decision Q32: the TV board's NET / GROSS / TODAY / THRU columns are narrower so full names fit at 1280
# ("Kevin W…", "Heath St…" before). Phones (the max-width:700px rule) are unchanged.
apply([
("#bgtv .bgtv-head,#bgtv .bgtv-row{display:grid;grid-template-columns:clamp(30px,7vh,90px) minmax(0,1fr) clamp(44px,10vh,130px) clamp(44px,10vh,130px) clamp(44px,10vh,130px) clamp(34px,7.5vh,96px);",
 "#bgtv .bgtv-head,#bgtv .bgtv-row{display:grid;grid-template-columns:clamp(26px,5vh,70px) minmax(0,1fr) clamp(40px,6.6vh,96px) clamp(40px,6.6vh,96px) clamp(40px,6.6vh,96px) clamp(30px,5.4vh,76px);"),
("grid-template-columns:clamp(30px,7vh,90px) minmax(0,1fr) clamp(44px,10vh,130px) clamp(44px,10vh,130px) clamp(34px,7.5vh,96px)}'",
 "grid-template-columns:clamp(26px,5vh,70px) minmax(0,1fr) clamp(40px,6.6vh,96px) clamp(40px,6.6vh,96px) clamp(30px,5.4vh,76px)}'   /* v2182 Tyler decision Q32 */"),
], '14_q32_tv_columns')
