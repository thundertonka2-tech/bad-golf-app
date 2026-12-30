#!/usr/bin/env python3
"""v2477 screens 07. Words still in English on the Spanish, Japanese and Chinese screens of the newest builds (first time those languages were walked at 320 and 390).
Adds them to scripts/i18n/source_app.json only; i18n/*.json must be rebuilt with scripts/i18n/build_i18n.py. Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'
N = {
 "Projected {0} – {1} with the matches still on the course": ("Proyección {0} – {1} con los partidos aún en el campo", "아직 진행 중인 매치 포함 예상 {0} – {1}", "プレー中のマッチを含む見込み {0} – {1}", "含仍在进行的比赛，预计 {0} – {1}"),
 "every hole tied — prize pool void": ("todos los hoyos empatados — la bolsa de premios queda anulada", "모든 홀 동점 — 프라이즈 풀 무효", "全ホールタイ — プライズプールは無効", "所有洞打平 — 奖励池作废"),
 "{0} skins · prize pool {1}": ("{0} skins · bolsa de premios {1}", "{0} 스킨 · 프라이즈 풀 {1}", "{0}スキン · プライズプール {1}", "{0} skins · 奖励池 {1}"),
 "🎯 Closest to the Pin ({0} per player, whole field) — ball must be on the green": ("🎯 Más cerca de la bandera ({0} por jugador, todo el campo de jugadores) — la bola debe estar en el green", "🎯 니어핀 (1인당 {0}, 전체 참가자) — 공이 그린 위에 있어야 합니다", "🎯 ニアピン（1人{0}、全参加者）— ボールがグリーンに乗っていること", "🎯 最近洞奖（每人 {0}，全体参赛者）— 球必须在果岭上"),
 "‹ Flights": ("‹ Vuelos", "‹ 항공편", "‹ フライト", "‹ 航班"),
 "Arriving": ("Llegada", "도착", "到着", "抵达"),
 "Leaving": ("Salida", "출발", "出発", "离开"),
 "Airline": ("Aerolínea", "항공사", "航空会社", "航空公司"),
 "Flight number": ("Número de vuelo", "편명", "便名", "航班号"),
 "Lands": ("Aterriza", "착륙", "着陸", "降落"),
 "Add a flight": ("Agregar un vuelo", "항공편 추가", "フライトを追加", "添加航班"),
 "TV link": ("Enlace para TV", "TV 링크", "テレビ用リンク", "电视链接"),
 "Edit teams": ("Editar equipos", "팀 편집", "チームを編集", "编辑队伍"),
 "To win a skin": ("Para ganar un skin", "스킨을 따려면", "スキンの獲得条件", "赢得 skin 的条件"),
 "Any score": ("Cualquier puntuación", "모든 스코어", "どのスコアでも", "任何成绩"),
 "No carry over": ("Sin acumular", "이월 없음", "キャリーオーバーなし", "不累积"),
 "— a real birdie or better beats any net birdie or eagle, even a lower net": ("— un birdie real o mejor gana a cualquier birdie o eagle neto, incluso a un neto más bajo", "— 실제 버디 이상은 네트 버디나 이글을 이깁니다. 네트가 더 낮아도 마찬가지입니다", "— 実際のバーディー以上は、ネットのほうが低くても、ネットのバーディーやイーグルに勝ちます", "— 真实小鸟或更好的成绩胜过任何净杆小鸟或老鹰，即使对方净杆更低"),
 "Roster contents ({0})": ("Contenido de la lista ({0})", "명단 내용 ({0})", "リストの内容（{0}）", "名单内容（{0}）"),
 "just now": ("ahora mismo", "방금", "たった今", "刚刚"),
 "tee not set": ("tee sin elegir", "티 미정", "ティー未設定", "未设置发球台"),
 "Random": ("Al azar", "무작위", "ランダム", "随机"),
 "Play as": ("Jugar como", "플레이 방식", "プレー形式", "比赛方式"),
}
s = open(P, encoding='utf-8').read(); d = json.loads(s); add = [k for k in N if k not in d]
if not add: print('already applied', P)
else:
    for k in add: d[k] = dict(zip(('es', 'ko', 'ja', 'zh'), N[k]))
    open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if s.endswith('\n') else '')); print('added', len(add), 'to', P)
