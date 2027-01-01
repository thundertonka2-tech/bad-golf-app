#!/usr/bin/env python3
"""v2488: names of six more Did you know? videos in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8')); L = ('es', 'ko', 'ja', 'zh')
D = ['¿Sabías que...?', '알고 계셨나요?', 'ご存じですか?', '你知道吗?']
T = {
 'Your greens in regulation, tracked for you': ['Tus greens en regulación, registrados por ti', '그린 적중을 자동으로 기록해 드려요', 'パーオンを自動で記録します', '自动记录你的标准杆上果岭'],
 'There’s more than one way to play Banker': ['Hay más de una forma de jugar Banker', '뱅커는 여러 방식으로 즐길 수 있어요', 'バンカーの遊び方はひとつではありません', 'Banker 不止一种玩法'],
 'You can turn off strokes on par 3s': ['Puedes quitar los golpes en los par 3', '파 3에서 핸디캡 스트로크를 끌 수 있어요', 'パー3のハンデストロークをオフにできます', '你可以关闭三杆洞的让杆'],
 'Skins can have its own handicap percentage': ['Skins puede tener su propio porcentaje de hándicap', '스킨스에만 핸디캡 비율을 따로 정할 수 있어요', 'スキンズだけ別のハンデ率にできます', 'Skins 可以有自己的差点百分比'],
 'You can cap it at 1 stroke a hole': ['Puedes limitarlo a 1 golpe por hoyo', '홀당 1타로 제한할 수 있어요', '1ホール1打までに制限できます', '你可以限制每洞最多让 1 杆'],
 'Your tourney can have a max score per hole': ['Tu torneo puede tener un máximo por hoyo', '대회에서 홀당 최대 타수를 정할 수 있어요', '大会で1ホールの最大スコアを決められます', '你的比赛可以设置每洞最高杆数'],
}
for k, v in T.items():
    S.setdefault(k, dict(zip(L, v))); S.setdefault('Did you know? ' + k, {l: D[i] + ' ' + v[i] for i, l in enumerate(L)})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
