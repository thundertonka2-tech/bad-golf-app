#!/usr/bin/env python3
"""v2446 (rules) -- patch 03: "Max of 1 stroke per hole" says that Quota keeps the full handicap.

Tyler, 12/28: Quota keeps the full handicap (a 30 still needs 6 points); say so in setup. No rule changes. One short help line
under the switch, in both places it is set: round setup, and the tourney / league handicap box.
New wording: "Quota and Team Quota still use the full handicap." (es / ko / ja / zh added to scripts/i18n/source_app.json).
Usage: python3 scripts/patch_v2446_rules_03_max1_stroke_quota_help_line.py   (from the repo root; then scripts/i18n/build_i18n.py)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2446_rules_i18n
HELP = 'Quota and Team Quota still use the full handicap.'
EDITS = [
 ('            <input type="checkbox" id="hcp-max-one-stroke" class="bg-ck" style="width:auto;margin:0">\n'
  '            <span style="font-size:13px">Max of 1 stroke per hole</span>',
  '            <input type="checkbox" id="hcp-max-one-stroke" class="bg-ck" style="width:auto;margin:2px 0 0;flex:0 0 auto;align-self:flex-start">\n'
  '            <span style="font-size:13px;min-width:0">Max of 1 stroke per hole<span class="help-text bg-max1-help" style="display:block;margin:2px 0 0">' + HELP + '</span></span><!-- v2446 -->',
  'round setup'),
 ("        '<input type=\"checkbox\" id=\"' + px + '-max1\" class=\"bg-ck\" style=\"width:auto;margin:0\"' + (r.maxOneStroke ? ' checked' : '') + '>' +\n"
  "        '<span style=\"font-size:13px\">Max of 1 stroke per hole</span></label>' +",
  "        '<input type=\"checkbox\" id=\"' + px + '-max1\" class=\"bg-ck\" style=\"width:auto;margin:2px 0 0;flex:0 0 auto;align-self:flex-start\"' + (r.maxOneStroke ? ' checked' : '') + '>' +\n"
  "        '<span style=\"font-size:13px;min-width:0\">Max of 1 stroke per hole<span class=\"help-text bg-max1-help\" style=\"display:block;margin:2px 0 0\">" + HELP + "</span></span></label>' +   /* v2446: Quota keeps the full handicap (Tyler 12/28) */",
  'tourney / league handicap box'),
]
MARK = 'bg-max1-help'
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
v2446_rules_i18n.add({HELP: {
    'es': 'Cuota y Cuota por equipos siguen usando el h\u00e1ndicap completo.',
    'ko': '\ucffc\ud130\uc640 \ud300 \ucffc\ud130\ub294 \uc804\uccb4 \ud578\ub514\ucea1\uc744 \uadf8\ub300\ub85c \uc0ac\uc6a9\ud574\uc694.',
    'ja': '\u30af\u30aa\u30fc\u30bf\u3068\u30c1\u30fc\u30e0\u30af\u30aa\u30fc\u30bf\u306f\u30cf\u30f3\u30c7\u30a3\u30ad\u30e3\u30c3\u30d7\u5168\u4f53\u3092\u305d\u306e\u307e\u307e\u4f7f\u3044\u307e\u3059\u3002',
    'zh': '\u914d\u989d\u8d5b\u548c\u56e2\u961f\u914d\u989d\u8d5b\u4ecd\u6309\u5b8c\u6574\u5dee\u70b9\u8ba1\u7b97\u3002'}})
