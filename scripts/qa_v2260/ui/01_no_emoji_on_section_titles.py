#!/usr/bin/env python3
"""v2260 UI consistency 01 -- no emoji on section titles / in-app callouts that the v2179 tidy pass missed.
The tidy pass (bgBtnTidy) only looked at h1-h4 / summary. These titles are plain <div>/<strong>, so they kept theirs:
  Setup "⛳ Course" / "👥 Players" / "🎮 Sim Games", Friends "😇 Friends" / "😈 Foes", "📩 Request a new course",
  Welcome "👉 New to these games?", round actions "🏆 Leaderboard — whole field" / "🏆 Group side games" / "🎯 Closest to the Pin".
The words (and their translations, which are keyed WITH the emoji) are untouched: the titles are only tagged so the
existing runtime pass strips the leading emoji after translation. (.bg-sec is scoped to Round setup: the Info tab
reads its section icon from its own summary emoji, so those are left alone.) Share texts / shared pictures are not affected.
   python3 01_no_emoji_on_section_titles.py golf-app.html www/index.html"""
import sys
EDITS = [
 ("const _BG_TITLE_SEL = 'h1, h2, h3, h4, summary, .bg-info-modal-title, .t2-wiz-title,",
  "const _BG_TITLE_SEL = 'h1, h2, h3, h4, summary, #panel-setup .bg-sec, .bg-ttl-x, .bg-info-modal-title, .t2-wiz-title,", 'title selector'),
 (".bg-sec .bg-sec-ico{ font-size:18px; line-height:1; }",
  ".bg-sec .bg-sec-ico{ font-size:18px; line-height:1; } .bg-sec .bg-sec-ico:empty{ display:none; }   /* v2260: the emoji is stripped from section titles */", 'empty icon box'),
 ("'<div style=\"font-weight:800;font-size:13px\">' + title + '</div>' +",
  "'<div class=\"bg-ttl-x\" style=\"font-weight:800;font-size:13px\">' + title + '</div>' +", 'friends / foes title'),
 ("'<div style=\"flex:1\"><div style=\"font-size:18px;font-weight:800\">' + title + '</div></div>'",
  "'<div style=\"flex:1\"><div class=\"bg-ttl-x\" style=\"font-size:18px;font-weight:800\">' + title + '</div></div>'", 'course request title'),
 ('<div style="font-weight:600;margin-bottom:4px">👉 New to these games?</div>',
  '<div class="bg-ttl-x" style="font-weight:600;margin-bottom:4px">👉 New to these games?</div>', 'welcome callout'),
 ("html += '<strong>🏆 Leaderboard — whole field</strong>';",
  "html += '<strong class=\"bg-ttl-x\">🏆 Leaderboard — whole field</strong>';", 'actions: leaderboard label'),
 ("'<strong>🏆 Group side games</strong>';",
  "'<strong class=\"bg-ttl-x\">🏆 Group side games</strong>';", 'actions: group side games label'),
 ("let html = '<strong>' + (best._greenie ?",
  "let html = '<strong class=\"bg-ttl-x\">' + (best._greenie ?", 'actions: closest to the pin label'),
]
for p in sys.argv[1:]:
    src = open(p, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, name + ' (' + p + '): ' + str(src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', p, len(EDITS), 'edits')
