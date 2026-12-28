#!/usr/bin/env python3
# v2443 (Tyler 12/27): 20 illustrated backgrounds for the logo maker's Picture row (assets/logo-bg/*.webp, "b:<name>").
# The six drawn scenes stay in the code (saved logos and the starting badge still use them) but leave the picker.
import sys
FILES = ['golf-app.html', 'www/index.html']
NEW = ("const BG_TL_BG = [['b:sunburst', 'Bad Golf blue'], ['b:links', 'Links'], ['b:desert', 'Desert'], ['b:palms', 'Palm trees'], ['b:snow-mountain', 'Mountains'], "
       "['b:ocean-cliff', 'Ocean cliff'], ['b:pines', 'Pines'], ['b:autumn', 'Autumn'], ['b:island-green', 'Island green'], ['b:sunrise', 'Sunrise'], "
       "['b:ranch', 'Ranch'], ['b:volcano', 'Volcano'], ['b:bunker', 'Bunker'], ['b:storm', 'Storm'], ['b:clubhouse', 'Clubhouse'], ['b:carts', 'Golf carts'], "
       "['b:range', 'Driving range'], ['b:city-night', 'City lights'], ['b:neon-strip', 'Neon strip'], ['b:fireworks', 'Fireworks']];\n"
       "const _bgTlDir = k => k === 'g' ? 'assets/game-icons/' : k === 'b' ? 'assets/logo-bg/' : 'assets/team-avatars/';\n")
EDITS = [
 ("const BG_TL_PIC = [['g:trip', 'Plane'], ['g:cat-trophies', 'Trophy'], ['g:cat-drinks', 'Drinks']];\n",
  "const BG_TL_PIC = [['g:trip', 'Plane'], ['g:cat-trophies', 'Trophy'], ['g:cat-drinks', 'Drinks']];\n" + NEW, 'list'),
 ("const m = /^([ga]):([a-z-]+)$/.exec(String(s || '')); if (!m) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = (m[1] === 'g' ? 'assets/game-icons/' : 'assets/team-avatars/') + m[2] + '.webp';",
  "const m = /^([gab]):([a-z-]+)$/.exec(String(s || '')); if (!m) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = _bgTlDir(m[1]) + m[2] + '.webp';", 'img'),
 ("BG_TL_SC.concat(BG_TL_PIC).map(s => '<button type=\"button\" class=\"bg-btn bg-tl-s\" data-s=\"' + s[0] + '\" aria-label=\"' + s[1] + '\">' + (/:/.test(s[0]) ? '<img src=\"' + (s[0][0] === 'g' ? 'assets/game-icons/' : 'assets/team-avatars/') + s[0].slice(2) + '.webp\" alt=\"\" decoding=\"async\">'",
  "BG_TL_BG.concat(BG_TL_PIC).map(s => '<button type=\"button\" class=\"bg-btn bg-tl-s\" data-s=\"' + s[0] + '\" aria-label=\"' + s[1] + '\" title=\"' + s[1] + '\">' + (/:/.test(s[0]) ? '<img src=\"' + _bgTlDir(s[0][0]) + s[0].slice(2) + '.webp\" alt=\"\" loading=\"lazy\" decoding=\"async\">'", 'picker'),
]
for f in FILES:
    src = open(f, encoding='utf-8', newline='').read()
    if 'const BG_TL_BG = ' in src: print(f, 'already applied'); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8', newline='').write(src)
    print(f, 'patched')
