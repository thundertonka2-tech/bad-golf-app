#!/usr/bin/env python3
"""v2489 wording in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
S.setdefault('Scores already entered stay as they are.', {'es': 'Los puntajes ya anotados se quedan como están.', 'ko': '이미 입력한 스코어는 그대로 유지됩니다.', 'ja': '入力済みのスコアはそのままです。', 'zh': '已输入的成绩保持不变。'})
L = ('es', 'ko', 'ja', 'zh'); D = ['¿Sabías que...?', '알고 계셨나요?', 'ご存じですか?', '你知道吗?']
T = {
 'You can change how the map looks': ['Puedes cambiar cómo se ve el mapa', '지도 모양을 바꿀 수 있어요', '地図の見た目を変えられます', '你可以更改地图的样式'],
 'A game doesn’t have to include everyone': ['Un juego no tiene que incluir a todos', '게임에 모두가 참여하지 않아도 돼요', '全員が参加しなくてもゲームはできます', '游戏不必所有人都参加'],
 'You can see how the green slopes': ['Puedes ver la pendiente del green', '그린 경사를 볼 수 있어요', 'グリーンの傾斜を見られます', '你可以查看果岭坡度'],
 'You can plan the whole golf trip here': ['Puedes planear todo el viaje de golf aquí', '골프 여행 전체를 여기서 계획할 수 있어요', 'ゴルフ旅行をここで丸ごと計画できます', '你可以在这里规划整个高尔夫之旅'],
 'You can call a Huckle in a Nassau': ['Puedes pedir un Huckle en un Nassau', '나쏘에서 허클을 부를 수 있어요', 'ナッソーでハックルをコールできます', '你可以在 Nassau 中叫 Huckle'],
 'We adjust your handicap for the tees': ['Ajustamos tu hándicap según los tees', '티에 맞춰 핸디캡을 조정해 드려요', 'ティーに合わせてハンデを調整します', '我们会按发球台调整你的差点'],
 'You can set the wind yourself': ['Puedes ajustar el viento tú mismo', '바람을 직접 설정할 수 있어요', '風を自分で設定できます', '你可以自己设置风'],
 'Your tourney can run more than one day': ['Tu torneo puede durar más de un día', '대회를 여러 날 진행할 수 있어요', '大会は複数日で開催できます', '你的比赛可以持续多天'],
 'Your scorecard can show quota points': ['Tu tarjeta puede mostrar los puntos de Quota', '스코어카드에서 쿼터 포인트를 볼 수 있어요', 'スコアカードにクォータポイントを表示できます', '记分卡可以显示 Quota 积分'],
 'You can fix a hole’s par or handicap': ['Puedes corregir el par o el hándicap de un hoyo', '홀의 파나 핸디캡을 고칠 수 있어요', 'ホールのパーやハンデを直せます', '你可以修正某洞的标准杆或差点'],
 'You can set up a team tourney': ['Puedes organizar un torneo por equipos', '팀 대회를 만들 수 있어요', 'チーム戦の大会を作れます', '你可以创建团队比赛'],
 'You can set a max score per hole': ['Puedes poner un máximo por hoyo', '홀당 최대 타수를 정할 수 있어요', '1ホールの最大スコアを決められます', '你可以设置每洞最高杆数'],
}
for k, v in T.items():
    S.setdefault(k, dict(zip(L, v))); S.setdefault('Did you know? ' + k, {l: D[i] + ' ' + v[i] for i, l in enumerate(L)})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
