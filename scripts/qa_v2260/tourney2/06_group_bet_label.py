#!/usr/bin/env python3
# v2260 QA (tourney2) 06 -- Tyler decision 4: on the WHOLE-TOURNAMENT breakdown a cart's own side game is tagged
# "(group bet)" instead of "(your group)" -- "Skins (your group)" under a player from another cart read as if it were
# the viewer's group. This is the one place the tag is not the viewer's own group: the event's combined payout columns
# (Event Leaderboard / Board "Tournament total" / Round complete / texted standings all read these labels).
#  Left as "(your group)" on purpose, because there it IS the group whose card is open:
#     * the Board's "Group total" breakdown and its game cards (computeAllGameMoney's grp: rows, the bg-grp-tag chips)
#     * the help page sentence about those Board cards.
#  Label only -- the money under the column is the same object as before.
#  Translations: the dictionaries get "{0} (group bet)" / "(group bet)" (no betting words, per the glossary):
#       python3 06_group_bet_label.py golf-app.html www/index.html \
#               scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \
#               www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
import sys, json, os, re
EDITS = [
(".map(b => ({ key: b.key, label: b.label + ' (your group)', money: b.money }));",
 ".map(b => ({ key: b.key, label: b.label + ' (group bet)', money: b.money }));   // v2260 QA (Tyler decision 4): on the whole-tournament breakdown it is not always the viewer's group", 'tournament breakdown label'),
]
I18N = {
 '{0} (group bet)': {'es': '{0} (juego de grupo)', 'ko': '{0} (조 게임)', 'ja': '{0}（組のゲーム）', 'zh': '{0}（组内游戏）'},
 '(group bet)': {'es': '(juego de grupo)', 'ko': '(조 게임)', 'ja': '（組のゲーム）', 'zh': '（组内游戏）'},
}
TAG = '06_group_bet_label'

def patch_i18n(path):
    raw = open(path, encoding='utf-8').read(); d = json.loads(raw)
    if os.path.basename(path) == 'overrides.json':            # the translators' source: {English: {es, ko, ja, zh}}
        for k, v in I18N.items(): d.setdefault(k, {}).update(v)
        out = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    else:                                                     # a built dictionary: {lang, n, x: {exact}, p: [[pattern, text]]}
        L = d.get('lang'); assert L in ('es', 'ko', 'ja', 'zh') and 'x' in d and 'p' in d, '%s: %s is not an app dictionary' % (TAG, path)
        for k, v in I18N.items():
            if '{0}' in k:
                hit = [a for a in d['p'] if a[0] == k]
                if hit: hit[0][1] = v[L]
                else: d['p'].append([k, v[L]])
            else: d['x'][k] = v[L]
        d['p'].sort(key=lambda a: -len(re.sub(r'\{\d+\}', '', a[0])))   # same order build_i18n.py writes (stable sort)
        d['n'] = len(d['x']) + len(d['p'])
        out = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(path, 'w', encoding='utf-8', newline='\n').write(out)
    print('OK %s (i18n)' % TAG, path)

for path in sys.argv[1:]:
    if path.endswith('.json'): patch_i18n(path); continue
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, '%s: %s: %s expected 1 match, got %d' % (TAG, path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('OK %s' % TAG, path)
