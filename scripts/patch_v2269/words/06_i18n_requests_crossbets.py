#!/usr/bin/env python3
# v2263 words 06 -- translations only: the strings the `crossbets` agent added (Cross bets screen, change / remove rules, toasts) in es / ko / ja / zh. Glossary wording: a "bet" is a game (juego / 게임 / ゲーム / 游戏).
# Source: /home/claude/qa2263/crossbets/I18N_REQUESTS.md (incl. the 15:35 addendum). No app edits (EDITS is empty). Lines that screen builds inside data-noi18n stay English unless the app passes them through bgT().
# ALSO PATCHES NON-APP FILES: the translation source and the eight built dictionaries, when they are passed:
#     python3 06_i18n_requests_crossbets.py golf-app.html www/index.html \\
#             scripts/i18n/overrides.json i18n/es.json i18n/ko.json i18n/ja.json i18n/zh.json \\
#             www/i18n/es.json www/i18n/ko.json www/i18n/ja.json www/i18n/zh.json
#   (same pattern as scripts/qa_v2260/tourney2/04_start_tourney_wording.py: overrides.json is the source
#   scripts/i18n/build_i18n.py rebuilds from, so a later rebuild is byte-identical to what this script wrote.
#   Old keys stay in the dictionaries -- nothing is dropped.)
# ORDER: any.
import sys, json, os, re
TAG = '06_i18n_requests_crossbets'
EDITS = json.loads(r"""[]""")
I18N = json.loads(r"""{
"Games against players in other groups": {
"es": "Juegos contra jugadores de otros grupos",
"ko": "다른 조 플레이어와의 게임",
"ja": "他の組のプレーヤーとのゲーム",
"zh": "与其他组球员的游戏"
},
"No cross bets with your group yet.": {
"es": "Tu grupo aún no tiene juegos cruzados.",
"ko": "아직 우리 조와의 크로스 게임이 없어요.",
"ja": "あなたの組とのクロスゲームはまだありません。",
"zh": "你的组还没有跨组游戏。"
},
"Any player in the event can add a bet between any players. The players in a bet, or the organizer, can change or remove it.": {
"es": "Cualquier jugador del evento puede agregar un juego entre cualquier jugador. Los jugadores de ese juego, o el organizador, pueden cambiarlo o quitarlo.",
"ko": "이벤트의 누구나 어떤 플레이어 사이에든 게임을 추가할 수 있어요. 그 게임의 플레이어나 주최자가 변경하거나 삭제할 수 있어요.",
"ja": "イベントのプレーヤーなら誰でも、任意のプレーヤー間のゲームを追加できます。そのゲームのプレーヤーまたは主催者が変更・削除できます。",
"zh": "赛事中的任何球员都可以在任意球员之间添加游戏。该游戏中的球员或组织者可以更改或移除它。"
},
"Search players": {
"es": "Buscar jugadores",
"ko": "플레이어 검색",
"ja": "プレーヤーを検索",
"zh": "搜索球员"
},
"No player by that name.": {
"es": "No hay ningún jugador con ese nombre.",
"ko": "그 이름의 플레이어가 없어요.",
"ja": "その名前のプレーヤーはいません。",
"zh": "没有叫这个名字的球员。"
},
"Change this bet": {
"es": "Cambiar este juego",
"ko": "이 게임 변경",
"ja": "このゲームを変更",
"zh": "更改此游戏"
},
"Cancel change": {
"es": "Cancelar cambio",
"ko": "변경 취소",
"ja": "変更をキャンセル",
"zh": "取消更改"
},
"Changing {0} — pick the game and units, then Save changes": {
"es": "Cambiando {0}: elige el juego y las unidades, luego Guardar cambios",
"ko": "{0} 변경 중 — 게임과 유닛을 고른 뒤 변경 저장을 누르세요",
"ja": "{0} を変更中 — ゲームとユニットを選んで「変更を保存」",
"zh": "正在更改 {0}——选择游戏和单位，然后保存更改"
},
"{0} are in the same group — set it as a group game (Edit my group)": {
"es": "{0} están en el mismo grupo: configúralo como juego de grupo (Editar mi grupo)",
"ko": "{0} 은(는) 같은 조예요 — 조 게임으로 설정하세요(내 조 편집)",
"ja": "{0} は同じ組です — 組のゲームとして設定してください（自分の組を編集）",
"zh": "{0} 在同一组——请设为组内游戏（编辑我的组）"
},
"Those players are all in the same group — set it as a group game (Edit my group)": {
"es": "Esos jugadores están todos en el mismo grupo: configúralo como juego de grupo (Editar mi grupo)",
"ko": "그 플레이어들은 모두 같은 조예요 — 조 게임으로 설정하세요(내 조 편집)",
"ja": "そのプレーヤーは全員同じ組です — 組のゲームとして設定してください（自分の組を編集）",
"zh": "这些球员都在同一组——请设为组内游戏（编辑我的组）"
},
"Those players are all in the same group — set it as a group game": {
"es": "Esos jugadores están todos en el mismo grupo: configúralo como juego de grupo",
"ko": "그 플레이어들은 모두 같은 조예요 — 조 게임으로 설정하세요",
"ja": "そのプレーヤーは全員同じ組です — 組のゲームとして設定してください",
"zh": "这些球员都在同一组——请设为组内游戏"
},
". Not included (same group, already playing — a group game): {0}": {
"es": ". No incluidos (mismo grupo, ya en juego: un juego de grupo): {0}",
"ko": ". 제외됨(같은 조, 이미 진행 중 — 조 게임): {0}",
"ja": "。対象外（同じ組でプレー中 — 組のゲーム）: {0}",
"zh": "。未包含（同组且已在进行——属于组内游戏）：{0}"
},
". Same group: {0} becomes that group’s own game at the start": {
"es": ". Mismo grupo: {0} pasa a ser un juego propio de ese grupo al empezar",
"ko": ". 같은 조: {0} 은(는) 시작할 때 그 조의 게임이 돼요",
"ja": "。同じ組: {0} は開始時にその組のゲームになります",
"zh": "。同组：{0} 在开始时成为该组自己的游戏"
},
"A change keeps this bet as one game": {
"es": "Un cambio mantiene esto como un solo juego",
"ko": "변경해도 하나의 게임으로 유지돼요",
"ja": "変更しても1つのゲームのままです",
"zh": "更改后仍作为一个游戏"
},
"Cross bet changed ✓": {
"es": "Juego cruzado cambiado ✓",
"ko": "크로스 게임 변경됨 ✓",
"ja": "クロスゲームを変更しました ✓",
"zh": "跨组游戏已更改 ✓"
},
"That bet was removed": {
"es": "Ese juego se quitó",
"ko": "그 게임은 삭제됐어요",
"ja": "そのゲームは削除されました",
"zh": "该游戏已移除"
},
"Those players already have that game set for this day": {
"es": "Esos jugadores ya tienen ese juego para este día",
"ko": "그 플레이어들은 이 날 이미 그 게임이 설정돼 있어요",
"ja": "そのプレーヤーにはこの日すでにそのゲームが設定されています",
"zh": "这些球员当天已设置该游戏"
},
"Only the players in this bet (or the organizer) can change it": {
"es": "Solo los jugadores de este juego (o el organizador) pueden cambiarlo",
"ko": "이 게임의 플레이어(또는 주최자)만 변경할 수 있어요",
"ja": "このゲームのプレーヤー（または主催者）だけが変更できます",
"zh": "只有此游戏中的球员（或组织者）可以更改"
},
"Only the players in this bet (or the organizer) can remove it": {
"es": "Solo los jugadores de este juego (o el organizador) pueden quitarlo",
"ko": "이 게임의 플레이어(또는 주최자)만 삭제할 수 있어요",
"ja": "このゲームのプレーヤー（または主催者）だけが削除できます",
"zh": "只有此游戏中的球员（或组织者）可以移除"
},
"Your round is finished — ask the organizer to change it": {
"es": "Tu ronda terminó: pide al organizador que lo cambie",
"ko": "라운드가 끝났어요 — 주최자에게 변경을 요청하세요",
"ja": "ラウンドは終了しました — 主催者に変更を依頼してください",
"zh": "你的轮次已结束——请让组织者更改"
},
"Setting a bet you’re not in needs an app update on the server — tick yourself, or ask the organizer to set it for now": {
"es": "Crear un juego en el que no estás necesita una actualización en el servidor: márcate a ti mismo o pide al organizador que lo cree por ahora",
"ko": "내가 참여하지 않는 게임을 만들려면 서버 업데이트가 필요해요 — 본인을 선택하거나, 지금은 주최자에게 요청하세요",
"ja": "自分が入っていないゲームの設定にはサーバー側の更新が必要です — 自分にチェックを入れるか、当面は主催者に依頼してください",
"zh": "设置你未参与的游戏需要服务器更新——请勾选自己，或暂时请组织者设置"
},
"Removing a bet someone else set needs an app update on the server — ask the organizer to remove it for now": {
"es": "Quitar un juego que creó otra persona necesita una actualización en el servidor: por ahora pide al organizador que lo quite",
"ko": "다른 사람이 만든 게임을 삭제하려면 서버 업데이트가 필요해요 — 지금은 주최자에게 요청하세요",
"ja": "他の人が設定したゲームの削除にはサーバー側の更新が必要です — 当面は主催者に依頼してください",
"zh": "移除他人设置的游戏需要服务器更新——暂时请组织者移除"
},
"Changing a bet needs an app update on the server — for now remove it and add it again, or ask the organizer": {
"es": "Cambiar un juego necesita una actualización en el servidor: por ahora quítalo y agrégalo de nuevo, o pide al organizador",
"ko": "게임을 변경하려면 서버 업데이트가 필요해요 — 지금은 삭제 후 다시 추가하거나 주최자에게 요청하세요",
"ja": "ゲームの変更にはサーバー側の更新が必要です — 当面は削除して追加し直すか、主催者に依頼してください",
"zh": "更改游戏需要服务器更新——暂时请先移除再重新添加，或请组织者处理"
},
"You set this — you can remove it for {0} more min": {
"es": "Tú lo creaste: puedes quitarlo durante {0} min más",
"ko": "내가 만든 게임이에요 — {0}분 더 삭제할 수 있어요",
"ja": "あなたが設定しました — あと{0}分は削除できます",
"zh": "这是你设置的——还可在 {0} 分钟内移除"
},
"The 15 minutes to remove a bet you set are up — ask a player in it or the organizer": {
"es": "Se acabaron los 15 minutos para quitar un juego que creaste: pide a un jugador del juego o al organizador",
"ko": "내가 만든 게임을 삭제할 수 있는 15분이 지났어요 — 그 게임의 플레이어나 주최자에게 요청하세요",
"ja": "自分が設定したゲームを削除できる15分が過ぎました — そのゲームのプレーヤーか主催者に依頼してください",
"zh": "移除自己所设游戏的 15 分钟已过——请联系该游戏中的球员或组织者"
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
