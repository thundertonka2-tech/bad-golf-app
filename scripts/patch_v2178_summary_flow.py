import re
for f in ['golf-app.html','www/index.html']:
    s=open(f,encoding='utf-8').read()
    E=[]
    # 1. tournament: no Final standings / group Quota list (the tiles + Unit totals carry them)
    E.append(("""  html += `</div>`;
  const _fsCut = html.length;""","""  html += `</div>`;
  // v2178 (Tyler 12/02: "The round complete screen needs the same change we did for the tournament leaderboard ... duplicate
  // info"): a tournament round runs Pools, Scorecard, Games, Unit totals, Who pays who, Per-game breakdown -- the group's
  // Final standings (its own units, usually 0) and the group Quota list repeat what those already say.
  const _isT2Sum = !!(g.t2 && g.t2.tournamentId);
  if (_isT2Sum) html = '';
  const _fsCut = html.length;"""))
    E.append(("""  if (!_quotaTile && g.games.quota && quota && quota.result) {""","""  if (!_isT2Sum && !_quotaTile && g.games.quota && quota && quota.result) {"""))
    E.append(("""      html += `<h3 style="margin:0 0 8px">${bgGameIconPrefix('quota')}Quota</h3>`;""","""      html += `<h3 style="margin:0 0 8px">Quota</h3>`;"""))
    E.append(("""    html += `<h3 style="margin:0 0 8px">🏹 Team Quota (4-man)</h3>`;""","""    html += `<h3 style="margin:0 0 8px">Team Quota (4-man)</h3>`;"""))
    E.append(("""    html += `<h3 style="margin:0 0 8px">🏹 Team Quota</h3>`;
    html += `<div style="border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:14px">
      <div style="font-weight:600;color:var(--danger-text)">""","""    html += `<h3 style="margin:0 0 8px">Team Quota</h3>`;
    html += `<div style="border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:14px">
      <div style="font-weight:600;color:var(--danger-text)">"""))
    E.append(("""    html += `<h3 style="margin:0 0 8px">🏹 Team Quota</h3>`;
    html += `<div style="border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:14px">
      <div style="display:flex;justify-content:space-between"><div><strong>A</strong>""","""    html += `<h3 style="margin:0 0 8px">Team Quota</h3>`;
    html += `<div style="border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:14px">
      <div style="display:flex;justify-content:space-between"><div><strong>A</strong>"""))
    E.append(("""    html += `<h3 style="margin:0 0 8px">⛳ ${lblBits.join(' & ')}</h3>`;""","""    html += `<h3 style="margin:0 0 8px">${lblBits.join(' & ')}</h3>`;"""))
    # 2. tournament top: pools placeholder; Games + Unit totals after the scorecard
    E.append(("""    _topHtml += '<h3 style="margin:0 0 8px">Tournament total</h3><div id="summary-payout-board" style="margin-bottom:14px"><div class="help-text" style="padding:16px;text-align:center">Loading combined award…</div></div>';""",
"""    _topHtml += '<div id="summary-pools" hidden></div>';
    _t2SumTail = '<div id="summary-gtiles" hidden></div><h3 style="margin:0 0 8px">Unit totals</h3><div id="summary-payout-board" style="margin-bottom:14px"><div class="help-text" style="padding:16px;text-align:center">Loading the totals…</div></div>';"""))
    E.append(("""  let _topHtml = '', _gamesHtml = '';""","""  let _topHtml = '', _gamesHtml = '', _t2SumTail = '';"""))
    E.append(("""        _payHtml = '<h3 style="margin:14px 0 8px">\\u{1F4B8} Who pays who</h3><div id="summary-settle">'""","""        _payHtml = '<h3 style="margin:14px 0 8px">Who pays who</h3><div id="summary-settle">'"""))
    E.append(("""<span>\\u{1F4CB} Scorecard</span>""","""<span>Scorecard</span>"""))
    E.append(("""  } catch (e) { /* never let the card cost anyone their award */ }
  try { html = html.slice(0, _fsCut)""","""  } catch (e) { /* never let the card cost anyone their award */ }
  _topHtml += _t2SumTail;   // v2178: Games, then Unit totals, under the scorecard
  try { html = html.slice(0, _fsCut)"""))
    # 3. fillSummaryPayoutBoard: unit totals as tiles, who pays who, breakdown at the bottom; old pot tables gone
    E.append(("""        _payHtml2 = '<h3 style="margin:14px 0 8px">\\u{1F4B8} Who pays who'""","""        _payHtml2 = '<h3 style="margin:14px 0 8px">Who pays who'"""))
    E.append(("""    el.innerHTML = notice + _t2PayoutBoardRowsHtml(pay.rows) + _payHtml2 + _potHtml2 +
      (_bdHtml2 ? '<div style="margin-top:14px">' + _bdHtml2 + '</div>' : '') +
      ((pay.rows.length && pay.allFinished) ? '<button type="button" id="summary-text-combined" class="bg-btn bg-btn--primary bg-btn--full bg-btn--sm small primary full" style="margin-top:12px">📲 Text Final Standings</button>' : '');""",
"""    // v2178: the same flow as the leaderboard -- the pots and "your group's games" lists are the tiles above now
    void _potHtml2;
    el.innerHTML = notice + _t2PayoutBoardRowsHtml(pay.rows, { tiles: true }) + _payHtml2 +
      (_bdHtml2 ? '<div id="summary-breakdown" style="margin-top:14px"><h3 style="margin:0 0 8px">Per-game breakdown</h3>' + _bdHtml2 + '</div>' : '') +
      ((pay.rows.length && pay.allFinished) ? '<button type="button" id="summary-text-combined" class="bg-btn bg-btn--primary bg-btn--full bg-btn--sm small primary full" style="margin-top:12px">Text Final Standings</button>' : '');
    try { bgBdTilesPaint(document.getElementById('summary-breakdown')); } catch (e) {}
    try { bgSumGamesPaint(g); } catch (e) {}"""))
    # 4. breakdown painter takes any host
    E.append(("""function bgBdTilesPaint() {
  try {
    const bd = document.getElementById('money-breakdown'); if (!bd) return;""","""function bgBdTilesPaint(host) {
  try {
    const bd = (host && host.nodeType === 1) ? host : document.getElementById('money-breakdown'); if (!bd) return;"""))
    # 5. buttons / headings without emoji
    E.append(("""<button id="summary-share" class="bg-btn bg-btn--full full">📤 Share results</button>""","""<button id="summary-share" class="bg-btn bg-btn--full full">Share results</button>"""))
    E.append(("""<button id="summary-tourney" class="bg-btn bg-btn--full full">🏆 Tournament results</button>""","""<button id="summary-tourney" class="bg-btn bg-btn--full full">Tournament results</button>"""))
    E.append(("""    evHtml += '<div style="font-weight:800;font-size:15px;margin:16px 0 6px">\\u{1F3C6} ' + escapeHtml(t.name || 'Tournament') + '</div>';""","""    evHtml += '<div style="font-weight:800;font-size:15px;margin:16px 0 6px">' + escapeHtml(t.name || 'Tournament') + '</div>';   // v2178: no trophy"""))
    E.append(("""font-size:15px;margin:16px 0 4px">\\u{1F3C6} Final standings — FINAL <span""","""font-size:15px;margin:16px 0 4px">Who pays who <span"""))
    # 6. subtitle: pin + course + Home/Away pill (no house emoji)
    E.append(("""    $('summary-subtitle').innerHTML = `<strong>${escapeHtml(String(g.course == null ? '' : g.course))}</strong>${bgHomeAwayBadge(g.courseId || '', g.course, { after: true })} · ${dateStr} · ${holesCompleted}/${_rhSum} holes`;""",
"""    { let _ha = ''; try { const v = bgIsHomeCourse(g.courseId || '', g.course); _ha = v === null ? '' : '<span class="bg-rbh-pill' + (v ? ' home' : '') + '">' + (v ? 'Home' : 'Away') + '</span>'; } catch (e) { _ha = ''; }
      $('summary-subtitle').innerHTML = '<div class="bg-rbh-s" style="margin-top:0"><svg aria-hidden="true"><use href="#bn2-pin"/></svg><span>' + escapeHtml(String(g.course == null ? '' : g.course)) + '</span>' + _ha + '</div>'
        + '<div style="margin-top:2px">' + escapeHtml(dateStr) + ' \\u00b7 ' + holesCompleted + '/' + _rhSum + ' holes</div>'; }   // v2178"""))
    E.append(("""      try { bgSumTiles(g); } catch (e) {}   // v2114: the scorecard opens as tiles""","""      try { bgSumTiles(g); } catch (e) {}   // v2114: the scorecard opens as tiles
      try { bgSumGamesPaint(g); } catch (e) {}   // v2178: pools first, then the game tiles"""))
    # 7. summary scorecard tiles: whole field on a tournament round
    E.append(("""    let M = null; if (!teamOnly) { M = bgScStandModel(g); bgScStandRankNet(M); }
    const ok = !!(M && M.rows && M.rows.length);
    let h = '';
    if (ok && bgSumScView() === 'tiles') {""","""    let M = null; if (!teamOnly) { let FM = null; try { FM = (typeof bgScFieldModel === 'function') ? bgScFieldModel(g) : null; } catch (e) { FM = null; } M = FM || bgScStandModel(g); if (!FM) bgScStandRankNet(M); }   // v2178: the whole field on a tournament round
    const ok = !!(M && M.rows && M.rows.length);
    let h = '';
    if (ok && bgSumScView() === 'tiles') {"""))
    # 8. field repaint also refreshes an open summary
    E.append(("""    try { if (typeof bgScStandPaint === 'function') bgScStandPaint(g); } catch (e) {}
  } catch (e) {}
}""","""    try { if (typeof bgScStandPaint === 'function') bgScStandPaint(g); } catch (e) {}
    try { if (document.getElementById('summary-pools')) { bgSumGamesPaint(g); bgSumTiles(g); } } catch (e) {}   // v2178
  } catch (e) {}
}
// v2178: the round-complete screen's Pools and Games -- the Board's tiles (same order as the leaderboard: pools first).
function bgSumGamesPaint(g) {
  try {
    const pe = document.getElementById('summary-pools'), ge = document.getElementById('summary-gtiles');
    if (!g || (!pe && !ge)) return;
    if (!(state.game && state.game.code === g.code)) return;
    if (!document.querySelector('#game-results-list > .game-result') && typeof renderBoard === 'function') { try { renderBoard(); } catch (e) {} }
    const M = bgGtAll(g) || [], MP = M.filter(T => T.pool), MB = M.filter(T => !T.pool);
    const put = (el, head, list) => {
      if (!el) return;
      const h = list.length ? '<h3 style="margin:0 0 8px">' + escapeHtml(head) + '</h3>' + bgGtHtml(g, list, 'board') : '';
      if (el._gtH !== h) { el._gtH = h; el.innerHTML = h; }
      el.hidden = !h; el.style.marginBottom = h ? '16px' : '';
      el.onclick = function (ev) { try { _bgGtClick('board', ev); } catch (e) {} bgSumGamesPaint(g); };
    };
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    put(pe, TT('Pools'), MP); put(ge, TT('Games'), MB);
  } catch (e) {}
}"""))
    for o,n in E:
        c=s.count(o)
        assert c==1,(f,c,o[:90]); s=s.replace(o,n)
    s=s.replace("<!--BGVER=v2026.11.2177-->","<!--BGVER=v2026.11.2178-->").replace("const BG_BUILD = 'v2026.11.2177';","const BG_BUILD = 'v2026.11.2178';")
    assert s.count('2026.11.2178')==2
    open(f,'w',encoding='utf-8').write(s)
print('ok')
