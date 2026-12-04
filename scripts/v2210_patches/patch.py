import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2209';""", """const BG_BUILD = 'v2026.11.2210';""", 'build')
add("""<!--BGVER=v2026.11.2209-->""", """<!--BGVER=v2026.11.2210-->""", 'bgver')

# A + B: Home taps
add("""      else if (r.kind === 'scheduled') { try { if (r.tourney && r.tourney.type === 'teetime' && typeof timesOpenDetail === 'function') {""",
"""      else if (r.kind === 'scheduled' && r.tourney && typeof bgOpenRoundDetails === 'function') { try { bgOpenRoundDetails(r.tourney); } catch (e) {} }   // v2210 (Tyler 12/3): date, time, location and the bets first
      else if (r.kind === 'scheduled') { try { if (r.tourney && r.tourney.type === 'teetime' && typeof timesOpenDetail === 'function') {""", 'home sched tap')
add("""        if (r.evKind === 't2') { try { bgOpenT2Event(r.tid); } catch (e) {} }   // v1796: same screen as the Rounds tab""",
"""        if (r.evKind === 't2') { try { openT2Home(r.tid); } catch (e) { try { bgOpenT2Event(r.tid); } catch (e2) {} } }   // v2210 (Tyler 12/3): the tournament page every player sees, not the setup hub""", 'home t2 tap')

# B: the details sheet
add("""async function bgOpenT2Event(tid) {""",
r"""/* v2210 (Tyler 12/3: "For regular rounds I click on it here it should tell me date time location, and what
   bets are being played."): a read-only sheet for a scheduled round. "Round options" opens what the tap used
   to open (the Times detail for a tee time, the round's action sheet otherwise), so Start / Edit / Delete stay. */
function _bgRdPrevOpen(t) {
  try {
    if (t && t.type === 'teetime' && typeof timesOpenDetail === 'function') { try { switchTab('times'); } catch (e2) {} setTimeout(function () { try { timesOpenDetail(t.id); } catch (e3) {} }, 250); return; }
    openTourneyActions(t);
  } catch (e) {}
}
function bgRoundDetailsHtml(t) {
  t = t || {};
  const sc = t.savedConfig || null;
  let dateTxt = 'No date yet';
  try { if (t.date) dateTxt = new Date(t.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); } catch (e) {}
  let timeTxt = ''; try { timeTxt = t.time ? fmtClock12(t.time) : ''; } catch (e) { timeTxt = String(t.time || ''); }
  const course = String(t.course || (sc && sc.course) || t.name || '');
  let loc = ''; try { loc = (typeof courseLocFor === 'function') ? (courseLocFor(course) || '') : ''; } catch (e) { loc = ''; }
  let names = [];
  try {
    if (Array.isArray(t.playersList) && t.playersList.length) names = t.playersList.filter(p => p && p.status !== 'declined' && p.status !== 'removed').map(p => String(p.name || ((p.first || '') + ' ' + (p.last || ''))).trim());
    else if (sc && Array.isArray(sc.players) && sc.players.length) names = sc.players.map(p => String((p && p.name) || p || '').trim());
    else names = String(t.players || '').split(',').map(s => s.trim());
  } catch (e) { names = []; }
  names = names.filter(Boolean);
  const ppl = names.map(n => {
    let av = ''; try { av = bgAvCircleHtml({ name: n }, 'bg-ss-av bg-rd-av', 'bg-ss-av-photo'); } catch (e) { av = ''; }
    let sh = n; try { sh = shortNameList(n); } catch (e) {}
    return '<span class="bg-rd-p">' + av + '<span class="bg-rd-pn">' + escapeHtml(sh) + '</span></span>';
  }).join('');
  let bets = '';
  try {
    const gm = (sc && sc.games) || {};
    Object.keys(gm).forEach(k => {
      const cfg = gm[k]; if (!cfg || cfg.enabled === false) return;
      let line = ''; try { const o = {}; o[k] = cfg; line = (eventSideBetLines({ games: o })[0]) || k; } catch (e) { line = k; }
      if (Array.isArray(cfg)) { if (!cfg.length) return; line = (k === 'quotaMore' ? 'More Quota bets' : line.split(' · ')[0]) + ' · ' + cfg.length; }
      const parts = line.split(' · ');
      let ic = ''; try { ic = (typeof bgGameIconTagged === 'function') ? bgGameIconTagged(k === 'quotaMore' ? 'quota' : k, 28) : ''; } catch (e) { ic = ''; }
      let amt = parts[1] || '';
      if (amt && !Array.isArray(cfg)) amt = amt + (cfg.buyin != null && (cfg.value == null || cfg.value === '') ? ' entry' : ' u');
      bets += '<div class="bg-rd-bet"><span class="bg-rd-bic" aria-hidden="true">' + ic + '</span><span class="bg-rd-bn">' + escapeHtml(parts[0]) + '</span>' + (amt ? '<span class="bg-rd-ba">' + escapeHtml(amt) + '</span>' : '') + '</div>';
    });
  } catch (e) {}
  const row = (lbl, val) => '<div class="bg-rd-row"><span class="bg-rd-l">' + lbl + '</span><span class="bg-rd-v">' + val + '</span></div>';
  return '<div class="bdg-sheet card bg-rd-sheet" role="dialog" aria-label="Round details"><div class="bdg-grab"></div>'
    + '<div class="bg-rd-title">' + escapeHtml(t.name || course || 'Round') + '</div>'
    + '<div class="bg-rd-rows">'
      + row('Date', escapeHtml(dateTxt))
      + row('Tee time', escapeHtml(timeTxt || 'Not set'))
      + row('Course', escapeHtml(course || 'Not set') + (loc ? '<small>' + escapeHtml(loc) + '</small>' : ''))
      + (t.createdBy ? row('Set up by', escapeHtml(String(t.createdBy))) : '')
    + '</div>'
    + (ppl ? '<div class="bg-rd-h">Players (' + names.length + ')</div><div class="bg-rd-ppl">' + ppl + '</div>' : '')
    + '<div class="bg-rd-h">Bets</div>' + (bets ? '<div class="bg-rd-bets">' + bets + '</div>' : '<div class="help-text">No bets set up yet.</div>')
    + (t.notes && String(t.notes).trim() ? '<div class="bg-rd-h">Special rules</div><div class="help-text" style="white-space:pre-wrap">' + escapeHtml(String(t.notes).trim()) + '</div>' : '')
    + '<div class="bdg-sheet-btns"><button type="button" class="bg-btn bg-btn--primary bg-btn--full bg-rd-more">Round options</button><button type="button" class="bg-btn bg-btn--ghost bg-btn--full bg-rd-close">Close</button></div></div>';
}
function bgOpenRoundDetails(t) {
  if (!t) return;
  let ov = document.getElementById('bg-rd-ov');
  if (!ov) { ov = document.createElement('div'); ov.id = 'bg-rd-ov'; ov.className = 'bdg-ov'; document.body.appendChild(ov); ov.addEventListener('click', e => { if (e.target === ov) ov.style.display = 'none'; }); }
  ov.innerHTML = bgRoundDetailsHtml(t);
  ov.style.display = 'flex';
  const close = () => { ov.style.display = 'none'; };
  const c = ov.querySelector('.bg-rd-close'); if (c) c.onclick = close;
  const m = ov.querySelector('.bg-rd-more'); if (m) m.onclick = () => { close(); _bgRdPrevOpen(t); };
}
try { window.bgOpenRoundDetails = bgOpenRoundDetails; } catch (e) {}
async function bgOpenT2Event(tid) {""", 'details sheet')

add("""  .bdg-ov{ position:fixed; inset:0; z-index:9000;""",
"""  /* v2210: scheduled round details sheet */
  .bg-rd-sheet{ max-height:88vh; overflow:auto; }
  .bg-rd-title{ font-size:20px; font-weight:800; margin:4px 0 10px; }
  .bg-rd-rows{ display:flex; flex-direction:column; border:1px solid var(--bg-border, var(--border)); border-radius:12px; overflow:hidden; }
  .bg-rd-row{ display:flex; justify-content:space-between; gap:12px; padding:10px 12px; border-top:1px solid var(--bg-border, var(--border)); }
  .bg-rd-row:first-child{ border-top:0; }
  .bg-rd-l{ color:var(--bg-text-muted, var(--text-muted)); font-size:14px; flex:0 0 auto; }
  .bg-rd-v{ font-weight:700; font-size:15px; text-align:right; min-width:0; overflow-wrap:anywhere; display:flex; flex-direction:column; align-items:flex-end; }
  .bg-rd-v small{ font-weight:500; font-size:12.5px; color:var(--bg-text-muted, var(--text-muted)); }
  .bg-rd-h{ font-size:13px; font-weight:800; text-transform:uppercase; letter-spacing:.04em; color:var(--bg-text-muted, var(--text-muted)); margin:16px 0 8px; }
  .bg-rd-ppl{ display:flex; flex-wrap:wrap; gap:12px 14px; }
  .bg-rd-p{ display:flex; flex-direction:column; align-items:center; gap:4px; width:62px; }
  .bg-rd-p .bg-ss-av{ width:44px; height:44px; font-size:15px; }
  .bg-rd-pn{ font-size:12.5px; text-align:center; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:62px; }
  .bg-rd-bets{ display:flex; flex-direction:column; gap:6px; }
  .bg-rd-bet{ display:flex; align-items:center; gap:10px; padding:8px 10px; border:1px solid var(--bg-border, var(--border)); border-radius:12px; background:var(--bg-surface, var(--surface)); }
  .bg-rd-bic{ width:28px; height:28px; flex:0 0 28px; display:flex; align-items:center; justify-content:center; }
  .bg-rd-bic img{ width:28px; height:28px; }
  .bg-rd-bn{ flex:1; font-weight:700; font-size:15px; min-width:0; }
  .bg-rd-ba{ font-weight:700; font-size:14px; color:var(--bg-brand, var(--accent)); white-space:nowrap; }
  .bdg-ov{ position:fixed; inset:0; z-index:9000;""", 'css')

# C: Save never hangs on the cloud; lands on Rounds
add("""async function saveScheduledRoundEdits(setup) {
  if (!state.editingTourneyId) return false;
  const { savedConfig, cleanPlayers } = _buildTourneySavedConfig(setup);
  let list = await getTourneys();""",
"""async function saveScheduledRoundEdits(setup) {
  if (!state.editingTourneyId) return false;
  const { savedConfig, cleanPlayers } = _buildTourneySavedConfig(setup);
  /* v2210 (Tyler 12/3: "when I clicked save it should have saved and took me back to the round tab. It just
     sit there."): the save waited on the cloud with no time limit. The phone copy is written first and stays
     marked unsaved until the cloud confirms (the 15 s retry finishes it), so after a few seconds we move on. */
  const _cap = (p, ms, fb) => Promise.race([p, new Promise(r => setTimeout(() => r(fb), ms))]);
  let list = await _cap(getTourneys(), 4000, null);
  if (!Array.isArray(list)) { try { list = JSON.parse(localStorage.getItem(KEY_TOURNEYS) || '[]'); } catch (e) { list = []; } }""", 'save cap read')
add("""  await saveTourneys(list);
  try { _teePush.forEach(u => _timesPushInvite(u, list[idx], true)); } catch (e) {}
  state.pendingTourneySetup = null;
  state.editingTourneyId = null;""",
"""  await _cap(saveTourneys(list), 3500, null);   // v2210
  try { _teePush.forEach(u => _timesPushInvite(u, list[idx], true)); } catch (e) {}
  state.pendingTourneySetup = null;
  state.editingTourneyId = null;""", 'save cap write')
add("""  renderTourneyList();
  renderHome();
  try { if (typeof switchTab === 'function') switchTab('home'); } catch (e) {}
  showToast('Round updated ✓');""",
"""  try { if (typeof switchTab === 'function') switchTab('rounds'); } catch (e) {}   // v2210: back to the Rounds tab
  try { renderTourneyList(); } catch (e) {}
  try { renderHome(); } catch (e) {}
  showToast('Round updated ✓');""", 'save to rounds')
add("""    if (state.editingTourneyId) {
      try { if (await saveScheduledRoundEdits(setup)) return; } catch (e) {}
    }""",
"""    if (state.editingTourneyId) {
      const _sb = $('btn-save-tourney'); const _sbTxt = _sb ? _sb.innerHTML : '';
      try { if (_sb) { _sb.disabled = true; _sb.textContent = 'Saving\\u2026'; } } catch (e) {}   // v2210: the tap shows straight away
      let _ok = false;
      try { _ok = await saveScheduledRoundEdits(setup); } catch (e) { console.warn('save edits', e); }
      try { if (_sb) { _sb.disabled = false; _sb.innerHTML = _sbTxt || 'Save'; } } catch (e) {}
      if (_ok) return;
      try { const _l = await getTourneys(); const _x = (_l || []).find(x => x && x.id === state.editingTourneyId); if (_x && !_x.isTemplate) { showToast('Couldn\\u2019t save \\u2014 try again'); return; } } catch (e) {}   // v2210: never drop into the schedule form for an existing round
    }""", 'save btn')

for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old)
        assert c == 1, (f, name, c)
        s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s)
    print('patched', f)
# follow-up applied after this script: in bgRoundDetailsHtml, right after `const parts = line.split(...)`,
# parts[0] takes BG_GAME_LABELS[k] when the app has its own name for the game ("Dynamic Vegas").
