#!/usr/bin/env python3
# v2263 words 02 -- items #26 and #27: Title Case headings / buttons go sentence case; "Unit totals" is the one name for the per-player units section (no "Game Totals", no "Awards"); buttons say "tourney", titles say "tournament"; the event's board is the "Leaderboard".
# Also: the help pages name buttons and tabs without the emoji they no longer carry. Text only.
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 02_sentence_case_and_one_name.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: apply after 01_no_ui_emoji.py.
import sys, json, os, re
TAG = '02_sentence_case_and_one_name'
EDITS = json.loads(r"""[
[
"<strong>📣 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"shows a <em>📣 ",
"shows a <em>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<em>📣 ",
"<em>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<em>🎯 ",
"<em>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>☂️ ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>💩 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🐦 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
" 3s.</p>\n            <p><strong>⚡ Auto-fill:</stro",
" 3s.</p>\n            <p><strong>Auto-fill:</stro",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"olo.</p>\n            <p><strong>⚡ Auto-fill:</stro",
"olo.</p>\n            <p><strong>Auto-fill:</stro",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>⚡ ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>💾 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🤝 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>⚖️ ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🔀 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>📊 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>💰 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>✉️ ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>📲 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🏅 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>⚙️ ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🛺 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🔁 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>📨 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"<strong>🏆 ",
"<strong>",
"(<(?:strong|em)>)(?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩"
],
[
"› 🏆 ",
"› ",
"› (?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩-⏺]️?) "
],
[
"› ⛳ ",
"› ",
"› (?:[🀀-🫿☀-✒✙-➿⭐⬅-⬇⬛⬜ℹ⌚⌛⏩-⏺]️?) "
],
[
" show a 🎯 ",
" show a ",
"qualifying holes show a 🎯 Closest to the"
],
[
" off in ⚙️ ",
" off in ",
"turn it off in ⚙️ Additional settings"
],
[
"rokes | ⚔️ ",
"rokes | ",
"<strong>Strokes | ⚔️ Matches</strong>"
],
[
"✏️ Edit and 🗑️",
"Edit and",
"(✏️ Edit and 🗑️ Delete on its card)"
],
[
"🚀 Start E",
"Start e",
"“🚀 Start Event” lights up"
],
[
"y:none\">Bad Golf Badges",
"y:none\">Bad Golf badges",
"sentence case"
],
[
"Invite Friends",
"Invite friends",
"sentence case"
],
[
"ht:500\">Track Shot",
"ht:500\">Track shot",
"sentence case"
],
[
"ows the Track Shot",
"ows the Track shot",
"sentence case"
],
[
"    <h2>Open Rounds",
"    <h2>Open rounds",
"sentence case"
],
[
"oves to Scheduled Rounds",
"oves to Scheduled rounds",
"sentence case"
],
[
" 0 4px\">Scheduled Rounds",
" 0 4px\">Scheduled rounds",
"sentence case"
],
[
"rgin:0\">Completed Tournament Rounds",
"rgin:0\">Completed tournament rounds",
"sentence case"
],
[
"rgin:0\">Completed League Rounds",
"rgin:0\">Completed league rounds",
"sentence case"
],
[
"p:wrap\">Round Templates",
"p:wrap\">Round templates",
"sentence case"
],
[
"p:10px\">New Round Template",
"p:10px\">New round template",
"sentence case"
],
[
"ourney\">Tournament Games",
"ourney\">Tournament games",
"sentence case"
],
[
"-group\">Group Games",
"-group\">Group games",
"sentence case"
],
[
"ster\">👥 Select a Player",
"ster\">👥 Select a player",
"sentence case"
],
[
" on the Event Leaderboard and sav",
" on the Event leaderboard and sav",
"sentence case"
],
[
" on the Event Leaderboard. A stra",
" on the Event leaderboard. A stra",
"sentence case"
],
[
"to tap. Birdie Override",
"to tap. Birdie override",
"sentence case"
],
[
"L groups on the Event Leaderboard once ev",
"L groups on the Event leaderboard once ev",
"sentence case"
],
[
" row. Settles field-wide on the Event Leaderboard. Saves instantly.</div>",
" row. Settles field-wide on the Event leaderboard. Saves instantly.</div>",
"sentence case"
],
[
"eld-wide on the Event Leaderboard. Saves ",
"eld-wide on the Event leaderboard. Saves ",
"sentence case"
],
[
" on the Event Leaderboard. Saves ",
" on the Event leaderboard. Saves ",
"sentence case"
],
[
":8px\">👥 Configure Players",
":8px\">👥 Configure players",
"sentence case"
],
[
"arts\">🛺 Configure Carts and Teams",
"arts\">🛺 Configure carts and teams",
"sentence case"
],
[
"l full\">Game Totals",
"l full\">Unit totals",
"sentence case"
],
[
"y full\">Text Final Standings",
"y full\">Text final standings",
"sentence case"
],
[
" on the Event Leaderboard.</p>\n  ",
" on the Event leaderboard.</p>\n  ",
"sentence case"
],
[
" on the Event Leaderboard. Everyo",
" on the Event leaderboard. Everyo",
"sentence case"
],
[
"ts; the <strong>Event Leaderboard</strong",
"ts; the <strong>Event leaderboard</strong",
"sentence case"
],
[
"<strong>Birdie Override",
"<strong>Birdie override",
"sentence case"
],
[
"n. With Birdie Override",
"n. With Birdie override",
"sentence case"
],
[
"s pays, Birdie Override",
"s pays, Birdie override",
"sentence case"
],
[
"des it, Birdie Override",
"des it, Birdie override",
"sentence case"
],
[
" settles on the Event Leaderboard once ev",
" settles on the Event leaderboard once ev",
"sentence case"
],
[
"<strong>Bracket Play",
"<strong>Bracket play",
"sentence case"
],
[
" on the Event Leaderboard, and pa",
" on the Event leaderboard, and pa",
"sentence case"
],
[
" on the Event Leaderboard (separa",
" on the Event leaderboard (separa",
"sentence case"
],
[
"nto the <strong>Event Leaderboard</strong",
"nto the <strong>Event leaderboard</strong",
"sentence case"
],
[
"<strong>Text Final Standings",
"<strong>Text final standings",
"sentence case"
],
[
"<strong>Completed Tournament Rounds",
"<strong>Completed tournament rounds",
"sentence case"
],
[
"<strong>League Fees",
"<strong>League fees",
"sentence case"
],
[
"trong>+ Create a League",
"trong>+ Create a league",
"sentence case"
],
[
"<strong>League Standings",
"<strong>League standings",
"sentence case"
],
[
"User Documentation",
"User documentation",
"sentence case"
],
[
"Admin Documentation",
"Admin documentation",
"sentence case"
],
[
"▸</span>Find a Friend",
"▸</span>Find a friend",
"sentence case"
],
[
"0 10px\">Bad Golf Users",
"0 10px\">Bad Golf users",
"sentence case"
],
[
"ng your Bad Golf Badges…</div><",
"ng your Bad Golf badges…</div><",
"sentence case"
],
[
" 0 4px\">Find a Course",
" 0 4px\">Find a course",
"sentence case"
],
[
"    <h2>Live Holes Across America",
"    <h2>Live holes across America",
"sentence case"
],
[
"  <span>Enter a Past Round",
"  <span>Enter a past round",
"sentence case"
],
[
"rgin:0\">Score Differential Chart",
"rgin:0\">Score differential chart",
"sentence case"
],
[
"y:none\">Demo Round",
"y:none\">Demo round",
"sentence case"
],
[
"t:48px\">Enter a Past Round",
"t:48px\">Enter a past round",
"sentence case"
],
[
"Bracket Play",
"Bracket play",
"sentence case"
],
[
"rgin:0\">Bad Golf Users",
"rgin:0\">Bad Golf users",
"sentence case"
],
[
"Post an Open Round",
"Post an open round",
"sentence case"
],
[
"to your Scheduled Rounds",
"to your Scheduled rounds",
"sentence case"
],
[
"Post Open Round",
"Post open round",
"sentence case"
],
[
"-title\">Manage Open Round",
"-title\">Manage open round",
"sentence case"
],
[
"-track\">Track Shot",
"-track\">Track shot",
"sentence case"
],
[
"-title\">Plays Like",
"-title\">Plays like",
"sentence case"
],
[
"title: 'Putts / Round",
"title: 'Putts / round",
"sentence case"
],
[
"title: 'Sand Save %",
"title: 'Sand save %",
"sentence case"
],
[
"title: 'Avg Score",
"title: 'Avg score",
"sentence case"
],
[
"t(on ? 'Track Shot",
"t(on ? 'Track shot",
"sentence case"
],
[
" on' : 'Track Shot",
" on' : 'Track shot",
"sentence case"
],
[
" on the Event Leaderboard, kept s",
" on the Event leaderboard, kept s",
"sentence case"
],
[
":4px\">🐦 Birdie Override",
":4px\">🐦 Birdie override",
"sentence case"
],
[
" settles on the Event Leaderboard.</p>' +",
" settles on the Event leaderboard.</p>' +",
"sentence case"
],
[
" Settles on the Event Leaderboard — separ",
" Settles on the Event leaderboard — separ",
"sentence case"
],
[
" on the Event Leaderboard`;\n    }",
" on the Event leaderboard`;\n    }",
"sentence case"
],
[
"<strong>Tournament Results",
"<strong>Tournament results",
"sentence case"
],
[
"tles on Tournament Results",
"tles on Tournament results",
"sentence case"
],
[
"<strong>Event Leaderboard",
"<strong>Event leaderboard",
"sentence case"
],
[
"p:12px\">Text Final Standings",
"p:12px\">Text final standings",
"sentence case"
],
[
"Mulligans / Round",
"Mulligans / round",
"sentence case"
],
[
"label: 'Avg Score",
"label: 'Avg score",
"sentence case"
],
[
"Fairways Hit",
"Fairways hit",
"sentence case"
],
[
"Greens in Reg",
"Greens in reg",
"sentence case"
],
[
"Putts / Round",
"Putts / round",
"sentence case"
],
[
"Sand Saves",
"Sand saves",
"sentence case"
],
[
" + '\">+ Friend Request",
" + '\">+ Friend request",
"sentence case"
],
[
"ointer\">Handicap Rounds",
"ointer\">Handicap rounds",
"sentence case"
],
[
"Accuracy Trends",
"Accuracy trends",
"sentence case"
],
[
"rgin:0\">Scoring Mix",
"rgin:0\">Scoring mix",
"sentence case"
],
[
"How You Stack Up",
"How you stack up",
"sentence case"
],
[
"Live & Unfinished",
"Live & unfinished",
"sentence case"
],
[
"Regular Rounds",
"Regular rounds",
"sentence case"
],
[
"Completed Tournament Rounds",
"Completed tournament rounds",
"sentence case"
],
[
"ague', 'Completed League Rounds",
"ague', 'Completed league rounds",
"sentence case"
],
[
"_raw), 'Tournament Summary",
"_raw), 'Tournament summary",
"sentence case"
],
[
"{1F4F2} Text Final Standings",
"{1F4F2} Text final standings",
"sentence case"
],
[
"Friends &amp; Foes",
"Friends &amp; foes",
"sentence case"
],
[
"Find a Friend",
"Find a friend",
"sentence case"
],
[
"<strong>Open Settings",
"<strong>Open settings",
"sentence case"
],
[
"om:8px\">Open Settings",
"om:8px\">Open settings",
"sentence case"
],
[
"shed ? 'Group Results",
"shed ? 'Group results",
"sentence case"
],
[
"Tournament Leaderboard",
"Tournament leaderboard",
"sentence case"
],
[
"see the Event Leaderboard.';\n    ",
"see the Event leaderboard.';\n    ",
"sentence case"
],
[
"678;', 'Cart Configuration",
"678;', 'Cart configuration",
"sentence case"
],
[
"039;', 'Tee Times",
"039;', 'Tee times",
"sentence case"
],
[
"176;', 'Side Games",
"176;', 'Side games",
"sentence case"
],
[
"Assign Admins",
"Assign admins",
"sentence case"
],
[
"Assign Scorekeepers",
"Assign scorekeepers",
"sentence case"
],
[
"rgin:0\">Tee Times",
"rgin:0\">Tee times",
"sentence case"
],
[
"t up <b>Cart Configuration",
"t up <b>Cart configuration",
"sentence case"
],
[
" 2px 0\">Tournament Settings",
" 2px 0\">Tournament settings",
"sentence case"
],
[
"\"\n  , { title: 'Create an Event?', okLab",
"\"\n  , { title: 'Create an event?', okLab",
"sentence case"
],
[
"New Round Template",
"New round template",
"sentence case"
],
[
"ups' : 'Carts and Teams",
"ups' : 'Carts and teams",
"sentence case"
],
[
" on the Event Leaderboard. The ga",
" on the Event leaderboard. The ga",
"sentence case"
],
[
"0 12px\">Add New Player",
"0 12px\">Add new player",
"sentence case"
],
[
"dayid) { showToast('Save the day first (Schedule & Save)'); return; }\n      return openT2Carts(",
"dayid) { showToast('Save the day first (Schedule & save)'); return; }\n      return openT2Carts(",
"sentence case"
],
[
"Schedule & Save",
"Schedule & save",
"sentence case"
],
[
"10px\">👥 Bad Golf Users",
"10px\">👥 Bad Golf users",
"sentence case"
],
[
"th:0\">+ New Player",
"th:0\">+ New player",
"sentence case"
],
[
"ack, or Start Event",
"ack, or Start event",
"sentence case"
],
[
"acity:.5') + '\">Start Event</button",
"acity:.5') + '\">Start event</button",
"sentence case"
],
[
"see the Event Leaderboard",
"see the Event leaderboard",
"sentence case"
],
[
":8px\">🏆 Event Leaderboard",
":8px\">🏆 Event leaderboard",
"sentence case"
],
[
"om:8px\">Tournament Settings",
"om:8px\">Tournament settings",
"sentence case"
],
[
"') + '\">Start Event",
"') + '\">Start event",
"sentence case"
],
[
"px\">Tap Start Event",
"px\">Tap Start event",
"sentence case"
],
[
"op:8px\">Tournament Settings",
"op:8px\">Tournament settings",
"sentence case"
],
[
"0 12px\">Tournament Settings",
"0 12px\">Tournament settings",
"sentence case"
],
[
":8px\">👥 Bad Golf Users",
":8px\">👥 Bad Golf users",
"sentence case"
],
[
":8px\">+ Add New Player",
":8px\">+ Add new player",
"sentence case"
],
[
"tep 5 · Assign Tees",
"tep 5 · Assign tees",
"sentence case"
],
[
"(od ? ('Configure Carts",
"(od ? ('Configure carts",
"sentence case"
],
[
"tep 6 · Configure Carts and Teams",
"tep 6 · Configure carts and teams",
"sentence case"
],
[
":6px\">💾 Schedule &amp; Save",
":6px\">💾 Schedule &amp; save",
"sentence case"
],
[
"op:8px\">Start Event",
"op:8px\">Start event",
"sentence case"
],
[
"10px\">🏆 Event Leaderboard",
"10px\">🏆 Event leaderboard",
"sentence case"
],
[
"Schedule &amp; Save",
"Schedule &amp; save",
"sentence case"
],
[
"Manage Open Round",
"Manage open round",
"sentence case"
],
[
"Event Page",
"Event page",
"sentence case"
],
[
"After Save",
"After save",
"sentence case"
],
[
" on the Event Leaderboard. A pair",
" on the Event leaderboard. A pair",
"sentence case"
],
[
" on the Event Leaderboard. You ca",
" on the Event leaderboard. You ca",
"sentence case"
],
[
" first (Cart Configuration",
" first (Cart configuration",
"sentence case"
],
[
"e:18px\">Game Totals",
"e:18px\">Unit totals",
"sentence case"
],
[
"tle || 'Game Totals",
"tle || 'Unit totals",
"sentence case"
],
[
"ing || 'Game Totals",
"ing || 'Unit totals",
"sentence case"
],
[
"ection('Game Totals",
"ection('Unit totals",
"sentence case"
],
[
"'Tap <b>Game Totals",
"'Tap <b>Unit totals",
"sentence case"
],
[
" on the Event Leaderboard — separ",
" on the Event leaderboard — separ",
"sentence case"
],
[
":8px\">📲 Text Final Standings",
":8px\">📲 Text final standings",
"sentence case"
],
[
"dRows, 'Tournament Summary",
"dRows, 'Tournament summary",
"sentence case"
],
[
"ey award on the Event Leaderboard once ev",
"ey award on the Event leaderboard once ev",
"sentence case"
],
[
"t awards on the Event Leaderboard once ev",
"t awards on the Event leaderboard once ev",
"sentence case"
],
[
" It pays on the Event Leaderboard once ev",
" It pays on the Event leaderboard once ev",
"sentence case"
],
[
" on the Event Leaderboard.</p>' +",
" on the Event leaderboard.</p>' +",
"sentence case"
],
[
" on the Event Leaderboard.</div>'",
" on the Event leaderboard.</div>'",
"sentence case"
],
[
" 0 4px\">Create a League",
" 0 4px\">Create a league",
"sentence case"
],
[
"te()\">+ Create a League",
"te()\">+ Create a league",
"sentence case"
],
[
"list', 'League Standings', 'Fina",
"list', 'League standings', 'Fina",
"sentence case"
],
[
"Week Results",
"Week results",
"sentence case"
],
[
"League Standings",
"League standings",
"sentence case"
],
[
"League Fees",
"League fees",
"sentence case"
],
[
"'\\')\">📲 Text Final Standings",
"'\\')\">📲 Text final standings",
"sentence case"
],
[
"etup ? 'Create League",
"etup ? 'Create league",
"sentence case"
],
[
" 0 8px\">Configure Carts",
" 0 8px\">Configure carts",
"sentence case"
],
[
"dded to Bad Golf Users",
"dded to Bad Golf users",
"sentence case"
],
[
"Create an Event?",
"Create an event?",
"sentence case"
],
[
"ed. Tap Track Shot",
"ed. Tap Track shot",
"sentence case"
],
[
"tent = 'Track Shot",
"tent = 'Track shot",
"sentence case"
],
[
" 0 4px\">Round Rating",
" 0 4px\">Round rating",
"sentence case"
],
[
"rgin:0\">Round Rating",
"rgin:0\">Round rating",
"sentence case"
],
[
"+ ' new Bad Golf Badges",
"+ ' new Bad Golf badges",
"sentence case"
],
[
"d\"><div><span class=\"bdg-title\">Bad Golf Badges</span> <span class=\"sma",
"d\"><div><span class=\"bdg-title\">Bad Golf badges</span> <span class=\"sma",
"sentence case"
],
[
"-title\">Bad Golf Badges</span> ",
"-title\">Bad Golf badges</span> ",
"sentence case"
],
[
"hd\"><h2>Bad Golf Badges",
"hd\"><h2>Bad Golf badges",
"sentence case"
],
[
"-title\">Bad Golf Badges",
"-title\">Bad Golf badges",
"sentence case"
],
[
"💾 Save D",
"Save d",
"style=\"flex:2;display:none\">💾 Save Day</"
],
[
"his day isn't set up yet — Save Day first\"); return; }\n    showTo",
"his day isn't set up yet — Save day first\"); return; }\n    showTo",
"This day isn't set up yet — Save Day fir"
],
[
" — Save D",
" — Save d",
"This day isn't set up yet — Save Day fir"
],
[
" first (⚙️ Configure D",
" first (Configure d",
"course first (⚙️ Configure Day)'"
],
[
"▶ Start W",
"Start w",
"<strong>▶ Start Week</strong>"
],
[
"\">Start W",
"\">Start w",
"lgJs(w.id) + '\\')\">Start Week</button>'"
],
[
"vp-sec\">Award",
"vp-sec\">Unit total",
"'<div class=\"evp-sec\">Awards' + (done"
],
[
"-t2\">+ New tournament</button",
"-t2\">+ New tourney</button",
">+ New tournament</button>"
],
[
"btn\">+ New tournament</button",
"btn\">+ New tourney</button",
">+ New tournament</button>"
],
[
"ew tournament</strong",
"ew tourney</strong",
"tap <strong>+ New tournament</strong>"
],
[
"l\">Tournament",
"l\">Tourney",
"<button id=\"summary-tourney\" class=\"bg-b"
],
[
"🔓 Admin: keep tournament",
"Admin: keep tourney",
"🔓 Admin: keep tournament open &amp; star"
],
[
"\\uD83C\\uDFC6 Tournament",
"Tourney",
"\\uD83C\\uDFC6 Tournament leaderboard</but"
],
[
"&#128203; Copy tournament",
"Copy tourney",
"&#128203; Copy tournament link</button>"
],
[
"ottom:8px\">Tournament setting",
"ottom:8px\">Tourney setting",
"style=\"margin-bottom:8px\">Tournament set"
],
[
"n-top:8px\">Tournament setting",
"n-top:8px\">Tourney setting",
"style=\"margin-top:8px\">Tournament settin"
],
[
"x\">Tournament setting",
"x\">Tourney setting",
"style=\"margin:0 0 12px\">Tournament setti"
],
[
"tom:8px\">📋 Tournament details</button>",
"tom:8px\">Tourney details</button>",
">📋 Tournament details</button>"
],
[
">📋 Tournament details</button>",
">Tourney details</button>",
">📋 Tournament details</button>"
],
[
"vedone\">💾 Save tournament",
"vedone\">Save tourney",
">💾 Save tournament</button>"
],
[
"ve tournament</strong",
"ve tourney</strong",
"<strong>Save tournament</strong>"
],
[
"ve tournament to head",
"ve tourney to head",
"Tap Save tournament to head back, or Sta"
],
[
"r:var(--danger)\">Delete tournament</button>' : '');\n    } e",
"r:var(--danger)\">Delete tourney</button>' : '');\n    } e",
">Delete tournament</button>"
],
[
"danger)\">Delete tournament</button>' : '');",
"danger)\">Delete tourney</button>' : '');",
">Delete tournament</button>"
],
[
">Delete tournament</button>",
">Delete tourney</button>",
">Delete tournament</button>"
],
[
"👤 Assign tournament",
"Assign tourney",
">👤 Assign tournament admins (optional)</"
],
[
"te tournament') : 'Ne",
"te tourney') : 'Ne",
"(S.busy ? 'Creating…' : 'Create tourname"
],
[
"b) + '\">\\u{1F3C6} Tournament",
"b) + '\">Tourney",
"\">\\u{1F3C6} Tournament</button>'"
],
[
": 'Tournament total' ",
": 'Tourney total' ",
"{ key: 'total', label: 'Tournament total"
],
[
"to Tournament total f",
"to Tourney total f",
"switch to Tournament total for the whole"
],
[
"to tournament', cance",
"to tourney', cance",
"okLabel: 'Move to tournament'"
],
[
" a tournament', cance",
" a tourney', cance",
"okLabel: 'Make it a tournament'"
]
]""")
I18N = json.loads(r"""{
"\" style=\"margin-top:10px;white-space:normal;line-height:1.25\">Tourney leaderboard": {
"es": "\" style=\"margin-top:10px;white-space:normal;line-height:1.25\">Tabla del torneo",
"ko": "\" style=\"margin-top:10px;white-space:normal;line-height:1.25\">토너먼트 리더보드",
"ja": "\" style=\"margin-top:10px;white-space:normal;line-height:1.25\">トーナメントリーダーボード",
"zh": "\" style=\"margin-top:10px;white-space:normal;line-height:1.25\">锦标赛排行榜"
},
"\">+ Friend request": {
"es": "\">+ Solicitud de amistad",
"ko": "\">+ 친구 요청",
"ja": "\">+ フレンド申請",
"zh": "\">+ 好友请求"
},
"\">Start event": {
"es": "\">Iniciar evento",
"ko": "\">이벤트 시작",
"ja": "\">イベント開始",
"zh": "\">开始赛事"
},
"\">Tourney": {
"es": "\">Torneo",
"ko": "\">토너먼트",
"ja": "\">トーナメント",
"zh": "\">锦标赛"
},
"\">📲 Text final standings": {
"es": "\">📲 Enviar clasificación final",
"ko": "\">📲 최종 순위 문자 보내기",
"ja": "\">📲 最終順位をメッセージで送る",
"zh": "\">📲 短信发送最终排名"
},
"')\">Start week": {
"es": "')\">Empezar semana",
"ko": "')\">주차 시작",
"ja": "')\">週を開始",
"zh": "')\">开始本周"
},
"')\">🏅 League fees": {
"es": "')\">🏅 Cuotas de la liga",
"ko": "')\">🏅 리그 참가비",
"ja": "')\">🏅 リーグ参加費",
"zh": "')\">🏅 联赛费用"
},
"')\">📲 Text final standings": {
"es": "')\">📲 Enviar clasificación final",
"ko": "')\">📲 최종 순위 문자 보내기",
"ja": "')\">📲 最終順位をメッセージで送る",
"zh": "')\">📲 短信发送最终排名"
},
"(or for each flight, when the field is flighted), settles on the Event leaderboard, and pays only when every group of that day is in. Only players who teed off are charged; a player who leaves mid-round pays his entry but can't win; a player the director leaves out of a pool's list sits it out.": {
"es": "(o por cada flight, cuando el campo está dividido en flights), se cuadra en la tabla de posiciones del evento y solo da cuando todos los grupos de ese día terminan. Solo aportan los jugadores que salieron; quien se va a media ronda da su aporte pero no puede ganar; quien el director deja fuera de la lista de una bolsa no participa.",
"ko": "(필드를 플라이트로 나눈 경우 플라이트별로) 이벤트 리더보드에서 정산되며, 그날 모든 조가 끝나야 지급돼요. 티오프한 플레이어만 참가분을 내요. 라운드 도중 떠난 플레이어는 참가분은 내지만 받을 수 없고, 디렉터가 풀 명단에서 뺀 플레이어는 참가하지 않아요.",
"ja": "（フィールドをフライト分けした場合はフライトごとに）イベントリーダーボードで精算され、その日の全組が終わってから渡されます。ティーオフしたプレーヤーだけが参加分を出します。途中で離れたプレーヤーは参加分を出しますが勝てません。ディレクターがプールのリストから外したプレーヤーは不参加です。",
"zh": "（场地分组别时按每个组别）在赛事排行榜上结算，且只有当天所有组都完成后才给出。只有开球的球员计入参赛额；中途离开的球员仍交参赛额但不能获胜；被赛事主管排除在某奖池名单之外的球员不参加。"
},
"+ Add new player": {
"es": "+ Agregar jugador nuevo",
"ko": "+ 새 플레이어 추가",
"ja": "+ 新しいプレーヤーを追加",
"zh": "+ 添加新球员"
},
"+ Create a league": {
"es": "+ Crear una liga",
"ko": "+ 리그 만들기",
"ja": "+ リーグを作成",
"zh": "+ 创建联赛"
},
"+ Friend request": {
"es": "+ Solicitud de amistad",
"ko": "+ 친구 요청",
"ja": "+ フレンド申請",
"zh": "+ 好友请求"
},
"+ New player": {
"es": "+ Jugador nuevo",
"ko": "+ 새 플레이어",
"ja": "+ 新しいプレーヤー",
"zh": "+ 新球员"
},
"+ New tourney": {
"es": "+ Nuevo torneo",
"ko": "+ 새 토너먼트",
"ja": "+ 新しい大会",
"zh": "+ 新建锦标赛"
},
", not the official GHIN PCC (the USGA calculates that from other golfers' scores, not from weather). You can turn it off in Additional settings. Every round stores both the raw and weather-adjusted differential — and your": {
"es": "de Bad Golf, no el PCC oficial de GHIN (la USGA lo calcula con los scores de otros golfistas, no con el clima). Puedes desactivarlo en Ajustes adicionales. Cada ronda guarda el diferencial sin ajustar y el ajustado por clima — y tu",
"ko": "이며, 공식 GHIN PCC가 아니에요(USGA는 날씨가 아닌 다른 골퍼들의 스코어로 계산해요). 추가 설정에서 끌 수 있어요. 모든 라운드는 원래 디퍼렌셜과 날씨 보정 디퍼렌셜을 모두 저장하고 —",
"ja": "で、公式のGHIN PCCではありません（USGAは天候ではなく他のゴルファーのスコアから計算します）。 追加設定でオフにできます。各ラウンドは元のディファレンシャルと天候補正後の両方を保存し —",
"zh": "，并非官方 GHIN PCC（USGA 根据其他球员的成绩而非天气计算）。可在 其他设置中关闭。每轮都会同时保存原始差异值和天气调整后的差异值 — 而你的"
},
": that player gives the same amount to every other player instead. The score decides, so there is nothing else to tap. Birdie override is off in tournaments, and this replaces Closest to the Pin for the day.": {
"es": ": ese jugador da la misma cantidad de unidades a cada uno de los demás jugadores. El score decide, así que no hay nada más que tocar. Birdie Override está apagado en torneos, y esto reemplaza a Closest to the Pin ese día.",
"ko": ": 그 플레이어가 대신 다른 모든 플레이어에게 같은 유닛을 줘요. 스코어로 결정되니 더 탭할 건 없어요. 토너먼트에서는 Birdie Override가 꺼지고, 그날의 Closest to the Pin을 대신해요.",
"ja": "：そのプレーヤーが代わりに他の全プレーヤーへ同じユニット数を渡します。スコアで決まるので、他にタップするものはありません。トーナメントではBirdie Overrideはオフになり、その日のClosest to the Pinの代わりになります。",
"zh": "：该球员反而要给其他每位球员同样的单位数。由成绩决定，无需再点任何东西。锦标赛中 Birdie Override 关闭，并取代当天的 Closest to the Pin。"
},
"Accuracy trends": {
"es": "Tendencias de precisión",
"ko": "정확도 추이",
"ja": "精度の推移",
"zh": "准确度趋势"
},
"Add new player": {
"es": "Agregar jugador nuevo",
"ko": "새 플레이어 추가",
"ja": "新しいプレーヤーを追加",
"zh": "添加新球员"
},
"Admin documentation": {
"es": "Documentación de admin",
"ko": "관리자 문서",
"ja": "管理者ドキュメント",
"zh": "管理员文档"
},
"Admin: keep tourney open & start a new round": {
"es": "Admin: mantener el torneo abierto y empezar una ronda nueva",
"ko": "관리자: 토너먼트를 열어 둔 채 새 라운드 시작",
"ja": "管理者：トーナメントを開いたまま新しいラウンドを開始",
"zh": "管理员：保持锦标赛开启并开始新一轮"
},
"After Finish, a blank putts box on a scored hole counts as 0; a player who logged no putts can't win it. Settles field-wide on the Event leaderboard. Saves instantly.": {
"es": "Al terminar, una casilla de putts vacía en un hoyo con puntuación cuenta como 0; un jugador que no registró putts no puede ganar. Se cuadra en todo el campo en la tabla de posiciones del evento. Se guarda al instante.",
"ko": "종료 후 스코어가 입력된 홀의 빈 퍼트 칸은 0으로 계산돼요. 퍼트를 하나도 기록하지 않은 플레이어는 우승할 수 없어요. 이벤트 리더보드에서 전체 정산해요. 즉시 저장돼요.",
"ja": "終了後、スコア入力済みホールの空欄パットは0として数えます。パットを記録していないプレーヤーは獲得できません。イベントリーダーボードで全体精算。すぐ保存されます。",
"zh": "完成后，已记分洞的空白推杆栏计为 0；没有记录推杆的球员不能获胜。在赛事排行榜上全场结算。即时保存。"
},
"After save": {
"es": "Al guardar",
"ko": "저장 후",
"ja": "保存後",
"zh": "保存后"
},
"Any number of teams. On every hole a team counts its better ball; the lowest team total over the round takes the whole pool. It pays on the Event leaderboard once every group has finished.": {
"es": "Cualquier número de equipos. En cada hoyo el equipo cuenta su mejor bola; el total de equipo más bajo de la ronda se lleva toda la bolsa. Se paga en la tabla del evento cuando todos los grupos terminan.",
"ko": "팀 수 제한 없음. 매 홀 팀의 더 좋은 볼을 계산하고, 라운드 팀 합계가 가장 낮은 팀이 풀 전체를 가져갑니다. 모든 그룹이 끝나면 이벤트 리더보드에서 정산됩니다.",
"ja": "チーム数は自由。各ホールでチームの良い方のボールを数え、ラウンドのチーム合計が最も低いチームがプール全額を獲得します。全グループ終了後、イベントリーダーボードで精算されます。",
"zh": "队伍数量不限。每洞取队内较好的一球；整轮团队总杆最低的队赢得全部奖池。所有小组完赛后在赛事排行榜结算。"
},
"Assign admins": {
"es": "Asignar administradores",
"ko": "관리자 지정",
"ja": "管理者を割り当て",
"zh": "指定管理员"
},
"Assign scorekeepers": {
"es": "Asignar anotadores",
"ko": "스코어 기록자 지정",
"ja": "スコア記録者を割り当て",
"zh": "指定记分员"
},
"Assign scorekeepers{0}": {
"es": "Asignar anotadores{0}",
"ko": "스코어 기록자 지정{0}",
"ja": "スコア記録者を割り当て{0}",
"zh": "指定记分员{0}"
},
"Assign tourney admins (optional)": {
"es": "Asignar admins del torneo (opcional)",
"ko": "토너먼트 관리자 지정(선택)",
"ja": "トーナメント管理者を割り当て(任意)",
"zh": "指定锦标赛管理员（可选）"
},
"Auto-fill:": {
"es": "Autocompletar:",
"ko": "자동 입력:",
"ja": "自動入力：",
"zh": "自动填写："
},
"Bad Golf badges": {
"es": "Insignias de Bad Golf",
"ko": "Bad Golf 배지",
"ja": "Bad Golf バッジ",
"zh": "Bad Golf 徽章"
},
"Bad Golf badges ·": {
"es": "Insignias de Bad Golf ·",
"ko": "Bad Golf 배지 ·",
"ja": "Bad Golfバッジ ·",
"zh": "Bad Golf 徽章 ·"
},
"Bad Golf badges · {0} of {1} earned": {
"es": "Insignias de Bad Golf · {0} de {1} obtenidas",
"ko": "Bad Golf 배지 · {1}개 중 {0}개 획득",
"ja": "Bad Golfバッジ · {1}個中{0}個獲得",
"zh": "Bad Golf 徽章 · 已获得 {0}/{1}"
},
"Bad Golf users": {
"es": "Usuarios de Bad Golf",
"ko": "Bad Golf 사용자",
"ja": "Bad Golf ユーザー",
"zh": "Bad Golf 用户"
},
"Birdie override (optional):": {
"es": "Birdie Override (opcional):",
"ko": "Birdie Override (선택):",
"ja": "Birdie Override（任意）：",
"zh": "Birdie Override（可选）："
},
"Bracket play": {
"es": "Bracket Play (eliminatoria)",
"ko": "Bracket Play (토너먼트 대진)",
"ja": "Bracket Play（トーナメント戦）",
"zh": "Bracket Play（淘汰赛）"
},
"Broadcast this round to your friends with a tee time. Friends grab the open spots; when every spot fills it closes and moves to your Scheduled rounds.": {
"es": "Comparte esta ronda con tus amigos con hora de salida. Tus amigos toman los lugares libres; cuando se llenan todos, se cierra y pasa a tus Rondas programadas.",
"ko": "티타임과 함께 이 라운드를 친구들에게 알려요. 친구들이 빈자리를 잡고, 모두 차면 마감되어 예정된 라운드로 이동해요.",
"ja": "ティータイム付きでこのラウンドをフレンドに公開します。フレンドが空き枠を取り、全枠が埋まると締め切られて予定済みラウンドに移ります。",
"zh": "带开球时间向好友广播本轮。好友抢占空位；所有名额满后自动关闭并移到你的已安排轮次。"
},
"Build this day’s carts first (Cart configuration), then give each one its hole.": {
"es": "Primero arma los carritos del día (Configuración de carritos) y luego asígnale un hoyo a cada uno.",
"ko": "먼저 이 날의 카트를 만든 뒤(카트 구성) 각 카트에 홀을 정하세요.",
"ja": "まずこの日のカートを作成(カート設定)し、それぞれにホールを割り当ててください。",
"zh": "先建好当天的球车（球车配置），再给每组分配洞。"
},
"Cart configuration": {
"es": "Configuración de carritos",
"ko": "카트 구성",
"ja": "カート構成",
"zh": "球车配置"
},
"Cart configuration{0}": {
"es": "Configuración de carritos{0}",
"ko": "카트 구성{0}",
"ja": "カート構成{0}",
"zh": "球车配置{0}"
},
"Carts and teams": {
"es": "Carritos y equipos",
"ko": "카트와 팀",
"ja": "カートとチーム",
"zh": "球车与队伍"
},
"Completed league rounds": {
"es": "Rondas de liga completadas",
"ko": "완료된 리그 라운드",
"ja": "完了したリーグラウンド",
"zh": "已完成的联赛轮次"
},
"Completed tournament rounds": {
"es": "Rondas de torneo completadas",
"ko": "완료된 토너먼트 라운드",
"ja": "完了した大会ラウンド",
"zh": "已完成的锦标赛轮次"
},
"Configure carts — Day": {
"es": "Configurar carritos — día",
"ko": "카트 설정 — 일차",
"ja": "カートを設定 — 日目",
"zh": "设置球车 — 第"
},
"Configure carts — Day {0}": {
"es": "Configurar carritos — día {0}",
"ko": "카트 설정 — {0}일차",
"ja": "カートを設定 — {0}日目",
"zh": "设置球车 — 第{0}天"
},
"Configure carts — Week": {
"es": "Configurar carritos — Semana",
"ko": "카트 설정 — 주차",
"ja": "カート設定 — 週",
"zh": "设置球车——周"
},
"Configure carts — Week {0}": {
"es": "Configurar carritos — Semana {0}",
"ko": "카트 설정 — {0}주차",
"ja": "カート設定 — 第{0}週",
"zh": "设置球车——第 {0} 周"
},
"Copy tourney link": {
"es": "Copiar enlace del torneo",
"ko": "토너먼트 링크 복사",
"ja": "トーナメントのリンクをコピー",
"zh": "复制锦标赛链接"
},
"Create a league": {
"es": "Crear una liga",
"ko": "리그 만들기",
"ja": "リーグを作成",
"zh": "创建联赛"
},
"Create an event?": {
"es": "¿Crear un evento?",
"ko": "이벤트를 만들까요?",
"ja": "イベントを作成しますか？",
"zh": "创建赛事？"
},
"Create league": {
"es": "Crear liga",
"ko": "리그 만들기",
"ja": "リーグを作成",
"zh": "创建联赛"
},
"Create tourney": {
"es": "Crear torneo",
"ko": "토너먼트 만들기",
"ja": "トーナメントを作成",
"zh": "创建赛事"
},
"Cross-group Nassau — set in the tournament’s Cross bets step. Settles on the Event leaderboard, kept separate from your group games.": {
"es": "Nassau entre grupos: se configura en el paso de juegos cruzados del torneo. Se cuadra en la tabla de posiciones del evento, separado de los juegos de tu grupo.",
"ko": "그룹 간 Nassau — 토너먼트의 크로스 게임 단계에서 설정해요. 이벤트 리더보드에서 정산되며 그룹 게임과는 따로 관리돼요.",
"ja": "グループ横断Nassau — トーナメントのクロスゲームのステップで設定します。イベントリーダーボードで精算され、グループのゲームとは別に管理されます。",
"zh": "跨组 Nassau——在锦标赛的跨组游戏步骤中设置。在赛事排行榜上结算，与你的组内游戏分开。"
},
"Delete tourney": {
"es": "Eliminar torneo",
"ko": "토너먼트 삭제",
"ja": "トーナメントを削除",
"zh": "删除锦标赛"
},
"Event leaderboard": {
"es": "Tabla de posiciones del evento",
"ko": "이벤트 리더보드",
"ja": "イベントリーダーボード",
"zh": "赛事排行榜"
},
"Every cart group plays as ONE team. Teams are ranked by their team score and the prize pool gives by finish position — this is what makes a 24-team scramble settle. It awards on the Event leaderboard once every group has finished.": {
"es": "Cada grupo de carrito juega como UN equipo. Los equipos se clasifican por su score y la bolsa de premios da según la posición final — así se cuadra un Scramble de 24 equipos. Se otorga en la tabla de posiciones del evento cuando todos los grupos terminan.",
"ko": "카트 조마다 하나의 팀으로 플레이해요. 팀 스코어로 순위를 정하고 프라이즈 풀은 최종 순위에 따라 줘요 — 24팀 Scramble도 이렇게 정산돼요. 모든 조가 끝나면 이벤트 리더보드에서 시상돼요.",
"ja": "各カートの組が1チームとしてプレーします。チームスコアで順位を決め、プライズプールは最終順位に応じて渡します — これで24チームのScrambleも精算できます。全組が終了するとイベントのリーダーボードで授与されます。",
"zh": "每个球车组作为一个队比赛。按团队成绩排名，奖励池按最终名次给出 — 这样24队的 Scramble 也能结算。所有组完成后在赛事排行榜上颁发。"
},
"Every day is finished — see the Event leaderboard.": {
"es": "Todos los días terminaron — mira la tabla de posiciones del evento.",
"ko": "모든 일정이 끝났어요 — 이벤트 리더보드를 확인하세요.",
"ja": "全日程が終了しました — イベントのリーダーボードをご覧ください。",
"zh": "所有比赛日已结束 — 查看赛事排行榜。"
},
"Every player in the tournament entry. Settles across ALL groups on the Event leaderboard once everyone finishes. Saves to the event the moment you change it.": {
"es": "Cada jugador con aporte en el torneo. Se cuadra entre TODOS los grupos en la tabla de posiciones del evento cuando todos terminan. Se guarda en el evento en cuanto lo cambias.",
"ko": "토너먼트 참가분을 낸 모든 플레이어. 모두 끝나면 이벤트 리더보드에서 모든 조를 합쳐 정산해요. 변경하는 즉시 이벤트에 저장돼요.",
"ja": "トーナメント参加分を出した全プレーヤー。全員終了後、イベントリーダーボードで全組まとめて精算します。変更するとすぐイベントに保存されます。",
"zh": "锦标赛所有参赛球员。所有人完成后，在赛事排行榜上跨所有组结算。更改后立即保存到赛事。"
},
"Everything is saved. Tap Save tourney to head back, or Start event when it's time to play.": {
"es": "Todo está guardado. Toca Guardar torneo para volver, o Iniciar evento cuando sea hora de jugar.",
"ko": "모두 저장됐어요. 토너먼트 저장을 눌러 돌아가거나, 경기할 때 이벤트 시작을 누르세요.",
"ja": "すべて保存されました。「トーナメントを保存」で戻るか、プレー開始時に「イベント開始」をタップしてください。",
"zh": "已全部保存。点击保存锦标赛返回，或到时间时点击开始赛事。"
},
"Field-wide prize pools across every group — winner takes the prize pool, ties split. They award on the Event leaderboard once every group finishes.": {
"es": "Bolsas de premios para todos los grupos — el ganador se lleva la bolsa, los empates se reparten. Se otorgan en la tabla de posiciones del evento cuando todos los grupos terminan.",
"ko": "모든 조를 아우르는 전체 프라이즈 풀 — 우승자가 가져가고 동점이면 나눠요. 모든 조가 끝나면 이벤트 리더보드에서 시상돼요.",
"ja": "全組を通じたプライズプール — 勝者が獲得し、同点は分配。全組が終了するとイベントのリーダーボードで授与されます。",
"zh": "覆盖所有组的全体奖励池 — 获胜者赢得奖励池，平局平分。所有组完成后在赛事排行榜上颁发。"
},
"Field-wide units prize pools — the WHOLE tournament plays them across every group. They settle on the Event leaderboard.": {
"es": "Bolsas de premios de unidades para todos — TODO el torneo las juega en todos los grupos. Se cuadran en la tabla de posiciones del evento.",
"ko": "전체 참가자 유닛 프라이즈 풀 — 토너먼트 전체가 모든 조에 걸쳐 진행해요. 이벤트 리더보드에서 정산돼요.",
"ja": "全体のユニットプライズプール — トーナメント全体が全組を通じて行います。イベントのリーダーボードで精算されます。",
"zh": "全体单位奖励池 — 整个锦标赛所有组共同参与。在赛事排行榜上结算。"
},
"Find a friend": {
"es": "Buscar un amigo",
"ko": "친구 찾기",
"ja": "フレンドを探す",
"zh": "查找好友"
},
"Friends & foes": {
"es": "Amigos y rivales",
"ko": "친구 & 라이벌",
"ja": "フレンド＆ライバル",
"zh": "好友与对手"
},
"Friends &amp; foes": {
"es": "Amigos y rivales",
"ko": "친구 & 라이벌",
"ja": "フレンド＆ライバル",
"zh": "好友与对手"
},
"GIRs count automatically from tracked putts (score − putts ≤ par − 2), or the GIR chip on the score row. Settles field-wide on the Event leaderboard. Saves instantly.": {
"es": "Los GIR se cuentan automáticamente con los putts registrados (golpes − putts ≤ par − 2) o con el chip GIR en la fila de puntuación. Se cuadra en todo el campo en la tabla de posiciones del evento. Se guarda al instante.",
"ko": "GIR은 기록된 퍼트로 자동 계산되거나(타수 − 퍼트 ≤ 파 − 2), 스코어 행의 GIR 칩으로 표시돼요. 이벤트 리더보드에서 전체 참가자 기준으로 정산해요. 즉시 저장돼요.",
"ja": "GIRは記録したパット数から自動でカウント（打数 − パット ≤ パー − 2）、またはスコア行のGIRチップで記録します。イベントリーダーボードで全体精算。すぐ保存されます。",
"zh": "GIR 会根据记录的推杆自动计算（杆数 − 推杆 ≤ 标准杆 − 2），也可用记分行上的 GIR 标签。在赛事排行榜上全场结算。即时保存。"
},
"Games between players in different groups — Match play, Nassau, Stroke play or Quota. Tick everyone in the bet; three or more means everyone against everyone, each pair its own bet at the same stake. Scored on the holes both players finish and settled on the Event leaderboard. A pair that ends up in the same group plays it as that group’s own game.": {
"es": "Juegos entre jugadores de grupos distintos: Match play, Nassau, Stroke play o Quota. Marca a todos los que juegan; tres o más significa todos contra todos, cada pareja con su propio juego al mismo valor. Se cuenta en los hoyos que ambos terminan y se cuadra en la tabla de posiciones del evento. Una pareja que termina en el mismo grupo lo juega como juego propio de ese grupo.",
"ko": "서로 다른 조 플레이어 간의 게임 — Match play, Nassau, Stroke play 또는 Quota. 참여하는 모두를 선택하세요. 세 명 이상이면 모두가 서로 겨루며, 각 쌍이 같은 유닛 값으로 따로 겨뤄요. 두 플레이어가 모두 마친 홀로 계산하고 이벤트 리더보드에서 정산돼요. 같은 조가 된 쌍은 그 조의 게임으로 진행해요.",
"ja": "別々の組のプレーヤー同士のゲーム — Match play、Nassau、Stroke play、Quota。参加する全員にチェックを入れます。3人以上なら総当たりで、各ペアが同じユニット値で個別に対戦します。両者が終えたホールで採点し、イベントリーダーボードで精算されます。同じ組になったペアはその組のゲームとして行います。",
"zh": "不同组球员之间的游戏——Match play、Nassau、Stroke play 或 Quota。勾选参与的所有人；三人或以上表示人人对人人，每一对以相同单位值各自进行。按双方都完成的洞计分，并在赛事排行榜上结算。最终分到同一组的一对，则作为该组自己的游戏进行。"
},
"Games between you and players in other groups — Match play, Nassau, Stroke play or Quota. Tick who you’re playing; three or more means a bet with each of them (or one group Nassau). Scored on the holes you both finish and settled on the Event leaderboard. You can remove a bet you set until your round is finished.": {
"es": "Juegos entre tú y jugadores de otros grupos: Match play, Nassau, Stroke play o Quota. Marca con quién juegas; tres o más significa un juego con cada uno (o un Nassau de grupo). Se cuenta en los hoyos que ambos terminan y se cuadra en la tabla de posiciones del evento. Puedes quitar un juego que creaste hasta que tu ronda termine.",
"ko": "나와 다른 조 플레이어 간의 게임 — Match play, Nassau, Stroke play 또는 Quota. 겨룰 상대를 선택하세요. 세 명 이상이면 각 상대와 따로 겨뤄요(또는 그룹 Nassau 하나). 둘 다 마친 홀로 계산하고 이벤트 리더보드에서 정산돼요. 내가 만든 게임은 라운드가 끝나기 전까지 삭제할 수 있어요.",
"ja": "自分と他の組のプレーヤーとのゲーム — Match play、Nassau、Stroke play、Quota。対戦相手にチェックを入れます。3人以上ならそれぞれとのゲーム（またはグループNassau1つ）になります。両者が終えたホールで採点し、イベントリーダーボードで精算されます。自分が設定したゲームはラウンド終了まで削除できます。",
"zh": "你与其他组球员之间的游戏——Match play、Nassau、Stroke play 或 Quota。勾选你的对手；三人或以上表示与每个人各一场（或一个小组 Nassau）。按双方都完成的洞计分，并在赛事排行榜上结算。在你的轮次结束前，可以移除你设置的游戏。"
},
"Greens in reg": {
"es": "Greens en regulación",
"ko": "그린 적중 (GIR)",
"ja": "パーオン率",
"zh": "标准杆上果岭"
},
"Group results": {
"es": "Resultados del grupo",
"ko": "조 결과",
"ja": "組の結果",
"zh": "本组结果"
},
"Handicap rounds": {
"es": "Rondas de hándicap",
"ko": "핸디캡 라운드",
"ja": "ハンディキャップのラウンド",
"zh": "差点轮次"
},
"Hero Tax (built-in option):": {
"es": "Hero Tax (opción incluida):",
"ko": "Hero Tax (내장 옵션):",
"ja": "Hero Tax（内蔵オプション）：",
"zh": "Hero Tax（内置选项）："
},
"How you stack up": {
"es": "Cómo te comparas",
"ko": "내 실력 비교",
"ja": "あなたの実力比較",
"zh": "你的水平对比"
},
"Huckle:": {
"es": "Huckle:",
"ko": "Huckle:",
"ja": "Huckle：",
"zh": "Huckle："
},
"League standings": {
"es": "Clasificación de la liga",
"ko": "리그 순위",
"ja": "リーグ順位",
"zh": "联赛排名"
},
"Live & unfinished": {
"es": "En vivo y sin terminar",
"ko": "진행 중 및 미완료",
"ja": "ライブ・未完了",
"zh": "进行中和未完成"
},
"Live holes across America": {
"es": "Hoyos en vivo por todo Estados Unidos",
"ko": "미국 전역의 라이브 홀",
"ja": "全米のライブホール",
"zh": "全美实时球洞"
},
"Loading your Bad Golf badges…": {
"es": "Cargando tus Bad Golf Badges…",
"ko": "Bad Golf Badges 불러오는 중…",
"ja": "Bad Golf Badges を読み込み中…",
"zh": "正在加载你的 Bad Golf Badges…"
},
"Low net across ALL groups wins each hole. Separate from any group’s own skins game. Settles on the Event leaderboard and saves to the event instantly.": {
"es": "El neto más bajo entre TODOS los grupos gana cada hoyo. Separado del juego de skins de cada grupo. Se cuadra en la tabla de posiciones del evento y se guarda en el evento al instante.",
"ko": "모든 조를 통틀어 가장 낮은 네트가 각 홀을 가져가요. 각 조의 스킨 게임과는 별개예요. 이벤트 리더보드에서 정산되고 이벤트에 즉시 저장돼요.",
"ja": "全組を通じた最少ネットが各ホールを獲得します。各組のスキンゲームとは別です。イベントリーダーボードで精算され、イベントに即時保存されます。",
"zh": "所有组中净杆最低者赢得每一洞。与各组自己的 Skins 游戏分开。在赛事排行榜上结算，并立即保存到赛事。"
},
"Lowest team total wins — settles on Tournament results once every group is in.": {
"es": "Gana el total de equipo más bajo — se cuadra en Resultados del torneo cuando todos los grupos terminen.",
"ko": "팀 합계가 가장 낮은 팀이 이겨요 — 모든 조가 끝나면 토너먼트 결과에서 정산돼요.",
"ja": "チーム合計が最も少ないチームの勝ち — 全組が終わるとトーナメント結果で精算されます。",
"zh": "团队合计最低者获胜——所有组完成后在锦标赛结果中结算。"
},
"Make it a tourney": {
"es": "Hacerlo un torneo",
"ko": "토너먼트로 만들기",
"ja": "トーナメントにする",
"zh": "设为锦标赛"
},
"Manage open round": {
"es": "Administrar ronda abierta",
"ko": "오픈 라운드 관리",
"ja": "オープンラウンドを管理",
"zh": "管理开放轮次"
},
"Match play · Nassau · Stroke play · Quota against players in other groups — settled on the Event leaderboard. The games below are this group’s own.": {
"es": "Match play · Nassau · Stroke play · Quota contra jugadores de otros grupos: se cuadra en la tabla de posiciones del evento. Los juegos de abajo son de este grupo.",
"ko": "다른 조 플레이어와의 Match play · Nassau · Stroke play · Quota — 이벤트 리더보드에서 정산돼요. 아래 게임은 이 조만의 게임이에요.",
"ja": "他の組のプレーヤーとの Match play · Nassau · Stroke play · Quota — イベントリーダーボードで精算されます。下のゲームはこの組だけのものです。",
"zh": "与其他组球员进行的 Match play · Nassau · Stroke play · Quota——在赛事排行榜上结算。下面的游戏是本组自己的。"
},
"More › Tourney": {
"es": "Más › Tourney",
"ko": "더보기 › Tourney",
"ja": "その他 › Tourney",
"zh": "更多 › Tourney"
},
"Move to tourney": {
"es": "Pasar a torneo",
"ko": "토너먼트로 옮기기",
"ja": "トーナメントに移行",
"zh": "改为锦标赛"
},
"Mulligans / round": {
"es": "Mulligans / ronda",
"ko": "멀리건 / 라운드",
"ja": "マリガン / ラウンド",
"zh": "Mulligan / 轮"
},
"New round template": {
"es": "Nueva plantilla de ronda",
"ko": "새 라운드 템플릿",
"ja": "新しいラウンドテンプレート",
"zh": "新建轮次模板"
},
"Only the commissioner can delete a tournament (Edit and Delete on its card).": {
"es": "Solo el comisionado puede eliminar un torneo (Editar y Eliminar en su tarjeta).",
"ko": "토너먼트는 커미셔너만 삭제할 수 있어요(카드의 편집, 삭제).",
"ja": "トーナメントを削除できるのはコミッショナーだけです（カードの編集と削除）。",
"zh": "只有联赛管理员可以删除锦标赛（卡片上的编辑和删除）。"
},
"Open rounds": {
"es": "Rondas abiertas",
"ko": "오픈 라운드",
"ja": "オープンラウンド",
"zh": "开放轮次"
},
"Open settings": {
"es": "Abrir Ajustes",
"ko": "설정 열기",
"ja": "設定を開く",
"zh": "打开设置"
},
"Par 3 Greenie is one whole-field game on every par 3. Each group logs its closest ball on the green with the distance (feet and inches, or the Measure button); the shortest across all groups wins the greenie from every other player in the field with par or better. Worse than par is the Hero Tax — that player gives the greenie amount to every other player instead. The score decides it, Birdie override is off, and it replaces Closest to the Pin for that day. It settles on the Event leaderboard once every group is in.": {
"es": "Par 3 Greenie es un solo juego para todo el campo en cada par 3. Cada grupo registra su bola más cercana en el green con la distancia (pies y pulgadas, o el botón Medir); la más corta entre todos los grupos gana el greenie de cada uno de los demás jugadores con par o mejor. Peor que par es el Hero Tax — ese jugador da el valor del greenie a cada uno de los demás jugadores. El score lo decide, Birdie Override está apagado y reemplaza a Closest to the Pin ese día. Se cuadra en la Tabla de posiciones del evento cuando todos los grupos han terminado.",
"ko": "Par 3 Greenie는 모든 파 3에서 전체 필드가 하나의 게임을 하는 거예요. 각 조는 그린 위 가장 가까운 공과 거리(피트와 인치, 또는 측정 버튼)를 기록하고, 전체 조 중 가장 짧은 거리가 파 이하이면 필드의 다른 모든 플레이어에게서 그리니를 받아요. 파보다 나쁘면 Hero Tax — 그 플레이어가 대신 다른 모든 플레이어에게 그리니 값을 줘요. 스코어로 결정되고, Birdie Override는 꺼지며, 그날의 Closest to the Pin을 대신해요. 모든 조가 끝나면 이벤트 리더보드에서 정산돼요.",
"ja": "Par 3 Greenieは、全パー3でフィールド全体がひとつのゲームになります。各組はグリーン上で最もピンに近いボールと距離（フィート・インチ、または測定ボタン）を記録し、全組の中で最短だった人がパー以下ならフィールドの他の全プレーヤーからグリーニーを獲得します。パーより悪いとHero Tax — そのプレーヤーが代わりに他の全プレーヤーへグリーニー分を渡します。スコアで決まり、Birdie Overrideはオフ、その日のClosest to the Pinの代わりになります。全組が終わるとイベントリーダーボードで精算されます。",
"zh": "Par 3 Greenie 是每个3杆洞上的一场全场比赛。每组记录其在果岭上最近旗杆的球和距离（英尺英寸，或用测量按钮）；所有组中最短的那位，若打出标准杆或更好，就从场上其他每位球员处赢得 Greenie。差于标准杆则是 Hero Tax — 该球员反而要给其他每位球员 Greenie 的数量。由成绩决定，Birdie Override 关闭，并取代当天的 Closest to the Pin。所有组完成后在赛事排行榜上结算。"
},
"Personal invites": {
"es": "Invitaciones personales",
"ko": "개별 초대",
"ja": "個別招待",
"zh": "个人邀请"
},
"Post an open round": {
"es": "Publicar una ronda abierta",
"ko": "오픈 라운드 게시",
"ja": "オープンラウンドを投稿",
"zh": "发布开放轮次"
},
"Regular rounds": {
"es": "Rondas normales",
"ko": "일반 라운드",
"ja": "通常のラウンド",
"zh": "常规轮次"
},
"Round rating": {
"es": "Valoración de la ronda",
"ko": "라운드 평가",
"ja": "ラウンド評価",
"zh": "轮次评分"
},
"Round templates": {
"es": "Plantillas de ronda",
"ko": "라운드 템플릿",
"ja": "ラウンドテンプレート",
"zh": "轮次模板"
},
"Rounds your friends posted with open spots. Grab a seat — when every spot fills it closes and moves to Scheduled rounds below.": {
"es": "Rondas que tus amigos publicaron con lugares libres. Toma un lugar — cuando se llenan todos, se cierra y pasa a Rondas programadas abajo.",
"ko": "친구들이 빈자리가 있게 올린 라운드예요. 자리를 잡으세요 — 자리가 다 차면 마감되고 아래 예정된 라운드로 이동해요.",
"ja": "フレンドが空き枠ありで投稿したラウンドです。枠を確保しましょう — 全枠が埋まると締め切られ、下の予定ラウンドに移ります。",
"zh": "好友发布的有空位的轮次。抢个位置 — 所有位置满员后会关闭并移到下方的已安排轮次。"
},
"Sand save %": {
"es": "% de sand saves",
"ko": "샌드 세이브 %",
"ja": "サンドセーブ%",
"zh": "沙坑救球率"
},
"Save day": {
"es": "Guardar día",
"ko": "일정 저장",
"ja": "日程を保存",
"zh": "保存当天"
},
"Save the day first (Schedule & save)": {
"es": "Primero guarda el día (Programar y guardar)",
"ko": "먼저 날을 저장하세요 (일정 및 저장)",
"ja": "先にこの日を保存してください（スケジュールと保存）",
"zh": "请先保存这一天（日程与保存）"
},
"Save tourney": {
"es": "Guardar torneo",
"ko": "토너먼트 저장",
"ja": "トーナメントを保存",
"zh": "保存锦标赛"
},
"Score differential chart": {
"es": "Gráfica de diferenciales",
"ko": "스코어 디퍼런셜 차트",
"ja": "スコアディファレンシャルのグラフ",
"zh": "成绩差值图表"
},
"Scorekeepers log long putts on the score screen; the single longest across the field wins on the Event leaderboard. Saves instantly.": {
"es": "Los anotadores registran putts largos en la pantalla de puntuación; el más largo de todo el campo gana en la tabla de posiciones del evento. Se guarda al instante.",
"ko": "기록 담당자가 스코어 화면에 긴 퍼트를 기록하고, 전체에서 가장 긴 퍼트가 이벤트 리더보드에서 우승해요. 즉시 저장돼요.",
"ja": "スコア係がスコア画面で長いパットを記録し、全体で最長のパットがイベントリーダーボードで勝者になります。すぐ保存されます。",
"zh": "记分员在记分界面记录长推杆；全场最长的一个在赛事排行榜上获胜。即时保存。"
},
"Scoring mix": {
"es": "Mezcla de scores",
"ko": "스코어 분포",
"ja": "スコア内訳",
"zh": "成绩分布"
},
"Set Day {0}’s course first (Configure day)": {
"es": "Primero fija el campo del día {0} (Configurar día)",
"ko": "먼저 {0}일차 코스를 정하세요(일차 설정)",
"ja": "先に{0}日目のコースを設定してください(日を設定)",
"zh": "请先设定第{0}天的球场（设置当天）"
},
"Settles on the Event leaderboard — separate from your group games.": {
"es": "Se cuadra en la tabla de posiciones del evento — aparte de los juegos de tu grupo.",
"ko": "이벤트 리더보드에서 정산돼요 — 조 게임과는 별개예요.",
"ja": "イベントのリーダーボードで精算されます — 組のゲームとは別です。",
"zh": "在赛事排行榜上结算 — 与你的小组游戏分开。"
},
"Shows the Track shot button on the GPS map so you can measure any shot.": {
"es": "Muestra el botón Registrar tiro en el mapa GPS para medir cualquier golpe.",
"ko": "GPS 지도에 샷 추적 버튼을 표시해 어떤 샷이든 거리를 잴 수 있습니다.",
"ja": "GPSマップにショット記録ボタンを表示し、どのショットでも距離を測れます。",
"zh": "在GPS地图上显示记录击球按钮，可测量任何一杆的距离。"
},
"Side games{0}": {
"es": "Juegos paralelos{0}",
"ko": "사이드 게임{0}",
"ja": "サイドゲーム{0}",
"zh": "附加游戏{0}"
},
"Start event": {
"es": "Iniciar evento",
"ko": "이벤트 시작",
"ja": "イベント開始",
"zh": "开始赛事"
},
"Start week": {
"es": "Empezar semana",
"ko": "주차 시작",
"ja": "週を開始",
"zh": "开始本周"
},
"Step 5 · Assign tees": {
"es": "Paso 5 · Asignar salidas",
"ko": "5단계 · 티 지정",
"ja": "ステップ5 · ティーを割り当て",
"zh": "步骤 5 · 分配发球台"
},
"Step 6 · Configure carts and teams": {
"es": "Paso 6 · Configurar carritos y equipos",
"ko": "6단계 · 카트 및 팀 설정",
"ja": "ステップ6 · カートとチームを設定",
"zh": "步骤 6 · 设置球车和队伍"
},
"Strokes | Matches": {
"es": "Golpes | Partidos",
"ko": "타수 | 매치",
"ja": "打数 | マッチ",
"zh": "杆数 | 比赛"
},
"Tap Start event to see what's still needed, or finish the ⚠️ steps above.": {
"es": "Toca Iniciar evento para ver lo que falta, o termina los pasos ⚠️ de arriba.",
"ko": "이벤트 시작을 눌러 남은 항목을 확인하거나, 위의 ⚠️ 단계를 완료하세요.",
"ja": "「イベント開始」をタップして残りの項目を確認するか、上の ⚠️ のステップを完了してください。",
"zh": "点击开始赛事查看还缺什么，或完成上方的 ⚠️ 步骤。"
},
"Tap a step to set it up — finish each to unlock the next.{0} “Start event” lights up when all steps show ✓.": {
"es": "Toca un paso para configurarlo — termina cada uno para desbloquear el siguiente.{0} “Iniciar evento” se activa cuando todos los pasos muestran ✓.",
"ko": "단계를 눌러 설정하세요 — 각 단계를 마치면 다음 단계가 열려요.{0} 모든 단계에 ✓가 뜨면 “이벤트 시작”이 활성화돼요.",
"ja": "ステップをタップして設定します — 完了すると次のステップが開きます。{0} すべてのステップが ✓ になると「イベント開始」が押せます。",
"zh": "点击步骤进行设置 — 完成一步才能解锁下一步。{0} 所有步骤显示 ✓ 后，“开始赛事”才会亮起。"
},
"Tee times{0}": {
"es": "Horas de salida{0}",
"ko": "티타임{0}",
"ja": "ティータイム{0}",
"zh": "开球时间{0}"
},
"Text everyone the link": {
"es": "Enviar el enlace a todos",
"ko": "모두에게 링크 문자 전송",
"ja": "全員にリンクを送信",
"zh": "短信发送链接给所有人"
},
"Text final standings": {
"es": "Enviar clasificación final por mensaje",
"ko": "최종 순위 문자로 공유",
"ja": "最終順位をメッセージ送信",
"zh": "短信发送最终排名"
},
"That read as {0}{1} — a GPS glitch, so the shot wasn’t saved. Tap Track shot and try again.": {
"es": "Eso se leyó como {0}{1}: un fallo del GPS, así que el tiro no se guardó. Toca Registrar tiro e inténtalo de nuevo.",
"ko": "{0}{1}(으)로 읽혔어요 — GPS 오류라서 샷이 저장되지 않았어요. 샷 추적을 누르고 다시 시도하세요.",
"ja": "{0}{1}と読み取られました — GPSの不具合のため、ショットは保存されませんでした。「ショット記録」をタップしてもう一度お試しください。",
"zh": "读数为 {0}{1}——GPS 故障，因此未保存该击球。点击记录击球后重试。"
},
"The bracket is complete - see the Event leaderboard.": {
"es": "El cuadro está completo - consulta la tabla de posiciones del evento.",
"ko": "대진이 모두 끝났어요 - 이벤트 리더보드를 확인하세요.",
"ja": "トーナメント表は完了しました - イベントのリーダーボードをご覧ください。",
"zh": "对阵已全部完成 - 请查看赛事排行榜。"
},
"The greenie normally goes to whoever's closest to the pin. With Birdie override on, if that player doesn't make birdie but someone else birdies": {
"es": "Normalmente el greenie es para el más cercano a la bandera. Con Birdie Override activado, si ese jugador no hace birdie pero otro sí hace birdie",
"ko": "greenie는 보통 핀에 가장 가까운 사람에게 가요. Birdie Override를 켜면, 그 플레이어가 버디를 못 하고 다른 사람이 버디를 하면",
"ja": "greenieは通常ピンに最も近い人のものです。Birdie Overrideがオンなら、その人がバーディーを逃し、別の人がバーディーを取った場合",
"zh": "greenie 通常归最近旗杆者。开启 Birdie Override 后，若该球员没打出小鸟球而其他人打出了小鸟球"
},
"The umbrella:": {
"es": "El Umbrella:",
"ko": "Umbrella:",
"ja": "Umbrella：",
"zh": "Umbrella："
},
"This day isn't set up yet — Save day first": {
"es": "Este día aún no está configurado; primero toca Guardar día",
"ko": "이 날은 아직 설정되지 않았어요 — 먼저 일차 저장을 하세요",
"ja": "この日はまだ設定されていません — 先に「日を保存」してください",
"zh": "这一天还没设置 — 请先点“保存当天”"
},
"This group only · switch to Tourney total for the whole event": {
"es": "Solo este grupo · cambia a Total del torneo para ver todo el evento",
"ko": "이 조만 표시 · 전체 이벤트는 토너먼트 합계로 전환하세요",
"ja": "この組のみ · イベント全体はトーナメント合計に切り替えてください",
"zh": "仅本组 · 切换到锦标赛合计查看整个赛事"
},
"Tick everyone in the bet. Three or more players means everyone against everyone, each pair its own bet at the same stake. Scored on the holes both players finish; it settles on the Event leaderboard.": {
"es": "Marca a todos los que juegan. Tres o más jugadores significa todos contra todos, cada pareja con su propio juego al mismo valor. Se cuenta en los hoyos que ambos terminan; se cuadra en la tabla de posiciones del evento.",
"ko": "게임에 참여하는 모두를 선택하세요. 세 명 이상이면 모두가 서로 겨루며, 각 쌍이 같은 유닛 값으로 따로 겨뤄요. 두 플레이어가 모두 마친 홀로 계산하고 이벤트 리더보드에서 정산돼요.",
"ja": "ゲームに参加する全員にチェックを入れます。3人以上なら総当たりで、各ペアが同じユニット値で個別に対戦します。両者が終えたホールで採点し、イベントリーダーボードで精算されます。",
"zh": "勾选参与游戏的所有人。三人或以上表示人人对人人，每一对以相同单位值各自进行。按双方都完成的洞计分，在赛事排行榜上结算。"
},
"Tournament results": {
"es": "Resultados del torneo",
"ko": "토너먼트 결과",
"ja": "トーナメント結果",
"zh": "锦标赛结果"
},
"Tournament settings": {
"es": "Ajustes del torneo",
"ko": "토너먼트 설정",
"ja": "トーナメント設定",
"zh": "锦标赛设置"
},
"Tournament summary": {
"es": "Resumen del torneo",
"ko": "토너먼트 요약",
"ja": "トーナメント概要",
"zh": "锦标赛总结"
},
"Tourney details": {
"es": "Detalles del torneo",
"ko": "토너먼트 상세",
"ja": "トーナメント詳細",
"zh": "锦标赛详情"
},
"Tourney leaderboard": {
"es": "Tabla del torneo",
"ko": "토너먼트 리더보드",
"ja": "トーナメントリーダーボード",
"zh": "锦标赛排行榜"
},
"Tourney results": {
"es": "Resultados del torneo",
"ko": "토너먼트 결과",
"ja": "トーナメント結果",
"zh": "锦标赛结果"
},
"Tourney settings": {
"es": "Ajustes del torneo",
"ko": "토너먼트 설정",
"ja": "トーナメント設定",
"zh": "锦标赛设置"
},
"Tourney total": {
"es": "Total del torneo",
"ko": "토너먼트 합계",
"ja": "トーナメント合計",
"zh": "锦标赛合计"
},
"Track shot": {
"es": "Registrar tiro",
"ko": "샷 추적",
"ja": "ショット記録",
"zh": "记录击球"
},
"Track shot button": {
"es": "Botón Registrar tiro",
"ko": "샷 추적 버튼",
"ja": "ショット記録ボタン",
"zh": "记录击球按钮"
},
"Track shot off": {
"es": "Registrar tiro desactivado",
"ko": "샷 추적 꺼짐",
"ja": "ショット記録オフ",
"zh": "记录击球已关闭"
},
"Track shot on": {
"es": "Registrar tiro activado",
"ko": "샷 추적 켜짐",
"ja": "ショット記録オン",
"zh": "记录击球已开启"
},
"Unit totals{0}": {
"es": "Totales de unidades{0}",
"ko": "유닛 합계{0}",
"ja": "ユニット合計{0}",
"zh": "单位合计{0}"
},
"Units per other player for the greenie, Hero Tax on/off and its amount, Greenie always pays, Birdie override on/off.": {
"es": "Unidades por cada otro jugador para el greenie, Hero Tax sí/no y su valor, Greenie siempre da, Birdie override sí/no.",
"ko": "greenie의 다른 플레이어당 유닛, Hero Tax 켜기/끄기와 값, Greenie 항상 지급, Birdie override 켜기/끄기.",
"ja": "greenieの他プレーヤーあたりユニット、Hero Tax オン/オフとその値、Greenieは常に有効、Birdie override オン/オフ。",
"zh": "greenie 每位其他球员单位数、Hero Tax 开/关及其数值、Greenie 始终生效、Birdie override 开/关。"
},
"User documentation": {
"es": "Documentación de usuario",
"ko": "사용자 문서",
"ja": "ユーザードキュメント",
"zh": "用户文档"
},
"Week results": {
"es": "Resultados de la semana",
"ko": "주간 결과",
"ja": "今週の結果",
"zh": "本周结果"
},
"added to Bad Golf users ✓": {
"es": "agregado a Usuarios de Bad Golf ✓",
"ko": "님이 Bad Golf 사용자에 추가됨 ✓",
"ja": "をBad Golfユーザーに追加しました ✓",
"zh": "已添加到 Bad Golf 用户 ✓"
},
"and each cart is one team playing the whole field on the Event leaderboard.": {
"es": "y cada carrito es un equipo que juega contra todo el campo en la tabla de posiciones del evento.",
"ko": "각 카트가 한 팀이 되어 이벤트 리더보드에서 전체 필드와 겨뤄요.",
"ja": "各カートが1チームとなり、イベントリーダーボードで全フィールドと競います。",
"zh": "每辆球车为一队，在赛事排行榜上与全场竞争。"
},
"and tap the hole (e.g. #17) — it settles field-wide automatically. 💪 Long Drive: also in Games; the commissioner picks the winner on the Event leaderboard.": {
"es": "y toca el hoyo (p. ej., #17) — se cuadra automáticamente para todos. 💪 Long Drive: también en Games; el comisionado elige al ganador en la tabla de posiciones del evento.",
"ko": "에서 CTP를 켜고 홀(예: #17)을 탭하세요 — 전체 참가자 기준으로 자동 정산돼요. 💪 Long Drive: 역시 Games에 있어요. 커미셔너가 이벤트 리더보드에서 우승자를 골라요.",
"ja": "でCTPをオンにしてホール (例: #17) をタップ — 全体で自動的に精算されます。💪 Long Drive: これもGamesにあります。コミッショナーがイベントのリーダーボードで勝者を選びます。",
"zh": "中开启 CTP 并点按洞号（如 #17）— 将自动按全体结算。💪 Long Drive：同样在 Games 中；由联赛管理员在赛事排行榜上选定获胜者。"
},
"blind press": {
"es": "press a ciegas",
"ko": "블라인드 프레스",
"ja": "ブラインドプレス",
"zh": "盲加注"
},
"each cart is a team playing the whole field, ranked on the Event leaderboard. Everyone puts in the amount set; the winning cart splits it, and a tie for first is a push.": {
"es": "cada carrito es un equipo que juega contra todo el campo, clasificado en la tabla de posiciones del evento. Todos ponen la cantidad fijada; el carrito ganador se la reparte, y un empate en el primer lugar es tablas.",
"ko": "각 카트가 전체 참가자와 겨루는 팀이 되고, 이벤트 리더보드에서 순위가 매겨져요. 모두 정해진 만큼 내고, 우승 카트가 나눠 가져요. 1위 동점이면 무승부예요.",
"ja": "各カートが全体と競うチームになり、イベントリーダーボードで順位付けされます。全員が設定額を出し、優勝カートで分けます。1位が同点なら引き分け。",
"zh": "每辆球车是一支与全场竞争的队伍，在赛事排行榜上排名。每人投入设定数额；获胜球车平分，并列第一则不计。"
},
"of the same day, settled on the Event leaderboard (separate from your group games). Set them on the tournament's Cross bets step, or from your own round with": {
"es": "del mismo día, cuadrados en la tabla de posiciones del evento (aparte de los juegos de tu grupo). Configúralos en el paso de juegos cruzados del torneo, o desde tu propia ronda con",
"ko": "같은 날의, 이벤트 리더보드에서 정산돼요(조 게임과는 별개). 토너먼트의 크로스 게임 단계에서 설정하거나, 내 라운드에서 다음으로 설정하세요:",
"ja": "同じ日の、イベントリーダーボードで精算されます（組のゲームとは別）。トーナメントのクロスゲームのステップ、または自分のラウンドから次で設定します:",
"zh": "同一天的，在赛事排行榜上结算（与你的组内游戏分开）。在锦标赛的跨组游戏步骤中设置，或在你自己的轮次中通过"
},
"qualifying holes show a Closest to the Pin row — tap the winner, punch in the feet + inches. The Board lists every CTP hole with the winner, distance, and prize pool (and flags holes nobody's logged yet).": {
"es": "los hoyos que califican muestran una fila Closest to the Pin — toca al ganador e ingresa pies + pulgadas. El Board muestra cada hoyo CTP con el ganador, la distancia y la bolsa de premios (y marca los hoyos que nadie ha registrado aún).",
"ko": "대상 홀에는 Closest to the Pin 줄이 나와요 — 승자를 탭하고 피트 + 인치를 입력하세요. Board에 모든 CTP 홀의 승자, 거리, 프라이즈 풀이 표시되고, 아직 기록 안 된 홀도 표시돼요.",
"ja": "対象ホールには Closest to the Pin行が表示されます — 勝者をタップしてフィート＋インチを入力。Boardに各CTPホールの勝者・距離・プライズプールが並び、未記録のホールも示されます。",
"zh": "适用洞会显示 Closest to the Pin 行 — 点按赢家，输入英尺 + 英寸。Board 列出每个 CTP 洞的赢家、距离和奖励池（并标出尚无人记录的洞）。"
},
"{0} added to Bad Golf users ✓{1}": {
"es": "{0} agregado a Usuarios de Bad Golf ✓{1}",
"ko": "{0}님이 Bad Golf 사용자에 추가됨 ✓{1}",
"ja": "{0}をBad Golfユーザーに追加しました ✓{1}",
"zh": "{0} 已添加到 Bad Golf 用户 ✓{1}"
},
"{0} new Bad Golf badges: {1}{2}": {
"es": "{0} insignias nuevas de Bad Golf: {1}{2}",
"ko": "새 Bad Golf 배지 {0}개: {1}{2}",
"ja": "新しいBad Golfバッジ{0}個: {1}{2}",
"zh": "{0} 个新的 Bad Golf 徽章:{1}{2}"
},
"— a GPS glitch, so the shot wasn’t saved. Tap Track shot and try again.": {
"es": "— un fallo del GPS, así que el tiro no se guardó. Toca Registrar tiro e inténtalo de nuevo.",
"ko": "— GPS 오류라서 샷이 저장되지 않았어요. 샷 추적을 누르고 다시 시도하세요.",
"ja": "— GPSの不具合のため、ショットは保存されませんでした。「ショット記録」をタップしてもう一度お試しください。",
"zh": "——GPS 故障，因此未保存该击球。点击记录击球后重试。"
},
"— best 1 or 2 net balls per hole, ranked on the Event leaderboard. A straight team game: everyone puts in the amount above, the winning cart splits it; a tie for first is a push. Drives are tapped on each cart's score screen.": {
"es": "— las 1 o 2 mejores bolas netas por hoyo, clasificadas en la tabla del evento. Un valor directo: todos ponen la cantidad de arriba y el carrito ganador se la reparte; un empate en primer lugar no cambia nada. Los drives se marcan en la pantalla de puntaje de cada carrito.",
"ko": "— 홀마다 네트 베스트 볼 1~2개로 이벤트 리더보드 순위를 매겨요. 단순 참가분 방식: 모두 위 금액만큼 참가분을 내고 1위 카트가 나눠 가져요. 1위 동점이면 변동 없음. 드라이브는 각 카트의 스코어 화면에서 탭해요.",
"ja": "— ホールごとにネットのベスト1〜2球で、イベントのリーダーボードに順位付け。シンプルな参加分方式:全員が上の値を出し、勝ったカートで分けます。1位が同点なら変動なし。ドライブは各カートのスコア画面でタップします。",
"zh": "— 每洞最好的 1 或 2 个净杆球,在活动排行榜上排名。固定参赛额:每人投入上方数额,获胜球车平分;并列第一则不变。开球在各球车的记分页面点选。"
},
"’s course first (Configure day)": {
"es": " primero (Configurar día)",
"ko": "코스를 먼저 정하세요(일차 설정)",
"ja": "のコースを先に設定してください(日を設定)",
"zh": "的球场（设置当天）"
},
"“Start event” lights up when all steps show ✓.": {
"es": "“Iniciar evento” se activa cuando todos los pasos muestran ✓.",
"ko": "모든 단계에 ✓가 뜨면 “이벤트 시작”이 활성화돼요.",
"ja": "すべてのステップが ✓ になると「イベント開始」が押せます。",
"zh": "所有步骤显示 ✓ 后，“开始赛事”才会亮起。"
},
"⚙ Manage open round": {
"es": "⚙ Administrar ronda abierta",
"ko": "⚙ 오픈 라운드 관리",
"ja": "⚙ オープンラウンドを管理",
"zh": "⚙ 管理开放轮次"
},
"⚡ Settles on the Event leaderboard — separate from your group games.": {
"es": "⚡ Se cuadra en la tabla de posiciones del evento — aparte de los juegos de tu grupo.",
"ko": "⚡ 이벤트 리더보드에서 정산돼요 — 조 게임과는 별개예요.",
"ja": "⚡ イベントのリーダーボードで精算されます — 組のゲームとは別です。",
"zh": "⚡ 在赛事排行榜上结算 — 与你的小组游戏分开。"
},
"🏅 League fees": {
"es": "🏅 Aportes de la liga",
"ko": "🏅 리그 참가분",
"ja": "🏅 リーグ参加分",
"zh": "🏅 联赛参赛额"
},
"🏆 Event leaderboard": {
"es": "🏆 Tabla del evento",
"ko": "🏆 이벤트 리더보드",
"ja": "🏆 イベントのリーダーボード",
"zh": "🏆 赛事排行榜"
},
"🏆 Event leaderboard — everyone, scorecards & side games": {
"es": "🏆 Tabla del evento — todos, tarjetas y juegos secundarios",
"ko": "🏆 이벤트 리더보드 — 전체, 스코어카드 및 사이드 게임",
"ja": "🏆 イベントのリーダーボード — 全員、スコアカード、サイドゲーム",
"zh": "🏆 赛事排行榜 — 所有人、记分卡和附加游戏"
},
"🐦 Birdie override — closest-to-pin didn't birdie. A birdie ON the green can steal it — tap who takes the greenie (chip-ins don't steal). Leave it untapped and the greenie stays put.": {
"es": "🐦 Birdie Override — el más cerca del hoyo no hizo birdie. Un birdie EN el green puede robarlo — toca quién se lleva el Greenie (los chip-ins no roban). Si no tocas a nadie, el Greenie se queda donde está.",
"ko": "🐦 Birdie Override — 니어핀 플레이어가 버디를 못 했어요. 그린 위에서 한 버디는 Greenie를 가져갈 수 있어요 — Greenie를 가져갈 사람을 탭해요 (칩인은 못 가져가요). 탭하지 않으면 Greenie는 그대로예요.",
"ja": "🐦 Birdie Override — ニアピンの人はバーディーではありません。グリーン上からのバーディーはGreenieを奪えます — Greenieを取る人をタップしてください（チップインは奪えません）。タップしなければGreenieはそのままです。",
"zh": "🐦 Birdie Override — 最近洞杯者没打出小鸟球。在果岭上打出的小鸟球可以抢走 Greenie — 点按获得 Greenie 的人（切杆进洞不能抢）。不点按则 Greenie 保持不变。"
},
"👥 Bad Golf users": {
"es": "👥 Usuarios de Bad Golf",
"ko": "👥 Bad Golf 사용자",
"ja": "👥 Bad Golf ユーザー",
"zh": "👥 Bad Golf 用户"
},
"👥 Configure players": {
"es": "👥 Configurar jugadores",
"ko": "👥 플레이어 설정",
"ja": "👥 プレーヤー設定",
"zh": "👥 设置球员"
},
"👥 Select a player": {
"es": "👥 Elegir un jugador",
"ko": "👥 플레이어 선택",
"ja": "👥 プレーヤーを選択",
"zh": "👥 选择球员"
},
"💾 Schedule & save": {
"es": "💾 Programar y guardar",
"ko": "💾 일정 등록 및 저장",
"ja": "💾 予定を組んで保存",
"zh": "💾 安排并保存"
},
"💾 Schedule &amp; save": {
"es": "💾 Programar y guardar",
"ko": "💾 일정 등록 및 저장",
"ja": "💾 予定を組んで保存",
"zh": "💾 安排并保存"
},
"📣 Post open round": {
"es": "📣 Publicar ronda abierta",
"ko": "📣 오픈 라운드 게시",
"ja": "📣 オープンラウンドを投稿",
"zh": "📣 发布开放轮次"
},
"📲 Text final standings": {
"es": "📲 Enviar clasificación final por mensaje",
"ko": "📲 최종 순위 문자로 공유",
"ja": "📲 最終順位をメッセージ送信",
"zh": "📲 短信发送最终排名"
},
"🛺 Configure carts and teams": {
"es": "🛺 Configurar carritos y equipos",
"ko": "🛺 카트 및 팀 설정",
"ja": "🛺 カートとチームを設定",
"zh": "🛺 设置球车和队伍"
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
