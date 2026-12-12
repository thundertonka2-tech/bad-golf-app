#!/usr/bin/env python3
# v2263 words 01 -- item #25: the last emoji used as icons / on buttons, hints, callouts and titles (Tyler: outline icons instead; texts, shared pictures, push bodies, feed messages and player-typed text keep theirs).
# What changes on screen: see /home/claude/qa2263/words/REPORT.md (table of every string). Adds bgWIco() / t2TeamDotHtml() + three small CSS rules;
# every other edit removes an emoji from a label or swaps it for an outline icon. No behaviour change.
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 01_no_ui_emoji.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: apply 01 first, then 02 (02's anchors assume 01 has landed).
import sys, json, os, re
TAG = '01_no_ui_emoji'
EDITS = json.loads(r"""[
[
":20px;flex:0 0 auto}",
":20px;flex:0 0 auto}\n  /* v2263 words: outline icons where an emoji used to sit (inline, hero, team dot) */\n  .bg-w-ico{width:1.15em;height:1.15em;vertical-align:-0.2em;flex:0 0 auto;display:inline-block}\n  .bg-w-hero{width:42px;height:42px;display:block;margin:0 auto 4px;color:var(--text-muted)}\n  .bg-tdot{display:inline-block;width:.78em;height:.78em;border-radius:50%;vertical-align:-0.04em;flex:0 0 auto}\n  .bg-tdot.sq{border-radius:2px}",
"css"
],
[
"'</svg>'; }\n",
"'</svg>'; }\n/* v2263 words: the outline icons that replace the last in-screen emoji (same stroke style as BG_T2X_ICO). */\nconst BG_W_ICO = { users: '<circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M21 21v-2a4 4 0 0 0-3-3.85\"/>', flag: '<path d=\"M12 18V3l7 3.5-7 3.5\"/><path d=\"M9 17.7C6.6 18.1 5 18.9 5 19.8 5 21 8.1 22 12 22s7-1 7-2.2c0-.9-1.6-1.7-4-2.1\"/>', chart: '<path d=\"M4 20h16M7 20v-6M12 20V5M17 20v-9\"/>', pin: '<path d=\"M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"/>', home: '<path d=\"M3 11l9-7 9 7\"/><path d=\"M5 10v10h14V10\"/>', calendar: '<rect x=\"4\" y=\"5\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M16 3v4M8 3v4M4 11h16\"/>', target: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>', palette: '<path d=\"M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1 3.75A1.3 1.3 0 0 1 12 21\"/><circle cx=\"8.5\" cy=\"10.5\" r=\"1\"/><circle cx=\"12.5\" cy=\"7.5\" r=\"1\"/><circle cx=\"16.5\" cy=\"10.5\" r=\"1\"/>', versus: '<path d=\"M5 5l14 14M19 5L5 19M5 5h3M5 5v3M19 5h-3M19 5v3\"/>', nocart: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M5.7 5.7l12.6 12.6\"/>', clock: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>', trophy: '<path d=\"M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z\"/><path d=\"M5 9a2 2 0 0 1 0-4h2M19 9a2 2 0 0 0 0-4h-2\"/>', swap: '<path d=\"M7 7h12l-3-3M17 17H5l3 3\"/>', edit: '<path d=\"M4 20h4L18.5 9.5a2.8 2.8 0 0 0-4-4L4 16v4\"/><path d=\"M13.5 6.5l4 4\"/>', bell: '<path d=\"M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6\"/><path d=\"M9 17v1a3 3 0 0 0 6 0v-1\"/>', belloff: '<path d=\"M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6\"/><path d=\"M9 17v1a3 3 0 0 0 6 0v-1M4 4l16 16\"/>', mail: '<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 7l9 6 9-6\"/>', done: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 12l2 2 4-4\"/>', bed: '<path d=\"M3 7v11M3 14h18M21 18v-7a2 2 0 0 0-2-2h-8v5\"/><circle cx=\"7\" cy=\"10.5\" r=\"1.5\"/>' };\nfunction bgWIco(k, cls) { try { return '<svg class=\"' + (cls || 'bg-w-ico') + '\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">' + (BG_W_ICO[k] || '') + '</svg>'; } catch (e) { return ''; } }\n/* v2263 words: a team's dot as a plain coloured circle (squares for J/K/L, as before). Screens only -- texts, pictures and <option> lists keep t2TeamDot(). */\nfunction t2TeamDotHtml(key) { try { const c = (typeof T2_TEAM_COLORS !== 'undefined' && T2_TEAM_COLORS[key]) || '#9aa3ad'; return '<span class=\"bg-tdot' + (/^[JKL]$/.test(String(key)) ? ' sq' : '') + '\" style=\"background:' + c + '\" aria-hidden=\"true\"></span>'; } catch (e) { return ''; } }\n",
"helpers"
],
[
"s — tap 👀 ",
"s — tap ",
"tap 👀 Spectate to watch live.</p>"
],
[
"<span style=\"font-weight:500\">🔔 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">⭐ ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<div style=\"font-weight:500\">⏭ ",
"<div style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<div style=\"font-weight:500\">🔢 ",
"<div style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">📍 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🌦️ ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">📏 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"        <span style=\"font-weight:500\">⛳ Track Sh",
"        <span style=\"font-weight:500\">Track Sh",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<div style=\"font-weight:500\">📐 ",
"<div style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🎯 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">⛳ ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🎨 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🚩 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"        <span style=\"font-weight:500\">👁️ Color-bl",
"        <span style=\"font-weight:500\">Color-bl",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">⌚ ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">👁️ ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">📣 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🏁 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🏆 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🌐 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"<span style=\"font-weight:500\">🏅 ",
"<span style=\"font-weight:500\">",
"(<(?:span|div) style=\"font-weight:500\">)"
],
[
"it. Tap 🗺️",
"it. Tap the map button",
"Tap 🗺️ on the GPS to switch back"
],
[
"⛳ Enter a Past R",
"Enter a past r",
"<span>⛳ Enter a Past Round</span>"
],
[
"       <div style=\"font-size:42px;margin-bottom:4px\">🏌️</div",
"       <svg class=\"bg-w-hero\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 18V3l7 3.5-7 3.5\"/><path d=\"M9 17.7C6.6 18.1 5 18.9 5 19.8 5 21 8.1 22 12 22s7-1 7-2.2c0-.9-1.6-1.7-4-2.1\"/></svg",
"<div style=\"font-size:42px;margin-bottom"
],
[
"div style=\"font-size:42px;margin-bottom:4px\">🏌️</div",
"svg class=\"bg-w-hero\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 18V3l7 3.5-7 3.5\"/><path d=\"M9 17.7C6.6 18.1 5 18.9 5 19.8 5 21 8.1 22 12 22s7-1 7-2.2c0-.9-1.6-1.7-4-2.1\"/></svg",
"<div style=\"font-size:42px;margin-bottom"
],
[
"div style=\"font-size:42px;margin-bottom:4px\">👥</div",
"svg class=\"bg-w-hero\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M21 21v-2a4 4 0 0 0-3-3.85\"/></svg",
"<div style=\"font-size:42px;margin-bottom"
],
[
"div style=\"font-size:42px;margin-bottom:4px\">📊</div",
"svg class=\"bg-w-hero\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20h16M7 20v-6M12 20V5M17 20v-9\"/></svg",
"<div style=\"font-size:42px;margin-bottom"
],
[
"div style=\"font-size:40px;line-height:1;margin-bottom:6px\">🛺🚫</div",
"svg class=\"bg-w-hero\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M5.7 5.7l12.6 12.6\"/></svg",
"<div style=\"font-size:40px;line-height:1"
],
[
"<span class=\"bg-sec-ico\">🎮</span>",
"",
"<span class=\"bg-sec-ico\">🎮</span>Sim Gam"
],
[
"<span class=\"bg-sec-ico\">⛳</span>",
"",
"<span class=\"bg-sec-ico\">⛳</span>Course"
],
[
"<span class=\"bg-sec-ico\">👥</span>",
"",
"<span class=\"bg-sec-ico\">👥</span>Players"
],
[
"op:4px\">⚠️ ",
"op:4px\">",
"margin-top:4px\">⚠️ Enter a default value"
],
[
"        🏌️ ",
"        ",
"🏌️ <strong>Ryder Cup / Scramble active</"
],
[
"margin-top:8px\">🏆 Tournament: a st",
"margin-top:8px\">Tournament: a st",
"margin-top:8px\">🏆 Tournament: a straight"
],
[
"op:8px\">🏆 Tourname",
"op:8px\">Tourname",
"margin-top:8px\">🏆 Tournament: <strong>ea"
],
[
"        ⚠️ This rou",
"        This rou",
"⚠️ This round was set up on the old"
],
[
"        ⚠️ ",
"        ",
"⚠️ Entry is <strong>0</strong>"
],
[
"brand)\">⛳ ",
"brand)\">",
"var(--bg-brand)\">⛳ <strong>Tournament (i"
],
[
"<strong>🐦 Birdie Override<",
"<strong>Birdie override<",
"<strong>🐦 Birdie Override</strong> — if"
],
[
"  <span>⏭ ",
"  <span>",
"<span>⏭ Auto-advance:</span>"
],
[
"holder=\"🔎 ",
"holder=\"",
"placeholder=\"🔎 Search players to add…\""
],
[
"e-lang\">🌐 ",
"e-lang\">",
"<label for=\"edit-name-lang\">🌐 Language</"
],
[
"are marked 🏠; everywhere else is ✈️",
"show a house icon; everywhere else shows a map pin",
"Rounds here are marked 🏠; everywhere els"
],
[
"are marked 🏠 home; everywhere else is ✈️ away",
"show a house icon; everywhere else shows a map pin",
"'Rounds here are marked 🏠 home; everywhe"
],
[
" or use ➕ ",
" or use ",
"or use ➕ Add a player to store"
],
[
"friends\" style=\"flex:1\">⭐ Friends</button>\n      <",
"friends\" style=\"flex:1\">Friends</button>\n      <",
"style=\"flex:1\">⭐ Friends</button>\n"
],
[
"flex:1\">⭐ ",
"flex:1\">",
"style=\"flex:1\">⭐ Friends</button><button"
],
[
"m:10px\">➕ Add a pl",
"m:10px\">Add a pl",
">➕ Add a player (guest / non-user)</butt"
],
[
"12px;text-align:center\">📊 Copy to GHIN</bu",
"12px;text-align:center\">Copy to GHIN</bu",
">📊 Copy to GHIN</button>"
],
[
"center\">📊 ",
"center\">",
">📊 Copy to GHIN</button>"
],
[
"ht:600\">⭐ ",
"ht:600\">",
"font-weight:600\">⭐ Save as reusable temp"
],
[
"gin:0\"> 🌐 ",
"gin:0\"> ",
"margin:0\"> 🌐 Public — any"
],
[
"gin:0\"> 🔒 ",
"gin:0\"> ",
"margin:0\"> 🔒 Private — only"
],
[
"ccent)\">➕ ",
"ccent)\">",
"color:var(--accent)\">➕ Cross bet with ot"
],
[
"us:8px\">🏆 ",
"us:8px\">",
"border-radius:8px\">🏆 Field leaders'"
],
[
"p ? ' · 🎯",
"p ? ' · Long Putt",
"? ' · 🎯 <strong>' + escapeHtml(_lpLead.l"
],
[
"d ? ' · 💪",
"d ? ' · Long Drive",
"? ' · 💪 <strong>' + escapeHtml(_lpLead.l"
],
[
"🏆 Tournament Long Putt — longest putt MADE (feeds the event pool)' : ('🏌️ ",
"Tournament Long Putt — longest putt MADE (feeds the event pool)' : ('",
"'🏆 Tournament Long Putt — longest putt M"
],
[
"op:6px;font-weight:600\">\\ud83e\\udd1d Tied at ' + (hd.ft != nu",
"op:6px;font-weight:600\">Tied at ' + (hd.ft != nu",
"font-weight:600\">\\ud83e\\udd1d Tied at ' "
],
[
"ht:600\">\\ud83e\\udd1d ",
"ht:600\">",
"font-weight:600\">\\ud83e\\udd1d Tied at ' "
],
[
"camera\">\\ud83d\\udccf ",
"camera\">",
"title=\"Measure with the camera\">\\ud83d\\u"
],
[
"tent = '✅ ",
"tent = '",
"el.textContent = '✅ Finish sent — everyo"
],
[
"tent = '\\u{1F4F5} ",
"tent = '",
"el.textContent = '\\u{1F4F5} Finish not s"
],
[
"tent = '⏳ ",
"tent = '",
"el.textContent = '⏳ Sending the finish t"
],
[
"\\uD83C\\uDFC5 ",
"",
"'<div class=\"bdg-pop-kicker\">\\uD83C\\uDFC"
],
[
"-size:20px;line-height:1\">\\u{1F3E0}</div>' +\n      ",
"-size:20px;line-height:1;color:var(--text-muted)\">' + bgWIco('home') + '</div>' +\n      ",
"'<div style=\"font-size:20px;line-height:"
],
[
"rHTML = '\\u{1F3E0}",
"rHTML = bgWIco('home') + '",
"val.innerHTML = '\\u{1F3E0} <strong>' + e"
],
[
"tent = '\\u{1F3E0} Change h",
"tent = 'Change h",
"btn.textContent = '\\u{1F3E0} Change home"
],
[
"tent = '\\u{1F3E0} Choose h",
"tent = 'Choose h",
"btn.textContent = '\\u{1F3E0} Choose home"
],
[
"tent = '\\u{1F3E0} ",
"tent = '",
"t.textContent = '\\u{1F3E0} Pick your hom"
],
[
"font-size:34px;text-align:center;margin-bottom:4px\">📍",
"text-align:center;margin-bottom:4px\">' + bgWIco('pin', 'bg-w-hero') + '",
"'<div style=\"font-size:34px;text-align:c"
],
[
" the <b>🔒 ",
" the <b>",
"'Tap the <b>🔒 lock</b> (or ⓘ) icon"
],
[
"Html = `📅",
"Html = `${bgWIco('calendar')}",
"let metaHtml = `📅 ${dateStr}"
],
[
"+= `<br>⛳",
"+= `<br>${bgWIco('pin')}",
"metaHtml += `<br>⛳ ${escapeHtml(String(t"
],
[
"+= `<br>👥",
"+= `<br>${bgWIco('users')}",
"metaHtml += `<br>👥 ${playerCount} player"
],
[
"-info)\">⚡ Round in",
"-info)\">Round in",
"⚡ Round in progress</span>`"
],
[
"rted ? '🔴 ",
"rted ? '",
"(gr.started ? '🔴 live' : 'not started')"
],
[
" t2LogoHtml(logo, 40) : '🎨') + '</button>'\n    + '<",
" t2LogoHtml(logo, 40) : bgWIco('palette')) + '</button>'\n    + '<",
"(logo ? t2LogoHtml(logo, 40) : '🎨') + '<"
],
[
", 40) : '🎨'",
", 40) : bgWIco('palette')",
"(logo ? t2LogoHtml(logo, 40) : '🎨') + '<"
],
[
"muted)\">🎯",
"muted)\">' + bgWIco('target') + '",
"color:var(--text-muted)\">🎯 ' + t2esc(inf"
],
[
"(--text-muted)\">🎮 ' + t2esc(gsumm)",
"(--text-muted)\">' + t2esc(gsumm)",
"color:var(--text-muted)\">🎮 ' + t2esc(gsu"
],
[
"🛺 Group ' + g.group_number + ' · ⏱",
"Group ' + g.group_number + ' ·",
"margin-top:3px\">🛺 Group ' + g.group_numb"
],
[
".golf ? '⛳'",
".golf ? bgWIco('flag')",
"(i.golf ? '⛳' : esc(_bgTripFmtTime(i.tim"
],
[
"\\u2694\\uFE0F ",
"",
"margin-top:3px\">\\u2694\\uFE0F ' + lgEsc(a"
],
[
"ht:600\">⚔️ ",
"ht:600\">",
"font-weight:600\">⚔️ ' + lgEsc(entName(mu"
],
[
"ntent = '👥 ' + ",
"ntent = ",
"countEl.textContent = '👥 ' + n + ' playe"
],
[
"holder=\"🔍 ",
"holder=\"",
"placeholder=\"🔍 Search users…\""
],
[
"ntent = '⏱ ' + ",
"ntent = ",
"dur.textContent = '⏱ ' + (h ?"
],
[
"label: '🏆 ",
"label: '",
"{ key: 'total', label: '🏆 Tournament tot"
],
[
"label: '👥 ",
"label: '",
"{ key: 'group', label: '👥 Group total' }"
],
[
"itch to 🏆 ",
"itch to ",
"switch to 🏆 Tournament total for the who"
],
[
": (t2TeamDot",
": (t2TeamDotHtml",
"(_solo ? 'Team name' : (t2TeamDot(k) + '"
],
[
"ogo, 20) : t2TeamDot",
"ogo, 20) : t2TeamDotHtml",
"(logo ? t2LogoHtml(logo, 20) : t2TeamDot"
],
[
"\n          t2TeamDot('A') + ",
"\n          t2TeamDotHtml('A') + ",
"t2TeamDot('A') + ' <strong>' + _wa.map(_"
],
[
"\n          t2TeamDot('B') + ",
"\n          t2TeamDotHtml('B') + ",
"t2TeamDot('B') + ' <strong>' + _wb.map(_"
],
[
"m:3px\">' + t2TeamDot(k) + ' ",
"m:3px\">' + t2TeamDotHtml(k) + ' ",
"margin-bottom:3px\">' + t2TeamDot(k) + ' "
],
[
"('A') + ' ' + x.f.a.map(id => fn(byId[id])).join(' + ') + ' <span style=\"opacity:.6\">vs</span> ' + t2TeamDot",
"Html('A') + ' ' + x.f.a.map(id => fn(byId[id])).join(' + ') + ' <span style=\"opacity:.6\">vs</span> ' + t2TeamDotHtml",
"font-size:13px\">' + t2TeamDot('A') + ' '"
],
[
" + (team ? t2TeamDot",
" + (team ? t2TeamDotHtml",
"margin-bottom:4px\">' + (team ? t2TeamDot"
],
[
"m:3px\">' + t2TeamDot(teamKey",
"m:3px\">' + t2TeamDotHtml(teamKey",
"margin-bottom:3px\">' + t2TeamDot(teamKey"
],
[
"\\uD83D\\uDC3A ",
"",
"showToast('\\uD83D\\uDC3A Wolf pick missin"
],
[
"g.code) { try { showToast('\\u231A Watch score coul",
"g.code) { try { showToast('Watch score coul",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Watch sc",
"{ try { showToast('Watch sc",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A That rou",
"{ try { showToast('That rou",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Couldn\\u",
"{ try { showToast('Couldn\\u",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Only you",
"{ try { showToast('Only you",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A ' + brac",
"{ try { showToast('' + brac",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Finish f",
"{ try { showToast('Finish f",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Your wat",
"{ try { showToast('Your wat",
"showToast\\('\\\\u231A "
],
[
"lyMode) { try { showToast('\\u231A Only som",
"lyMode) { try { showToast('Only som",
"showToast\\('\\\\u231A "
],
[
"{ try { showToast('\\u231A Only som",
"{ try { showToast('Only som",
"showToast\\('\\\\u231A "
],
[
"  try { showToast('\\u231A ",
"  try { showToast('",
"showToast\\('\\\\u231A "
],
[
"showToast('\\u231A ",
"showToast('",
"showToast\\('\\\\u231A "
],
[
"⌚ ",
"",
"showToast('⌚ Score from your watch saved"
],
[
"\\u231A Shot saved to My shots \\u2713' : '\\u231A ",
"Shot saved to My shots \\u2713' : '",
"showToast(ok ? '\\u231A Shot saved to My "
],
[
"\\u{1F3C1} ",
"",
"showToast('\\u{1F3C1} The scorer is finis"
],
[
"wToast('\\u{1F3E0} ",
"wToast('",
"showToast('\\u{1F3E0} Home course set: '"
],
[
"wToast('⚠️ Final st",
"wToast('Final st",
"showToast('⚠️ Final standings may be inc"
],
[
"wToast('🏁 Event fi",
"wToast('Event fi",
"showToast('🏁 Event finished — standings "
],
[
"wToast('🏁 Every gr",
"wToast('Every gr",
"showToast('🏁 Every group is in — event m"
],
[
"t(ok ? '👑 ",
"t(ok ? '",
"showToast(ok ? '👑 Scorekeeper set ✓'"
],
[
"owToast('🏆 ' + ",
"owToast(",
"showToast('🏆 ' + (d.name || 'Champion') "
],
[
"\\u{1F4F5} ",
"",
"showToast('\\u{1F4F5} Your finish hasn\\u2"
],
[
"cked ? '📍 ",
"cked ? '",
"showToast(e.target.checked ? '📍 Sharing "
],
[
"cked ? '🌦️ ",
"cked ? '",
"showToast(e.target.checked ? '🌦️ Weather"
],
[
"'🏅 ' + ",
"",
"showToast('🏅 ' + txt);"
],
[
"🔵 with 🔵, 🔴 with 🔴",
"same team colour",
"showToast('Swap teammates only (🔵 with 🔵"
],
[
"'\\u26a0\\ufe0f ' + ",
"",
"note.textContent = '\\u26a0\\ufe0f ' + bli"
],
[
"'\\u{1F4CF} ' + ",
"",
"out.textContent = '\\u{1F4CF} ' + st.n + "
],
[
"\\u{1F4CF} m",
"M",
"out.textContent = '\\u{1F4CF} measured ' "
],
[
"ngth) {\n      st.textContent = '⚠️ Max must be more than mi",
"ngth) {\n      st.textContent = 'Max must be more than mi",
"st.textContent = '⚠️ Max must be more th"
],
[
"tent = '⚠️ Max must",
"tent = 'Max must",
"st.textContent = '⚠️ Max must be more th"
],
[
"tent = '⚠️ ",
"tent = '",
"st.textContent = '⚠️ Couldn\\'t save — ch"
],
[
"tent = '✏️ ",
"tent = '",
"title.textContent = '✏️ Reopened for edi"
],
[
"tent = '👀 ",
"tent = '",
"title.textContent = '👀 Spectating';"
],
[
"🎯 Game sent to you' : isW ? '🎯 Game proposal' : (isOR ? '📣 Open round' : (isT2 ? '🏆 Tournament invite' : '⛳ ",
"Game sent to you' : isW ? 'Game proposal' : (isOR ? 'Open round' : (isT2 ? 'Tournament invite' : '",
"titleEl.textContent = isWB ? '🎯 Game sen"
],
[
"🗒️ ",
"",
"sh.textContent = '🗒️ Scorecard';"
],
[
" ? '\\n\\n\\uD83D\\uDC65 ",
" ? '\\n\\n",
"(who ? '\\n\\n\\uD83D\\uDC65 ' + who : '')"
],
[
"-size:16px;line-height:1\">\\u{1F3E0}</div>' +\n      ",
"-size:16px;line-height:1;color:var(--text-muted)\">' + bgWIco('home') + '</div>' +\n      ",
"'<div style=\"font-size:16px;line-height:"
],
[
"height:1\">\\u{1F3E0}",
"height:1;color:var(--text-muted)\">' + bgWIco('home') + '",
"'<div style=\"font-size:22px;line-height:"
],
[
"\\u{1F3E0} at home and an \\u2708\\uFE0F",
"house icon at home and a map pin",
"Your rounds get a \\u{1F3E0} at home and "
],
[
"\\u{1F3E0} / \\u2708\\uFE0F",
"home / away",
"stop showing the \\u{1F3E0} / \\u2708\\uFE0"
],
[
"'\\u{1F3E0}' : '✈️'",
"bgWIco('home') : bgWIco('pin')",
"+ (v ? '\\u{1F3E0}' : '✈️') + '</span>';"
],
[
">' + (x.dot || ''",
">' + (x.key ? t2TeamDotHtml(x.key) : (x.dot || '')",
"text-overflow:ellipsis\">' + (x.dot || ''"
],
[
"   + (x.dot || ''",
"   + (x.key ? t2TeamDotHtml(x.key) : (x.dot || '')",
"+ (x.dot || '') + ' ' + escapeHtml(x.nam"
],
[
"2TeamDot === 'function') ? (t2TeamDot(k) + ' ",
"2TeamDotHtml === 'function') ? (t2TeamDotHtml(k) + ' ",
"const dotOf = k => { try { return (typeo"
],
[
" 🤝' : 'Carts built from your Match play pairs 🤝",
"' : 'Carts built from your Match play pairs",
"'Carts built from your matchups 🤝' : 'Ca"
],
[
" 0 6px\">🤝 ",
" 0 6px\">",
"margin:0 0 6px\">🤝 ' + _muN + (_muC.kind"
],
[
"= 'Demo R",
"= 'Demo r",
"btn.textContent = 'Demo Round';"
],
[
"title: '\\u26F3 ",
"title: '",
"{ title: '\\u26F3 Rejoin your round?',"
],
[
"2TeamDot === 'function') ? (t2TeamDot",
"2TeamDotHtml === 'function') ? (t2TeamDotHtml",
"const dot = (k) => (typeof t2TeamDot ==="
],
[
" ? '' : t2TeamDot(m.team);   // ",
" ? '' : (t2TeamDotHtml(m.team) + ' ');   // ",
"const dot = od ? '' : t2TeamDot(m.team);"
],
[
"2TeamDot(tm)",
"2TeamDotHtml(tm) + ' '",
"const dot = t2TeamDot(tm);\n             "
],
[
"t2TeamDot(m.team)) + nm;   // v1086\n        });\n        namesHtml = t2esc(names.join(od ? ', ' : ' ')",
"(t2TeamDotHtml(m.team) + ' ')) + t2esc(nm);   // v1086\n        });\n        namesHtml = names.join(od ? ', ' : ' '",
"return (od ? '' : t2TeamDot(m.team)) + n"
],
[
"(k) + ' ' + t2TeamName(_t2Current, k",
"Html(k) + ' ' + t2esc(t2TeamName(_t2Current, k)",
"return t2TeamDot(k) + ' ' + t2TeamName(_"
],
[
"t2esc(_tnames)",
"_tnames",
"(_tnames ? '<div style=\"margin-top:5px\">"
],
[
"px 4px\">🤝 This eve",
"px 4px\">This eve",
"padding:6px 4px\">🤝 This event runs <stro"
],
[
"👉 ",
"",
"leading emoji"
],
[
"<strong>\\u2699\\ufe0f ",
"<strong>",
"leading emoji"
],
[
"st-group-label\">⏱ Recent</div>`;\n ",
"st-group-label\">Recent</div>`;\n ",
"leading emoji"
],
[
"px 4px\">🤝 ",
"px 4px\">",
"leading emoji"
],
[
"om:4px\">🏌️ ",
"om:4px\">",
"leading emoji"
],
[
"ont-weight:600\">⚡ Cross-group game",
"ont-weight:600\">Cross-group game",
"leading emoji"
],
[
"ht:600\">⚡ ",
"ht:600\">",
"leading emoji"
],
[
"-top:' + (i ? '1px solid var(--border)' : 'none') + '\">' +\n        '<div style=\"font-weight:500;font-size:14px\">🔴 ' + escapeHtml(g.course || 'Round') + ' <span class=\"small-text\" style=\"color:var(--text-muted)\">· thru ' + x.th",
"-top:' + (i ? '1px solid var(--border)' : 'none') + '\">' +\n        '<div style=\"font-weight:500;font-size:14px\">' + escapeHtml(g.course || 'Round') + ' <span class=\"small-text\" style=\"color:var(--text-muted)\">· thru ' + x.th",
"leading emoji"
],
[
"om:2px\">\\u26F3 Leaderbo",
"om:2px\">Leaderbo",
"leading emoji"
],
[
"\\u{1F501} ",
"",
"leading emoji"
],
[
"ourse-list-group-label\">⏱ Recent</div>';\n        _",
"ourse-list-group-label\">Recent</div>';\n        _",
"leading emoji"
],
[
"ourse-list-group-label\">⏱ Recent</div>';\n        r",
"ourse-list-group-label\">Recent</div>';\n        r",
"leading emoji"
],
[
"lipsis\">📅 ",
"lipsis\">' + bgWIco('calendar') + ' ",
"leading emoji"
],
[
"e:14px\">🔴 ",
"e:14px\">",
"leading emoji"
],
[
"om:6px\">🔔",
"om:6px\">' + bgWIco('bell', 'bg-w-hero') + '",
"leading emoji"
],
[
"om:4px\">🔔",
"om:4px\">' + bgWIco('bell', 'bg-w-hero') + '",
"leading emoji"
],
[
"🔕",
"' + bgWIco('belloff', 'bg-w-hero') + '",
"leading emoji"
],
[
"k-word\">👥 ",
"k-word\">' + bgWIco('users') + ' ",
"leading emoji"
],
[
"k-word\">⚔️ ",
"k-word\">' + bgWIco('versus') + ' ",
"leading emoji"
],
[
"g:.05em;margin:0 0 4px\">\\uD83D\\uDC4B Is this you?</div>' +\n  ",
"g:.05em;margin:0 0 4px\">Is this you?</div>' +\n  ",
"leading emoji"
],
[
" 0 4px\">🌎 ",
" 0 4px\">",
"leading emoji"
],
[
"muted)\">📍 ' + t2es",
"muted)\">' + bgWIco('pin') + ' ' + t2es",
"leading emoji"
],
[
"🥈 ",
"",
"leading emoji"
],
[
"l-text\">🎯 ",
"l-text\">",
"leading emoji"
],
[
"op:4px\">💰 ",
"op:4px\">",
"leading emoji"
],
[
"&#128336; ",
"",
"leading emoji"
],
[
" title=\"Rename\">✏️</span>' : '') +",
" title=\"Rename\">' + bgWIco('edit') + '</span>' : '') +",
"leading emoji"
],
[
"ccent)\">⛳ ' + t2es",
"ccent)\">' + bgWIco('flag') + ' ' + t2es",
"leading emoji"
],
[
"-label\">⏱ ",
"-label\">",
"leading emoji"
],
[
"om:2px\">\\u26F3 ",
"om:2px\">",
"leading emoji"
],
[
"px 6px\">🤝 ",
"px 6px\">",
"leading emoji"
],
[
"px 8px\">🤝 ",
"px 8px\">",
"leading emoji"
],
[
"e:26px\">🛏️",
"e:26px\">' + bgWIco('bed') + '",
"leading emoji"
],
[
"0 10px\">\\u{1F3C6} ",
"0 10px\">' + bgWIco('trophy') + ' ",
"leading emoji"
],
[
"Rename\">✏️",
"Rename\">' + bgWIco('edit') + '",
"leading emoji"
],
[
"e:13px\">⛳ ",
"e:13px\">",
"leading emoji"
],
[
"e:13px;color:var(--text-muted)\">🎮 ' + t2esc(_summ) + '</di",
"e:13px;color:var(--text-muted)\">' + bgWIco('target') + ' ' + t2esc(_summ) + '</di",
"leading emoji"
],
[
"r-text);font-size:13px;font-weight:600\">⚠️ ' + t2esc(_why) + '</div>'; }\n      sb +",
"r-text);font-size:13px;font-weight:600\">' + t2esc(_why) + '</div>'; }\n      sb +",
"leading emoji"
],
[
"ht:600\">⚠️ ",
"ht:600\">",
"leading emoji"
],
[
"op:4px\">🏆 ",
"op:4px\">",
"leading emoji"
],
[
"muted)\">🎮 ' + (_gs",
"muted)\">' + bgWIco('target') + ' ' + (_gs",
"leading emoji"
],
[
"om:6px\">🏁 ",
"om:6px\">",
"leading emoji"
],
[
"0.05em\">🏆 ",
"0.05em\">",
"leading emoji"
],
[
"0.05em\">⛳ ",
"0.05em\">",
"leading emoji"
],
[
"muted)\">🎮 ",
"muted)\">' + bgWIco('target') + ' ",
"leading emoji"
],
[
"e:12px\">⚠️ ",
"e:12px\">",
"leading emoji"
],
[
"💺 ",
"",
"leading emoji"
],
[
"p:14px\">📋 ' +\n    ",
"p:14px\">' +\n    ",
"leading emoji"
],
[
"e:40px\">⛳",
"e:40px\">' + bgWIco('flag', 'bg-w-hero') + '",
"leading emoji"
],
[
"e:40px\">📨",
"e:40px\">' + bgWIco('mail', 'bg-w-hero') + '",
"leading emoji"
],
[
"e:40px\">🎉",
"e:40px\">' + bgWIco('done', 'bg-w-hero') + '",
"leading emoji"
],
[
"' : ''}>📅 ",
"' : ''}>' + bgWIco('calendar') + ' ",
"leading emoji"
],
[
" `<span>⛳ ",
" `<span>${bgWIco('flag')} ",
"leading emoji"
],
[
"('<span>📍 ",
"('<span>' + bgWIco('pin') + ' ",
"leading emoji"
],
[
" `<span>👥 ${orFill",
" `<span>${bgWIco('users')} ${orFill",
"leading emoji"
],
[
" `<span>👥 ",
" `<span>${bgWIco('users')} ",
"leading emoji"
],
[
"\"><span>👤 ",
"\"><span>${bgWIco('users')} ",
"leading emoji"
],
[
"nowrap\">📍 ",
"nowrap\">' + bgWIco('pin') + ' ",
"leading emoji"
],
[
"lipsis\">📍 ",
"lipsis\">' + bgWIco('pin') + ' ",
"leading emoji"
],
[
"lipsis\">⏱ ",
"lipsis\">' + bgWIco('clock') + ' ",
"leading emoji"
],
[
" '<span>🚫 ",
" '<span>",
"leading emoji"
],
[
" '<span>🗑️ ",
" '<span>",
"leading emoji"
],
[
"ywhere\">⚠️ ",
"ywhere\">",
"leading emoji"
],
[
" '<span>🔴 ",
" '<span>",
"leading emoji"
],
[
" '<span>🎤 ",
" '<span>",
"leading emoji"
],
[
"muted)\">ℹ️ ",
"muted)\">",
"leading emoji"
],
[
"muted)\">📍 ",
"muted)\">' + bgWIco('pin') + ' ",
"leading emoji"
],
[
"muted)\">📅 ",
"muted)\">' + bgWIco('calendar') + ' ",
"leading emoji"
],
[
"-muted\">⚡ ",
"-muted\">",
"leading emoji"
],
[
":120px\">🏌️ ",
":120px\">",
"leading emoji"
],
[
"brand)\">\\u26A0\\uFE0F ",
"brand)\">",
"leading emoji"
],
[
"0 10px\">🎯 ",
"0 10px\">",
"leading emoji"
],
[
"-ttl-x\">🏆 Leaderbo",
"-ttl-x\">Leaderbo",
"leading emoji"
],
[
"-ttl-x\">🏆 ",
"-ttl-x\">",
"leading emoji"
],
[
"<strong>🏆 Tourname",
"<strong>Tourname",
"leading emoji"
],
[
"\\uD83D\\uDC4B ",
"",
"leading emoji"
],
[
"\\uD83C\\uDFAE ",
"' + bgWIco('target') + ' ",
"leading emoji"
],
[
"rgin:0\">\\u26f3 ",
"rgin:0\">",
"leading emoji"
],
[
" 0 4px\">\\uD83C\\uDFC6 ",
" 0 4px\">' + bgWIco('trophy') + ' ",
"leading emoji"
],
[
"\\uD83D\\uDD01 ",
"' + bgWIco('swap') + ' ",
"leading emoji"
],
[
"v-pend\">⏳ ",
"v-pend\">",
"leading emoji"
],
[
"ight:1\">⛳",
"ight:1\">' + bgWIco('flag', 'bg-w-hero') + '",
"leading emoji"
],
[
"m:8px;\">📱 ",
"m:8px;\">",
"leading emoji"
],
[
":12px;\">🤖 ",
":12px;\">",
"leading emoji"
],
[
"m:10px\">\\u26f3",
"m:10px\">' + bgWIco('flag', 'bg-w-hero') + '",
"leading emoji"
],
[
"ass=\"small-text\" style=\"font-size:12px\"><span aria-hidden=\"true\">⚠️ </span><span>' + escapeHtml(_t2CrossNoteText(d,",
"ass=\"small-text\" style=\"font-size:12px\"><span>' + escapeHtml(_t2CrossNoteText(d,",
"<span aria-hidden=\"true\">⚠️ </span>"
],
[
"e:12px\"><span aria-hidden=\"true\">⚠️ </span>",
"e:12px\">",
"<span aria-hidden=\"true\">⚠️ </span>"
],
[
"<span aria-hidden=\"true\">⚠️ </span>",
"",
"<span aria-hidden=\"true\">⚠️ </span>"
]
]""")
I18N = json.loads(r"""{
"\" style=\"display:block;background:#0e3a64;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:8px;\">Get the free iPhone app": {
"es": "\" style=\"display:block;background:#0e3a64;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:8px;\">Obtén la app gratis para iPhone",
"ko": "\" style=\"display:block;background:#0e3a64;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:8px;\">무료 iPhone 앱 받기",
"ja": "\" style=\"display:block;background:#0e3a64;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:8px;\">無料のiPhoneアプリを入手",
"zh": "\" style=\"display:block;background:#0e3a64;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:8px;\">获取免费 iPhone 应用"
},
"\" style=\"display:block;background:#1a7f37;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:12px;\">Get it on Android": {
"es": "\" style=\"display:block;background:#1a7f37;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:12px;\">Consíguela en Android",
"ko": "\" style=\"display:block;background:#1a7f37;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:12px;\">Android에서 받기",
"ja": "\" style=\"display:block;background:#1a7f37;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:12px;\">Androidで入手",
"zh": "\" style=\"display:block;background:#1a7f37;color:#fff;text-decoration:none;border-radius:10px;padding:12px;font-weight:700;margin-bottom:12px;\">在 Android 上获取"
},
"\" title=\"Measure with the camera\">Measure": {
"es": "\" title=\"Medir con la cámara\">Medir",
"ko": "\" title=\"카메라로 측정\">측정",
"ja": "\" title=\"カメラで測定\">測定",
"zh": "\" title=\"用相机测量\">测量"
},
"4-man teams — each cart is one team of 4": {
"es": "Equipos de 4: cada carrito es un equipo de 4",
"ko": "4인 팀 — 카트마다 4명 한 팀",
"ja": "4人チーム — 各カートが4人1チーム",
"zh": "四人队——每车为一支 4 人队"
},
"A scramble team plays ONE ball, so there are no individual scores. Skins, Low Net, Most GIRs and Fewest Putts cannot settle on a scramble day — leave those off. Closest to the Pin, Long Putt, Long Drive and Greenies still work.": {
"es": "Un equipo de Scramble juega UNA bola, así que no hay scores individuales. Skins, Low Net, Most GIRs y Fewest Putts no se pueden cuadrar en un día de Scramble — déjalos apagados. Closest to the Pin, Long Putt, Long Drive y Greenies sí funcionan.",
"ko": "Scramble 팀은 공 하나로 플레이해서 개인 스코어가 없어요. Scramble 날에는 Skins, Low Net, Most GIRs, Fewest Putts를 정산할 수 없으니 꺼 두세요. Closest to the Pin, Long Putt, Long Drive, Greenies는 그대로 돼요.",
"ja": "Scrambleチームはボール1つでプレーするため、個人スコアはありません。Scrambleの日はSkins、Low Net、Most GIRs、Fewest Puttsを精算できないのでオフにしてください。Closest to the Pin、Long Putt、Long Drive、Greeniesは使えます。",
"zh": "Scramble 队只打一个球，因此没有个人成绩。Scramble 当天无法结算 Skins、Low Net、Most GIRs 和 Fewest Putts — 请关闭它们。Closest to the Pin、Long Putt、Long Drive 和 Greenies 仍可使用。"
},
"Add a player (guest / non-user)": {
"es": "Agregar un jugador (invitado / no usuario)",
"ko": "플레이어 추가(게스트 / 비사용자)",
"ja": "プレーヤーを追加（ゲスト／非ユーザー）",
"zh": "添加球员（访客 / 非用户）"
},
"Alert friends when I finish a round": {
"es": "Avisar a amigos cuando termino una ronda",
"ko": "라운드 종료 시 친구에게 알림",
"ja": "ラウンド終了をフレンドに通知",
"zh": "完成轮次时通知好友"
},
"Alert friends when I start a round": {
"es": "Avisar a amigos cuando empiezo una ronda",
"ko": "라운드 시작 시 친구에게 알림",
"ja": "ラウンド開始をフレンドに通知",
"zh": "开始轮次时通知好友"
},
"Assign the same tee to everyone": {
"es": "Asigna la misma salida a todos",
"ko": "모두에게 같은 티 지정",
"ja": "全員に同じティーを割り当て",
"zh": "为所有人分配相同发球台"
},
"Auto-advance after the last score": {
"es": "Avanzar solo tras el último puntaje",
"ko": "마지막 스코어 후 자동 이동",
"ja": "最後のスコア後に自動で進む",
"zh": "最后一个成绩录入后自动前进"
},
"Auto-advance:": {
"es": "Avance automático:",
"ko": "자동 이동:",
"ja": "自動で次へ:",
"zh": "自动跳转："
},
"Birdie override": {
"es": "Birdie override",
"ko": "Birdie override",
"ja": "Birdie override",
"zh": "Birdie override"
},
"Carts built from your Match play pairs": {
"es": "Carritos armados con tus parejas de Match play",
"ko": "Match play 페어로 카트를 편성했어요",
"ja": "Match play のペアからカートを作成しました",
"zh": "已根据你的 Match play 配对分好球车"
},
"Carts built from your matchups": {
"es": "Carritos armados con tus enfrentamientos",
"ko": "대진으로 카트를 편성했어요",
"ja": "組み合わせからカートを作成しました",
"zh": "已根据你的对阵分好球车"
},
"Change home course": {
"es": "Cambiar campo de casa",
"ko": "홈 코스 변경",
"ja": "ホームコースを変更",
"zh": "更改主场球场"
},
"Choose home course": {
"es": "Elegir campo de casa",
"ko": "홈 코스 선택",
"ja": "ホームコースを選択",
"zh": "选择主场球场"
},
"Clear your home course? Your rounds will stop showing the home / away marker and new rounds won’t default to a course.": {
"es": "¿Quitar tu campo de casa? Tus rondas dejarán de mostrar la marca de casa / fuera y las rondas nuevas no tendrán un campo por defecto.",
"ko": "홈 코스를 지울까요? 라운드에 홈 / 원정 표시가 더 이상 나오지 않고 새 라운드에 기본 코스가 설정되지 않아요.",
"ja": "ホームコースを解除しますか？ラウンドにホーム／アウェイの表示が出なくなり、新しいラウンドの既定コースもなくなります。",
"zh": "清除你的主场球场？你的轮次将不再显示主场 / 客场标记，新轮次也不会默认某个球场。"
},
"Closest to the Pin: turn on CTP in": {
"es": "Closest to the Pin: activa CTP en",
"ko": "Closest to the Pin:",
"ja": "Closest to the Pin:",
"zh": "Closest to the Pin：在"
},
"Color-blind friendly": {
"es": "Modo para daltónicos",
"ko": "색각 보정 모드",
"ja": "色覚サポート",
"zh": "色觉友好模式"
},
"Consolation champion:": {
"es": "Campeón de consolación:",
"ko": "패자부활전 우승:",
"ja": "敗者復活の優勝:",
"zh": "安慰赛冠军："
},
"Consolation champion: {0}": {
"es": "Campeón de consolación: {0}",
"ko": "콘솔레이션 우승: {0}",
"ja": "敗者復活の優勝: {0}",
"zh": "安慰赛冠军：{0}"
},
"Copy to GHIN": {
"es": "Copiar a GHIN",
"ko": "GHIN에 복사",
"ja": "GHINにコピー",
"zh": "复制到 GHIN"
},
"Couldn’t tell which player you are — watch score not saved": {
"es": "No se pudo saber qué jugador eres — no se guardó el score del reloj",
"ko": "어떤 플레이어인지 알 수 없어요 — 워치 점수가 저장되지 않았어요",
"ja": "どのプレーヤーか判別できません — ウォッチのスコアは保存されていません",
"zh": "无法确定你是哪位球员——手表成绩未保存"
},
"Cross bet with other groups — Match · Nassau · Stroke play · Quota": {
"es": "Juego cruzado con otros grupos — Match · Nassau · Stroke play · Quota",
"ko": "다른 조와 크로스 게임 — Match · Nassau · Stroke play · Quota",
"ja": "ほかの組とのクロスゲーム — Match · Nassau · Stroke play · Quota",
"zh": "与其他组的跨组游戏 — Match · Nassau · Stroke play · Quota"
},
"Cross-group Nassau — set in the tournament’s Cross bets step. Settles on the Event Leaderboard, kept separate from your group games.": {
"es": "Nassau entre grupos: se configura en el paso de juegos cruzados del torneo. Se cuadra en la tabla de posiciones del evento, separado de los juegos de tu grupo.",
"ko": "그룹 간 Nassau — 토너먼트의 크로스 게임 단계에서 설정해요. 이벤트 리더보드에서 정산되며 그룹 게임과는 따로 관리돼요.",
"ja": "グループ横断Nassau — トーナメントのクロスゲームのステップで設定します。イベントリーダーボードで精算され、グループのゲームとは別に管理されます。",
"zh": "跨组 Nassau——在锦标赛的跨组游戏步骤中设置。在赛事排行榜上结算，与你的组内游戏分开。"
},
"Cross-group game — set in the tournament’s Cross bets step. It shows on the Board & leaderboards, kept separate from your group games.": {
"es": "Juego entre grupos: se configura en el paso de juegos cruzados del torneo. Aparece en el Tablero y en las tablas de posiciones, separado de los juegos de tu grupo.",
"ko": "그룹 간 게임 — 토너먼트의 크로스 게임 단계에서 설정해요. 보드와 리더보드에 표시되며 그룹 게임과는 따로 관리돼요.",
"ja": "グループ横断ゲーム — トーナメントのクロスゲームのステップで設定します。ボードとリーダーボードに表示され、グループのゲームとは別に管理されます。",
"zh": "跨组游戏——在锦标赛的跨组游戏步骤中设置。显示在看板和排行榜上，与你的组内游戏分开。"
},
"Demo round": {
"es": "Ronda demo",
"ko": "데모 라운드",
"ja": "デモラウンド",
"zh": "演示轮次"
},
"Distance arcs & miss zone": {
"es": "Arcos de distancia y zona de fallo",
"ko": "거리 아크 & 미스 존",
"ja": "距離アーク & ミスゾーン",
"zh": "距离弧线和失误区"
},
"Distance units": {
"es": "Unidades de distancia",
"ko": "거리 단위",
"ja": "距離の単位",
"zh": "距离单位"
},
"End-of-round prompts": {
"es": "Avisos al terminar la ronda",
"ko": "라운드 종료 안내",
"ja": "ラウンド終了時の確認",
"zh": "轮次结束提示"
},
"Enter a default value to start the round (0 plays for nothing)": {
"es": "Ingresa un valor por defecto para empezar la ronda (0 se juega por nada)",
"ko": "라운드를 시작하려면 기본 값을 입력하세요(0이면 유닛 없이 진행)",
"ja": "ラウンドを開始するには既定の値を入力してください（0はユニットなし）",
"zh": "请输入默认值以开始本轮（0 表示不计单位）"
},
"Enter a past round": {
"es": "Ingresar una ronda pasada",
"ko": "지난 라운드 입력",
"ja": "過去のラウンドを入力",
"zh": "录入过往轮次"
},
"Entry is": {
"es": "El aporte es",
"ko": "참가분이",
"ja": "参加分が",
"zh": "参赛额为"
},
"Est. drive distance": {
"es": "Distancia est. del drive",
"ko": "예상 드라이브 거리",
"ja": "推定ドライブ距離",
"zh": "估计开球距离"
},
"Event finished — standings are final": {
"es": "Evento terminado — la clasificación es final",
"ko": "이벤트 종료 — 순위가 확정됐어요",
"ja": "イベント終了 — 順位が確定しました",
"zh": "活动已结束 — 排名已确定"
},
"Every group is in — event marked complete": {
"es": "Todos los grupos terminaron — evento marcado como completo",
"ko": "모든 조가 들어왔어요 — 이벤트 완료로 표시했어요",
"ja": "全組が終了 — イベントを完了にしました",
"zh": "所有组都已完成 — 活动标记为完成"
},
"Field leaders": {
"es": "Líderes del evento",
"ko": "전체 선두",
"ja": "全体リーダー",
"zh": "全场领先"
},
"Field leaders{0}{1}": {
"es": "Líderes del evento{0}{1}",
"ko": "전체 선두{0}{1}",
"ja": "全体リーダー{0}{1}",
"zh": "全场领先{0}{1}"
},
"Final standings may be incomplete — tell Tyler": {
"es": "La clasificación final puede estar incompleta — avísale a Tyler",
"ko": "최종 순위가 불완전할 수 있어요 — Tyler에게 알려 주세요",
"ja": "最終順位が不完全な可能性があります — Tylerに知らせてください",
"zh": "最终排名可能不完整 — 请告诉 Tyler"
},
"Finish from your watch — no round open on this phone": {
"es": "Terminar desde tu reloj: no hay ninguna ronda abierta en este teléfono",
"ko": "시계에서 종료 요청 — 이 휴대폰에 열린 라운드가 없어요",
"ja": "ウォッチから終了 — このスマホで開いているラウンドがありません",
"zh": "手表请求结束 — 这部手机上没有打开的轮次"
},
"Finish not sent yet": {
"es": "El final aún no se envió",
"ko": "종료가 아직 전송되지 않았어요",
"ja": "終了はまだ送信されていません",
"zh": "结束尚未发送"
},
"Finish not sent yet{0} Keep Bad Golf open until this says Sent ✓.": {
"es": "El final aún no se envió{0} Mantén Bad Golf abierto hasta que diga Enviado ✓.",
"ko": "종료가 아직 전송되지 않았어요{0} 전송됨 ✓ 표시가 나올 때까지 Bad Golf를 열어 두세요.",
"ja": "終了はまだ送信されていません{0} 「送信済み ✓」と表示されるまで Bad Golf を開いたままにしてください。",
"zh": "结束尚未发送{0} 请保持 Bad Golf 打开，直到显示已发送 ✓。"
},
"Finish sent — everyone in the round has the results.": {
"es": "Final enviado: todos en la ronda tienen los resultados.",
"ko": "종료 전송 완료 — 라운드의 모두가 결과를 받았어요.",
"ja": "終了を送信しました — ラウンドの全員に結果が届いています。",
"zh": "结束已发送——本轮所有人都已收到结果。"
},
"Finishing the round from your watch": {
"es": "Terminando la ronda desde tu reloj",
"ko": "시계에서 라운드를 종료하는 중",
"ja": "ウォッチからラウンドを終了しています",
"zh": "正在通过手表结束本轮"
},
"Four players, two a side — the teams are the match.": {
"es": "Cuatro jugadores, dos por lado — los equipos son el partido.",
"ko": "4명, 양쪽 2명씩 — 팀이 곧 매치예요.",
"ja": "4人、2対2 — チームがそのままマッチです。",
"zh": "四名球员，每边两人 — 队伍就是比赛。"
},
"Friends' rounds in progress — tap Spectate to watch live.": {
"es": "Rondas de tus amigos en curso — toca Ver para seguirlas en vivo.",
"ko": "친구들이 진행 중인 라운드예요 — 관전을 탭하면 실시간으로 볼 수 있어요.",
"ja": "フレンドがプレー中のラウンドです — 観戦をタップするとライブで見られます。",
"zh": "好友正在进行的轮次 — 点 观战即可实时观看。"
},
"Game proposal": {
"es": "Propuesta de juego",
"ko": "게임 제안",
"ja": "ゲームの提案",
"zh": "游戏提议"
},
"Game sent to you": {
"es": "Te enviaron un juego",
"ko": "받은 게임",
"ja": "届いたゲーム",
"zh": "收到的游戏"
},
"Get it on Android": {
"es": "Consíguela en Android",
"ko": "Android에서 받기",
"ja": "Androidで入手",
"zh": "在 Android 上获取"
},
"Get the free iPhone app": {
"es": "Obtén la app gratis para iPhone",
"ko": "무료 iPhone 앱 받기",
"ja": "無料のiPhoneアプリを入手",
"zh": "获取免费 iPhone 应用"
},
"Green outlines & Green view": {
"es": "Contornos del green y Vista del green",
"ko": "그린 윤곽 및 그린 보기",
"ja": "グリーンの輪郭とグリーンビュー",
"zh": "果岭轮廓与果岭视图"
},
"Green slope colors": {
"es": "Colores de pendiente del green",
"ko": "그린 경사 색상",
"ja": "グリーンの傾斜カラー",
"zh": "果岭坡度颜色"
},
"Green slope colors become orange = uphill, blue = downhill, light gray = level, and the GPS opens on the Map view (fairway, rough, bunkers, water and greens as clear shapes) on courses that have it. Tap the map button on the GPS to switch back to satellite any time.": {
"es": "Los colores de pendiente del green pasan a naranja = cuesta arriba, azul = cuesta abajo, gris claro = plano, y el GPS abre en la vista de Mapa (fairway, rough, búnkers, agua y greens como formas claras) en los campos que la tienen. Toca el botón de mapa en el GPS para volver al satélite cuando quieras.",
"ko": "그린 경사 색이 주황 = 오르막, 파랑 = 내리막, 연회색 = 평지로 바뀌고, 지원하는 코스에서는 GPS가 지도 보기(페어웨이, 러프, 벙커, 물, 그린을 또렷한 모양으로)로 열려요. GPS의 지도 버튼을 누르면 언제든 위성 보기로 돌아가요.",
"ja": "グリーンの傾斜色がオレンジ＝上り、青＝下り、薄いグレー＝平坦になり、対応コースではGPSがマップ表示（フェアウェイ、ラフ、バンカー、水、グリーンをはっきりした形で）で開きます。GPSのマップボタンでいつでも衛星表示に戻せます。",
"zh": "果岭坡度颜色变为橙色 = 上坡、蓝色 = 下坡、浅灰 = 平坦，并且在支持的球场上 GPS 会以地图视图打开（球道、长草、沙坑、水和果岭以清晰形状显示）。随时点 GPS 上的地图按钮切回卫星图。"
},
"Group side games": {
"es": "Juegos paralelos del grupo",
"ko": "조 사이드 게임",
"ja": "組のサイドゲーム",
"zh": "本组附加游戏"
},
"Group total": {
"es": "Total del grupo",
"ko": "조 합계",
"ja": "組合計",
"zh": "本组总计"
},
"Group {0} · {1}{2}: {3}": {
"es": "Grupo {0} · {1}{2}: {3}",
"ko": "{0}조 · {1}{2}: {3}",
"ja": "{0}組 · {1}{2}：{3}",
"zh": "第{0}组 · {1}{2}：{3}"
},
"Hero Tax:": {
"es": "Hero Tax:",
"ko": "Hero Tax:",
"ja": "Hero Tax:",
"zh": "Hero Tax:"
},
"Home course set:": {
"es": "Campo de casa guardado:",
"ko": "홈 코스 설정:",
"ja": "ホームコースを設定:",
"zh": "已设置主场球场："
},
"Home course set: {0}": {
"es": "Campo de casa guardado: {0}",
"ko": "홈 코스 설정: {0}",
"ja": "ホームコースを設定: {0}",
"zh": "已设置主场球场：{0}"
},
"I earn a badge": {
"es": "Gano una insignia",
"ko": "배지를 획득했을 때",
"ja": "バッジを獲得したとき",
"zh": "我获得徽章"
},
"Leaderboard · all groups · tap for full board": {
"es": "Tabla de posiciones · todos los grupos · toca para verla completa",
"ko": "리더보드 · 전체 조 · 탭하면 전체 보기",
"ja": "リーダーボード · 全組 · タップで全体表示",
"zh": "排行榜 · 所有组 · 点按查看完整榜单"
},
"Leaderboard — whole field": {
"es": "Tabla de posiciones — todos",
"ko": "리더보드 — 전체 참가자",
"ja": "リーダーボード — 全体",
"zh": "排行榜 — 全体"
},
"Listening… tap to stop": {
"es": "Escuchando… toca para parar",
"ko": "듣는 중… 탭하면 멈춰요",
"ja": "聞いています… タップで停止",
"zh": "正在听… 点击停止"
},
"Long Drive (": {
"es": "Long Drive (",
"ko": "Long Drive (",
"ja": "Long Drive (",
"zh": "Long Drive ("
},
"Long Drive winner — you set this:": {
"es": "Ganador de Long Drive — lo defines tú:",
"ko": "Long Drive 우승자 — 직접 지정해요:",
"ja": "Long Drive の勝者 — あなたが設定します:",
"zh": "Long Drive 获胜者 — 由你设置："
},
"Long Putt (": {
"es": "Long Putt (",
"ko": "Long Putt (",
"ja": "Long Putt (",
"zh": "Long Putt ("
},
"Long Putt ({0}/player prize pool) — longest putt MADE this round": {
"es": "Long Putt (bolsa de premios de {0}/jugador) — el putt EMBOCADO más largo de esta ronda",
"ko": "Long Putt (1인당 {0} 프라이즈 풀) — 이번 라운드 성공한 가장 긴 퍼트",
"ja": "Long Putt（1人{0}のプライズプール） — このラウンドで決めた最長パット",
"zh": "Long Putt（每人 {0} 奖励池）— 本轮推进的最长推杆"
},
"Max must be more than min:": {
"es": "El máximo debe ser mayor que el mínimo:",
"ko": "최대값은 최소값보다 커야 해요:",
"ja": "最大は最小より大きくしてください:",
"zh": "最大值必须大于最小值："
},
"Max must be more than min: {0} — that range isn't saved yet": {
"es": "El máximo debe ser mayor que el mínimo: {0} — ese rango aún no se guardó",
"ko": "최대값은 최소값보다 커야 해요: {0} — 이 범위는 아직 저장되지 않았어요",
"ja": "最大は最小より大きくしてください: {0} — この範囲はまだ保存されていません",
"zh": "最大值必须大于最小值：{0} — 该范围尚未保存"
},
"Max must be more than min: {0} — that range wasn't saved": {
"es": "El máximo debe ser mayor que el mínimo: {0} — ese rango no se guardó",
"ko": "최대값은 최소값보다 커야 해요: {0} — 이 범위는 저장되지 않았어요",
"ja": "最大は最小より大きくしてください: {0} — この範囲は保存されませんでした",
"zh": "最大值必须大于最小值：{0} — 该范围未保存"
},
"Measured {0}–{1} · {2} shots": {
"es": "medido {0}–{1} · {2} tiros",
"ko": "측정 {0}–{1} · {2}샷",
"ja": "計測 {0}–{1} · {2}ショット",
"zh": "实测 {0}–{1} · {2} 次击球"
},
"Mulligans / Round": {
"es": "Mulligans / ronda",
"ko": "멀리건 / 라운드",
"ja": "マリガン / ラウンド",
"zh": "Mulligan / 轮"
},
"New to these games?": {
"es": "¿Nuevo en estos juegos?",
"ko": "이 게임들이 처음인가요?",
"ja": "これらのゲームは初めて？",
"zh": "第一次玩这些游戏？"
},
"Only someone scoring this round can finish it": {
"es": "Solo alguien que anota esta ronda puede terminarla",
"ko": "이 라운드를 기록하는 사람만 종료할 수 있어요",
"ja": "このラウンドをスコア入力している人だけが終了できます",
"zh": "只有为本轮记分的人可以结束它"
},
"Only your group’s scorekeeper can score other players from a watch": {
"es": "Solo el anotador de tu grupo puede anotar a otros jugadores desde un reloj",
"ko": "시계에서는 조의 기록원만 다른 선수의 점수를 입력할 수 있어요",
"ja": "ウォッチから他のプレーヤーのスコアを入力できるのは組のスコアラーだけです",
"zh": "只有本组记分员可以用手表为其他球员记分"
},
"Open round": {
"es": "Ronda abierta",
"ko": "오픈 라운드",
"ja": "オープンラウンド",
"zh": "公开球局"
},
"Par 3 Greenie (": {
"es": "Par 3 Greenie (",
"ko": "Par 3 Greenie (",
"ja": "Par 3 Greenie (",
"zh": "Par 3 Greenie ("
},
"Pick your home course": {
"es": "Elige tu campo de casa",
"ko": "홈 코스 선택",
"ja": "ホームコースを選択",
"zh": "选择你的主场球场"
},
"Pin not moved — it has to be on the green, in a live round": {
"es": "No se movió la bandera: tiene que estar en el green, en una ronda en curso",
"ko": "핀을 옮기지 못했어요 — 진행 중인 라운드에서 그린 위에 있어야 해요",
"ja": "ピンを動かせません — 進行中のラウンドでグリーン上にある必要があります",
"zh": "旗杆未移动 — 必须在进行中的轮次里且位于果岭上"
},
"Plays-as distance on Apple Watch": {
"es": "Distancia real en Apple Watch",
"ko": "Apple Watch에 체감 거리 표시",
"ja": "Apple Watch に実質距離を表示",
"zh": "在 Apple Watch 上显示实际打出距离"
},
"Private — only the people you invite": {
"es": "Privada — solo las personas que invites",
"ko": "비공개 — 초대한 사람만",
"ja": "非公開 — 招待した人のみ",
"zh": "私密 — 仅你邀请的人"
},
"Prize pool {0}": {
"es": "Bolsa de premios {0}",
"ko": "프라이즈 풀 {0}",
"ja": "プライズプール {0}",
"zh": "奖励池 {0}"
},
"Public events you can join": {
"es": "Eventos públicos a los que puedes unirte",
"ko": "참가할 수 있는 공개 이벤트",
"ja": "参加できる公開イベント",
"zh": "可加入的公开活动"
},
"Public — any of your friends can grab a spot": {
"es": "Pública — cualquiera de tus amigos puede tomar un lugar",
"ko": "공개 — 친구 누구나 자리를 잡을 수 있어요",
"ja": "公開 — フレンドなら誰でも枠を取れます",
"zh": "公开 — 你的任何好友都能抢位"
},
"Recent": {
"es": "Recientes",
"ko": "최근",
"ja": "最近",
"zh": "最近"
},
"Rejoin your round?": {
"es": "¿Volver a tu ronda?",
"ko": "라운드에 다시 참가할까요?",
"ja": "ラウンドに戻りますか？",
"zh": "回到你的一轮？"
},
"Reopened for edits": {
"es": "Reabierta para editar",
"ko": "수정을 위해 다시 열림",
"ja": "編集のため再開中",
"zh": "已重新打开以便编辑"
},
"Round pop-ups": {
"es": "Avisos de ronda",
"ko": "라운드 팝업",
"ja": "ラウンドのポップアップ",
"zh": "轮次弹窗"
},
"Rounds here show a house icon; everywhere else shows a map pin. Also becomes the default course when you set up a new round.": {
"es": "Las rondas aquí muestran un icono de casa; en cualquier otro lado, un pin de mapa. También será el campo por defecto al preparar una ronda nueva.",
"ko": "여기서 한 라운드는 집 아이콘, 다른 곳은 지도 핀으로 표시돼요. 새 라운드를 설정할 때 기본 코스도 돼요.",
"ja": "ここでのラウンドは家のアイコン、それ以外はマップピンで表示されます。新しいラウンド設定時の既定コースにもなります。",
"zh": "在此打的轮次显示房子图标，其他地方显示地图图钉。也会成为设置新一轮时的默认球场。"
},
"Rounds here show a house icon; everywhere else shows a map pin. It also becomes the default course when you set up a new round.": {
"es": "Las rondas aquí muestran un icono de casa; en cualquier otro lugar, un pin de mapa. También será el campo predeterminado al configurar una nueva ronda.",
"ko": "이곳 라운드는 집 아이콘, 다른 곳은 지도 핀으로 표시돼요. 새 라운드를 만들 때 기본 코스로도 쓰여요.",
"ja": "ここでのラウンドは家のアイコン、それ以外はマップピンで表示されます。新しいラウンドを作成するときのデフォルトコースにもなります。",
"zh": "在这里打的轮次显示房子图标，其他地方显示地图图钉。它也会成为你创建新轮次时的默认球场。"
},
"Runner-up:": {
"es": "Subcampeón:",
"ko": "준우승:",
"ja": "準優勝:",
"zh": "亚军："
},
"Runner-up: {0}": {
"es": "Subcampeón: {0}",
"ko": "준우승: {0}",
"ja": "準優勝: {0}",
"zh": "亚军：{0}"
},
"Save as reusable template": {
"es": "Guardar como plantilla reutilizable",
"ko": "재사용 템플릿으로 저장",
"ja": "再利用テンプレートとして保存",
"zh": "保存为可复用模板"
},
"Score entry": {
"es": "Ingreso de puntuación",
"ko": "스코어 입력",
"ja": "スコア入力",
"zh": "成绩输入"
},
"Score from your watch saved": {
"es": "Score del reloj guardado",
"ko": "워치 점수 저장됨",
"ja": "ウォッチのスコアを保存しました",
"zh": "手表成绩已保存"
},
"Search players to add…": {
"es": "Buscar jugadores para agregar…",
"ko": "추가할 플레이어 검색…",
"ja": "追加するプレーヤーを検索…",
"zh": "搜索要添加的球员…"
},
"Seat {0}": {
"es": "Sentar a {0}",
"ko": "{0} 배정",
"ja": "{0} を配置",
"zh": "安排 {0}"
},
"Sending the finish to everyone…": {
"es": "Enviando el final a todos…",
"ko": "모두에게 종료를 보내는 중…",
"ja": "全員に終了を送信中…",
"zh": "正在把结束发送给所有人…"
},
"Share my location with spectators": {
"es": "Compartir mi ubicación con espectadores",
"ko": "관전자에게 내 위치 공유",
"ja": "観戦者に位置情報を共有",
"zh": "与观战者共享我的位置"
},
"Sharing your location with spectators": {
"es": "Compartiendo tu ubicación con los espectadores",
"ko": "관전자와 위치를 공유 중이에요",
"ja": "観戦者と位置情報を共有中",
"zh": "正在与观众共享你的位置"
},
"Shot not saved — shots are kept from 5 to 500 yards": {
"es": "Golpe no guardado: se guardan golpes de 5 a 500 yardas",
"ko": "샷을 저장하지 않았어요 — 5~500야드 샷만 저장해요",
"ja": "ショットは保存されません — 5〜500ヤードのショットのみ保存します",
"zh": "未保存击球 — 只保存 5 到 500 码的击球"
},
"Show me on public event pages": {
"es": "Mostrarme en páginas públicas de eventos",
"ko": "공개 이벤트 페이지에 표시",
"ja": "公開イベントページに表示",
"zh": "在公开赛事页面显示我"
},
"Show my highlights to friends": {
"es": "Mostrar mis momentos a amigos",
"ko": "친구에게 내 하이라이트 표시",
"ja": "ハイライトをフレンドに表示",
"zh": "向好友展示我的精彩时刻"
},
"Sitting out:": {
"es": "Descansan:",
"ko": "쉬는 사람:",
"ja": "お休み:",
"zh": "轮空："
},
"Sitting out: {0}": {
"es": "Descansan: {0}",
"ko": "쉬는 사람: {0}",
"ja": "お休み: {0}",
"zh": "轮空：{0}"
},
"Spectating": {
"es": "Viendo en vivo",
"ko": "관전 중",
"ja": "観戦中",
"zh": "观战中"
},
"Swap teammates only (same team colour) so the format stays valid": {
"es": "Cambia solo compañeros de equipo (mismo color de equipo) para que el formato siga siendo válido",
"ko": "포맷이 유지되도록 같은 팀(같은 팀 색)끼리만 바꾸세요",
"ja": "フォーマットを保つため、同じチーム（同じチームカラー）同士だけ入れ替えてください",
"zh": "只能在同队（相同队色）之间交换，以保持赛制有效"
},
"Talk": {
"es": "Hablar",
"ko": "말하기",
"ja": "話す",
"zh": "说话"
},
"Tap to add. Names are saved automatically when you start a round — or use Add a player to store a guest (non-user) now so they're here next time.": {
"es": "Toca para agregar. Los nombres se guardan solos al empezar una ronda — o usa Agregar un jugador para guardar un invitado (no usuario) ahora y tenerlo la próxima vez.",
"ko": "탭해서 추가하세요. 라운드를 시작하면 이름이 자동 저장돼요 — 또는 플레이어 추가로 게스트(비사용자)를 지금 저장해 다음에도 쓸 수 있어요.",
"ja": "タップで追加。ラウンド開始時に名前は自動保存されます — または プレーヤーを追加 でゲスト（非ユーザー）を今保存して次回も使えます。",
"zh": "点击添加。开始一轮时名字会自动保存 — 或使用 添加球员 立即保存访客（非用户），下次就能直接选。"
},
"Teams are set per cart group, not a whole-field split. Build your cart groups (": {
"es": "Los equipos se definen por grupo de carrito, no dividiendo todo el campo. Arma tus grupos de carrito (",
"ko": "팀은 전체를 나누는 게 아니라 카트 그룹별로 정해요. 카트 그룹을 만든 다음(",
"ja": "チームはフィールド全体ではなくカートグループごとに決めます。カートグループを作成し（",
"zh": "队伍按球车组设定，而不是全场分队。先建好球车组（"
},
"Teams are set per cart group, not a whole-field split. Build your cart groups ({0} group{1} of 4), then tap the players on each foursome's card to set its 2 v 2. Rotating games (6’s) and 4-man games set their teams automatically.": {
"es": "Los equipos se definen por grupo de carrito, no dividiendo todo el campo. Arma tus grupos de carrito ({0} grupo{1} de 4), luego toca los jugadores en la tarjeta de cada grupo para definir su 2 v 2. Los juegos rotativos (6’s) y los de 4 jugadores definen sus equipos automáticamente.",
"ko": "팀은 전체를 나누는 게 아니라 카트 그룹별로 정해요. 카트 그룹을 만든 다음({0}개 그룹, 4명씩), 각 4인조 카드에서 플레이어를 탭해 2 v 2를 정하세요. 로테이션 게임(6’s)과 4인 게임은 팀이 자동으로 정해져요.",
"ja": "チームはフィールド全体ではなくカートグループごとに決めます。カートグループを作成し（{0}グループ、4人ずつ）、各4人組のカードでプレーヤーをタップして2 v 2を決めます。ローテーションゲーム（6’s）と4人用ゲームはチームが自動で決まります。",
"zh": "队伍按球车组设定，而不是全场分队。先建好球车组（{0} 组，每组 4 人），然后在每个四人组的卡片上点击球员设定 2 v 2。轮换游戏（6’s）和四人游戏会自动分队。"
},
"That round is finished — reopen it to change a score": {
"es": "Esa ronda ya terminó — vuelve a abrirla para cambiar un score",
"ko": "이미 끝난 라운드예요 — 점수를 바꾸려면 다시 여세요",
"ja": "そのラウンドは終了しています — スコアを変更するには開き直してください",
"zh": "该轮已结束——重新打开才能修改成绩"
},
"The scorer is finishing the round — here are the results": {
"es": "Quien anota está terminando la ronda — aquí están los resultados",
"ko": "기록자가 라운드를 마무리하고 있어요 — 결과예요",
"ja": "スコアラーがラウンドを終了しています — 結果はこちら",
"zh": "记分员正在结束本轮 — 结果如下"
},
"This event runs": {
"es": "Este evento usa",
"ko": "이 이벤트는",
"ja": "このイベントは",
"zh": "本次赛事采用"
},
"This group only · switch to Tournament total for the whole event": {
"es": "Solo este grupo · cambia a Total del torneo para ver todo el evento",
"ko": "이 조만 표시 · 전체 이벤트는 토너먼트 합계로 전환하세요",
"ja": "この組のみ · イベント全体は トーナメント合計に切り替えてください",
"zh": "仅本组 · 切换到 锦标赛总计查看整个赛事"
},
"This round was set up on the old": {
"es": "Esta ronda se configuró con el cuadre antiguo de",
"ko": "이 라운드는 예전",
"ja": "このラウンドは以前の",
"zh": "本轮按旧的"
},
"Tied at": {
"es": "Empate a",
"ko": "동점:",
"ja": "タイ:",
"zh": "打平："
},
"Tied at {0}: {1} — the prize pool splits": {
"es": "Empate a {0}: {1} — la bolsa de premios se reparte",
"ko": "{0} 동점: {1} — 프라이즈 풀을 나눠요",
"ja": "{0}でタイ: {1} — プライズプールを分配",
"zh": "{0} 打平：{1} — 奖励池平分"
},
"Today's pin": {
"es": "Bandera de hoy",
"ko": "오늘의 핀",
"ja": "本日のピン",
"zh": "今日旗位"
},
"Tournament Long Putt — longest putt MADE (feeds the event pool)": {
"es": "Tournament Long Putt — el putt EMBOCADO más largo (suma a la bolsa del evento)",
"ko": "Tournament Long Putt — 성공한 가장 긴 퍼트 (이벤트 풀에 반영)",
"ja": "Tournament Long Putt — 決めた最長パット（イベントのプールに反映）",
"zh": "Tournament Long Putt — 推进的最长推杆（计入赛事奖励池）"
},
"Tournament invite": {
"es": "Invitación a torneo",
"ko": "토너먼트 초대",
"ja": "トーナメント招待",
"zh": "锦标赛邀请"
},
"Tournament setup": {
"es": "Configuración del torneo",
"ko": "토너먼트 설정",
"ja": "トーナメント設定",
"zh": "锦标赛设置"
},
"Tournament setup{0}": {
"es": "Configuración del torneo{0}",
"ko": "토너먼트 설정{0}",
"ja": "トーナメント設定{0}",
"zh": "锦标赛设置{0}"
},
"Tournament team games": {
"es": "Juegos por equipos del torneo",
"ko": "토너먼트 팀 게임",
"ja": "トーナメントのチームゲーム",
"zh": "锦标赛团队游戏"
},
"Tournament:": {
"es": "Torneo:",
"ko": "토너먼트:",
"ja": "トーナメント:",
"zh": "锦标赛:"
},
"Track Shot button": {
"es": "Botón Registrar tiro",
"ko": "샷 추적 버튼",
"ja": "ショット記録ボタン",
"zh": "记录击球按钮"
},
"Turn off TV link": {
"es": "Desactivar enlace TV",
"ko": "TV 링크 끄기",
"ja": "テレビ用リンクを無効にする",
"zh": "关闭电视链接"
},
"Watch score couldn’t be saved — no round open on this phone": {
"es": "No se pudo guardar el score del reloj — no hay ninguna ronda abierta en este teléfono",
"ko": "워치 점수를 저장할 수 없어요 — 이 휴대폰에 열린 라운드가 없어요",
"ja": "ウォッチのスコアを保存できません — この端末で開いているラウンドがありません",
"zh": "无法保存手表成绩——此手机上没有进行中的轮次"
},
"Watch score was for a different round — not saved": {
"es": "El score del reloj era de otra ronda — no se guardó",
"ko": "워치 점수가 다른 라운드 것이에요 — 저장되지 않았어요",
"ja": "ウォッチのスコアは別のラウンドのものでした — 保存されていません",
"zh": "手表成绩属于另一轮——未保存"
},
"Weather handicap adjustment": {
"es": "Ajuste de hándicap por clima",
"ko": "날씨 핸디캡 보정",
"ja": "天候によるハンディキャップ補正",
"zh": "天气差点调整"
},
"Weather handicap adjustment on": {
"es": "Ajuste de hándicap por clima activado",
"ko": "날씨 핸디캡 조정 켜짐",
"ja": "天候ハンディキャップ調整オン",
"zh": "天气差点调整已开启"
},
"Who can see my stats": {
"es": "Quién puede ver mis estadísticas",
"ko": "내 통계 공개 범위",
"ja": "スタッツの公開範囲",
"zh": "谁能看到我的数据"
},
"Wolf pick missing on hole": {
"es": "Falta la elección de Wolf en el hoyo",
"ko": "Wolf 선택이 없는 홀:",
"ja": "Wolfの選択がないホール:",
"zh": "缺少 Wolf 选择的洞："
},
"Wolf pick missing on hole {0}{1}. Pick before you finish.": {
"es": "Falta la elección de Wolf en el hoyo {0}{1}. Elige antes de terminar.",
"ko": "{0}번 홀의 Wolf 선택이 없습니다{1}. 종료 전에 선택하세요.",
"ja": "{0}番ホールの Wolf の選択がありません{1}。終了前に選んでください。",
"zh": "第 {0} 洞缺少 Wolf 选择{1}。请在结束前选择。"
},
"Your finish hasn’t reached the other players yet. It sends as soon as you have signal — open Bad Golf then if it was closed.": {
"es": "Tu final aún no llegó a los demás jugadores. Se envía en cuanto tengas señal: abre Bad Golf entonces si estaba cerrado.",
"ko": "종료가 아직 다른 플레이어에게 전달되지 않았어요. 신호가 잡히면 바로 전송돼요 — 앱이 닫혀 있었다면 그때 Bad Golf를 열어 주세요.",
"ja": "終了がまだ他のプレーヤーに届いていません。電波が入り次第送信されます — 閉じていた場合はそのとき Bad Golf を開いてください。",
"zh": "你的结束尚未送达其他球员。一有信号就会发送——如果之前已关闭，请届时打开 Bad Golf。"
},
"Your rounds get a house icon at home and a map pin away, and new rounds start on your home course automatically.": {
"es": "Tus rondas llevan un icono de casa en tu campo y un pin de mapa fuera, y las rondas nuevas empiezan en tu campo de casa automáticamente.",
"ko": "홈에서는 집 아이콘, 원정에서는 지도 핀이 표시되고, 새 라운드는 자동으로 홈 코스에서 시작돼요.",
"ja": "ホームでは家のアイコン、アウェイではマップピンが付き、新しいラウンドは自動的にホームコースで始まります。",
"zh": "你的轮次在主场显示房子图标、在客场显示地图图钉，新轮次会自动从你的主场球场开始。"
},
"Your watch asked to finish a different round — open that round to finish it": {
"es": "Tu reloj pidió terminar otra ronda: ábrela para terminarla",
"ko": "시계가 다른 라운드 종료를 요청했어요 — 그 라운드를 열어서 종료하세요",
"ja": "ウォッチが別のラウンドの終了を求めています — そのラウンドを開いて終了してください",
"zh": "手表请求结束的是另一个轮次 — 请打开该轮次再结束"
},
"invited": {
"es": "invitado",
"ko": "초대됨",
"ja": "招待中",
"zh": "已邀请"
},
"lock": {
"es": "candado",
"ko": "자물쇠",
"ja": "鍵",
"zh": "锁"
},
"{0} (not playing): {1}": {
"es": "{0} (no juegan): {1}",
"ko": "{0}(미참가): {1}",
"ja": "{0}(不参加): {1}",
"zh": "{0}（不参赛）：{1}"
},
"{0} shot{1} — need 5": {
"es": "{0} tiro{1} — se necesitan 5",
"ko": "{0}샷 — 5샷 필요",
"ja": "{0}ショット — 5ショット必要",
"zh": "{0} 次击球 — 需要 5 次"
},
"{0} wins the season": {
"es": "{0} gana la temporada",
"ko": "{0} 시즌 우승",
"ja": "{0}さんがシーズン優勝",
"zh": "{0} 赢得赛季冠军"
},
"{0}{1} not mapped yet — you can play and score {2} normally, but there will be no GPS distances on {3} holes.": {
"es": "{0}{1} aún no está mapeado: puedes jugar y anotar {2} normalmente, pero no habrá distancias GPS en {3} hoyos.",
"ko": "{0}{1}은(는) 아직 매핑되지 않았어요. {2}에서 평소처럼 플레이하고 점수를 입력할 수 있지만, {3}개 홀에는 GPS 거리가 표시되지 않아요.",
"ja": "{0}{1}はまだマッピングされていません。{2}は通常どおりプレー・スコア入力できますが、{3}ホールではGPS距離が表示されません。",
"zh": "{0}{1} 尚未标注——你仍可正常打球和记分 {2}，但 {3} 个洞没有 GPS 距离。"
},
"{0}{1}{2} set on the games screen for this day{3}.": {
"es": "{0}{1} definidos en la pantalla de juegos para este día{3}.",
"ko": "이 날의 게임 화면에서 {0}{1} 설정됨{3}.",
"ja": "この日のゲーム画面で{0}{1}が設定済み{3}。",
"zh": "已在本日游戏页面设置 {0}{1}{3}。"
},
"· Long Drive": {
"es": "· Long Drive",
"ko": "· Long Drive",
"ja": "· Long Drive",
"zh": "· Long Drive"
},
"· Long Putt": {
"es": "· Long Putt",
"ko": "· Long Putt",
"ja": "· Long Putt",
"zh": "· Long Putt"
}
}""")

def patch_i18n(path):
    raw = open(path, encoding='utf-8').read(); d = json.loads(raw)
    if os.path.basename(path) == 'overrides.json':            # the translators' source: {English: {es, ko, ja, zh}}
        for k, v in I18N.items(): d.setdefault(k, {}).update(v)
        out = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    else:                                                     # a built dictionary: {lang, n, x: {exact}, p: [[pattern, text]]}
        L = d.get('lang'); assert L in ('es', 'ko', 'ja', 'zh') and 'x' in d and 'p' in d, '%s: %s is not an app dictionary' % (TAG, path)
        for k, v in I18N.items():
            if re.search(r'\{\d+\}', k):
                hit = [a for a in d['p'] if a[0] == k]
                if hit: hit[0][1] = v[L]
                else: d['p'].append([k, v[L]])
            else: d['x'][k] = v[L]
        d['p'].sort(key=lambda a: -len(re.sub(r'\{\d+\}', '', a[0])))   # same order build_i18n.py writes (stable sort)
        d['n'] = len(d['x']) + len(d['p'])
        out = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(path, 'w', encoding='utf-8', newline='\n').write(out)
    print('OK %s (i18n, %d strings)' % (TAG, len(I18N)), path)

for path in sys.argv[1:]:
    if path.endswith('.json'): patch_i18n(path); continue
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s (%d edits)' % (TAG, len(EDITS)), path)
