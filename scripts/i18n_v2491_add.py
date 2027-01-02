#!/usr/bin/env python3
"""v2491 wording in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
L = ('es', 'ko', 'ja', 'zh'); D = ['¿Sabías que...?', '알고 계셨나요?', 'ご存じですか?', '你知道吗?']
T = {
 'You can take a player out of the round': ['Puedes sacar a un jugador de la ronda', '라운드에서 플레이어를 뺄 수 있어요', 'ラウンドから選手を外せます', '你可以把球员移出球局'],
 'What the bubbles on the GPS mean': ['Qué significan las burbujas del GPS', 'GPS 화면의 말풍선이 뜻하는 것', 'GPS画面のバブルの意味', 'GPS 上的气泡代表什么'],
 'Group games, cross games and pools': ['Juegos de grupo, juegos cruzados y pozos', '그룹 게임, 크로스 게임, 풀', 'グループゲーム、クロスゲーム、プール', '小组游戏、跨组游戏和奖池'],
 'You can pick your notifications': ['Puedes elegir tus notificaciones', '받을 알림을 고를 수 있어요', '受け取る通知を選べます', '你可以选择接收哪些通知'],
 'You can copy your round to GHIN': ['Puedes copiar tu ronda a GHIN', '라운드를 GHIN에 복사할 수 있어요', 'ラウンドをGHINにコピーできます', '你可以把球局复制到 GHIN'],
 'We track your handicap for you': ['Llevamos tu hándicap por ti', '핸디캡을 대신 관리해 드려요', 'ハンディキャップを自動で記録します', '我们为你记录差点'],
 'You’ve got your own stats page': ['Tienes tu propia página de estadísticas', '나만의 통계 페이지가 있어요', '自分専用の成績ページがあります', '你有自己的数据页面'],
 'Play a bunch of games in one round': ['Juega varios juegos en una sola ronda', '한 라운드에서 여러 게임을 즐기세요', '1ラウンドでいくつものゲームを楽しめます', '一场球可以同时玩多种游戏'],
}
for k, v in T.items():
    S.setdefault(k, dict(zip(L, v))); S.setdefault('Did you know? ' + k, {l: D[i] + ' ' + v[i] for i, l in enumerate(L)})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
