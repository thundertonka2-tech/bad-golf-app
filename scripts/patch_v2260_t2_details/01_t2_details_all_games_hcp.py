#!/usr/bin/env python3
"""v2260 (Tyler 12/12): the scheduled-tourney details card shows every game we are playing --
tourney games, cross bets with my group in them, and my group's own games with an
"Edit group games" button -- plus each player's tee and handicap for the tourney."""
import sys
EDITS = [
# 1. the bet rows become a helper so the tourney card can draw more than one list
("""  let bets = '';
  try {
    const gm = (sc && sc.games) || {};
    Object.keys(gm).forEach(k => {""",
"""  let bets = '';
  try { bets = _bgRdBetsHtml((sc && sc.games) || {}); } catch (e) { bets = ''; }
  const row = (lbl, val) => '<div class="bg-rd-row"><span class="bg-rd-l">' + lbl + '</span><span class="bg-rd-v">' + val + '</span></div>';
  return _bgRdSheetHtml(t, sc, { dateTxt: dateTxt, timeTxt: timeTxt, course: course, loc: loc, names: names, ppl: ppl, bets: bets, row: row });
}
function _bgRdBetsHtml(gm) {
  let bets = '';
  try {
    gm = gm || {};
    Object.keys(gm).forEach(k => {""", "bets helper head"),
("""    });
  } catch (e) {}
  const row = (lbl, val) => '<div class="bg-rd-row"><span class="bg-rd-l">' + lbl + '</span><span class="bg-rd-v">' + val + '</span></div>';
  return '<div class="bdg-sheet card bg-rd-sheet" role="dialog" aria-label="Round details"><div class="bdg-grab"></div>'""",
"""    });
  } catch (e) {}
  return bets;
}
function _bgRdSheetHtml(t, sc, x) {
  const dateTxt = x.dateTxt, timeTxt = x.timeTxt, course = x.course, loc = x.loc, names = x.names, ppl = x.ppl, bets = x.bets, row = x.row;
  return '<div class="bdg-sheet card bg-rd-sheet" role="dialog" aria-label="Round details"><div class="bdg-grab"></div>'""", "bets helper tail"),
("""    + '<div class="bg-rd-h">Bets</div>' + (bets ? '<div class="bg-rd-bets">' + bets + '</div>' : '<div class="help-text">No bets set up yet.</div>')
    + (t.notes""",
"""    + '<div class="bg-rd-betsec"><div class="bg-rd-h">Bets</div>' + (bets ? '<div class="bg-rd-bets">' + bets + '</div>' : '<div class="help-text">No bets set up yet.</div>') + '</div>'
    + (t.notes""", "bets section wrapper"),
# 2. the tourney card fills the section with every game, and the handicaps
("""  try { const h = document.querySelector('#bg-rd-ov .bg-rd-h'); if (h && d.grp) h.textContent = 'Group ' + d.grp + ' (' + t.playersList.length + ')'; } catch (e) {}
}""",
"""  try { const h = document.querySelector('#bg-rd-ov .bg-rd-h'); if (h && d.grp) h.textContent = 'Group ' + d.grp + ' (' + t.playersList.length + ')'; } catch (e) {}
  try { _bgT2DetGames(ev, d, t.playersList.map(p => p.name), canRun); } catch (e) {}
  try { _bgT2DetHcps(ev, d); } catch (e) {}
}
/* v2260 (Tyler 12/12: "show all the game we are playing in the tourney including group games and also have a
   button to edit group games here. Also show the players HCP for the tourney"). Three lists on the card:
   the day's tourney games, cross bets one of my group is in, and my group's own games. The organizer gets
   "Edit group games" (the same editor the tourney's Group bets row opens). */
function _bgT2DetGames(ev, d, groupNames, canRun) {
  const sec = document.querySelector('#bg-rd-ov .bg-rd-betsec'); if (!sec) return;
  const s = (ev && ev.settings) || {};
  const h = tx => '<div class="bg-rd-h">' + escapeHtml(tx) + '</div>';
  const list = (rows, empty) => rows ? '<div class="bg-rd-bets">' + rows + '</div>' : '<div class="help-text">' + escapeHtml(empty) + '</div>';
  let html = '';
  let dayG = {}; try { dayG = (s.dayGames && (s.dayGames[d.dayNum] || s.dayGames[String(d.dayNum)])) || {}; } catch (e) { dayG = {}; }
  html += h('Tourney games') + list(_bgRdBetsHtml(dayG), 'No tourney games set up yet.');
  try {   // cross bets with one of my group in them
    const mine = new Set((groupNames || []).map(n => normalizeNameSegment(String(n || ''))));
    const KIND = { match: 'Match Play', nassau: 'Nassau', stroke: 'Stroke Play', quota: 'Quota' };
    let rows = '';
    (typeof bgT2CrossBetsFor === 'function' ? bgT2CrossBetsFor(ev, d.dayNum) : []).forEach(b => {
      if (!b.names.some(n => mine.has(normalizeNameSegment(String(n || ''))))) return;
      let ic = ''; try { ic = (typeof bgGameIconTagged === 'function') ? bgGameIconTagged(b.kind, 28) : ''; } catch (e) { ic = ''; }
      const who = b.names.map(n => { try { return shortNameList(String(n)); } catch (e) { return String(n); } }).join(b.names.length === 2 ? ' vs ' : ', ');
      const amt = (b.value != null && b.value !== '') ? String(b.value) + ' u' : '';
      rows += '<div class="bg-rd-bet"><span class="bg-rd-bic" aria-hidden="true">' + ic + '</span><span class="bg-rd-bn">' + escapeHtml(KIND[b.kind] || 'Cross bet') + '<small class="bg-rd-bsub">' + escapeHtml(who) + '</small></span>' + (amt ? '<span class="bg-rd-ba">' + escapeHtml(amt) + '</span>' : '') + '</div>';
    });
    if (rows) html += h('Cross bets') + '<div class="bg-rd-bets">' + rows + '</div>';
  } catch (e) {}
  if (d.myGid) {
    let grpG = {}; try { grpG = (s.groupGames && s.groupGames[d.myGid]) || {}; } catch (e) { grpG = {}; }
    html += h('Group ' + (d.grp || '') + ' games') + list(_bgRdBetsHtml(grpG), 'No group games yet.');
    if (canRun) html += '<button type="button" class="bg-btn bg-btn--ghost bg-btn--full bg-rd-editgrp">Edit group games</button>';
  }
  sec.innerHTML = html;
  const eb = sec.querySelector('.bg-rd-editgrp');
  if (eb) eb.onclick = async () => {
    if (eb.disabled) return; eb.disabled = true;
    try {
      const ov = document.getElementById('bg-rd-ov'); if (ov) ov.style.display = 'none';
      await openT2GroupGamesConfig(ev.id, d.myGid, Number(d.dayNum) || 1);
    } catch (e) { try { showToast('Could not open the group games'); } catch (e2) {} }
    finally { try { eb.disabled = false; } catch (e) {} }
  };
}
/* The handicap each player plays off in this tourney, under his name: the roster index turned into the course
   handicap for his tee (the same _t2CourseHcpAtLaunch the start uses), with the tourney's allowance %.
   Like the round card, "off the lowest" is not applied (it changes strokes given, not the handicap played off). */
async function _bgT2DetHcps(ev, d) {
  try {
    if (!ev || !ev.id || !d || !d.myGid) return;
    const s = ev.settings || {};
    const [players, mem] = await Promise.all([t2GetPlayers(ev.id), t2GetGroupMembers(d.myGid)]);
    const pById = {}; (players || []).forEach(p => { if (p) pById[p.id] = p; });
    const dc = (s.dayCourses && (s.dayCourses[d.dayNum] || s.dayCourses[String(d.dayNum)])) || null;
    let pars = (typeof STANDARD_PARS !== 'undefined') ? STANDARD_PARS.slice() : [], tees = [];
    if (dc && dc.id) { try { const sc = await getCourseScorecard(dc.id); if (sc && sc.pars) { pars = sc.pars.slice(); tees = (sc.tees || []).slice(); } } catch (e) {} }
    try { const dh = bgDayHolesOf(ev, d.dayNum); if (dh && (dh.mode === 'front9' || dh.mode === 'back9') && pars.length >= 18) { const f = dh.mode === 'front9' ? 0 : 9; pars = pars.slice(f, f + 9); } } catch (e) {}
    const allPT = s.playerTees || {};
    const dayTees = Object.assign({}, allPT[(dc && dc.id) || ''] || {});
    try { const labels = new Set(tees.map(te => te.label)); Object.keys(allPT).forEach(k => { const m = allPT[k] || {}; Object.keys(m).forEach(pid => { if (!dayTees[pid] && labels.has(m[pid])) dayTees[pid] = m[pid]; }); }); } catch (e) {}
    let rules = null; try { rules = _t2DayHcpRules(ev, d.dayNum, pars); } catch (e) { rules = null; }
    const byName = {};
    (mem || []).forEach(m => {
      const tp = pById[m.tournament_player_id]; if (!tp) return;
      const tee = dayTees[m.tournament_player_id] || (tees.length === 1 ? tees[0].label : '') || '';
      let txt = '';
      if (rules && rules.noHandicaps) txt = 'Gross';
      else {
        const ix = parseFloat(tp.handicap); if (!isFinite(ix)) { byName[normalizeNameSegment(String(tp.display_name || ''))] = { tee: tee, hcp: '' }; return; }
        let ch = _t2CourseHcpAtLaunch(ix, tee || null, tees, pars, tp.display_name);
        try { const pct = rules && rules.pct; if (pct != null && pct !== '' && Number(pct) !== 100) ch = bgHcpPct(ch, pct); } catch (e) {}
        txt = ch < 0 ? '+' + Math.abs(ch) : String(ch);
      }
      byName[normalizeNameSegment(String(tp.display_name || ''))] = { tee: tee, hcp: txt };
    });
    const ov = document.getElementById('bg-rd-ov'); if (!ov || ov.style.display === 'none') return;
    if (!ov.querySelector('.bg-rd-betsec .bg-rd-h')) return;
    const title = ov.querySelector('.bg-rd-title'); if (title && ev.name && String(title.textContent || '').indexOf(String(ev.name)) !== 0) return;   // another card opened meanwhile
    const cells = ov.querySelectorAll('.bg-rd-ppl .bg-rd-p');
    const names = String((d && d._who) || '').split(',').map(x => x.trim()).filter(Boolean);
    cells.forEach((cell, i) => {
      try {
        if (cell.querySelector('.bg-rd-pth')) return;
        const x = byName[normalizeNameSegment(String(names[i] || ''))]; if (!x || !(x.tee || x.hcp)) return;
        const dot = x.tee ? '<span class="bg-rd-tdot" style="background:' + bgTeeColor(x.tee) + '"></span>' : '';
        const tl = x.tee.length > 7 ? (x.tee.indexOf('/') > 0 ? x.tee.split('/').map(z => z.trim().charAt(0).toUpperCase()).join('/') : x.tee.slice(0, 6) + '.') : x.tee;
        const txt = x.tee ? (tl + (x.hcp ? ' \\u00B7 ' + x.hcp : '')) : ('HCP ' + x.hcp);
        const sp = document.createElement('span'); sp.className = 'bg-rd-pth'; sp.innerHTML = dot + escapeHtml(txt); cell.appendChild(sp);
      } catch (e) {}
    });
  } catch (e) {}
}""", "t2 details: games + hcps"),
("""  const d = (r && r.t2Det) || {}; const ev = d.ev || {}; const tl = r.t2Tile || {};
  let canRun = false; try { canRun = t2CanManage(ev); } catch (e) {}""",
"""  const d = Object.assign({}, (r && r.t2Det) || {}); const ev = d.ev || {}; const tl = r.t2Tile || {};
  d._who = String(tl.who || '');   // v2260: full names, in card order, for the handicap line
  let canRun = false; try { canRun = t2CanManage(ev); } catch (e) {}""", "t2 details: names for hcp"),
("""  .bg-rd-bets{ display:flex; flex-direction:column; gap:6px; }""",
"""  .bg-rd-bets{ display:flex; flex-direction:column; gap:6px; }
  .bg-rd-bsub{ display:block; font-size:12px; font-weight:500; color:var(--bg-text-muted, var(--text-muted)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .bg-rd-editgrp{ margin-top:10px; }""", "css"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
