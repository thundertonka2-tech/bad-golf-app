#!/usr/bin/env python3
"""v2461 (Tyler 12/29, Team names and logos): "If select one of our defaults, auto add the name". Picking one of our team logos fills in its name when the team has none, or still has one of our own names.
A name someone typed is never changed; an own photo adds no name. A logo of ours picked before this, with the name left blank, gets its name when the sheet is opened -- unless the name was cleared on purpose (nn). Safe to run twice."""
R = [
 ("function t2OpenLogoPicker(team, after, o) {", """function bgLogoTeamName(cur, k) {   // v2461: the name our logo k brings, or '' when the team already has a name of its own
  const a = T2_TEAM_AVATARS.find(x => x[0] === k); if (!a) return ''; const z = s => String(s || '').toLowerCase().replace(/[^a-z0-9& ]/g, '').replace(/\\s+/g, ' ').trim(), c = z(cur);
  const ours = !c || /^(team [a-l]|group \\d+|team|players|bad golfers)$/.test(c) || T2_TEAM_AVATARS.some(x => z(x[1]) === c) || Object.keys(T2_FUN_TEAM_NAMES).some(x => z(T2_FUN_TEAM_NAMES[x]) === c); return ours && c !== z(a[1]) ? a[1] : '';
}
async function t2SetTeamNameTo(t, k, v) {   // saved where each side's name lives: A and B in their columns, the rest (and a one-sided event) in settings
  if ((k === 'A' || k === 'B') && !t2IsOneDay(t)) { const f = k === 'A' ? 'team_a_name' : 'team_b_name', ok = await t2Update(t.id, { [f]: v }); if (ok) { t[f] = v; if (_t2Current && _t2Current.id === t.id) _t2Current[f] = v; } return !!ok; }
  const put = s => { s.teamNames = Object.assign({}, s.teamNames || {}, { [k]: v }); }, ok = await t2MergeSettings(t.id, put); if (ok) { t.settings = t.settings || {}; put(t.settings); } return !!ok;
}
function t2OpenLogoPicker(team, after, o) {"""),
 ("    close(); await put({ img: url, k: b.dataset.k });\n", "    close(); if (!o) { const nn = bgLogoTeamName(t2TeamName(t, team), b.dataset.k); if (nn) { try { if (!(await t2SetTeamNameTo(t, team, nn))) showToast('Couldn\\u2019t save that team name \\u2014 try again', 'warn'); } catch (e) {} } }   // v2461\n    await put({ img: url, k: b.dataset.k });\n"),
 ("if ('n' in part) { if (part.n) x.n = part.n; else delete x.n; }", "if ('n' in part) { if (part.n) { x.n = part.n; delete x.nn; } else { delete x.n; x.nn = 1; } }"),
 ("set: async l => { const ok = await bgGroupTeamSave(t, g.id, { l: l }); if (!ok) { showToast('Could not save the logo'); return; } changed = true;", "set: async l => { const nn = l && l.k ? bgLogoTeamName(i ? i.value : bgGroupTeamName(t, g.id), l.k) : '', ok = await bgGroupTeamSave(t, g.id, nn ? { l: l, n: nn } : { l: l }); if (!ok) { showToast('Could not save the logo'); return; } if (nn && i) i.value = nn; changed = true;"),
 ("  paint(); document.body.appendChild(ov); try { if (typeof bgKeyboardSafe === 'function') bgKeyboardSafe(ov.querySelector('.modal')); } catch (e) {}\n}\nfunction bgOneTeamName(", "  for (const g of gs) { const x = bgGroupTeam(t, g.id), nn = x && !x.n && !x.nn && x.l && x.l.k ? bgLogoTeamName('', x.l.k) : ''; if (nn && await bgGroupTeamSave(t, g.id, { n: nn })) changed = true; }   // v2461\n  paint(); document.body.appendChild(ov); try { if (typeof bgKeyboardSafe === 'function') bgKeyboardSafe(ov.querySelector('.modal')); } catch (e) {}\n}\nfunction bgOneTeamName("),
 ("<!--BGVER=v2026.11.2460-->", "<!--BGVER=v2026.11.2461-->"), ("const BG_BUILD = 'v2026.11.2460';", "const BG_BUILD = 'v2026.11.2461';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgLogoTeamName(' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:110], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
