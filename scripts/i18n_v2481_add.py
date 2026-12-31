#!/usr/bin/env python3
"""v2481: the new wording in es / ko / ja / zh (into scripts/i18n/source_app.json; then run scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
def put(k, es, ko, ja, zh): S.setdefault(k, {'es': es, 'ko': ko, 'ja': ja, 'zh': zh})
put('Waiting on {0}\u2019s group to finish', 'Falta que termine el grupo de {0}', '{0}님 조가 끝나기를 기다리는 중', '{0}さんの組のホールアウト待ち', '等待 {0} 的组完赛')
put('Waiting on {0} to finish', 'Falta que termine {0}', '{0} 종료를 기다리는 중', '{0}のホールアウト待ち', '等待 {0} 完赛')
put('Waiting on {0}\u2019s and {1}\u2019s groups to finish', 'Falta que terminen los grupos de {0} y {1}', '{0}님 조와 {1}님 조가 끝나기를 기다리는 중', '{0}さんの組と{1}さんの組のホールアウト待ち', '等待 {0} 和 {1} 的组完赛')
put('Waiting on {0} groups to finish', 'Falta que terminen {0} grupos', '{0}개 조가 끝나기를 기다리는 중', '{0}組のホールアウト待ち', '等待 {0} 个组完赛')
put('Add another tee time', 'Añadir otra hora de salida', '티타임 추가', 'ティータイムを追加', '再添加一个开球时间')
put('+ Add another tee time', '+ Añadir otra hora de salida', '+ 티타임 추가', '+ ティータイムを追加', '+ 再添加一个开球时间')
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(S))
