#!/usr/bin/env python3
"""v2487: Did you know? videos in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
T = {
 'Did you know?': ['¿Sabías que...?', '알고 계셨나요?', 'ご存じですか?', '你知道吗?'],
 'Tap to watch with sound': ['Toca para verlo con sonido', '탭하면 소리와 함께 재생', 'タップして音声付きで見る', '点按可有声观看'],
 'Swipe up for the next one': ['Desliza hacia arriba para el siguiente', '위로 밀면 다음 영상', '上にスワイプで次へ', '向上滑动看下一个'],
 'Next video': ['Siguiente video', '다음 영상', '次の動画', '下一个视频'],
 'Previous video': ['Video anterior', '이전 영상', '前の動画', '上一个视频'],
 'Turn sound off': ['Quitar el sonido', '소리 끄기', '音声をオフ', '关闭声音'],
 'Turn sound on': ['Activar el sonido', '소리 켜기', '音声をオン', '打开声音'],
 'See which holes you get a stroke on': ['Mira en qué hoyos recibes un golpe', '핸디캡 스트로크를 받는 홀 확인', 'ハンデのストロークがもらえるホールを確認', '查看你在哪些洞获得让杆'],
 'You can play someone in another group': ['Puedes jugar contra alguien de otro grupo', '다른 조 선수와도 경기할 수 있어요', '別の組の人とも対戦できます', '你可以与其他组的球员对战'],
 'The app can tell you which club to hit': ['La app te dice qué palo usar', '앱이 어떤 클럽을 칠지 알려 줘요', 'アプリが使うクラブを教えます', '应用可以告诉你该用哪支球杆'],
 'Add your golf buddies as friends': ['Agrega a tus compañeros de golf como amigos', '골프 친구를 추가하세요', 'ゴルフ仲間をフレンドに追加', '把球友加为好友'],
 'Your phone can measure your putts': ['Tu teléfono puede medir tus putts', '휴대폰으로 퍼트 거리를 잴 수 있어요', 'スマホでパットの距離を測れます', '手机可以测量你的推杆距离'],
 'Text your group the final results': ['Envía los resultados finales a tu grupo', '최종 결과를 그룹에 문자로 보내기', '最終結果をグループに送信', '把最终成绩发给你的小组'],
}
for k, v in T.items():
    S.setdefault(k, dict(zip(('es', 'ko', 'ja', 'zh'), v)))
for k in list(T)[7:]:
    S.setdefault('Did you know? ' + k, {l: T['Did you know?'][i] + ' ' + T[k][i] for i, l in enumerate(('es', 'ko', 'ja', 'zh'))})
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
