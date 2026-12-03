# v2179 overnight QA (tourney) 05: a paid Quota / Stableford pool row names its places ("1st MC Donk · 2nd Tim Payne"),
# and _bgPotWinnersHtml drew that whole string as ONE winner -- a single bubble with the initials "1P". Each place is
# its own line now: the bubble is the player's, the place ("1st", "T2nd") stays in front of the name.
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
"    const s = String(winner || '');\n    const parts = s.split(/(,\\s+|\\s+&\\s+)/);\n    let h = '';\n    for (let i = 0; i < parts.length; i += 2) {\n      const raw = parts[i]; if (!raw) continue;\n      const m = raw.match(/^(.*?)(\\s*×\\s*\\d+)$/);\n      const nm = (m ? m[1] : raw).trim(); const cnt = m ? m[2] : '';",
"    const s = String(winner || '');\n    const parts = s.split(/(,\\s+|\\s+&\\s+|\\s+\\u00b7\\s+)/);   // v2179 overnight QA: \" · \" separates places too\n    let h = '';\n    for (let i = 0; i < parts.length; i += 2) {\n      const raw = parts[i]; if (!raw) continue;\n      const m = raw.match(/^(.*?)(\\s*×\\s*\\d+)$/);\n      let nm = (m ? m[1] : raw).trim(); const cnt = m ? m[2] : '';\n      try { const _pm = /^(T?\\d+(?:st|nd|rd|th))\\s+(.+)$/.exec(nm); if (_pm) nm = _pm[2]; } catch (e) {}   // v2179 overnight QA: \"1st MC Donk\" -> MC Donk's bubble"
)], '05_pot_place_bubbles')
