#!/usr/bin/env python3
"""v2480: the new wording in es / ko / ja / zh (into scripts/i18n/source_app.json; then run scripts/i18n/build_i18n.py). Safe to run twice."""
import json, re
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8')); O = json.load(open('scripts/i18n/overrides.json', encoding='utf-8'))
def put(k, es, ko, ja, zh): S.setdefault(k, {'es': es, 'ko': ko, 'ja': ja, 'zh': zh})
five = lambda s: re.sub(r'(?<!\d)3(?!\d)', '5', re.sub(r'(?<!\d)6(?!\d)', '10', s))
for k in ['Teams of 3', 'Each group of 3 is a team — scramble, shamble, low ball or team quota.', '3-man teams (groups of 3)', 'Every group needs 3 players', 'Teams of 3: every group needs 3 players before you start.', 'Groups set to teams of 3 ✓',
          '{0} players can’t make even teams of 3. You need {1} or {2}.', '{0} teams of 3', 'Teams of 3 need at least 6 players. You have {0}.']:
    v = O.get(k) or S[k]; put(five(k), *[five(v[l]) for l in ('es', 'ko', 'ja', 'zh')])
put('Teams across groups', 'Equipos entre grupos', '조를 넘나드는 팀', '組をまたぐチーム', '跨组球队')
put('Team Quota or Team low ball, teammates in different groups', 'Cuota o bola baja por equipos, con compañeros en grupos distintos', '팀 쿼터 또는 팀 로우볼, 팀원이 서로 다른 조여도 됩니다', 'チームクォータかチームローボール。仲間は別の組でもOK', '团队配额或团队低球，队友可在不同组')
put('Teammates can play in different groups. Your groups and tee times stay the way they are.', 'Los compañeros pueden jugar en grupos distintos. Tus grupos y horarios de salida no cambian.', '팀원이 서로 다른 조에서 칠 수 있습니다. 조와 티타임은 그대로 유지됩니다.', '仲間は別々の組で回れます。組とティータイムはそのままです。', '队友可以在不同的组打球。分组和开球时间保持不变。')
put('Points over quota, added up for the team. Highest wins.', 'Puntos sobre la cuota, sumados por equipo. Gana el más alto.', '쿼터를 넘긴 점수를 팀으로 합산합니다. 가장 높은 팀이 이깁니다.', 'クォータを超えたポイントをチームで合計。最も高いチームの勝ち。', '超出配额的分数按队相加，最高者胜。')
put('The team’s best score on every hole. Lowest total wins.', 'La mejor bola del equipo en cada hoyo. Gana el total más bajo.', '홀마다 팀의 가장 좋은 스코어. 합계가 가장 낮은 팀이 이깁니다.', '各ホールでチームのベストスコア。合計が最も少ないチームの勝ち。', '每洞取全队最好成绩，总杆最低者胜。')
put('Team Quota (across groups)', 'Cuota por equipos (entre grupos)', '팀 쿼터 (조 통합)', 'チームクォータ（組をまたぐ）', '团队配额（跨组）')
put('Team low ball (across groups)', 'Bola baja por equipos (entre grupos)', '팀 로우볼 (조 통합)', 'チームローボール（組をまたぐ）', '团队低球（跨组）')
put('Not playing', 'No juegan', '참가 안 함', '不参加', '不参加')
put('Turned off', 'Desactivado', '꺼졌습니다', 'オフにしました', '已关闭')
put('Teams saved ✓', 'Equipos guardados ✓', '팀을 저장했습니다 ✓', 'チームを保存しました ✓', '球队已保存 ✓')
put('Now tap the team to move to', 'Ahora toca el equipo al que pasa', '이제 옮길 팀을 탭하세요', '移すチームをタップしてください', '现在点按要移到的球队')
put('You need at least two teams.', 'Se necesitan al menos dos equipos.', '팀이 두 개 이상 필요합니다.', '2チーム以上必要です。', '至少需要两支球队。')
put('A team needs at least 2 players.', 'Un equipo necesita al menos 2 jugadores.', '한 팀에 최소 2명이 필요합니다.', '1チームに最低2人必要です。', '每队至少需要 2 名球员。')
put('The teams aren’t even. Every team needs the same number of players.', 'Los equipos no están parejos. Todos necesitan el mismo número de jugadores.', '팀 인원이 맞지 않습니다. 모든 팀의 인원이 같아야 합니다.', 'チームの人数がそろっていません。全チーム同じ人数にしてください。', '各队人数不一致。每队人数必须相同。')
put('{0} players can’t make even teams. Move one or more to Not playing.', '{0} jugadores no forman equipos parejos. Pasa a uno o más a No juegan.', '{0}명으로는 팀을 고르게 나눌 수 없습니다. 한 명 이상을 참가 안 함으로 옮기세요.', '{0}人では均等なチームになりません。1人以上を不参加に移してください。', '{0} 名球员无法平均分队。请将一名或多名移到“不参加”。')
put('{0} has no score, so the teams aren’t even.', '{0} no tiene tarjeta, así que los equipos no están parejos.', '{0}의 스코어가 없어 팀 인원이 맞지 않습니다.', '{0}のスコアがないため、チームの人数がそろいません。', '{0} 没有成绩，因此各队人数不一致。')
put('{0} players, handicaps {1}', '{0} jugadores, hándicaps {1}', '{0}명, 핸디캡 합계 {1}', '{0}人、ハンディキャップ計{1}', '{0} 名球员，差点合计 {1}')
put('{0} teams of {1}', '{0} equipos de {1}', '{1}인 팀 {0}개', '{1}人チーム×{0}', '{0} 支 {1} 人队')
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(S))
