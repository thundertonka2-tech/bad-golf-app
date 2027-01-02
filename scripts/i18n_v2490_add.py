#!/usr/bin/env python3
"""v2490 wording in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
L = ('es', 'ko', 'ja', 'zh'); D = ['¿Sabías que...?', '알고 계셨나요?', 'ご存じですか?', '你知道吗?']
T = {
 'You can fix a score right on the card': ['Puedes corregir un puntaje en la tarjeta', '스코어카드에서 바로 스코어를 고칠 수 있어요', 'スコアカードでそのままスコアを直せます', '你可以直接在记分卡上修改成绩'],
 'You can watch a buddy’s round live': ['Puedes ver en vivo la ronda de un amigo', '친구의 라운드를 실시간으로 볼 수 있어요', '友だちのラウンドをライブで見られます', '你可以实时观看朋友的球局'],
 'You can track any shot you hit': ['Puedes medir cualquier golpe que des', '어떤 샷이든 거리를 잴 수 있어요', 'どのショットも飛距離を測れます', '你可以测量任何一杆的距离'],
 'You earn badges when you play': ['Ganas insignias cuando juegas', '플레이하면 배지를 받아요', 'プレーするとバッジがもらえます', '打球就能获得徽章'],
 'You can set up several tee times at once': ['Puedes crear varias salidas a la vez', '티타임 여러 개를 한 번에 만들 수 있어요', '複数のティータイムを一度に作れます', '你可以一次设置多个开球时间'],
 'See who gives you the most units': ['Mira quién te da más unidades', '누가 유닛을 가장 많이 주는지 보세요', '誰から一番ユニットをもらっているか見られます', '看看谁给你的单位最多'],
 'See a course before you play it': ['Mira un campo antes de jugarlo', '플레이하기 전에 코스를 미리 보세요', 'プレー前にコースを見ておけます', '打球前先看看球场'],
 'You can add a player without the app': ['Puedes agregar a un jugador sin la app', '앱이 없는 플레이어도 추가할 수 있어요', 'アプリがない人も追加できます', '你可以添加没有此应用的球员'],
 'You can score from your Apple Watch': ['Puedes anotar desde tu Apple Watch', 'Apple Watch로 스코어를 입력할 수 있어요', 'Apple Watchでスコアを入力できます', '你可以用 Apple Watch 记分'],
 'You can check the radar from your GPS': ['Puedes ver el radar desde el GPS', 'GPS 화면에서 레이더를 볼 수 있어요', 'GPS画面でレーダーを見られます', '你可以在 GPS 页面查看雷达'],
 'Your tourney can have its own logo': ['Tu torneo puede tener su propio logo', '대회에 전용 로고를 넣을 수 있어요', '大会に専用ロゴを付けられます', '你的比赛可以有自己的标志'],
 'You can reopen a finished round': ['Puedes reabrir una ronda terminada', '끝난 라운드를 다시 열 수 있어요', '終わったラウンドをもう一度開けます', '你可以重新打开已结束的球局'],
 'You and your friends have a message board': ['Tú y tus amigos tienen un tablero de mensajes', '친구들과 함께 쓰는 메시지 보드가 있어요', '友だちとのメッセージボードがあります', '你和朋友有一个留言板'],
 'See distance arcs on any hole': ['Mira arcos de distancia en cualquier hoyo', '모든 홀에서 거리 호를 볼 수 있어요', 'どのホールでも距離の弧を見られます', '在任意球洞查看距离弧线'],
 'You can put your leaderboard on a TV': ['Puedes poner tu tabla de posiciones en una TV', '리더보드를 TV에 띄울 수 있어요', 'リーダーボードをテレビに映せます', '你可以把排行榜放到电视上'],
 'Split the lodging by the night': ['Divide el hospedaje por noche', '숙박비를 1박 단위로 나누세요', '宿泊費を泊数で分けられます', '按住宿晚数分摊住宿费'],
 'You can run a shotgun start': ['Puedes hacer una salida shotgun', '샷건 스타트를 할 수 있어요', 'ショットガンスタートができます', '你可以安排霰弹枪式开球'],
 'The app speaks five languages': ['La app habla cinco idiomas', '앱은 다섯 가지 언어를 지원해요', 'アプリは5つの言語に対応しています', '此应用支持五种语言'],
 'Your tourney gets its own web page': ['Tu torneo tiene su propia página web', '대회마다 전용 웹페이지가 생겨요', '大会ごとに専用ウェブページができます', '你的比赛有自己的网页'],
}
for k, v in T.items():
    S.setdefault(k, dict(zip(L, v))); S.setdefault('Did you know? ' + k, {l: D[i] + ' ' + v[i] for i, l in enumerate(L)})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
