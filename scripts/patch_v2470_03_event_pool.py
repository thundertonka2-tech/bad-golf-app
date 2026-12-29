#!/usr/bin/env python3
"""v2470, part 3 (Tyler 12/29): the leaderboard's whole-tourney pools: "This should just say event pool - remove the extra text and then make sure this uses all the space we have here and again make sure it look good on mobile." Then: "the Text should just be Event Pools for the title nothing else".
The one note kept is a scramble day that does not count (it changes the result). Safe to run twice."""
R = [
 ("""<span>Event pools \\u00b7 all days</span></h3><div class="small-text bg-evps-ex">One pool for the whole event. Every day counts and is added up.' + ((EP.skipDays || []).length ? ' ' + _sTf('Scramble days are skipped (Day {0}).', [EP.skipDays.join(', ')]) : '') + '</div>""",
  """<span>Event Pools</span></h3>' + ((EP.skipDays || []).length ? '<div class="bg-evps-ex">' + _sTf('Scramble days are skipped (Day {0}).', [EP.skipDays.join(', ')]) + '</div>' : '') + '"""),
 ("""'</b><small>' + esc(String(P.value)) + ' u entry \\u00b7 pot ' + esc(String(bgWhole(P.pot))) + ' u \\u00b7 ' + (P.payout === '8020' ? '80 / 20' : 'winner takes all') + '</small></span>'""", """'</b></span>'"""),
 ("sec(multi ? 'Event pools \\u00b7 all days' : 'Pools', 0)", "sec(multi ? 'Event Pools' : 'Pools', 0)"),
 (".bg-evps{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))", ".bg-evps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"),
 (".bg-evps-h b{font-size:16px}.bg-evps-h small{font-size:12px;color:var(--bg-text-muted,var(--text-muted))}", ".bg-evps-h b{font-size:17px}"),
 (".bg-evps-st{font-size:12px;", ".bg-evps-st{font-size:14px;"),
 (".bg-evps-r{display:flex;align-items:center;gap:8px;padding:6px 4px;", ".bg-evps-r{display:flex;align-items:center;gap:10px;padding:8px 6px;min-height:52px;box-sizing:border-box;"),
 (".bg-evps-n{width:18px;", ".bg-evps-n{width:26px;flex:0 0 26px;font-size:16px;"),
 (".bg-evps-av{width:28px !important;height:28px !important;flex:0 0 28px;", ".bg-evps-av{width:34px !important;height:34px !important;flex:0 0 34px;"),
 (".bg-evps-nm{flex:1;min-width:0;font-weight:700;", ".bg-evps-nm{flex:1;min-width:0;font-size:16px;overflow-wrap:break-word;font-weight:700;"),
 (".bg-evps-nm em{font-style:normal;font-weight:600;font-size:11px;", ".bg-evps-nm em{font-style:normal;font-weight:600;font-size:13px;"),
 (".bg-evps-v{font-size:15px}.bg-evps-r i{font-style:normal;font-weight:800;font-size:13px}", ".bg-evps-v{font-size:20px}.bg-evps-r i{font-style:normal;font-weight:800;font-size:16px;min-width:52px;text-align:right;white-space:nowrap}"),
 (".bg-evps-more{font-size:12px;", ".bg-evps-more{font-size:14px;"),
 ("  body.bg-cb .bg-evps-r i.is-up{", "  @media (max-width:360px){.bg-evps-t{padding:10px 8px}.bg-evps-r{gap:7px;padding:8px 4px}.bg-evps-n{width:22px;flex-basis:22px;font-size:15px}.bg-evps-av{width:28px !important;height:28px !important;flex-basis:28px}.bg-evps-v{font-size:17px}.bg-evps-r i{font-size:15px;min-width:42px}.bg-evps-nm{font-size:15px}}\n  body.bg-cb .bg-evps-r i.is-up{"),
 # the TV board (Tyler 12/29: "get rid of the text Who won what here just have it say day1, 2 and so on")
 ("title: 'Day ' + d + ' · ' + (d === M.curDay && M.rows.some(r => r.thru && r.thru !== 'F') ? 'so far' : 'who won what'), k: d", "title: 'Day ' + d, k: d"),
 ("title: multi ? 'All days' : 'Who has what', k: 0", "title: multi ? 'Event Pools' : 'Games', k: 0"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if '<span>Event Pools</span></h3>' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:70], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
