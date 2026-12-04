import sys, re
def tag_lines(s):
    """Tag each chip push in gpsMyStatuses with its game (gk) and, where the place is fixed, its side."""
    a = s.index('function gpsMyStatuses(g, res, myId) {')
    b = s.index('\nfunction ', a + 10)
    body = s[a:b]
    T = [
      ("out.push({ label: icon + ' ' + initials(hd.pid),", "out.push({ gk: (c.greenie ? 'p3greenie' : 'ctp'), side: 'left', label: icon + ' ' + initials(hd.pid),", 1),
      ("out.push({ label: icon, text: (c.greenie ? T('Greenie') : T('CTP'))", "out.push({ gk: (c.greenie ? 'p3greenie' : 'ctp'), side: 'left', label: icon, text: (c.greenie ? T('Greenie') : T('CTP'))", 1),
      ("out.push({ label: bgGameIcon('p3greenie')", "out.push({ gk: 'p3greenie', side: 'left', label: bgGameIcon('p3greenie')", 2),
      ("out.push({ label: bgGameIcon('match') + ' ' + initials(oppId)", "out.push({ gk: 'matchPlay', side: 'left', label: bgGameIcon('match') + ' ' + initials(oppId)", 1),
      ("out.push({ label: bgGameIcon('teamMatch')", "out.push({ gk: 'teamMatch', label: bgGameIcon('teamMatch')", 1),
      ("out.push({ label: bgGameIcon('teamLowball')", "out.push({ gk: 'teamLowball', label: bgGameIcon('teamLowball')", 1),
      ("out.push({ label: bgGameIcon('comboScore')", "out.push({ gk: 'comboScore', label: bgGameIcon('comboScore')", 1),
      ("out.push({ label: bgGameIcon('nassau') + ' ' + segShort", "out.push({ gk: 'nassau', side: (ids.length < (g.players || []).length ? 'left' : 'right'), label: bgGameIcon('nassau') + ' ' + segShort", 3),
      ("out.push({ label: bgGameIcon('quota')", "out.push({ gk: 'quota', dupOfRight: true, label: bgGameIcon('quota')", 3),
      ("out.push({ label: '\U0001F525 ' + segShort", "out.push({ gk: 'huckles', side: 'left', label: '\U0001F525 ' + segShort", 2),
      ("out.push({ label: bgGameIcon('birdiePool')", "out.push({ gk: 'birdiePool', label: bgGameIcon('birdiePool')", 3),
      ("out.push({ label: bgGameIcon('skins') + ' \\ud83c\\udfc6'", "out.push({ gk: 'skins', side: 'right', label: bgGameIcon('skins') + ' \\ud83c\\udfc6'", 1),
      ("out.push({ label: bgGameIcon('skins'), text: won", "out.push({ gk: 'skins', label: bgGameIcon('skins'), text: won", 1),
      ("out.push({ label: bgGameIcon(potLbl[pot.key] || pot.key) + ' \\ud83c\\udfc6'", "out.push({ gk: (potLbl[pot.key] || pot.key), side: 'right', dupOfRight: (potLbl[pot.key] === 'lowNetPool'), label: bgGameIcon(potLbl[pot.key] || pot.key) + ' \\ud83c\\udfc6'", 1),
      ("out.push({ label: bgGameIcon(cfgKey), text: 'live'", "out.push({ gk: cfgKey, dupOfRight: cfgKey === 'lowNetPool', label: bgGameIcon(cfgKey), text: 'live'", 1),
      ("out.push({ label: bgGameIcon(cfgKey), text: (i === 0", "out.push({ gk: cfgKey, dupOfRight: cfgKey === 'lowNetPool', label: bgGameIcon(cfgKey), text: (i === 0", 1),
      ("out.push({ label: lbl, text, cls });", "out.push({ gk: key, label: lbl, text, cls });", 1),
      ("out.push({ label: bgGameIcon('wolf')", "out.push({ gk: 'wolf', label: bgGameIcon('wolf')", 1),
      ("out.push({ label: bgGameIcon('hammer')", "out.push({ gk: 'hammer', label: bgGameIcon('hammer')", 1),
      ("out.push({ label: bgGameIcon('banker')", "out.push({ gk: 'banker', label: bgGameIcon('banker')", 1),
    ]
    for o, n, cnt in T:
        c = body.count(o)
        assert c == cnt, ('tag', o[:60], c, cnt)
        body = body.replace(o, n)
    assert body.count('out.push({ label') == 0, ('untagged push left', body.count('out.push({ label'))
    return s[:a] + body + s[b:]

P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2217';""", """const BG_BUILD = 'v2026.11.2218';""", 'build')
add("""<!--BGVER=v2026.11.2217-->""", """<!--BGVER=v2026.11.2218-->""", 'bgver')
# quota side chips are left by definition
add("""      out.push({ label: ic, ik: 'quota', text: text,""", """      out.push({ gk: 'quota', side: 'left', label: ic, ik: 'quota', text: text,""", 'qside')
# right-hand chip column, top of the right stack
add("""  <div id="gps-right-stack">
""", """  <div id="gps-right-stack">
    <!-- v2218: the whole-group / tournament games as chips (Tyler 12/4: right = main group game, left = cross and part-group bets) -->
    <div id="gps-rs-mm"></div>
""", 'right col')
add("""  .gps-mm .mm-lbl { font-size: 10px;""", """  /* v2218: whole-group game chips ride the right stack, right-aligned */
  #gps-rs-mm { display: flex; flex-direction: column; gap: 4px; align-items: flex-end; }
  #gps-rs-mm:empty { display: none; }
  #gps-rs-mm .gps-mm { pointer-events: auto; cursor: pointer; }
  #gps-overlay.gps-zoomed-in #gps-rs-mm, #gps-overlay.preview #gps-rs-mm { display: none !important; }
  .gps-mm .mm-lbl { font-size: 10px;""", 'css')
# split + paint
add("""  try { if (typeof bgQuotaSideChips === 'function') bgQuotaSideChips(g, myId).forEach(s => statuses.push(s)); } catch (e) {}   // v2217: Quota bets that aren't the whole group
  statuses = statuses.slice(0, 6);  // matches + huckles, stacked""",
"""  try { if (typeof bgQuotaSideChips === 'function') bgQuotaSideChips(g, myId).forEach(s => statuses.push(s)); } catch (e) {}   // v2217: Quota bets that aren't the whole group
  let _rightChips = [];
  try { const _sp = bgGpsSplitChips(g, res, myId, statuses); statuses = _sp.left; _rightChips = _sp.right; } catch (e) {}   // v2218
  try { _bgPaintRightChips(_rightChips); } catch (e) {}
  statuses = statuses.slice(0, 6);  // matches + huckles, stacked""", 'split')
add("""function updateGpsMoneyMatch() {""",
"""/* v2218 (Tyler 12/4: "check and make sure we do this for every game and every bet possible and that we don't have
   any missing games" -- then: add all 12 missing, move the whole-group games right, drop the left duplicates).
   Every game on the card gets a chip or a bubble, on the side that fits it:
     LEFT  -- 1v1 Match Play, Nassau pairs, Huckles, cross-group bets, Quota bets for only some of the card,
              CTP and Greenies (Tyler: "Keep both on the left"), and the money pill.
     RIGHT -- anything the whole group (or the whole tournament) plays.
   A game is "whole group" when its participants are every player on the card (or it is a field/event game).
   The right side's own bubbles (Quota, Stableford, 11's, BBB, Splix, Niners, Long Putt / Drive, Pot of Gold,
   Low Net Pool) already cover those games, so their left copies are dropped and no extra chip is made. */
const BG_GPS_RIGHT_BUBBLE_KEYS = ['quota', 'teamQuota', 'stableford', 'elevens', 'teamElevens', 'bingoBangoBongo', 'splixSixes', 'niners', 'longPutt', 'longDrive', 'potofgold', 'lowNetPool'];
const BG_GPS_NO_CHIP_KEYS = ['quotaMore', 'junk'];   // quotaMore: its own chips (bgQuotaSideChips); junk: its dots ride the score screen, units in the money pill
function _bgGpsWholeGroup(g, cfg) {
  try {
    if (!cfg) return true;
    if (cfg.fieldOnly || cfg._t2field || cfg.scope === 'field') return true;
    const parts = (typeof getParticipants === 'function') ? getParticipants(g, cfg) : (g.players || []);
    return !parts || parts.length >= (g.players || []).length;
  } catch (e) { return true; }
}
function bgGpsGenericChip(g, res, key, myId) {
  try {
    const r = res && res.results && (res.results[key] || res.results['grp:' + key]);
    const mc = (typeof bgMainCfg === 'function') ? bgMainCfg(g, key) : null;
    const cfg = mc ? mc.cfg : null;
    if (!cfg) return null;
    try { const parts = (typeof getParticipants === 'function') ? getParticipants(g, cfg) : (g.players || []); if (parts && parts.length && !parts.some(p => p && p.id === myId)) return null; } catch (e) {}
    const num = v => (v != null && isFinite(Number(v))) ? Number(v) : null;
    const sg = v => v > 0 ? '+' + bgWhole(v) : (v < 0 ? '\\u2212' + bgWhole(Math.abs(v)) : 'E');
    let text = '', cls = 'even';
    let m = null;
    try { (res.byGame || []).forEach(b => { if (b && (b.key === key || b.key === 'grp:' + key) && b.money) m = num(b.money[myId]); }); } catch (e) {}
    if (m == null && r && r.money) m = num(r.money[myId]);
    if (m != null && m !== 0) { text = sg(m); cls = m > 0 ? 'pos' : 'neg'; }
    else if (r && r.result && num(r.result[myId]) != null) { const v = num(r.result[myId]); text = (v > 0 ? '+' : (v < 0 ? '\\u2212' : '')) + Math.abs(v); cls = v > 0 ? 'pos' : (v < 0 ? 'neg' : 'even'); }
    else if (r && r.points && num(r.points[myId]) != null) { text = num(r.points[myId]) + ' pts'; }
    else if (m === 0) { text = 'E'; }
    else { text = 'live'; }
    let ic = ''; try { ic = bgGameIcon(key) || ''; } catch (e) {}
    let nm = key; try { nm = (typeof BG_GAME_LABELS !== 'undefined' && BG_GAME_LABELS[key]) || key; } catch (e) {}
    return { gk: key, label: ic || nm, ik: key, text: text, cls: cls, side: _bgGpsWholeGroup(g, cfg) ? 'right' : 'left', title: nm };
  } catch (e) { return null; }
}
function bgGpsSplitChips(g, res, myId, statuses) {
  const left = [], right = [];
  const games = Object.assign({}, (g && g.groupGames) || {}, (g && g.games) || {});
  const active = Object.keys(games).filter(k => { const c = games[k]; return c && !(Array.isArray(c) && !c.length) && c.enabled !== false; });
  // 1) drop the left copies of games the right side's own bubbles already show
  let list = (statuses || []).filter(s => !(s && s.dupOfRight && s.side !== 'left' && BG_GPS_RIGHT_BUBBLE_KEYS.indexOf(s.gk) >= 0 && active.indexOf(s.gk) >= 0));
  // 2) every active game that still has nothing on screen gets a chip of its own
  const covered = {}; list.forEach(s => { if (s && s.gk) covered[s.gk] = 1; });
  if (covered.matchPlay) covered.match = 1;
  active.forEach(k => {
    if (covered[k] || BG_GPS_RIGHT_BUBBLE_KEYS.indexOf(k) >= 0 || BG_GPS_NO_CHIP_KEYS.indexOf(k) >= 0) return;
    if ((k === 'match' || k === 'matchPlay') && (covered.match || covered.matchPlay)) return;
    const c = bgGpsGenericChip(g, res, k, myId);
    if (c) { list.push(c); covered[k] = 1; }
  });
  // 3) sides
  list.forEach(s => {
    if (!s) return;
    let side = s.side;
    if (!side) {
      if (s.cross) side = 'left';
      else if (!s.gk) side = 'left';
      else { const mc = (typeof bgMainCfg === 'function') ? bgMainCfg(g, s.gk) : null; side = _bgGpsWholeGroup(g, mc ? mc.cfg : null) ? 'right' : 'left'; }
    }
    (side === 'right' ? right : left).push(s);
  });
  return { left: left, right: right };
}
function _bgPaintRightChips(chips) {
  const box = document.getElementById('gps-rs-mm');
  if (!box) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = (chips || []).slice(0, 6);
  box.innerHTML = list.map((s, i) => '<div class="gps-mm ' + (s.cls || 'even') + '" data-rs-i="' + i + '"' + (s.title ? ' title="' + esc(s.title) + '"' : '') + ' style="display:flex">'
    + '<span class="mm-lbl mm-ic">' + ((typeof bgGameIconLeadHtml === 'function') ? bgGameIconLeadHtml(s.label, 20, s.ik || s.gk) : esc(s.label)) + '</span>' + esc(s.text) + '</div>').join('');
  box.onclick = function (ev) {
    let s = null; try { const c = ev && ev.target && ev.target.closest ? ev.target.closest('[data-rs-i]') : null; s = c ? list[Number(c.dataset.rsI)] : null; } catch (e) { s = null; }
    try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e) {}
    try { gpsView.close(); } catch (e) {}
    try { const _ov = document.getElementById('gps-overlay'); if (_ov) _ov.classList.remove('open', 'viewing', 'map-only', 'spectating'); document.body.classList.remove('gps-open'); } catch (e) {}
    try {
      if (s && s.gk && typeof bgGoGameTile === 'function') { const nm = String((typeof BG_GAME_LABELS !== 'undefined' && BG_GAME_LABELS[s.gk]) || s.gk).toLowerCase(); bgGoGameTile(s.ik || s.gk ? bgGtChipMatcher(s) : new RegExp(nm, 'i')); }
      else switchTab('board');
    } catch (e) { try { switchTab('board'); } catch (e2) {} }
  };
}
function updateGpsMoneyMatch() {""", 'split fns')
# when the whole left column hides, clear the right chips too
add("""  const hide = () => { wrap.style.display = 'none'; if (moneyEl) moneyEl.style.display = 'none'; if (matchesEl) matchesEl.innerHTML = ''; };
  const g = state.game;
  if (!g || !Array.isArray(g.players) || !g.players.length || typeof computeAllGameMoney !== 'function') return hide();""",
"""  const hide = () => { wrap.style.display = 'none'; if (moneyEl) moneyEl.style.display = 'none'; if (matchesEl) matchesEl.innerHTML = ''; try { const _rs = document.getElementById('gps-rs-mm'); if (_rs) _rs.innerHTML = ''; } catch (e) {} };
  const g = state.game;
  if (!g || !Array.isArray(g.players) || !g.players.length || typeof computeAllGameMoney !== 'function') return hide();""", 'hide right')

for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    s = tag_lines(s)
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
# follow-up: junk dropped from BG_GPS_NO_CHIP_KEYS (Tyler: add all 12); right-chip taps find the game tile by its
# label (regex-escaped), since icons are shared between games.
# follow-up 2: bgGpsHidePartialBubbles (runs after the right bubbles refresh) hides a right bubble whose game only part
# of the card plays; bgGpsSplitChips then gives it a LEFT chip. Left duplicates of right-bubble games are dropped only
# when the game is whole-group (Quota always: its part-group case has bgQuotaSideChips). Match Play generic -> left.
