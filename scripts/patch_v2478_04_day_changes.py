#!/usr/bin/env python3
"""v2478, part 4 (Tyler 12/30, questions 6 and 7).
6. Remove a day: a day whose cards have started can't be removed (its rounds stayed in the totals). It says so and offers "Cancel this day".
7. A day's course or handicap rules changed after cards started: those cards kept the old ones and nothing said so. It asks now, and changes the course, pars, stroke holes, tees and every player's
strokes on the cards already started. Finished cards are never touched. Needs supabase/v2478_save_round_course.sql for a card the organizer is not on. Safe to run twice."""
NEW = r"""/* v2478 (Tyler 12/30): the day's course or the handicap rules changed after cards started -- ask, then bring those cards along the way the launch builds a card. Finished cards are never touched. */
function _bgRulesSig(r) { const n = bgHcpRulesNorm(r); return JSON.stringify([!!n.noHandicaps, n.basis || 'full', Number(n.pct), !!n.noPar3Strokes, !!n.maxOneStroke, !!n.noCourse, (n.maxScore || {}).mode || 'off', (n.maxScore || {}).mode === 'fixed' ? Number(n.maxScore.value) || 0 : 0]); }
async function _bgCourseCardOf(cid) {   // as t2LaunchDayRounds reads it
  let cs = null; try { cs = ((await getCourseSaves()) || {})[cid] || null; } catch (e) {}
  if (!cs) { try { const c = comboSpecFromId(cid); if (c && c.combo) cs = { name: c.name, pars: c.combo.pars, sis: c.combo.sis, tees: c.combo.tees || [] }; } catch (e) {} }
  if (!cs) { try { cs = await getCourseScorecard(cid); } catch (e) {} }
  return cs && Array.isArray(cs.pars) && Array.isArray(cs.sis) && cs.pars.length >= 9 && cs.pars.every(v => Number(v) > 0) && cs.sis.length === cs.pars.length ? { pars: cs.pars.slice(), sis: cs.sis.slice(), tees: Array.isArray(cs.tees) ? cs.tees : [] } : null;
}
function bgT2RecardLive(g, t, day, dc, card, fieldLow) {   // changes g; card = null when only the rules changed. false = this card can't take it
  const oldTees = bgHcpTees(g.hcpRules, g.tees), oldPars = g.pars, ix = {};
  (g.players || []).forEach(p => { const was = Math.round(Number(p.rawHcp != null ? p.rawHcp : p.hcp) || 0); let v = Number(p.eventIndex);
    if (p.eventIndex == null || !isFinite(v) || _t2CourseHcpAtLaunch(v, p.teeLabel, oldTees, oldPars, p.name) !== was) v = Number(_t2IndexForCourseHcp(was, p.teeLabel, oldTees, oldPars, p.name)); ix[p.id] = isFinite(v) ? v : was; });   // a number typed on the card wins over the list
  const nine = card ? bgCourseSwitchCard({ nineMode: g.nineMode, pars: g.pars }, { pars: card.pars, sis: card.sis, tees: card.tees }) : null; if (card && !nine) return false;
  const pars = nine ? nine.pars : g.pars, tees = nine ? nine.tees : (g.tees || []);
  let rules = _t2DayHcpRules(t, day, pars); try { if (t2IsBracket(t) && bgBracketCfg(t).handicaps === false) rules = Object.assign({}, rules, { noHandicaps: true }); } catch (e) {}
  if (fieldLow && rules.basis === 'lowest' && !rules.noHandicaps) rules.fieldLow = fieldLow;
  if (nine) { g.course = dc.name; g.courseId = dc.id; g.pars = nine.pars; g.sis = nine.sis; g.tees = nine.tees; g.teePars = {}; g.teeSis = {}; g.teeYards = {};
    const has = new Set(tees.map(x => x && x.label)), pick = (((t.settings || {}).playerTees) || {})[dc.id] || {};
    g.players.forEach(p => { const w = p.t2pid && pick[p.t2pid]; p.teeLabel = w && has.has(w) ? w : has.has(p.teeLabel) ? p.teeLabel : tees.length === 1 ? tees[0].label : null; }); }
  g.players.forEach(p => { p.eventIndex = ix[p.id]; p.rawHcp = _t2CourseHcpAtLaunch(ix[p.id], p.teeLabel, bgHcpTees(rules, tees), pars, p.name); });
  const bo = bgApplyHcpBasis(g.players.map(p => p.rawHcp), rules.basis, rules.noHandicaps ? 0 : (rules.pct != null ? Number(rules.pct) || 0 : 100), !!rules.noHandicaps, rules.fieldLow || null);
  g.players.forEach((p, i) => { p.baseHcp = bo[i].base; p.hcp = bo[i].hcp; });
  g.hcpRules = rules; g.updatedAt = Date.now(); return true;
}
async function bgT2AskStartedCards(tid, onlyDay) {   // after a save. Returns how many cards were changed
  try {
    const t = await t2Get(tid); if (!t || !t.settings) return 0; const rows = (await t2GetDays(tid)) || [], hits = [];
    for (const d of rows) { const day = Number(d.day_number); if ((onlyDay && day !== Number(onlyDay)) || bgT2DayOff(t.settings, day)) continue;
      const dc = (t.settings.dayCourses || {})[day] || null;
      for (const gr of (await t2GetGroups(d.id)) || []) { if (!gr || !gr.game_code) continue;
        let g = null; try { g = await loadGame(gr.game_code); } catch (e) {} if (!g || g.finishedAt || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.pars)) continue;
        const c = !!(dc && dc.id && String(g.courseId || '') !== String(dc.id)), want = _t2DayHcpRules(t, day, g.pars); let gross = false; try { gross = t2IsBracket(t) && bgBracketCfg(t).handicaps === false; } catch (e) {}
        const r = !gross && _bgRulesSig(want) !== _bgRulesSig(g.hcpRules); if (c || r) hits.push({ d: d, day: day, dc: dc, gr: gr, g: g, c: c }); } }
    if (!hits.length) return 0;
    const cs = hits.some(h => h.c), n = hits.length, ask = _sTf(cs ? 'Cards already started on the old course: {0}. Change the course on them too? Pars, stroke holes, tees and strokes follow the new course. Scores stay on the same hole numbers.' : 'Cards already started with the old handicap rules: {0}. Change them too? Every player\u2019s strokes are worked out again. Scores stay as they are.', [n]);
    if (!(await uiConfirm(ask, { title: cs ? 'Change the started cards?' : 'Change strokes on the started cards?', okLabel: 'Change them too', danger: false, cancelLabel: 'Leave them as they are' }))) return 0;
    let done = 0, bad = 0; const cards = {}, lows = {}, P = {}; ((await t2GetPlayers(tid)) || []).forEach(p => { P[p.id] = p; });
    for (const h of hits) {
      let card = null; if (h.c) { if (!(h.dc.id in cards)) cards[h.dc.id] = await _bgCourseCardOf(h.dc.id); card = cards[h.dc.id]; if (!card) { bad++; continue; } }
      const g = (state.game && state.game.code === h.gr.game_code) ? state.game : h.g, shape = card ? bgCourseSwitchCard({ nineMode: g.nineMode, pars: g.pars }, { pars: card.pars, sis: card.sis, tees: card.tees }) : { pars: g.pars, tees: g.tees || [] }; if (!shape) { bad++; continue; }
      const r0 = _t2DayHcpRules(t, h.day, shape.pars);
      if (!(h.day in lows)) { lows[h.day] = null; let bk = false; try { bk = t2IsBracket(t); } catch (e) {}   // off the low man of the whole field, as the launch does (v2253)
        if (r0.basis === 'lowest' && !r0.noHandicaps && !bk) { const mem = await t2GetMembersForGroups((await t2GetGroups(h.d.id)) || []), pick = (((t.settings || {}).playerTees) || {})[(h.dc || {}).id || g.courseId || ''] || {}, L = [];
          Object.values(mem || {}).forEach(a => (a || []).forEach(m => { const p = P[m.tournament_player_id]; if (!p) return; const x = parseFloat(p.handicap); L.push(Number(_t2CourseHcpAtLaunch(isFinite(x) ? x : 0, pick[p.id] || (shape.tees.length === 1 ? shape.tees[0].label : null), bgHcpTees(r0, shape.tees), shape.pars, p.display_name))); }));
          const F = L.filter(isFinite); if (F.length) lows[h.day] = { ch: Math.min.apply(null, F), n: F.length }; } }
      if (!bgT2RecardLive(g, t, h.day, h.dc, card, lows[h.day])) { bad++; continue; }
      try { state._configEditedAt = Date.now(); } catch (e) {}
      const patch = { players: g.players, hcpRules: g.hcpRules }; if (card) ['course', 'courseId', 'pars', 'sis', 'tees', 'teePars', 'teeSis', 'teeYards'].forEach(k => { patch[k] = g[k]; });
      if (await bgT2SaveRoundPatch(g, patch) === false) bad++; else done++;
      try { if (state.game && state.game.code === g.code) renderScoreEntry(); } catch (e) {}
    }
    showToast(bad ? _sTf('{0} of {1} cards changed. Open the others and change the course there.', [done, n]) : done === 1 ? '1 card changed' : _sTf('{0} cards changed', [done]), 5000);
    return done;
  } catch (e) { console.warn('bgT2AskStartedCards', e); return 0; }
}
"""
R = [
 # 6
 ("  if ((t.num_days || 1) <= 1) { showToast('A tournament needs at least one day'); return; }\n  if (!(await uiConfirm('Remove Day '",
  """  if ((t.num_days || 1) <= 1) { showToast('A tournament needs at least one day'); return; }
  // v2478 (Tyler 12/30): a day with cards already started stays -- its rounds went on counting after the day was gone
  let _on = null; try { const _d = ((await t2GetDays(t.id)) || []).find(d => d.day_number === dn); _on = _d ? ((await t2GetGroups(_d.id)) || []).filter(g => g && g.game_code).length : 0; } catch (e) { _on = null; }
  if (_on == null) { showToast('Couldn\\u2019t load the tourney \\u2014 try again'); return; }
  if (_on) {
    if (bgT2DayOff(t.settings, dn)) { await uiConfirm('Day ' + dn + ' is already canceled, so nothing from it counts. It stays on the list because it has scorecards.', { title: 'This day has scorecards', okLabel: 'OK', cancelLabel: 'Close' }); return; }
    if (await uiConfirm('Day ' + dn + ' has scorecards already started, so it can\\u2019t be removed. Cancel the day instead: nothing from it counts, and players keep their own cards.', { title: 'This day has scorecards', okLabel: 'Cancel this day', cancelLabel: 'Keep it' }))
      await bgDayOffSheet({ tid: t.id, tday: dn, after: async () => { try { const f = await t2Get(t.id); if (f) _t2Current = f; } catch (e) {} await renderT2Home(); } });
    return;
  }
  if (!(await uiConfirm('Remove Day '"""),
 # 7
 ("async function bgT2PushTeesToLive(t, cid, changed) {", NEW + "async function bgT2PushTeesToLive(t, cid, changed) {"),
 ("['finishedAt', 'finishOpen', 'games', 'players', 'settledMoney', 't2', 'wolfData', 'groupGames', 'removedPlayerIds', 'removedPlayerNames', 'joinedRound'].indexOf(k)",
  "['finishedAt', 'finishOpen', 'games', 'players', 'settledMoney', 't2', 'wolfData', 'groupGames', 'removedPlayerIds', 'removedPlayerNames', 'joinedRound', 'course', 'courseId', 'pars', 'sis', 'tees', 'teePars', 'teeSis', 'teeYards', 'hcpRules' /* v2478 */].indexOf(k)"),
 ("    showToast('Day ' + d + ' \u00b7 ' + name);\n", "    showToast('Day ' + d + ' \u00b7 ' + name);\n    if (cid) await bgT2AskStartedCards(t.id, d);   // v2478\n"),
 ("    const ok = await t2MergeSettings(t.id, s => {\n      s.dayGames = s.dayGames || {}; s.dayGames[cfg.dayNumber] = setup.games || {};",
  "    // v2478: did this save change the day's course or its handicap rules? Then the cards already started are asked about, once this screen is closed\n    let _chg = false; try { const _s0 = t.settings || {}, _c0 = (_s0.dayCourses || {})[cfg.dayNumber]; _chg = !!(_cid && _c0 && _c0.id && String(_c0.id) !== String(_cid)) || (!bgEventHcpRules(t) && !!(_s0.dayHcpRules || {})[cfg.dayNumber] && _bgRulesSig(_s0.dayHcpRules[cfg.dayNumber]) !== _bgRulesSig(setup.hcpRules)); } catch (e) {}\n    const ok = await t2MergeSettings(t.id, s => {\n      s.dayGames = s.dayGames || {}; s.dayGames[cfg.dayNumber] = setup.games || {};"),
 ("    if (!ok) { showToast('Save failed \u2014 check connection and try again'); return false; }\n    try { await t2SyncSetupHcpsToEvent(t.id, setup.players); } catch (e) {}   // v1163\n    // v1725",
  "    if (!ok) { showToast('Save failed \u2014 check connection and try again'); return false; }\n    if (_chg) state._t2AskCards = { tid: t.id, day: cfg.dayNumber };   // v2478\n    try { await t2SyncSetupHcpsToEvent(t.id, setup.players); } catch (e) {}   // v1163\n    // v1725"),
 ("    showToast('Day ' + dn + ' saved');\n", "    showToast('Day ' + dn + ' saved');\n    { const _a = state._t2AskCards; state._t2AskCards = null; if (_a && _a.tid === tid && Number(_a.day) === Number(dn)) setTimeout(() => { bgT2AskStartedCards(tid, dn); }, 400); }   // v2478\n"),
 ("    showToast('Handicap rules saved \u2713');\n    close();\n", "    showToast('Handicap rules saved \u2713');\n    close();\n    await bgT2AskStartedCards(t.id);   // v2478\n"),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'function bgT2AskStartedCards' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:120], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
