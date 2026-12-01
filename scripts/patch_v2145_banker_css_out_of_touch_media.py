#!/usr/bin/env python3
"""v2145 (Tyler 12/01, web screenshot): "this doesn't look like your sample". The v2143 Banker-panel CSS was
anchored after `.press-btn { min-height: 44px; }`, which sits INSIDE `@media (pointer: coarse)` -- so only
touch screens (phones) got it, and the web app on a desktop drew the bare markup. The block moves out to
the top level, right after that media block closes. Also bumps the version."""
import sys
START = "  /* v2143 (Tyler 12/01): Banker panel in the tile look */\n"
END_MARK = "  @container (max-width: 300px) { #banker-player-bets .bg-bk-vl { display: none; } #banker-player-bets .bg-bk-row { gap: 8px; padding: 10px; } }\n"
MEDIA = "@media (pointer: coarse) {\n"
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    assert s.count(START) == 1 and s.count(END_MARK) == 1
    a = s.index(START); b = s.index(END_MARK) + len(END_MARK)
    block = s[a:b]; s = s[:a] + s[b:]
    m = s.rfind(MEDIA, 0, a); assert m >= 0
    # the media block's closing brace: first line that is exactly "}" after its start, tracking depth
    i = m + len(MEDIA); depth = 1
    while depth:
        c = s[i]
        if c == '{': depth += 1
        elif c == '}': depth -= 1
        i += 1
    nl = s.index('\n', i) + 1
    s = s[:nl] + block.replace(START, "  /* v2143 (Tyler 12/01): Banker panel in the tile look -- v2145: top level (was inside @media (pointer: coarse)) */\n") + s[nl:]
    for o, n in [("<!--BGVER=v2026.11.2144-->", "<!--BGVER=v2026.11.2145-->"), ("const BG_BUILD = 'v2026.11.2144';", "const BG_BUILD = 'v2026.11.2145';")]:
        assert s.count(o) == 1; s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
