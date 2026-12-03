# v2185 (Tyler 12/3: "highlight any scheduled rounds or tourney on the home page in a blue tint. Same thing for the rounds
# tab to keep everything consistent."): any round tile carrying the SCHEDULED (or INVITED) chip gets .bg-rt--sched -- a blue
# tint over the tile and its date block, whatever its kind (casual, tournament, league). The TOURNEY / LEAGUE tag keeps its
# own colour so the kind still reads. The key under Home's tiles gains a "Scheduled" swatch when one is on screen.
import sys
root = sys.argv[1]
EDITS = [
 ("""  return '<div class="bg-rt bg-rt-x bg-rt--' + type + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '>'""",
  """  const _sched = !!o.sched || /bg-chip-scheduled|>INVITED</.test(String(o.subHtml || ''));   // v2185: blue tint for scheduled
  return '<div class="bg-rt bg-rt-x bg-rt--' + type + (_sched ? ' bg-rt--sched' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '>'""", 'tile class'),
 ("""      b.push('<span><span class="bg-rt-sw"></span>Casual</span>');
    }""", """      b.push('<span><span class="bg-rt-sw"></span>Casual</span>');
    }
    if (types.s) b.push('<span><span class="bg-rt-sw bg-rt-sw--s"></span>Scheduled</span>');   // v2185""", 'key'),
 ("""        const _ty = { t: rows.some(x => x && x.isTourney), l: rows.some(x => x && x.isLeague) };""",
  """        const _ty = { t: rows.some(x => x && x.isTourney), l: rows.some(x => x && x.isLeague), s: !!list.querySelector('.bg-rt--sched') };   // v2185""", 'key data'),
 ("""  .bg-rt-sw--l{background:#fdeeee;border-color:#f2a8a8}
""", """  .bg-rt-sw--l{background:#fdeeee;border-color:#f2a8a8}
  /* v2185: scheduled = blue tint, over any kind */
  .bg-rt.bg-rt--sched{background:#eaf2fd;border-color:#8fb4ec !important}
  .bg-rt.bg-rt--sched .bg-rt-date{background:#d3e4fb;color:#1d4f9e}
  .bg-rt.bg-rt--sched .bg-rt-av{box-shadow:0 0 0 2px #eaf2fd}
  .bg-rt-sw--s{background:#eaf2fd;border-color:#8fb4ec}
  :root[data-theme="dark"] .bg-rt.bg-rt--sched{background:#132a47;border-color:#3768a8 !important}
  :root[data-theme="dark"] .bg-rt.bg-rt--sched .bg-rt-date{background:#1c3d66;color:#bcd6fb}
  :root[data-theme="dark"] .bg-rt.bg-rt--sched .bg-rt-day{color:var(--bg-text)}
  :root[data-theme="dark"] .bg-rt.bg-rt--sched .bg-rt-av{box-shadow:0 0 0 2px #132a47}
  :root[data-theme="dark"] .bg-rt-sw--s{background:#132a47;border-color:#3768a8}
""", 'css'),
]
for f in ['golf-app.html', 'www/index.html']:
    p = root + '/' + f; s = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        n = s.count(old); assert n == 1, (f, name, n); s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
