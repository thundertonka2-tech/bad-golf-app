import sys
for f in ['golf-app.html','www/index.html']:
    s=open(f,encoding='utf-8').read()
    E=[("""      all = (P ? [P] : []).concat(all.filter(T => T.pool), all.filter(T => !T.pool));
    }
  } catch (e) {}
  return bgGtAddHoleTeams(g, all);""","""      all = (P ? [P] : []).concat(all.filter(T => T.pool), all.filter(T => !T.pool));
    }
  } catch (e) {}
  // v2176 (Tyler 12/02: "it should say me vs Kevin not the group quota"): a two-player group bet reads "Tyler vs Kevin"
  try {
    const gg = (g && g.groupGames) || {};
    all.forEach(T => {
      const m = /^grp:(?:u-)?([a-zA-Z]+)/.exec(String(T.key || '')); if (!m || !gg[m[1]]) return;
      const ids = gg[m[1]].participants; if (!Array.isArray(ids) || ids.length !== 2 || (g.players || []).length <= 2) return;
      const ps = ids.map(id => (g.players || []).find(p => p && p.id === id)); if (ps.some(p => !p)) return;
      T.h2h = ps.map(p => displayFirst(p, g.players)).join(' vs ');
    });
  } catch (e) {}
  return bgGtAddHoleTeams(g, all);"""),
    ("""E(T.terms) + (T.grp ? (T.terms ? ' · ' : '') + E(TT('your group')) : '')""","""E(T.terms) + (T.grp ? (T.terms ? ' · ' : '') + E(T.h2h || TT('your group')) : '')""")]
    for o,n in E:
        assert s.count(o)==1,(f,o[:60]); s=s.replace(o,n)
    open(f,'w',encoding='utf-8').write(s)
print('ok')
