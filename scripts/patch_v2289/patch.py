#!/usr/bin/env python3
# v2289 (Tyler 12/15): TV board readable on a phone; "Event page" row no longer runs under its buttons; Quota tile
# wording ("Split", "Settles"), units icon, "-0" chips, Banker example text, cross-game wording in es/ko/ja/zh.
import re,json,sys
OLD,NEW='v2026.11.2288','v2026.11.2289'
E=[]
def e(old,new,n=1): E.append((old,new,n))
e('<!--BGVER='+OLD+'-->','<!--BGVER='+NEW+'-->'); e("BG_BUILD = '"+OLD+"'","BG_BUILD = '"+NEW+"'")
# 1) Event page row: the buttons drop to their own line when there is no room beside the title
e("  .t2wl.bg-t2x-wl{display:flex;align-items:center;gap:10px;","  /* v2289 (Tyler 12/15): on a narrow or zoomed phone \"Event page\" ran under the Open button. The title keeps its width and the buttons wrap below it. */\n  .t2wl.bg-t2x-wl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;")
e("  .bg-t2x-wl .bg-t2x-wm{flex:1 1 auto;min-width:0;","  .bg-t2x-wl .bg-t2x-wm{flex:999 1 auto;min-width:max-content;")
e("  .bg-t2x-wl .t2wl-btns{display:flex;gap:6px;margin:0;flex:0 0 auto}","  .bg-t2x-wl .t2wl-btns{display:flex;gap:6px;margin:0;flex:1 0 auto}\n  .bg-t2x-wl .t2wl-btns .bg-btn{flex:1 0 auto}\n  .bg-t2x-wl .t2wl-t{white-space:nowrap} .bg-t2x-wl .t2wl-s{width:0;min-width:100%}")
e("font-size:12.5px} .bg-t2x-wl .t2wl-s{display:none} }","font-size:13px} }")
# 2) TV board on a phone
e("    + '#bgtv .live{font-size:.7em;","""    /* v2289 (Tyler 12/15, "the second one is just a mess"): the board sized its text and cards from the screen's height and
       width for a TV. On a phone: fixed sizes, one pool per line (title, who has it, units on the right), the whole board scrolls. */
    + '@media (max-width:700px){#bgtv{display:block;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:calc(14px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) calc(84px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px))}'
    + '#bgtv .bgtv-top{gap:10px;margin-bottom:14px;align-items:center}#bgtv .bgtv-logo{width:44px;height:44px;border-radius:10px}'
    + '#bgtv .bgtv-ev{font-size:20px;line-height:1.2;white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}#bgtv .bgtv-sub{font-size:13px;margin-top:2px}#bgtv .bgtv-live{font-size:12px;line-height:1.5}'
    + '#bgtv .bgtv-pools{display:flex;flex-direction:column;align-items:stretch;gap:8px;margin-bottom:14px}'
    + '#bgtv .bgtv-pool{border-radius:14px;padding:11px 14px}#bgtv .bgtv-pool .t{font-size:13px;white-space:normal;line-height:1.35}#bgtv .bgtv-pool .t img.bg-gicon{width:22px;height:22px;vertical-align:-6px;margin-right:7px}'
    + '#bgtv .bgtv-pool .w{font-size:17px;line-height:1.35;margin-top:5px;overflow-wrap:break-word}#bgtv .bgtv-pool .w.has-a{display:flex;gap:12px;align-items:baseline;justify-content:space-between}#bgtv .bgtv-pool .w .wn{min-width:0}#bgtv .bgtv-pool .w .a{font-size:20px;flex:0 0 auto}'
    + '#bgtv .bgtv-pool .d{font-size:13px;margin-top:2px}#bgtv .bgtv-pool-list .ln{font-size:16px;gap:10px;margin-top:5px}#bgtv .bgtv-pool-list .ln b{min-width:34px}#bgtv .bgtv-pool-list .ln i{font-size:13px}'
    + '#bgtv .bgtv-cols{display:grid;overflow:visible}#bgtv .bgtv-col{border-radius:14px}#bgtv .bgtv-list{transform:none!important}#bgtv .bgtv-empty{font-size:15px;padding:16px 2px}'
    + '#bgtv .bgtv-spons{flex-wrap:wrap;gap:12px}#bgtv .bgtv-spons img{height:40px;max-width:40vw}'
    + '#bgtv .bgtv-bar,#bgtv.idle .bgtv-bar{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));justify-content:flex-end;opacity:1;pointer-events:auto}#bgtv .bgtv-bar .bg-btn{min-height:44px}#bgtv .bgtv-row .n{white-space:normal;overflow-wrap:break-word;line-height:1.2}}'
    + '@media (max-width:374px){#bgtv .bgtv-ev{font-size:18px}#bgtv .bgtv-row{font-size:16px}#bgtv .bgtv-col{padding:10px}#bgtv .bgtv-col.no-today .bgtv-head,#bgtv .bgtv-col.no-today .bgtv-row{grid-template-columns:28px minmax(0,1fr) 36px 44px 32px;column-gap:4px}}'
    + '#bgtv .live{font-size:.7em;""")
e("""+ '<div class="w" data-noi18n>' + t2esc(r.winner || '—') + amt(r.wins) + '</div>'""","""+ '<div class="w' + (r.wins > 0.005 ? ' has-a' : '') + '" data-noi18n><span class="wn">' + t2esc(r.winner || '—') + '</span>' + amt(r.wins) + '</div>'""")
# 2b) a field of 15+ is split in two tables; the second one restarted its places at 1
e("function _bgTvTable(rows, title, showToday) {\n  const sorted = rows.slice().sort((a, b) => (a.toPar - b.toPar) || (b.holesToday - a.holesToday) || String(a.name).localeCompare(String(b.name)));",
  "function _bgTvSort(rows) { return rows.slice().sort((a, b) => (a.toPar - b.toPar) || (b.holesToday - a.holesToday) || String(a.name).localeCompare(String(b.name))); }\nfunction _bgTvTable(rows, title, showToday, field) {   // v2289: field = everyone, when rows is only part of it, so places carry on down the second table\n  const sorted = _bgTvSort(rows), _all = field ? _bgTvSort(field) : sorted;")
e("    if (i === 0 || r.toPar !== sorted[i - 1].toPar) pos = i + 1;\n    const tie = sorted.filter(x => x.toPar === r.toPar).length > 1;\n    const cls","    if (i === 0 || r.toPar !== sorted[i - 1].toPar) pos = _all.findIndex(x => x.toPar === r.toPar) + 1;\n    const tie = _all.filter(x => x.toPar === r.toPar).length > 1;\n    const cls")
e("    const sorted = M.rows.slice().sort((a, b) => a.toPar - b.toPar);\n    const half","    const sorted = _bgTvSort(M.rows);\n    const half")
e("[_bgTvTable(sorted.slice(0, half), '', multi), _bgTvTable(sorted.slice(half), '', multi)]","[_bgTvTable(sorted.slice(0, half), '', multi, sorted), _bgTvTable(sorted.slice(half), '', multi, sorted)]")
# 3) wording
e("<span>Pays</span><b>' + E(pay === '8020'","<span>Split</span><b>' + E(pay === '8020'")
e("E('Paid once every group is in.')","E('Settles once every group is in.')")
e('style="\' + lab + \'">Pays</label>','style="\' + lab + \'">Scoring</label>',2)
e("\\u2014 pays when every group is in","\\u2014 settles when every group is in",None)
e("Pays when every group is in.","Settles when every group is in.",None)
e("You game 5, made 5.","You play for 5, made 5."); e("Tyler game 2 and pressed","Tyler plays for 2 and pressed")
# 4) units icon instead of the bank note
ICO='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-3px"><path d="M12 4v10M7 9h10M7 19h10"/></svg>'
e('aria-label="Net units">💵</span>','aria-label="Net units">'+ICO+'</span>'); e('aria-label="Net units">\\u{1F4B5}</span>','aria-label="Net units">'+ICO+'</span>')
e("_chip('units', '💵 Units')","_chip('units', 'Units')")
# 5) half a unit rounds to 0: no sign in front of it
e("const money = v => (v > 0 ? '+' : (v < 0 ? '\\u2212' : '')) + bgWhole(Math.abs(v));","const money = v => { const w = bgWhole(v); return (w > 0 ? '+' : (w < 0 ? '\\u2212' : '')) + Math.abs(w); };   // v2289: no \"-0\"")
e("const sg = v => v > 0 ? '+' + bgWhole(v) : (v < 0 ? '\\u2212' + bgWhole(Math.abs(v)) : 'E');","const sg = v => { const w = bgWhole(v); return w > 0 ? '+' + w : (w < 0 ? '\\u2212' + Math.abs(w) : (v ? '0' : 'E')); };   // v2289: no \"-0\"")
e("const money = (n) => (n > 0.005 ? '+' : (n < -0.005 ? '−' : '')) + '' + bgWhole(Math.abs(Number(n) || 0));","const money = (n) => { const w = bgWhole(n); return (w > 0 ? '+' : (w < 0 ? '−' : '')) + Math.abs(w); };   // v2289: no \"-0\"")
e("const fmtMoney = n => (n > 0 ? '+' : (n < 0 ? '−' : '')) + Math.abs(bgWhole(n));","const fmtMoney = n => { const w = bgWhole(n); return (w > 0 ? '+' : (w < 0 ? '−' : '')) + Math.abs(w); };   // v2289: no \"-0\"")
for q in ("'\\u2212'","'−'"):
    pass
e("tot: (u > 0 ? '+' : (u < 0 ? '\\u2212' : '')) + Math.abs(bgWhole(u))","tot: (bgWhole(u) > 0 ? '+' : (bgWhole(u) < 0 ? '\\u2212' : '')) + Math.abs(bgWhole(u))")
e("tot: (u > 0 ? '+' : (u < 0 ? '−' : '')) + Math.abs(bgWhole(u))","tot: (bgWhole(u) > 0 ? '+' : (bgWhole(u) < 0 ? '−' : '')) + Math.abs(bgWhole(u))",None)
out={}
for f in ('golf-app.html','www/index.html'):
    s=open(f,encoding='utf8',newline='').read()
    for old,new,n in E:
        c=s.count(old)
        if (n is None and c<1) or (n is not None and c!=n): sys.exit(f'{f}: expected {n} got {c}: {old[:90]!r}')
        s=s.replace(old,new)
    out[f]=s
for f,s in out.items(): open(f,'w',encoding='utf8',newline='').write(s)
# dictionaries
ADD={'es':{'Settles once every group is in.':'Se cuadra cuando todos los grupos terminen.','Settles when every group is in.':'Se cuadra cuando todos los grupos terminen.','Units as it stands — settles when every group is in':'Unidades hasta ahora: se cuadra cuando todos los grupos terminen'},
'ko':{'Settles once every group is in.':'모든 조가 끝나면 정산돼요.','Settles when every group is in.':'모든 조가 끝나면 정산돼요.','Units as it stands — settles when every group is in':'현재 기준 유닛 — 모든 조가 끝나면 정산돼요'},
'ja':{'Settles once every group is in.':'全組が終わると精算されます。','Settles when every group is in.':'全組が終わると精算されます。','Units as it stands — settles when every group is in':'現時点のユニット — 全組が終わると精算されます'},
'zh':{'Settles once every group is in.':'所有组完成后结算。','Settles when every group is in.':'所有组完成后结算。','Units as it stands — settles when every group is in':'当前单位——所有组完成后结算'}}
SW={'es':[('No hay apuestas de Quota','No hay juegos de Quota'),('Esas apuestas ya están puestas','Esos juegos ya están puestos'),('las apuestas cruzadas','los juegos cruzados'),('Las apuestas cruzadas','Los juegos cruzados'),('una apuesta cruzada','un juego cruzado'),('Apuesta cruzada eliminada','Juego cruzado eliminado'),('Apuestas cruzadas','Juegos cruzados'),('apuestas cruzadas','juegos cruzados'),('Apuesta cruzada','Juego cruzado'),('apuesta cruzada','juego cruzado'),('creó esta apuesta','creó este juego'),('puede quitarla','puede quitarlo'),('crear una apuesta en la que','crear un juego en el que'),('Quitar esta apuesta','Quitar este juego')],
'ko':[('크로스 베팅','크로스 게임'),('이 베팅','이 게임'),('그 베팅은','그 게임은'),('포함된 베팅만','포함된 게임만'),('쿼터 내기가','쿼터 게임이')],
'ja':[('クロスベット','クロスゲーム'),('クオータの賭け','クオータのゲーム'),('ベットを','ゲームを'),('ベットは','ゲームは'),('ベットだけ','ゲームだけ')],
'zh':[('交叉投注','跨组游戏'),('上面的对赌','上面的比赛'),('跨组对赌','跨组游戏'),('配额对赌','配额游戏'),('对赌','游戏')]}
BAD={'es':r'apuest','ko':r'베팅|쿼터 내기','ja':r'ベット|賭','zh':r'赌|投注'}
OK_JA=('アルファベット',)
for l in ADD:
    raw=open(f'i18n/{l}.json',encoding='utf8').read(); d=json.loads(raw)
    def sw(v):
        if not re.search(BAD[l],v,re.I) or any(o in v for o in OK_JA): return v
        for a,b in SW[l]: v=v.replace(a,b)
        return v
    ch=sum(sw(v)!=v for v in d['x'].values())
    d['x']={k:sw(v) for k,v in d['x'].items()}; d['p']=[[q[0],sw(q[1])]+q[2:] for q in d['p']]
    for k in [k for k in d['x'] if 'You game 5, made 5.' in k]: d['x'][k.replace('You game 5, made 5.','You play for 5, made 5.').replace('Tyler game 2 and pressed','Tyler plays for 2 and pressed')]=d['x'].pop(k)
    d['x'].update(ADD[l]); d['n']=len(d['x'])+len(d['p'])
    left=[v for v in d['x'].values() if re.search(BAD[l],v,re.I)]; print(l,'changed',ch,'left',left[:5],'n',d['n'])
    t=json.dumps(d,ensure_ascii=False,separators=(',',':')) + ('\n' if raw.endswith('\n') else '')
    for p in ('i18n','www/i18n'): open(f'{p}/{l}.json','w',encoding='utf8').write(t)
