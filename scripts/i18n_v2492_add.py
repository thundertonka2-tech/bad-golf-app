#!/usr/bin/env python3
"""v2492 wording in es / ko / ja / zh (then scripts/i18n/build_i18n.py). Safe to run twice."""
import json
P = 'scripts/i18n/source_app.json'; S = json.load(open(P, encoding='utf-8'))
L = ('es', 'ko', 'ja', 'zh')
T = {
 'A group has already started, so the groups stay as they are. You can still move players one at a time.': ['Un grupo ya empezó, así que los grupos se quedan como están. Aún puedes mover jugadores uno por uno.', '이미 시작한 조가 있어서 조는 그대로 둡니다. 플레이어는 한 명씩 옮길 수 있어요.', 'すでにスタートした組があるため、組はそのままです。選手は1人ずつ動かせます。', '已有小组开球，分组保持不变。你仍可逐个移动球员。'],
 'A group has already started, so the teams are set.': ['Un grupo ya empezó, así que los equipos quedan fijos.', '이미 시작한 조가 있어서 팀이 확정되었습니다.', 'すでにスタートした組があるため、チームは確定です。', '已有小组开球，队伍已固定。'],
 'Add a team game': ['Agregar un juego por equipos', '팀 게임 추가', 'チームゲームを追加', '添加团队游戏'],
 'Couldn’t load the players. Check your signal and try again.': ['No se pudieron cargar los jugadores. Revisa tu señal e inténtalo de nuevo.', '플레이어를 불러오지 못했습니다. 신호를 확인하고 다시 시도하세요.', '選手を読み込めませんでした。電波を確認してもう一度お試しください。', '无法加载球员。请检查信号后重试。'],
 'Couldn’t read that card — nothing was moved': ['No se pudo leer esa tarjeta; no se movió nada', '스코어카드를 읽지 못해 아무것도 옮기지 않았습니다', 'カードを読み込めず、何も動かしていません', '无法读取该记分卡，未做任何移动'],
 'Couldn’t read the players — nothing was moved': ['No se pudieron leer los jugadores; no se movió nada', '플레이어를 읽지 못해 아무것도 옮기지 않았습니다', '選手を読み込めず、何も動かしていません', '无法读取球员，未做任何移动'],
 'Each group is a team': ['Cada grupo es un equipo', '조마다 한 팀', '各組が1チーム', '每组就是一队'],
 'Each team is in its own group ✓': ['Cada equipo está en su propio grupo ✓', '팀마다 같은 조로 묶었습니다 ✓', '各チームを同じ組にしました ✓', '每队已在同一组 ✓'],
 'Just move {0}': ['Solo mover a {0}', '{0}만 옮기기', '{0}だけ動かす', '只移动 {0}'],
 'Keep my groups': ['Mantener mis grupos', '지금 조 그대로', '今の組のまま', '保留我的分组'],
 'Move {0} to {1}': ['Mover a {0} a {1}', '{0}: {1}(으)로 옮기기', '{0}を{1}へ移動', '把 {0} 移到 {1}'],
 'Pick the teams, then the groups. Scramble, shamble, low ball or team quota.': ['Elige los equipos y luego los grupos. Scramble, shamble, low ball o cuota por equipos.', '팀을 먼저 정하고 조를 짜세요. 스크램블, 섐블, 로우볼, 팀 쿼터.', 'まずチーム、次に組を決めます。スクランブル、シャンブル、ローボール、チームクオータ。', '先选队伍，再分组。Scramble、Shamble、最低杆或团队配额。'],
 'Put each team in its own group? Or keep your groups the way they are, with the teams mixed.': ['¿Poner a cada equipo en su propio grupo? O deja tus grupos como están, con los equipos mezclados.', '팀마다 같은 조로 묶을까요? 아니면 팀이 섞인 지금 조를 그대로 두세요.', '各チームを同じ組にしますか? チームが混ざった今の組のままにもできます。', '让每队各成一组？也可以保留现在的混合分组。'],
 'Team Quota or Team low ball, in any groups': ['Cuota por equipos o low ball por equipos, en cualquier grupo', '조와 상관없이 팀 쿼터나 팀 로우볼', '組に関係なくチームクオータやチームローボール', '团队配额或团队最低杆，不限分组'],
 'Teams mixed through the groups ✓': ['Equipos mezclados entre los grupos ✓', '팀을 여러 조에 섞었습니다 ✓', 'チームを各組に混ぜました ✓', '队伍已混合到各组 ✓'],
 'Teams together': ['Equipos juntos', '팀끼리 한 조', 'チームごとに組む', '同队同组'],
 'Mix the teams': ['Mezclar los equipos', '팀 섞기', 'チームを混ぜる', '混合队伍'],
 'Teams, Day {0}': ['Equipos, día {0}', '팀, {0}일차', 'チーム、{0}日目', '队伍，第 {0} 天'],
 'The groups changed — nothing was moved. Try again.': ['Los grupos cambiaron; no se movió nada. Inténtalo de nuevo.', '조가 바뀌어서 아무것도 옮기지 않았습니다. 다시 시도하세요.', '組が変わったため、何も動かしていません。もう一度お試しください。', '分组已更改，未做任何移动。请重试。'],
 'Trade places': ['Intercambiar lugares', '자리 바꾸기', '入れ替える', '互换位置'],
 'Trade places?': ['¿Intercambiar lugares?', '자리를 바꿀까요?', '入れ替えますか?', '互换位置？'],
 'Who trades places with {0}?': ['¿Quién cambia de lugar con {0}?', '{0}님과 누가 자리를 바꾸나요?', '{0}と入れ替わるのは?', '谁和 {0} 互换位置？'],
 '{0} is full': ['{0} está lleno', '{0}: 자리가 없습니다', '{0}は満員です', '{0} 已满'],
 '{0} not on a team yet': ['{0} aún sin equipo', '아직 팀이 없는 플레이어 {0}명', 'チーム未定 {0}人', '还有 {0} 人没有队伍'],
 '{0} teams of {1}': ['{0} equipos de {1}', '{1}명씩 {0}팀', '{1}人チーム×{0}', '{0} 队，每队 {1} 人'],
 'Who’s on which team': ['Quién está en cada equipo', '팀 구성', 'チーム分け', '队伍名单'],
 '{0} needs each team in its own group. Change it under Groups.': ['{0} necesita a cada equipo en su propio grupo. Cámbialo en Grupos.', '{0}: 팀마다 같은 조여야 합니다. 조에서 바꾸세요.', '{0}では各チームが同じ組で回る必要があります。「組」で変更してください。', '{0} 需要每队各成一组。请在分组中更改。'],
 '{0} players can’t make even teams of 3, 4 or 5. Add or take off a player.': ['Con {0} jugadores no salen equipos iguales de 3, 4 o 5. Agrega o quita un jugador.', '{0}명으로는 3, 4, 5명씩 똑같이 나눌 수 없습니다. 플레이어를 추가하거나 빼세요.', '{0}人では3、4、5人の同じ人数のチームに分けられません。選手を増減してください。', '{0} 名球员无法平均分成 3、4 或 5 人一队。请增加或减少一名球员。'],
}
for k, v in T.items(): S.setdefault(k, dict(zip(L, v)))
json.dump(S, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
