for f in ['golf-app.html','www/index.html']:
    s=open(f,encoding='utf-8').read()
    E=[("""    const cache = window._t2CrossGps;
    if (!cache || cache.tid !== tid || !cache.t) return null;
    const me = (g.players || []).find(p => p && p.id === myId); if (!me || !me.name) return null;""","""    let cache = window._t2CrossGps;
    if (!cache || cache.tid !== tid || !cache.t) {   // v2176: the Score screen's field model is a second source, so the pool never falls back to "3rd of 3" on the card
      let L = null; try { L = (typeof bgFieldLive === 'function') ? bgFieldLive(g) : null; } catch (e) { L = null; }
      if (!L || !L.t) return null;
      cache = { tid: tid, t: L.t, rows: L.rows, at: 'fl' + (L.rows || []).length };
    }
    const me = (g.players || []).find(p => p && p.id === myId); if (!me || !me.name) return null;"""),
    ("""    } else if (q && q.result && q.result[myId] != null) {
      const ranked = Object.keys(q.result)""","""    } else if (q && q.result && q.result[myId] != null && !(g.games && g.games.quota && g.games.quota._t2field)) {   // v2176: an event pool never ranks just this card ("3rd of 3")
      const ranked = Object.keys(q.result)"""),
    ("""      T.h2h = ps.map(p => displayFirst(p, g.players)).join(' vs ');""","""      let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
      if (me && ps[1].id === me) ps.reverse();   // mine first: "Tyler vs Kevin"
      T.h2h = ps.map(p => displayFirst(p, g.players)).join(' vs ');""")]
    for o,n in E:
        assert s.count(o)==1,(f,o[:60]); s=s.replace(o,n)
    open(f,'w',encoding='utf-8').write(s)
print('ok')
