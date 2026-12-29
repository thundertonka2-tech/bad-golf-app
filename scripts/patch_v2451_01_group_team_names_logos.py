#!/usr/bin/env python3
"""v2451 01 (Tyler 12/28: "can we also give them the option to add a team name instead of using group 1, 2 and 3 as well as team logo's? If they don't
pick a logo or name, leave it the way it is working today.") -- settings.groupTeam.g[<group id>] = { n: name, l: logo }, set by whoever runs the event.
Nothing set = "Group 1" and the players' pictures, as before. Run from the repo root; both html files; safe to run twice."""
JS = r'''/* v2451 (Tyler 12/28): a group of a tourney without two sides can carry its own team name and logo: settings.groupTeam.g[<group id>] = { n, l }. None = "Group 1", as before. */
function bgGroupTeamOk(t) { try { return !!(t && (t2IsOneDay(t) || t2IsGroup(t))); } catch (e) { return false; } }
function bgGroupTeam(t, gid) { try { if (!gid || !bgGroupTeamOk(t)) return null; const x = t.settings.groupTeam && t.settings.groupTeam.g && t.settings.groupTeam.g[gid]; return x && typeof x === 'object' ? x : null; } catch (e) { return null; } }
function bgGroupTeamName(t, gid) { const x = bgGroupTeam(t, gid), n = x && typeof x.n === 'string' ? x.n.trim().slice(0, 28) : ''; return n; }
function bgGroupTeamLogo(t, gid, px) { const x = bgGroupTeam(t, gid); if (!x || !x.l) return ''; try { return t2LogoHtml(x.l, px || 32) || ''; } catch (e) { return ''; } }
function bgGroupTeamAny(t) { try { return Object.keys((t.settings.groupTeam || {}).g || {}).length > 0; } catch (e) { return false; } }
let _bgGtmQ = Promise.resolve();
function bgGroupTeamSave(t, gid, part) {   // part = { n } and / or { l }; one save at a time
  const run = async () => { const put = s => { const T = s.groupTeam && typeof s.groupTeam === 'object' ? s.groupTeam : {}; T.g = T.g || {}; const x = Object.assign({}, T.g[gid] || {}); if ('n' in part) { if (part.n) x.n = part.n; else delete x.n; } if ('l' in part) { if (part.l) x.l = part.l; else delete x.l; } if (x.n || x.l) T.g[gid] = x; else delete T.g[gid]; s.groupTeam = T; };
    const ok = await t2MergeSettings(t.id, put); if (ok) { t.settings = t.settings || {}; put(t.settings); try { const c = window._t2CrossGps; if (c && c.tid === t.id && c.t && c.t !== t) { c.t.settings = c.t.settings || {}; put(c.t.settings); } } catch (e) {} } return !!ok; };
  return (_bgGtmQ = _bgGtmQ.catch(() => {}).then(run));
}
async function bgGroupTeamsSheet(t, day, after) {
  if (!t || !bgGroupTeamOk(t) || !t2CanManage(t)) return; let gs = [], ps = [], mem = {}, days = [];
  try { days = ((await t2GetDays(t.id)) || []).slice().sort((a, b) => a.day_number - b.day_number); const d = days.find(x => Number(x.day_number) === Number(day)) || days[0]; if (!d) throw 0; day = d.day_number; [gs, ps] = await Promise.all([t2GetGroups(d.id), t2GetPlayers(t.id)]); mem = await t2GetMembersForGroups(gs); } catch (e) { showToast('Couldn\u2019t load the groups \u2014 try again', 'warn'); return; }
  gs = (gs || []).slice().sort((a, b) => (a.group_number || 0) - (b.group_number || 0)); if (!gs.length && days.length < 2) { showToast('Make the groups first'); return; }
  const by = {}; (ps || []).forEach(p => { by[p.id] = p; }); const old = document.getElementById('bg-gtm-ov'); if (old) old.remove();
  const ov = document.createElement('div'); ov.id = 'bg-gtm-ov'; ov.className = 'modal-overlay show'; ov.style.zIndex = '100070'; let changed = !!(after && after.dirty);
  const who = g => (mem[g.id] || []).slice().sort((a, b) => (a.slot || 0) - (b.slot || 0)).map(m => { const p = by[m.tournament_player_id]; return p ? String(p.display_name || '').trim().split(/\s+/)[0] : ''; }).filter(Boolean).join(', ');
  const save = async i => { const g = gs[Number(i.dataset.i)], v = i.value.replace(/\s+/g, ' ').trim().slice(0, 28); if (v === bgGroupTeamName(t, g.id)) return true; const ok = await bgGroupTeamSave(t, g.id, { n: v }); if (ok) changed = true; else showToast('Couldn\u2019t save that team name \u2014 try again', 'warn'); return ok; };
  const close = async () => { const a = [...ov.querySelectorAll('.bg-gtm-n')]; for (const i of a) { if (!(await save(i))) return; } ov.remove(); if (changed && typeof after === 'function') { try { after(); } catch (e) {} } };
  const paint = () => {
    ov.innerHTML = '<div class="modal bg-evp-ed bg-gtm"><div class="bg-evp-top"><h2>Team names and logos</h2><button type="button" class="bg-btn bg-btn--ghost bg-btn--icon bg-gtm-x" aria-label="Close">\u2715</button></div><p class="help-text">Both are optional. A group without a name stays Group 1, Group 2 and so on.</p>'
      + (days.length > 1 ? '<div class="bg-gsc-tabs bg-gtm-days">' + days.map(d => '<button type="button" class="bg-btn bg-btn--sm" data-day="' + d.day_number + '" aria-pressed="' + (d.day_number === day) + '"><span>Day ' + d.day_number + '</span></button>').join('') + '</div>' : '') + (gs.length ? '' : '<p class="help-text">Make the groups first</p>')
      + gs.map((g, i) => '<div class="bg-gtm-r"><button type="button" class="bg-btn bg-gtm-l" data-i="' + i + '" aria-label="Pick a logo">' + (bgGroupTeamLogo(t, g.id, 44) || bgWIco('palette')) + '</button><label class="bg-gtm-m"><span class="bg-gtm-g">Group ' + g.group_number + '</span><small data-noi18n>' + escapeHtml(who(g)) + '</small><input type="text" class="bg-gtm-n" data-i="' + i + '" maxlength="28" autocomplete="off" placeholder="' + escapeHtml(bgT('Team name')) + '" value="' + escapeHtml(bgGroupTeamName(t, g.id)) + '"></label></div>').join('')
      + '<div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-gtm-done">Done</button></div></div>';
    ov.querySelector('.bg-gtm-x').onclick = close; ov.querySelector('.bg-gtm-done').onclick = close;
    ov.querySelectorAll('.bg-gtm-days button').forEach(b => { b.onclick = async () => { for (const i of ov.querySelectorAll('.bg-gtm-n')) { if (!(await save(i))) return; } bgGroupTeamsSheet(t, Number(b.dataset.day), changed && typeof after === 'function' ? Object.assign(() => after(), { dirty: 1 }) : after); }; });
    ov.querySelectorAll('.bg-gtm-n').forEach(i => { i.onchange = () => { save(i); }; });
    ov.querySelectorAll('.bg-gtm-l').forEach(b => { b.onclick = () => { const g = gs[Number(b.dataset.i)], x = bgGroupTeam(t, g.id) || {}, i = ov.querySelector('.bg-gtm-n[data-i="' + b.dataset.i + '"]');
      t2OpenLogoPicker('', null, { name: (i && i.value.trim()) || 'Group ' + g.group_number, has: !!x.l, set: async l => { const ok = await bgGroupTeamSave(t, g.id, { l: l }); if (!ok) { showToast('Could not save the logo'); return; } changed = true; if (document.body.contains(ov)) b.innerHTML = bgGroupTeamLogo(t, g.id, 44) || bgWIco('palette'); } }); }; });
  };
  paint(); document.body.appendChild(ov); try { if (typeof bgKeyboardSafe === 'function') bgKeyboardSafe(ov.querySelector('.modal')); } catch (e) {}
}
'''
CSS = "  .bg-gtm-r{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--bg-border)} html .bg-btn.bg-gtm-l{flex:0 0 56px;width:56px;height:56px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:12px;font-size:22px} .bg-gtm-m{flex:1 1 auto;min-width:0;display:block} .bg-gtm-g{font-weight:700;font-size:15px;color:var(--bg-text)} .bg-gtm-m small{display:block;font-size:12.5px;color:var(--bg-text-muted);overflow-wrap:anywhere} .bg-gtm-days{flex-wrap:wrap} .bg-gtm-n{width:100%;box-sizing:border-box;font-size:16px;min-height:44px;margin-top:4px}\n  .bg-gsc-lg,.bg-1t-lg{flex:0 0 auto;display:inline-flex;align-items:center} html .bg-btn.bg-gsc-ed{margin-top:10px}\n"
A = "' + g.t2.group) : 'Team';\n}\nfunction bgOneTeamSort"
EDITS = [
 ("  .bg-gsc-tabs{display:flex;", CSS + "  .bg-gsc-tabs{display:flex;", 'css'),
 ("function bgOneTeamName(g, t, byPid) {", JS + "function bgOneTeamName(g, t, byPid) {", 'js'),
 ("  return (g.t2 && g.t2.group) ? ('Group ' + g.t2.group) : 'Team';\n}\nfunction bgOneTeamSort", "  { const n = bgGroupTeamName(t, g.t2 && g.t2.groupId); if (n) return n; }   // v2451\n  return (g.t2 && g.t2.group) ? ('Group ' + g.t2.group) : 'Team';\n}\nfunction bgOneTeamSort", 'name'),
 ("  const av = x => '<span class=\"bg-scr-avs bg-1t-av\">'", "  const av = x => { const l = bgGroupTeamLogo(L.t, x.g.t2 && x.g.t2.groupId, 44); return l ? '<span class=\"bg-1t-lg\">' + l + '</span>' : avs(x); }, avs = x => '<span class=\"bg-scr-avs bg-1t-av\">'", 'tile logo'),
 ("function t2OpenLogoPicker(team, after) {\n", "function t2OpenLogoPicker(team, after, o) {   // v2451: o = { name, has, set(logo) } -- a group's logo, saved by whoever asked\n", 'picker sig'),
 ("try { teamName = t2TeamName(t, team); } catch (e) {}   // v2305: C..L too\n", "try { teamName = o ? o.name : t2TeamName(t, team); } catch (e) {}   // v2305: C..L too\n  const put = o ? o.set : l => t2SetTeamLogo(team, l);\n", 'picker name'),
 ("    (t2TeamLogo(t, team) ? '<button class=\"bg-btn bg-btn--danger", "    ((o ? o.has : t2TeamLogo(t, team)) ? '<button class=\"bg-btn bg-btn--danger", 'picker has'),
 ("await t2SetTeamLogo(team, { img: url, k: b.dataset.k });", "await put({ img: url, k: b.dataset.k });", 'picker 1'),
 ("await t2SetTeamLogo(team, { img: dataUrl });", "await put({ img: dataUrl });", 'picker 2'),
 ("close(); await t2SetTeamLogo(team, null);", "close(); await put(null);", 'picker 3'),
 ("if (gn && nm !== 'Group ' + gn) nm = 'Group ' + gn + ' \\u00b7 ' + nm;", "const own = bgGroupTeamName(t, g.t2 && g.t2.groupId); if (gn && !own && nm !== 'Group ' + gn) nm = 'Group ' + gn + ' \\u00b7 ' + nm;", 'scores name'),
 ("return { g: g, name: nm, gn: Number(gn) || 0,", "return { g: g, name: nm, own: own, logo: bgGroupTeamLogo(t, g.t2 && g.t2.groupId, 40), gn: Number(gn) || 0,", 'scores row'),
 ("<div class=\"bg-gsc-r bg-gsc-h\"><div class=\"bg-gsc-m\"><strong>' + escapeHtml(x.name) + '</strong><small>' + join([thru(x.T.n, x.g), sub(x.T)])", "<div class=\"bg-gsc-r bg-gsc-h\">' + (x.logo ? '<span class=\"bg-gsc-lg\">' + x.logo + '</span>' : '') + '<div class=\"bg-gsc-m\"><strong' + (x.own ? ' data-noi18n' : '') + '>' + escapeHtml(x.name) + '</strong><small>' + join([x.own && x.gn ? '<span>Group ' + x.gn + '</span>' : '', thru(x.T.n, x.g), sub(x.T)])", 'scores head'),
 ("'</small>') + '</div>').join('') + '</div>';\n}\nfunction bgPaintGroupScores", "'</small>') + '</div>').join('') + '</div>'\n    + (G.length > 1 && bgGroupTeamOk(t) && t2CanManage(t) ? '<button type=\"button\" class=\"bg-btn bg-btn--full bg-gsc-ed\">Team names and logos</button>' : '');\n}\nfunction bgPaintGroupScores", 'scores button'),
 ("  c.onclick = ev => { const b = ev.target.closest('[data-gsm]');", "  c.onclick = ev => { if (ev.target.closest('.bg-gsc-ed') && _bgGsLast) { const A = _bgGsLast; bgGroupTeamsSheet(A[0], (A[2].t2 && A[2].t2.day) || 1, () => { bgPaintGroupScores.apply(null, A); try { renderBoard(); } catch (e) {} }); return; } const b = ev.target.closest('[data-gsm]');", 'scores click'),
 ("            '<div class=\"t2c-gt\">' + t2esc(_grpLbl) + '</div>' +\n", "            '<div class=\"t2c-gt\">' + bgGroupTeamLogo(t, g.id, 28) + ' ' + t2esc(_grpLbl) + (bgGroupTeamName(t, g.id) ? ' \\u00b7 <span data-noi18n>' + t2esc(bgGroupTeamName(t, g.id)) + '</span>' : '') + '</div>' +\n", 'groups screen'),
 ("    h += '<div class=\"t2c-foot\"><button type=\"button\" class=\"bg-btn\" id=\"t2c-back\">Back</button>", "    if (amCommish && groups.length > 1 && bgGroupTeamOk(t)) h += '<button type=\"button\" class=\"bg-btn bg-btn--full t2c-gtm\" style=\"margin-top:10px\">Team names and logos</button>';   // v2451\n    h += '<div class=\"t2c-foot\"><button type=\"button\" class=\"bg-btn\" id=\"t2c-back\">Back</button>", 'groups button'),
 ("    const bh = body.querySelector('.t2c-build-hcp'); if (bh)", "    { const gm = body.querySelector('.t2c-gtm'); if (gm) gm.onclick = () => bgGroupTeamsSheet(t, dayNumber, () => { render(true); }); }   // v2451\n    const bh = body.querySelector('.t2c-build-hcp'); if (bh)", 'groups wire'),
 ("      if (!name) name = 'Group ' + ((rg.t2 && rg.t2.group) || '?');\n      rows.push({ name: name, total: r.result.teamTotal,", "      if (!name) name = bgGroupTeamName(t, rg.t2 && rg.t2.groupId) || 'Group ' + ((rg.t2 && rg.t2.group) || '?');\n      rows.push({ name: name, total: r.result.teamTotal,", 'best ball line'),
 ("text-overflow:ellipsis\">G' + escapeHtml(String(tm.group)) + ' \\u00b7 ' + escapeHtml(tm.name || '')", "text-overflow:ellipsis\">' + (tm.own ? '<b data-noi18n>' + escapeHtml(tm.own) + '</b>' : 'G' + escapeHtml(String(tm.group))) + ' \\u00b7 ' + escapeHtml(tm.name || '')", 'day standings'),
 ("      byDay[day].teams.push(Object.assign({ group: grp }, entry));", "      byDay[day].teams.push(Object.assign({ group: grp, own: bgGroupTeamName(t, g.t2 && g.t2.groupId) }, entry));", 'day standings name'),
 ("L.filter(T => T.n).map(T => 'Group ' + (T.group || '?') + ' ' + T.txt)", "L.filter(T => T.n).map(T => (bgGroupTeamName(t, T.g.t2 && T.g.t2.groupId) || 'Group ' + (T.group || '?')) + ' ' + T.txt)", 'pot row'),
 # Tyler 12/28, 6:56 PM: a Teams of 3 tourney said "1 not on a team" and opened Team A / Team B. Its groups ARE the teams.
 ("  const od = t2IsOneDay(t);\n  const amCommish = t2CanManage(t);\n  const oldM = document.getElementById('t2-carts-modal');", "  const od = t2IsOneDay(t) || t2IsGroup(t);   // v2451: Teams of 3 / 4 have no Team A and Team B either\n  const amCommish = t2CanManage(t);\n  const oldM = document.getElementById('t2-carts-modal');", 'groups screen: no sides'),
 ("function openT2TeamNamesEditor(onDone) {\n  const t = _t2Current; if (!t) return;\n", "function openT2TeamNamesEditor(onDone) {\n  const t = _t2Current; if (!t) return;\n  if (t2IsGroup(t)) { bgGroupTeamsSheet(t, 1, onDone); return; }   // v2451: the groups are the teams\n", 'names editor'),
 ("  if (isTeam) h += row('teams', '&#127987;&#65039;', 'Team names &amp; logos',", "  if (t2IsGroup(t)) h += row('gteams', '&#127987;&#65039;', 'Team names &amp; logos', 'Optional', bgGroupTeamAny(t) ? 'ok' : '');   // v2451\n  if (isTeam) h += row('teams', '&#127987;&#65039;', 'Team names &amp; logos',", 'settings row'),
 ("  if (isTeam) h += b('teams', '&#127987;&#65039;', 'Teams',", "  if (t2IsGroup(t)) h += b('gteams', '&#127987;&#65039;', 'Team names &amp; logos', 'Optional');   // v2451\n  if (isTeam) h += b('teams', '&#127987;&#65039;', 'Teams',", 'classic row'),
 ("      if (act === 'assign') { return openT2TeamsSheet(", "      if (act === 'gteams') { return bgGroupTeamsSheet(_t2Current || t, d || 1, () => { try { renderT2SettingsHub(_t2Current || t); } catch (e) {} }); }   // v2451\n      if (act === 'assign') { return openT2TeamsSheet(", 'settings tap'),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgGroupTeamsSheet(' in s: print('already applied:', f); continue
    for old, new, name in EDITS:
        assert s.count(old) == 1, (f, name, s.count(old)); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
