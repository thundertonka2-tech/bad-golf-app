import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2213';""", """const BG_BUILD = 'v2026.11.2214';""", 'build')
add("""<!--BGVER=v2026.11.2213-->""", """<!--BGVER=v2026.11.2214-->""", 'bgver')
# Rounds tab regular tile -> details card (open rounds and unanswered invites keep their own screens)
add("""    if (_isTee) {
      // v1796 (Tyler): a tap opens the round's details -- same as Home -- and never starts the round by itself.
      try { switchTab('times'); } catch (e) {}""",
"""    if (!t.isTemplate && _teeRole !== 'pending' && typeof bgOpenRoundDetails === 'function') { try { bgOpenRoundDetails(t); return; } catch (e) {} }   // v2214 (Tyler 12/4): same details card as Home
    if (_isTee) {
      // v1796 (Tyler): a tap opens the round's details -- same as Home -- and never starts the round by itself.
      try { switchTab('times'); } catch (e) {}""", 'rounds reg tap')
# Rounds tab tournament tile -> tournament card
add("""          day: multi ? d.day_number : 0, grp: myG ? myG.group_number : 0, nGroups: dg.length, nPlayers: evP.length, who: who });""",
"""          day: multi ? d.day_number : 0, grp: myG ? myG.group_number : 0, nGroups: dg.length, nPlayers: evP.length, who: who,
          ev: ev, dayId: d.id, dayNum: d.day_number, myGid: myG ? myG.id : '' });   // v2214: what the tournament card needs""", 'rounds t2 data')
add("""  card.onclick = () => { try { bgOpenT2Event(r.tid); } catch (e) {} };   // v1796: same screen as Home and the Tournaments list""",
"""  card.onclick = () => {   // v2214 (Tyler 12/4): same tournament card as Home (Start tourney / Start group / Edit tourney)
    try {
      if (r.ev && typeof bgOpenT2Details === 'function') {
        bgOpenT2Details({ tid: r.tid, course: r.course, t2Tile: { name: r.name + (r.day ? ' \\u00B7 Day ' + r.day : ''), tee: r.tee, grp: r.grp, who: r.who },
          t2Det: { ev: r.ev, dayId: r.dayId, dayNum: r.dayNum, date: r.date, myGid: r.myGid, grp: r.grp } });
        return;
      }
    } catch (e) {}
    try { bgOpenT2Event(r.tid); } catch (e) {}
  };""", 'rounds t2 tap')
# Home: an unanswered invite keeps its answer screen
add("""      else if (r.kind === 'scheduled' && r.tourney && typeof bgOpenRoundDetails === 'function') {""",
"""      else if (r.kind === 'scheduled' && r.tourney && !r.invited && typeof bgOpenRoundDetails === 'function') {""", 'home invited')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
