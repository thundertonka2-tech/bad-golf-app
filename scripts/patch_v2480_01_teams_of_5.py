#!/usr/bin/env python3
"""v2480 (Tyler 12/30: "add support for 5 man team games as well. In tourney mode"): teams of 5, the way teams of 3 work (v2437 / v2439): each group of 5 is one team.
   Saved as teamMode '4man' + teamSize 5, so a phone on an older build still reads the game. Run from the repo root; safe to run twice."""
import sys
E = []
def r(a, b, n=1): E.append((a, b, n))
r("function bgTfOne(sel) { return !!(sel && (sel.value === '4man' || sel.value === '3man')); }",
  "function bgTfOne(sel) { return !!(sel && (sel.value === '4man' || sel.value === '3man' || sel.value === '5man')); }\nfunction bgTsz(c) { const n = Number(c && c.teamSize); return n === 3 || n === 5 ? n : 4; }   // v2480: 3, 4 or 5 -- the size of a one-team-per-group game")
r("some(c => c && Number(c.teamSize) === 3));\n  } catch (e) { return false; }\n}\nfunction bgTf3Sync()", "some(c => c && bgTsz(c) !== 4));\n  } catch (e) { return false; }\n}\nfunction bgTf3Sync()")
r("""    let o = sel.querySelector('option[value="3man"]');
    if (ok && !o) { o = document.createElement('option'); o.value = '3man'; o.textContent = '3-man teams (groups of 3)'; sel.appendChild(o); }
    else if (!ok && o) { const was = sel.value === '3man'; o.remove(); if (was) sel.selectedIndex = 0; }
""", """    [['3man', '3-man teams (groups of 3)'], ['5man', '5-man teams (groups of 5)']].forEach(z => {   // v2480: + 5
      let o = sel.querySelector('option[value="' + z[0] + '"]');
      if (ok && !o && !(sel._bgCut && sel._bgCut.some(q => q.value === z[0]))) { o = document.createElement('option'); o.value = z[0]; o.textContent = z[1]; sel.appendChild(o); }
      else if (!ok && o) { const was = sel.value === z[0]; o.remove(); if (was) sel.selectedIndex = 0; }
    });
""")
r("gs = S && S.type === 'group' ? (Number(S.teamSize) === 3 ? '3man' : '4man') : '';", "gs = S && S.type === 'group' ? bgTsz(S) + 'man' : '';")
r("""sel._bgCut.forEach(o => { if (!sel.querySelector('option[value="' + o.value + '"]')) sel.insertBefore(o, o.value === '2man' ? sel.firstChild : sel.querySelector('option[value="3man"]')); });""",
  """const _ord = ['2man', '4man', '3man', '5man']; sel._bgCut.forEach(o => { if (!sel.querySelector('option[value="' + o.value + '"]')) sel.insertBefore(o, [...sel.options].find(q => _ord.indexOf(q.value) > _ord.indexOf(o.value)) || null); });""")
r("(sv.teamMode === '4man' ? (Number(sv.teamSize) === 3 ? '3man' : '4man') : '2man')", "(sv.teamMode === '4man' ? bgTsz(sv) + 'man' : '2man')")
r("""const three = cfg && cfg.teamMode === '4man' && Number(cfg.teamSize) === 3 && !!sel.querySelector('option[value="3man"]'); sel.value = three ? '3man' : (""",
  """const odd = cfg && cfg.teamMode === '4man' && bgTsz(cfg) !== 4 && !!sel.querySelector('option[value="' + bgTsz(cfg) + 'man"]'); sel.value = odd ? bgTsz(cfg) + 'man' : (""")
r("return (sel && sel.value === '3man') ? 3 : 0; }", "return sel && sel.value === '3man' ? 3 : sel && sel.value === '5man' ? 5 : 0; }")
r("function bgTmN(cfg) { return cfg && Number(cfg.teamSize) === 3 ? 3 : 4; }", "function bgTmN(cfg) { return bgTsz(cfg); }")
r("function bgDayTeamSize(t, dayNumber) {   // 3 when this day's groups are teams of 3, else 4", "function bgDayTeamSize(t, dayNumber) {   // 3 or 5 when this day's groups are teams of 3 or 5, else 4")
r("if (Number(c.teamSize) === 3) return 3; four = true; } }\n    return !four && Number(s.teamSize) === 3 ? 3 : 4;", "if (bgTsz(c) !== 4) return bgTsz(c); four = true; } }\n    return !four ? bgTsz(s) : 4;")
r("""function bgThreesWhy(n) {   // '' when n players make teams of 3, else what it takes
  n = Number(n) || 0; if (!n || (n % 3 === 0 && n >= 6)) return '';
  if (n < 6) return 'Teams of 3 need at least 6 players. You have ' + n + '.';
  return n + ' players can\\u2019t make even teams of 3. You need ' + (n - n % 3) + ' or ' + (n - n % 3 + 3) + '.';
}""", """function bgThreesWhy(n, sz) {   // '' when n players make teams of 3 (or 5), else what it takes
  sz = Number(sz) === 5 ? 5 : 3; n = Number(n) || 0; if (!n || (n % sz === 0 && n >= 2 * sz)) return '';
  if (n < 2 * sz) return 'Teams of ' + sz + ' need at least ' + (2 * sz) + ' players. You have ' + n + '.';
  return n + ' players can\\u2019t make even teams of ' + sz + '. You need ' + (n - n % sz) + ' or ' + (n - n % sz + sz) + '.';
}""")
r("if (!inEvt || o.value === '3man') {", "if (!inEvt || o.value === '3man' || o.value === '5man') {")
r("if (on) return on[1].value === '3man' ? 3 : 4; return L.some(x => x[1].value === '3man') ? 3 : 4; }", "if (on) return parseInt(on[1].value, 10) || 4; return L.some(x => x[1].value === '3man') ? 3 : L.some(x => x[1].value === '5man') ? 5 : 4; }")
r("const _w3 = bgTfCur() === 3 ? bgThreesWhy(P.length) : '';", "const _w3 = bgTfCur() !== 4 ? bgThreesWhy(P.length, bgTfCur()) : '';")
r("async function bgT2GroupsToThrees(t, dayId) {\n  try {", "async function bgT2GroupsToThrees(t, dayId, sz) {   // v2480: or fives\n  try { sz = Number(sz) === 5 ? 5 : 3;")
r("if (!rows.length || rows.every(x => x.length === 3)) return;", "if (!rows.length || rows.every(x => x.length === sz)) return;")
r("_t2CoherentGroups(all, p => p.team, true, 3)", "_t2CoherentGroups(all, p => p.team, true, sz)")
r("for (let i = 0; i < all.length; i += 3) out.push(all.slice(i, i + 3));\n    await _bgT2KeepTimesApply", "for (let i = 0; i < all.length; i += sz) out.push(all.slice(i, i + sz));\n    await _bgT2KeepTimesApply")
r("showToast('Groups set to teams of 3 \\u2713');", "showToast('Groups set to teams of ' + sz + ' \\u2713');")
r("const _three = !!el.id && bgTfSize(BG_ONE_BOXES[el.id] || '') === 3;", "const _three = el.id ? bgTfSize(BG_ONE_BOXES[el.id] || '') : 0;   // 3 or 5")
r("getCurrentSetupPlayers().length; } catch (e) {} const w = bgThreesWhy(n);", "getCurrentSetupPlayers().length; } catch (e) {} const w = bgThreesWhy(n, _three);")
r("(n < 6 && Number((_t2Current.settings || {}).teamSize) !== 3)) return;", "(n < 6 && bgTsz(_t2Current.settings) === 4)) return;")
r("(Number(S.teamSize) === 3 || count < 4 ? '3man' : '');", "(bgTsz(S) !== 4 ? bgTsz(S) + 'man' : count < 4 ? '3man' : '');")
r("bgTfSize(x[1])) games[x[0]].teamSize = 3; }); }", "bgTfSize(x[1])) games[x[0]].teamSize = bgTfSize(x[1]); }); }")
r("if (bgTfSize('shamble-teamfmt')) games.shamble.teamSize = 3;", "if (bgTfSize('shamble-teamfmt')) games.shamble.teamSize = bgTfSize('shamble-teamfmt');")
r("bgTfSize('teamQuota-teamfmt') ? { teamSize: 3 } : {}", "bgTfSize('teamQuota-teamfmt') ? { teamSize: bgTfSize('teamQuota-teamfmt') } : {}")
r("bgTfSize('scramble-teamfmt') ? { teamSize: 3 } : {}", "bgTfSize('scramble-teamfmt') ? { teamSize: bgTfSize('scramble-teamfmt') } : {}")
r("if (bgTfSize('team-elevens-teamfmt')) games.teamElevens.teamSize = 3; }", "if (bgTfSize('team-elevens-teamfmt')) games.teamElevens.teamSize = bgTfSize('team-elevens-teamfmt'); }")
r("(bgTmN(sc) === 3 ? '3 Man Scramble' : '4 Man Scramble')", "(bgTmN(sc) + ' Man Scramble')")
r("counts[g.id] < (cap === 3 ? 3 : 4))", "counts[g.id] < (cap === 3 || cap === 5 ? cap : 4))")
r("if (!target && cap !== 3 && (groups || []).length === 1", "if (!target && cap !== 3 && cap !== 5 && (groups || []).length === 1")
r("return bgDayTeamSize(t, d) === 3 || (t.settings.type", "return bgDayTeamSize(t, d) !== 4 || (t.settings.type")
r("sz = sz === 3 ? 3 : 4;   // v2437: teams of 3", "sz = sz === 3 || sz === 5 ? sz : 4;   // v2437: teams of 3; v2480: or 5")
r("t.settings.type === 'group' && (Number(t.settings.teamSize) === 3 || _t2DayIs4Man(t, dn))", "t.settings.type === 'group' && (bgTsz(t.settings) !== 4 || _t2DayIs4Man(t, dn))")
r("if (bgDayTeamSize(t, dayNumber) === 3) { if (_n > 3) showToast('Teams of 3: every group needs 3 players before you start.', 4500); return true; }", "{ const _ts = bgDayTeamSize(t, dayNumber); if (_ts !== 4) { if (_n > _ts) showToast('Teams of ' + _ts + ': every group needs ' + _ts + ' players before you start.', 4500); return true; } }")
r("  if (bgDayTeamSize(t, ctx.dayNumber) === 3) {   // v2437", "  const _tsL = bgDayTeamSize(t, ctx.dayNumber); if (_tsL !== 4) {   // v2437")
r("_c3[g.id] !== 3);", "_c3[g.id] !== _tsL);")
r("bgThreesWhy(Object.values(_c3).reduce((a, b) => a + b, 0));", "bgThreesWhy(Object.values(_c3).reduce((a, b) => a + b, 0), _tsL);")
r("Every group is a team of 3, so each one needs 3 players.'", "Every group is a team of ' + _tsL + ', so each one needs ' + _tsL + ' players.'")
r("bgDayTeamSize(t, ctx.day && ctx.day.day_number) === 3 ? 3 : T2_MAX_GROUP_SIZE", "bgDayTeamSize(t, ctx.day && ctx.day.day_number) === 3 ? 3 : T2_MAX_GROUP_SIZE", 2)
r("     ['group', 'Teams of 4', 'Each foursome scores together — scramble by default.']].forEach(o => {", "     ['group', 'Teams of 4', 'Each foursome scores together — scramble by default.'],\n     ['group5', 'Teams of 5', 'Each group of 5 is a team — scramble, shamble, low ball or team quota.']].forEach(o => {")
r("(S.fmt === 'group' || S.fmt === 'group3' ? 'group' : 'team')", "(/^group/.test(S.fmt) ? 'group' : 'team')")
r("if (S.fmt === 'group3') basics.teamSize = 3;   // v2437", "if (S.fmt === 'group3') basics.teamSize = 3; else if (S.fmt === 'group5') basics.teamSize = 5;   // v2437, v2480")
r("(Number(s.teamSize) === 3 ? 'Teams of 3' : 'Teams of 4')", "('Teams of ' + bgTsz(s))")
r("const _t3 = bgDayTeamSize(t, d) === 3, _t3bad", "const _tsD = bgDayTeamSize(t, d), _t3 = _tsD !== 4, _t3bad")
r("return n && n !== 3 && !g.game_code; }) || (!gs.some(g => g.game_code) && !!bgThreesWhy(assigned.length)));", "return n && n !== _tsD && !g.game_code; }) || (!gs.some(g => g.game_code) && !!bgThreesWhy(assigned.length, _tsD)));")
r("(bgThreesWhy(assigned.length) || 'Every group needs 3 players')", "(bgThreesWhy(assigned.length, _tsD) || 'Every group needs ' + _tsD + ' players')")
r("const three = Number(G[one].teamSize) === 3; return", "return")
r("bgT(three ? 'Teams of 3' : 'Teams of 4')", "bgT('Teams of ' + bgTsz(G[one]))")
r("(Number(G[one].teamSize) === 3 ? 'Teams of 3' : 'Teams of 4')", "('Teams of ' + bgTsz(G[one]))")
r("else if (cfg.dayId && Object.values(setup.games || {}).some(c => c && Number(c.teamSize) === 3)) await bgT2GroupsToThrees(t, cfg.dayId);", "else if (cfg.dayId) { const _od = Object.values(setup.games || {}).find(c => c && c.teamMode === '4man' && bgTsz(c) !== 4); if (_od) await bgT2GroupsToThrees(t, cfg.dayId, bgTsz(_od)); }")
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8', newline='').read()
    if 'function bgTsz(' in s: print(f, 'already'); continue
    crlf = '\r\n' in s; s = s.replace('\r\n', '\n') if crlf else s
    bad = [(a[:90], s.count(a), n) for a, b, n in E if s.count(a) != n]
    if bad: print(f); [print('  ', x) for x in bad]; sys.exit(1)
    for a, b, n in E: s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s); print(f, 'ok', len(E))
