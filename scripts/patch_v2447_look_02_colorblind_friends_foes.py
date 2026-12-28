#!/usr/bin/env python3
# v2447 look 02 (Tyler 12/28, answer 4) -- "Color-blind friendly" also covers the Friends & foes amounts (Friends tab card and the
# same card in Lifetime games). With the switch ON: what friends give you is blue, what you give foes is orange, amount and bar,
# light and dark -- the two colours v2332 uses for units everywhere. Nothing changes with the switch off.
# The amount and the bar had their colour written inline, so each gets a class name (no change to how they look) and the
# colour-blind rule hangs on that.
#   python3 scripts/patch_v2447_look_02_colorblind_friends_foes.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
ANCHOR = '  body.bg-cb .bg-xs-won, body.bg-cb .bg-xs-live { color: #0072b2 !important; }\n'
D = ':root[data-theme="dark"] '
CSS = (
 '  /* v2447 (Tyler 12/28): Friends & foes amounts and bars follow Color-blind friendly (gives you = blue, you give = orange) */\n'
 '  body.bg-cb .bg-ff-amt--in { color: #0072b2 !important; } body.bg-cb .bg-ff-amt--out { color: #d55e00 !important; }\n'
 '  ' + D + 'body.bg-cb .bg-ff-amt--in { color: #56b4e9 !important; } ' + D + 'body.bg-cb .bg-ff-amt--out { color: #ffa040 !important; }\n'
 '  body.bg-cb .bg-ff-bar--in { background: linear-gradient(90deg,#0072b2,#56b4e9) !important; } body.bg-cb .bg-ff-bar--out { background: linear-gradient(90deg,#d55e00,#ffa040) !important; }\n'
)
EDITS = [
 ("""'<span style="font-size:12.5px;font-weight:800;white-space:nowrap;color:' + color + '">' + bgWhole(a[field]) + '</span>' +""",
  """'<span class="bg-ff-amt--' + _ffK + '" style="font-size:12.5px;font-weight:800;white-space:nowrap;color:' + color + '">' + bgWhole(a[field]) + '</span>' +""", 'amount class'),
 ("""'<div style="height:100%;width:' + pct + '%;border-radius:99px;background:' + grad + '"></div>' +""",
  """'<div class="bg-ff-bar--' + _ffK + '" style="height:100%;width:' + pct + '%;border-radius:99px;background:' + grad + '"></div>' +""", 'bar class'),
 ("""    const max = list[0][field] || 1;
    const rows = list.map(a => {
      const pct = Math.max(8, Math.round(a[field] / max * 100));""",
  """    const max = list[0][field] || 1;
    const _ffK = field === 'moneyIn' ? 'in' : 'out';   /* v2447: a class name for the Color-blind friendly rule */
    const rows = list.map(a => {
      const pct = Math.max(8, Math.round(a[field] / max * 100));""", 'in / out key'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read(); done = 0
    if CSS in src: done += 1
    else:
        assert src.count(ANCHOR) == 1, 'colour-blind block anchor: expected exactly 1 in %s, found %d' % (path, src.count(ANCHOR))
        src = src.replace(ANCHOR, ANCHOR + CSS)
    for old, new, name in EDITS:
        if new in src: done += 1; continue
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    if done == len(EDITS) + 1: print('already applied: ' + path); continue
    open(path, 'w', encoding='utf-8').write(src); print('patched: ' + path)
sys.exit(0)
