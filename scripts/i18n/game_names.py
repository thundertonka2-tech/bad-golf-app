#!/usr/bin/env python3
"""v2291 (Tyler 12/15: "convert the game names to the appropriate languages as well"): the one table of translated
GAME NAMES, and the pass that puts them into the app and website dictionaries.

    python scripts/i18n/game_names.py                          # i18n/, www/i18n/, site/i18n/
    python scripts/i18n/backfill_sources_from_live.py          # then bring the sources in step

Replaces the 10/1 rule "game names stay English". Run it again after new strings are translated: names already
converted are left alone. Kept in English on purpose:
  Rolo, Sandy, Arnie   also people's names; the app would translate a PLAYER called Rolo
  GIR, HCP             abbreviations golfers use everywhere
A 5th/6th value = the form used inside a sentence when it differs from the title (ja, zh).
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LANGS = ['es', 'ko', 'ja', 'zh']
N = {  # English: es, ko, ja, zh
 "Skins": ("Skins", "스킨스", "スキンズ", "斯金赛"),
 "Nassau": ("Nassau", "낫소", "ナッソー", "拿骚"),
 "Stroke play": ("Juego por golpes", "스트로크 플레이", "ストロークプレー", "比杆赛"),
 "Match play": ("Juego por hoyos", "매치 플레이", "マッチプレー", "比洞赛"),
 "Team match play": ("Juego por hoyos por equipos", "팀 매치 플레이", "チームマッチプレー", "团队比洞赛"),
 "Banker": ("Banquero", "뱅커", "親ゲーム", "擂主赛", "親", "擂主"),
 "Vegas": ("Vegas", "베가스", "ベガス", "维加斯"),
 "Dynamic Vegas": ("Vegas dinámico", "다이내믹 베가스", "ダイナミックベガス", "动态维加斯"),
 "Splix 6's / Split Sixes": ("Seises repartidos", "스플릿 식스", "スプリットシックス", "六分制"),
 "Split Sixes (Splix 6's)": ("Seises repartidos", "스플릿 식스", "スプリットシックス", "六分制"),
 "6's (Round Robin)": ("Seises (rotación)", "식스 (라운드 로빈)", "シックス（総当たり）", "六洞轮换"),
 "6's / Round Robin": ("Seises (rotación)", "식스 (라운드 로빈)", "シックス（総当たり）", "六洞轮换"),
 "Captain (Wolf)": ("Lobo (Capitán)", "울프 (캡틴)", "ウルフ（キャプテン）", "狼（队长）"),
 "Long Putt Pool": ("Pool de putt más largo", "롱 퍼트 풀", "ロングパットプール", "最远推杆奖池"),
 "Most GIRs Pool": ("Pool de más GIR", "최다 GIR 풀", "最多GIRプール", "最多 GIR 奖池"),
 "Tournament Skins": ("Skins del torneo", "토너먼트 스킨스", "トーナメントスキンズ", "锦标赛斯金赛"),
 "Splix 6's": ("Seises repartidos", "스플릿 식스", "スプリットシックス", "六分制"),
 "Split Sixes": ("Seises repartidos", "스플릿 식스", "スプリットシックス", "六分制"),
 "6's": ("Seises", "식스", "シックス", "六洞轮换"),
 "Sixes": ("Seises", "식스", "シックス", "六洞轮换"),
 "Round Robin": ("rotación", "라운드 로빈", "総当たり", "循环赛"),
 "Bingo Bango Bongo": ("Bingo Bango Bongo", "빙고 뱅고 봉고", "ビンゴバンゴボンゴ", "宾戈班戈邦戈"),
 "Team Stableford": ("Stableford por equipos", "팀 스테이블포드", "チームステーブルフォード", "团队史特伯福特"),
 "Stableford": ("Stableford", "스테이블포드", "ステーブルフォード", "史特伯福特"),
 "Blind Lone Wolf": ("Lobo solitario a ciegas", "블라인드 론 울프", "ブラインドローンウルフ", "盲独狼"),
 "Lone Wolf": ("Lobo solitario", "론 울프", "ローンウルフ", "独狼"),
 "Wolf / Captain": ("Lobo / Capitán", "울프 / 캡틴", "ウルフ / キャプテン", "狼 / 队长"),
 "Wolf": ("Lobo", "울프", "ウルフ", "狼"),
 "Team Hammer": ("Martillo por equipos", "팀 해머", "チームハンマー", "团队锤子"),
 "Hammer": ("Martillo", "해머", "ハンマー", "锤子"),
 "Team low ball": ("Bola baja por equipos", "팀 로우볼", "チームローボール", "团队低杆球"),
 "Best Ball Pool": ("Pool de mejor bola", "베스트볼 풀", "ベストボールプール", "最佳球奖池"),
 "Quota Pool": ("Pool de cuota", "쿼터 풀", "クオータプール", "配额奖池"),
 "Skins Pool": ("Pool de skins", "스킨스 풀", "スキンズプール", "斯金奖池"),
 "Stableford Pool": ("Pool de Stableford", "스테이블포드 풀", "ステーブルフォードプール", "史特伯福特奖池"),
 "Low Ball": ("Bola baja", "로우볼", "ローボール", "低杆球"),
 "Best Ball": ("Mejor bola", "베스트볼", "ベストボール", "最佳球"),
 "Combo Score": ("Score combinado", "콤보 스코어", "コンボスコア", "组合计分"),
 "Ryder Cup": ("Ryder Cup", "라이더컵", "ライダーカップ", "莱德杯"),
 "Scramble": ("Scramble", "스크램블", "スクランブル", "最佳球位赛"),
 "Shamble": ("Shamble", "섐블", "シャンブル", "最佳开球赛"),
 "Classic Quota": ("Cuota clásica", "클래식 쿼터", "クラシッククオータ", "经典配额"),
 "Team Quota": ("Cuota por equipos", "팀 쿼터", "チームクオータ", "团队配额赛"),
 "Quota": ("Cuota", "쿼터", "クオータ", "配额赛"),
 "Niners (5-3-1)": ("Nueves (5-3-1)", "나이너스 (5-3-1)", "ナイナーズ (5-3-1)", "九分制 (5-3-1)"),
 "Green in Regulation (GIR)": ("Green en regulación (GIR)", "그린 적중 (GIR)", "パーオン (GIR)", "标准杆上果岭 (GIR)"),
 "Niners": ("Nueves", "나이너스", "ナイナーズ", "九分制"),
 "High & Low": ("Alta y baja", "하이 앤 로우", "ハイ＆ロー", "高低球"),
 "Animals": ("Animales", "애니멀스", "アニマルズ", "动物"),
 "Marks": ("Marcas", "마크스", "マークス", "标记"),
 "Hot Potato": ("Papa caliente", "핫 포테이토", "ホットポテト", "烫手山芋"),
 "Umbrella": ("Paraguas", "엄브렐러", "アンブレラ", "雨伞"),
 "Pot of Gold": ("Olla de oro", "황금 항아리", "金の壺", "黄金罐"),
 "Snake": ("Serpiente", "스네이크", "スネーク", "贪吃蛇"),
 "Junk": ("Extras", "정크", "ジャンク", "杂项"),
 "Par 3 Greenie": ("Greenie de par 3", "파 3 그리니", "パー3グリーニー", "3杆洞果岭奖"),
 "Greenies": ("Greenies", "그리니", "グリーニー", "果岭奖"),
 "Greenie": ("Greenie", "그리니", "グリーニー", "果岭奖"),
 "Barkie": ("Barkie", "바키", "バーキー", "碰树保帕"),
 "Polie": ("Polie", "폴리", "ポーリー", "旗杆长推"),
 "Chip-In": ("Chip embocado", "칩인", "チップイン", "切杆进洞"),
 "GIR Pool": ("Pool de GIR", "GIR 풀", "GIRプール", "GIR 奖池"),
 "Most GIRs": ("Más GIR", "최다 GIR", "最多GIR", "最多 GIR"),
 "Fewest Putts Pool": ("Pool de menos putts", "최소 퍼트 풀", "最少パットプール", "最少推杆奖池"),
 "Fewest Putts": ("Menos putts", "최소 퍼트", "最少パット", "最少推杆"),
 "Low Net Pool": ("Pool de mejor neto", "베스트 네트 풀", "ベストネットプール", "最低净杆奖池"),
 "Low Net": ("Mejor neto", "베스트 네트", "ベストネット", "最低净杆"),
 "Birdie Bump": ("Bono de birdie", "버디 범프", "バーディーバンプ", "小鸟奖励"),
 "Birdie Pool": ("Pool de birdies", "버디 풀", "バーディープール", "小鸟奖池"),
 "Closest to the Pin": ("Más cerca de la bandera", "니어핀", "ニアピン", "最近洞奖"),
 "Closest to Pin": ("Más cerca de la bandera", "니어핀", "ニアピン", "最近洞奖"),
 "CTPs": ("CTP", "니어핀", "ニアピン", "最近洞奖"),
 "CTP": ("CTP", "니어핀", "ニアピン", "最近洞奖"),
 "Long Drive Pool": ("Pool de drive más largo", "롱기스트 풀", "ドラコンプール", "最远开球奖池"),
 "Long Putt": ("Putt más largo", "롱 퍼트", "ロングパット", "最远推杆"),
 "Long Drive": ("Drive más largo", "롱기스트", "ドラコン", "最远开球"),
 "Huckles": ("Huckles", "허클", "ハックル", "哈克"),
 "Huckle": ("Huckle", "허클", "ハックル", "哈克"),
 "Hero Tax": ("Castigo de héroe", "히어로 택스", "ヒーロータックス", "英雄税"),
 "Team 11's": ("Onces por equipos", "팀 일레븐", "チームイレブン", "团队十一分"),
 "11's": ("Onces", "일레븐", "イレブン", "十一分"),
}
FEM = ['Serpiente', 'serpiente', 'papa caliente', 'bola baja', 'mejor bola', 'Cuota por equipos', 'Cuota clásica', 'Bola baja por equipos', 'Papa caliente', 'Olla de oro', 'Cuota', 'Bola baja', 'Mejor bola', 'Marcas', 'Alta y baja']   # es: the article follows the new gender


def variants(k):
    out = {k, k.title().replace("'S", "'s") if ' ' in k else k, k[0] + k[1:].lower() if ' ' in k and not k.startswith(('GIR', 'CTP')) else k}
    return out | {v.replace("'", '’') for v in out} | {v.replace('&', '&amp;') for v in out}


TABLE = {v: k for k in N for v in variants(k)}
# lower case inside sentences ("the banker", "greenies, snake, closest to the pin"); never added as a label of its own
LOW = {k.lower(): k for k in ('Banker', 'Wolf', 'Lone Wolf', 'Snake', 'Greenie', 'Greenies', 'Low Ball', 'Best Ball', 'Closest to the Pin', 'Long Drive', 'Long Putt', 'Hot Potato', 'Huckle', 'Huckles', 'Junk', 'Hammer', 'Scramble', 'Shamble')}
TABLE.update(LOW)
_alts = '|'.join(re.escape(v) for v in sorted(TABLE, key=len, reverse=True))
RX = re.compile(r"(?<![A-Za-z0-9'’_\-])(?<!Las )(" + _alts + r")(?![A-Za-z_]|\d[\dA-Za-z]|['’][a-z])")
CJK = r'\u3040-\u30ff\u4e00-\u9fff\u3001\u3002\uff01-\uff60\u30fc'


def _ko_particle(m):
    name, p = m.group(1), m.group(2)
    c = ord(name[-1]) - 0xAC00
    if not 0 <= c < 11172: return m.group(0)
    jong = c % 28; has = jong != 0
    for a, b in (('은', '는'), ('이', '가'), ('을', '를'), ('과', '와'), ('이에요', '예요'), ('이나', '나'), ('이라', '라')):
        if p in (a, b): return name + (a if has else b)
    if p in ('으로', '로'): return name + ('으로' if has and jong != 8 else '로')
    return m.group(0)


def convert(text, lang, title=False):
    i = LANGS.index(lang)
    if not RX.search(text): return text
    names = set()

    def sub(m):
        t = N[TABLE[m.group(1)]]; whole = title or m.group(0) == text.strip()
        r = t[i]
        if len(t) > 4 and i >= 2 and not whole:   # the Banker: the game's title, or the player who is it
            before, after = text[:m.start()].rstrip(), text[m.end():].lstrip()
            role = re.match(r'は|が|の(?!遊び方|ゲーム)|に|を|と(?!は)|も|だけ|[Pp]ress|[Bb]lind|[A-Za-z]*[\u4e00-\u9fff]', after) if lang == 'ja' else re.match(r'(?!玩法|自动|成绩|记|（|赛|游戏|和|与)[\u4e00-\u9fff]|[Pp]ress|[Bb]lind', after)
            if role or m.group(1) in LOW or re.search(r'(はい|今の|次の|誰が|当前|下一位|每洞选出|选择|选出|成为|谁是|是|担任|作为)$', before) or (before[-1:] in '(（' and after[:1] in ')）'): r = t[i + 2]
        if lang == 'es' and m.group(1) in LOW: r = r.lower()
        names.add(r); return '\x01' + r + '\x02'
    s = RX.sub(sub, text)
    if lang == 'ko':
        s = re.sub(r'\x01([^\x02]*)\x02(이에요|예요|으로|은|는|이나|나|이라|라|이|가|을|를|과|와|로)(?![\uac00-\ud7a3])', lambda m: _ko_particle(m), s)
    if lang in ('ja', 'zh'):   # no space between two CJK words
        s = re.sub(r'([' + CJK + r']) \x01', '\\1\x01', s); s = re.sub(r'\x02 ([' + CJK + r'])', '\x02\\1', s)
    if lang == 'es':
        fem = '|'.join(FEM)
        for a, b in (('el', 'la'), ('El', 'La'), ('un', 'una'), ('Un', 'Una'), ('del', 'de la'), ('al', 'a la'), ('este', 'esta'), ('los', 'las'), ('Los', 'Las')):
            s = re.sub(r'(?<!\w)' + a + r' \x01(' + fem + r')\x02', b + ' \x01\\1\x02', s)
        s = re.sub(r'\b(el|El) \x01Extras\x02', lambda m: ('los' if m.group(1) == 'el' else 'Los') + ' \x01Extras\x02', s)
    s = re.sub(r'(— |· )Match(?= ·)', lambda m: m.group(1) + {'es': 'Juego por hoyos', 'ko': '매치 플레이', 'ja': 'マッチプレー', 'zh': '比洞赛'}[lang], s)
    return s.replace('\x01', '').replace('\x02', '')


def main():
    import subprocess
    for lang in LANGS:
        i = LANGS.index(lang)
        names = {v: N[k][i] for k in N for v in (k, k.replace("'", '’')) if k not in ('Round Robin', 'Classic Quota')}
        p = os.path.join(ROOT, 'i18n', lang + '.json'); j = json.load(open(p, encoding='utf-8')); c = 0
        for k, v in list(j['x'].items()):
            n = convert(v, lang)
            if n != v: j['x'][k] = n; c += 1
        for k, v in names.items(): j['x'][k] = v
        for e in j['p']:
            n = convert(e[1], lang)
            if n != e[1]: e[1] = n; c += 1
        j['n'] = len(j['x']) + len(j['p'])
        for d in ('i18n', 'www/i18n'):
            q = os.path.join(ROOT, d, lang + '.json'); nl = open(q, encoding='utf-8').read().endswith('\n')
            open(q, 'w', encoding='utf-8', newline='\n').write(json.dumps(j, ensure_ascii=False, separators=(',', ':')) + ('\n' if nl else ''))
        q = os.path.join(ROOT, 'site', 'i18n', lang + '.json'); s = json.load(open(q, encoding='utf-8')); cs = 0
        for k, v in list(s.items()):
            n = convert(v, lang)
            if n != v: s[k] = n; cs += 1
        for k, v in names.items(): s[k] = v
        open(q, 'w', encoding='utf-8', newline='\n').write(json.dumps(s, ensure_ascii=False, indent=0) + '\n')
        print(lang, 'app', c, 'site', cs)


if __name__ == '__main__': main()
