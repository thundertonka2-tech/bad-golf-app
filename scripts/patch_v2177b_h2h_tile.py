for f in ['golf-app.html','www/index.html']:
    s=open(f,encoding='utf-8').read()
    o="""      T.h2h = ps.map(p => displayFirst(p, g.players)).join(' vs ');
    });"""
    n="""      T.h2h = ps.map(p => displayFirst(p, g.players)).join(' vs ');
      // v2177 (Tyler 12/02: "why does the cross bet say Kevin vs Rolo with Kevin winning but the top one does not"):
      // a head-to-head group Quota reads like the cross-bet tile -- "Quota: Tyler vs Kevin", the stakes, who is up / who won
      if (m[1] === 'quota') {
        const cfg = gg.quota, TT = (typeof bgT === 'function') ? bgT : (x => x);
        const L = ps.map(p => bgQuotaLineFor(g, p) || { res: 0, thru: 0 });
        const stake = cfg.mode === 'perpoint' ? Number(cfg.value) || 0 : Number(cfg.buyin) || 0;
        T.name = TT('Quota') + ': ' + T.h2h;
        T.terms = TT('group bet') + ' \\u00b7 ' + (stake > 0 ? (stake + ' ' + (cfg.mode === 'perpoint' ? TT('a point') : TT('flat'))) : TT('no stakes'));
        T.h2h = '';
        const done = !!g.finishedAt || L.every(x => (x.thru || 0) >= ((typeof roundHoles === 'function' ? roundHoles(g) : 18) || 18));
        const d = (L[0].res || 0) - (L[1].res || 0), lead = d > 0 ? ps[0] : (d < 0 ? ps[1] : null), by = Math.abs(d);
        if (L.some(x => x.thru)) T.pill = lead ? (displayFirst(lead, g.players) + (done ? ' ' + TT('won') + ' (' + TT('by') + ' ' + by + ')' : ' ' + TT('up') + ' ' + by)) : (done ? TT('Tied') : TT('All square'));
      }
    });"""
    assert s.count(o)==1; s=s.replace(o,n)
    o2="E(T.terms) + (T.grp ? (T.terms ? ' · ' : '') + E(T.h2h || TT('your group')) : '')"
    assert s.count(o2)==1
    s=s.replace(o2,"E(T.terms) + (T.grp && T.h2h !== '' ? (T.terms ? ' · ' : '') + E(T.h2h || TT('your group')) : '')")
    open(f,'w',encoding='utf-8').write(s)
print('ok')
