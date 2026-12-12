#!/usr/bin/env python3
# v2260 QA (tourney2) 04 -- Tyler decision 1: every "Start tournament" button reads "Start tourney".
#  * Tournaments-tab card, the edit hub and the setup page's green button now say "Start tourney" (the Home details card
#    already did). The setup button also loses its trophy emoji (no emoji on buttons).
#  * The stale "shows on (money bag) Awards" wording in the setup wizard's prize-pool step and on the help page now says
#    "Unit totals" -- the section's name since v2182.
#  * "Start group" is untouched.
#  * Translations: the app's dictionaries are keyed on the English text, so the new wording gets its own keys (the old
#    keys stay, nothing is dropped). This script also patches the dictionaries when they are passed:
#       python3 04_start_tourney_wording.py golf-app.html www/index.html \
#               scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \
#               www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#    overrides.json is the source scripts/i18n/build_i18n.py rebuilds the dictionaries from; patching both keeps a later
#    rebuild byte-identical to what this script wrote.
import sys, json, os, re
EDITS = [
("rgba(31,138,59,0.32)\">\U0001F3C6 Start tournament</button>",
 "rgba(31,138,59,0.32)\">Start tourney</button>", 'setup page button'),
("t2-row-start\" data-id=\"' + t.id + '\" style=\"margin-top:8px\">Start tournament</button>'",
 "t2-row-start\" data-id=\"' + t.id + '\" style=\"margin-top:8px\">Start tourney</button>'", 'tournaments-tab card'),
("' aria-disabled=\"true\"' : '') + '>Start tournament</button>'",
 "' aria-disabled=\"true\"' : '') + '>Start tourney</button>'", 'edit hub'),
("and shows on \U0001F4B0 Awards as its own <strong>Tournament prize pool</strong> column.",
 "and shows on Unit totals as its own <strong>Tournament prize pool</strong> column.", 'wizard prize pool step'),
("<strong>\U0001F4B0 Awards</strong> on the leaderboard shows what every pool gave",
 "<strong>Unit totals</strong> on the leaderboard shows what every pool gave", 'help page'),
]
_W = 'Everyone on a team puts in; the winning side takes the whole prize pool, split evenly between its players. It settles once every group is in, and shows on Unit totals as its own'
I18N = {
 'Start tourney': {'es': 'Empezar torneo', 'ko': '토너먼트 시작', 'ja': 'トーナメント開始', 'zh': '开始锦标赛'},
 '" style="margin-top:8px">Start tourney': {'es': '" style="margin-top:8px">Empezar torneo', 'ko': '" style="margin-top:8px">토너먼트 시작', 'ja': '" style="margin-top:8px">トーナメント開始', 'zh': '" style="margin-top:8px">开始锦标赛'},
 'Unit totals': {'es': 'Totales de unidades', 'ko': '유닛 합계', 'ja': 'ユニット合計', 'zh': '单位合计'},
 _W: {'es': 'Cada jugador de un equipo aporta; el lado ganador se lleva toda la bolsa de premios, repartida por igual entre sus jugadores. Se cuadra cuando todos los grupos terminan y aparece en Totales de unidades como su propia',
      'ko': '팀원 모두 참가분을 내고, 이긴 팀이 프라이즈 풀 전체를 가져가 팀원끼리 똑같이 나눠요. 모든 조가 끝나면 정산되고 유닛 합계에 별도',
      'ja': 'チーム全員が参加分を出し、勝ったチームがプライズプールを全部受け取ってメンバーで均等に分けます。全組が終わると精算され、ユニット合計に専用の',
      'zh': '每队成员都交参赛额；获胜一方拿走整个奖励池，由队员平分。所有组都完成后结算，并在单位合计中单独显示为一'},
}
TAG = '04_start_tourney_wording'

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
