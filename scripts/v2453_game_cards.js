/* ===================== v2453 (Tyler 12/28): GAME SCORECARDS =====================
   "On quota, I want to see my scores like I do today but I would also like to see another scorecard that shows quota, what points I earned on what hole." A tab per game on every
   scorecard: Scores first (picked), then one card per game with everybody on it, the game's figure on each hole and the score under it. Nothing here settles anything: match, quota,
   points and 11's come from the same card models the old Standard tabs read; Banker, Pot of Gold, Hammer, Vegas and Dynamic Vegas are the units card's own hole-by-hole units. */
const BG_GC_UNITS = ['banker', 'potofgold', 'hammer', 'vegas', 'dvegas'], _bgGc = { sel: {}, reg: {} };
function bgGcList(g) {
  const L = [];
  try {
    if (!g || !g.games || !Array.isArray(g.players) || !g.players.length || g._bgTeamCard || g.games.scramble || g.games.ryderCup) return L;
    const U = bgUnitsCardModel(g), F = (_bgUnitsMem.full && _bgUnitsMem.stamp === _bgUnitsStamp(g)) ? _bgUnitsMem.full : null, ud = {}; if (F) F.games.forEach(x => { const b = _bgUnitsBaseKey(x.key); if (BG_GC_UNITS.indexOf(b) >= 0 && !x.end && x.moved) ud[x.key] = x; });   // full = also a game that is back to even
    const add = (key, label, kind, m, o) => { L.push(Object.assign({ key: key, label: String(label || key).replace(/^[^\w']+/, '').replace(/ \(your group\)$/, '').trim(), kind: kind, m: m }, o || {})); };
    const M = bgMatchCardModel(g); if (M && M.kind !== 'scramble') add('match', M.label === 'Match play' ? 'Match' : M.label, 'match', M);
    const Q = bgQuotaCardModel(g); if (Q) add('quota', Q.label, 'quota', Q);
    (bgPointsCardModels(g) || []).forEach(m => { if (BG_GC_UNITS.indexOf(m.key) >= 0 && (ud[m.key] || ud['grp:' + m.key])) return; add(m.mode, m.label, m.low ? 'low' : 'pts', m); });
    Object.keys(ud).forEach(k => add('u:' + k, _bgUnitsBaseKey(k) === 'dvegas' ? 'Dynamic Vegas' : ud[k].label, 'game', F, { gk: k }));
    if (U) add('units', 'Units', 'units', U);
  } catch (e) { try { console.warn('game cards', e); } catch (x) {} }
  return L;
}
function bgGcSel(g, L) { const c = String((g && g.code) || ''); let s = _bgGc.sel[c]; if (s === undefined) { try { s = localStorage.getItem('golf:gctab:' + c) || ''; } catch (e) { s = ''; } _bgGc.sel[c] = s; } return s && (L || []).some(x => x.key === s) ? s : ''; }
function _bgGcView(g, X) {   // -> { ids or lines: [{ p, name, c: [18 x {t, cls, no}], v(from): text, tot, small, best }], teams, cap, key }
  const T = bgT, sg = v => { const n = Math.round(v * 100) / 100; return n > 0 ? '+' + n : n < 0 ? '\u2212' + (-n) : '0'; }, tp = v => v === 0 ? 'E' : sg(v), num = v => { const n = Math.round(v * 100) / 100; return n < 0 ? '\u2212' + (-n) : String(n); };
  const by = {}; g.players.forEach(p => { if (p) by[p.id] = p; }); const nm = p => displayFirst(p, g.players), out = { rows: [], teams: null, cap: '', key: [], fig: 'n' }, m = X.m, S = (a, f, t) => { let s = 0, any = false; for (let i = f; i < t; i++) if (a[i] != null) { s += a[i]; any = true; } return any ? s : null; };
  const base = X.key.replace(/^pt:/, '');
  if (X.kind === 'match') {
    g.players.forEach(p => { const R = m.rows[p.id]; if (!R) return; const list = (m.rows._multi && m.rows._multi[p.id]) || [{ row: R }]; list.forEach(x => { const r = x.row; out.rows.push({ p: p, name: nm(p), vs: x.oppName ? 'v ' + (x.opp && by[x.opp] ? nm(by[x.opp]) : x.oppName) : '', c: r.cells.map((t, i) => t ? { t: t, cls: 'mt ' + (r.cls[i] === 'up' ? 'up' : r.cls[i] === 'dn' ? 'dn' : 'z') } : null), nine: (f, t) => { for (let i = t - 1; i >= f; i--) if (r.cells[i]) return [r.cells[i], r.cls[i]]; return ['', '']; }, tot: r.tot, cls: r.totCls === 'up' ? 'up' : r.totCls === 'dn' ? 'dn' : '' }); }); });
    out.cap = T('How the match stood after each hole'); out.key = [['up', T('Ahead')], ['dn', T('Behind')], ['z', T('All square')]]; return out;
  }
  if (X.kind === 'game' || X.kind === 'units') {
    const uk = X.gk, played = new Set(m.played || []), raw = {}; g.players.forEach(p => { const r = m.rows[p.id]; if (!r) return; const sc = (g.scores && g.scores[p.id]) || []; raw[p.id] = new Array(18).fill(null); for (let i = 0; i < 18; i++) { if (!played.has(i + 1)) continue; let v = 0; (r.by[i] || []).forEach(x => { if (!uk || x.k === uk) v += x.amt; }); if (sc[i] == null && Math.abs(v) < .005) continue; raw[p.id][i] = v; } });
    const totBy = {}; if (uk) { const f = (m.games || []).find(x => x.key === uk); Object.keys(raw).forEach(id => { totBy[id] = Number(f && f.money[id]) || 0; }); } else Object.keys(raw).forEach(id => { totBy[id] = m.rows[id].totN + m.rows[id].endN; });
    let inG = Object.keys(raw); if (uk) { const f = (m.games || []).find(x => x.key === uk); inG = inG.filter(id => (f && Math.abs(Number(f.money[id]) || 0) >= .005) || raw[id].some(v => v && Math.abs(v) >= .005) || (() => { try { return getParticipants(g, _bgUnitsCfgFor(g, uk)).some(p => p.id === id); } catch (e) { return true; } })()); }
    const W = bgNetsWhole(totBy, g.players), ring = {}, b0 = _bgUnitsBaseKey(uk || '');
    try { if (b0 === 'banker' || b0 === 'hammer') { const cfg = _bgUnitsCfgFor(g, uk), v = Object.assign({}, g, { games: { [b0]: cfg }, groupGames: null, _noGroupGames: true }), r = b0 === 'banker' ? calcBanker(v) : calcHammer(v); ((r && r.holeResults) || []).forEach(h => { if (!h) return; if (b0 === 'banker') ring[h.hole] = { [h.bankerId]: 1 }; else if (Number(h.stake) > 1) { ring[h.hole] = {}; inG.forEach(id => { ring[h.hole][id] = 1; }); } }); } } catch (e) {}
    const w = v => { const x = _bgUnitsFmt(v); return x === '' || /^[+\u2212]0$/.test(x) ? (Math.abs(v) < .005 ? '0' : sg(Math.round(v * 10) / 10)) : x; };
    g.players.forEach(p => { if (inG.indexOf(p.id) < 0) return; const a = raw[p.id], t = Number(W[p.id]) || 0; out.rows.push({ p: p, name: nm(p), c: a.map((v, i) => v == null ? null : { t: w(v), cls: (v > .005 ? 'up' : v < -.005 ? 'dn' : 'z') + (ring[i + 1] && ring[i + 1][p.id] ? ' ring' : '') }), nine: (f, e) => { const s = S(a, f, e); return s == null ? ['', ''] : [w(s), s > .005 ? 'up' : s < -.005 ? 'dn' : '']; }, tot: t ? sg(t) : '0', rank: t, cls: t > 0 ? 'up' : t < 0 ? 'dn' : '' }); });
    out.cap = T('Units won and lost on each hole'); out.key = [['up', T('Won')], ['dn', T('Lost')]]; if (Object.keys(ring).length) out.key.push(['ring', b0 === 'banker' ? T('Was the banker') : T('Hammer was thrown')]);
    if (!uk && m.end && m.end.length) out.note = T('Settled at the end, not on a hole') + ': ' + m.end.map(x => x.label).join(', ');
    return out;
  }
  const low = X.kind === 'low', quota = X.kind === 'quota', signed = !quota && !low && (m.kind === 'team' || base === 'animals' || base === 'marks');
  const lv = { stableford: [3, 2], splixSixes: [4, 2], niners: [5, 3], bingoBangoBongo: [2, 1], junk: [2, 1] }[base] || [4, 2], ids = g.players.map(p => p.id).filter(id => m.rows[id]);
  const cell = (r, i) => { if (low) { const h = r.cellHtml[i]; if (!h) return null; const x = document.createElement('i'); x.innerHTML = h; const t = x.textContent; return { t: t, cls: /<s[\s>]/i.test(h) ? 'no' : /\?$/.test(t) ? 'ask' : 'up' }; } const v = r.cells[i]; if (v == null) return null; if (signed) return { t: sg(v), cls: v > 0 ? 'up' : v < 0 ? 'dn' : 'z' }; const a = quota ? [4, 2] : lv; return { t: num(v), cls: v >= a[0] ? 'big' : v >= a[1] ? 'up' : v > 0 ? '' : v < 0 ? 'dn' : 'z' }; };
  ids.forEach(id => { const r = m.rows[id], c = []; for (let i = 0; i < 18; i++) c.push(cell(r, i)); const f = v => low ? tp(v) : signed ? sg(v) : num(v), live = quota && r.pace != null, d = quota ? (live ? r.pace : r.diff) : r.pts;
    out.rows.push({ p: by[id], id: id, name: nm(by[id]), c: c, nine: (a, b) => { const s = S(r.cells, a, b); return s == null ? ['', ''] : [f(s), signed ? (s > 0 ? 'up' : s < 0 ? 'dn' : '') : '']; }, tot: !r.any || (low && !r.kept) ? '\u2013' : quota ? sg(d) : f(d), rank: r.any && !(low && !r.kept) ? (low ? -d : d) : null, cls: signed ? (d > 0 ? 'up' : d < 0 ? 'dn' : '') : '', small: quota ? _sTf('{0} of {1}', [num(r.pts), num(r.quota)]) : low ? _sTf('kept {0} of {1}', [r.kept, r.need]) : '' }); });
  if (quota && m.teams && m.teams.length && m.teams.length > 1 && !m.xbets) out.teams = m.teams.map(t => { const n = t.cells.filter(v => v != null).length, live = !g.finishedAt && n > 0 && n < (m.nH || 18), d = live ? t.ids.reduce((s, id) => s + (m.rows[id] ? (m.rows[id].pace != null ? m.rows[id].pace : m.rows[id].diff) : 0), 0) : t.diff; return { ids: t.ids, names: t.ids.map(id => by[id] ? nm(by[id]) : '').filter(Boolean).join(' & '), tot: t.any ? sg(d) : '\u2013', rank: t.any ? d : null, small: T('Quota') + ' ' + num(t.quota) + ' \u00b7 ' + num(t.pts) + ' ' + T('pts'), nine: (a, b) => { const s = S(t.cells, a, b); return s == null ? '' : num(s) + ' ' + T('pts'); } }; });
  else if (quota && m.teams && m.teams.length === 1) { const t = m.teams[0]; out.note = T('Team quota') + ' ' + num(t.quota) + ' \u00b7 ' + num(t.pts) + ' ' + T('pts'); }
  if (low) { out.cap = T('The holes you kept, and the ones you passed on'); out.key = [['up', T('Kept')], ['no', T('Passed')]]; if (out.rows.some(r => r.c.some(c => c && c.cls === 'ask'))) out.key.push(['ask', T('Not decided yet')]); }
  else { out.cap = T('Points on each hole, with the score under it'); if (signed) out.key = [['up', T('Won')], ['dn', T('Lost')]]; else { const a = quota ? [4, 2] : lv; out.key = [['big', _sTf('{0} or more', [a[0]])], ['up', !quota && a[0] - a[1] > 1 ? a[1] + '\u2013' + (a[0] - 1) : String(a[1])], ['z', a[1] > 1 ? '0\u2013' + (a[1] - 1) : '0']]; } }
  return out;
}
function bgGcHtml(g, X) {
  const V = _bgGcView(g, X), E = escapeHtml, T = bgT; if (!V.rows.length) return ''; const N = bgScStandModel(g).nines, cols = bgScStandColors(g) || {};
  const av = p => { try { return bgAvCircleHtml(p, 'bg-ss-av', 'bg-ss-av-photo', cols[p.id] || null, false); } catch (e) { return ''; } }, best = l => { const r = l.map(x => x.rank).filter(x => x != null); return r.length ? Math.max.apply(null, r) : null; };
  const box = (x, avs, name, top) => '<div class="bg-gc-s' + (top != null && x.rank === top ? ' lead' : '') + '">' + avs + '<b class="' + (x.cls || '') + (String(x.tot).replace(/<[^>]*>/g, '').length > 5 ? ' txt' : '') + '">' + (/^</.test(String(x.tot)) ? x.tot : E(String(x.tot))) + '</b><small>' + E(name) + '</small>' + (x.small ? '<small>' + E(x.small) + '</small>' : '') + '</div>';
  let h = '<div class="bg-gc-sum" data-noi18n>'; if (V.teams) { const t = best(V.teams); h += V.teams.map(x => box(x, '<span class="bg-ss-avs">' + x.ids.map(id => { const p = g.players.find(q => q && q.id === id); return p ? av(p) : ''; }).join('') + '</span>', x.names, t)).join(''); } else { const t = best(V.rows); h += V.rows.map(x => box(x, av(x.p), x.name + (x.vs ? ' ' + x.vs : ''), t)).join(''); }
  h += '</div><p class="bg-gc-cap">' + (g.t2 && g.t2.group ? '<b>' + E('Group ' + g.t2.group) + '</b> \u00b7 ' : '') + E(V.cap) + '</p>';
  N.forEach(n => { const f = n.from; let par = 0; h += '<div class="bg-gc-card" data-noi18n><div class="bg-gc-g"><span class="bg-gc-h l">' + E(T('Hole')) + '</span>'; for (let i = f; i < f + 9; i++) h += '<span class="bg-gc-h">' + (i + 1 + (n.off || 0)) + '</span>'; h += '<span class="bg-gc-h">' + n.lbl + '</span><span class="bg-gc-pr l">' + E(T('Par')) + '</span>'; for (let i = f; i < f + 9; i++) { const v = Number((g.pars || [])[i]) || 0; par += v; h += '<span class="bg-gc-pr">' + (v || '') + '</span>'; } h += '<span class="bg-gc-pr">' + (par || '') + '</span>';
    const line = r => { const sc = (g.scores && g.scores[r.p.id]) || [], e = r.nine(f, f + 9); h += '<span class="bg-gc-n l">' + E(r.name) + (r.vs ? '<small>' + E(r.vs) + '</small>' : '') + '</span>'; for (let i = f; i < f + 9; i++) { const c = r.c[i], s = sc[i]; h += c ? '<span class="bg-gc-c ' + c.cls + (c.t.length > 3 ? ' xs' : c.t.length > 2 ? ' sm' : '') + '"><span>' + E(c.t) + '</span>' + (s != null ? '<small>' + s + '</small>' : '') + '</span>' : '<span class="bg-gc-c z">' + (s != null ? '<span>\u2013</span><small>' + s + '</small>' : '\u00b7') + '</span>'; } h += '<b class="bg-gc-t ' + (e[1] || '') + (String(e[0]).length > 3 ? ' sm' : '') + '">' + E(String(e[0])) + '</b>'; };
    if (V.teams) V.teams.forEach(t => { h += '<div class="bg-gc-tm">' + E(t.names) + ' <span>' + E(t.nine(f, f + 9)) + '</span></div>'; V.rows.filter(r => t.ids.indexOf(r.id) >= 0).forEach(line); }); else V.rows.forEach(line);
    h += '</div></div>'; });
  if (V.note) h += '<p class="bg-gc-cap">' + E(V.note) + '</p>';
  return h + '<div class="bg-gc-key" data-noi18n>' + V.key.map(k => '<span><i class="bg-gc-c ' + k[0] + '"></i>' + E(k[1]) + '</span>').join('') + '</div>';
}
function bgGcWrap(g, scores) {   // scores = the player tiles as they are; a round with no games on it stays exactly that
  try {
    if (!scores || bgOldStd()) return scores; const L = bgGcList(g); if (!L.length) return scores; const s = bgGcSel(g, L), X = L.find(x => x.key === s); _bgGc.reg[String(g.code || '')] = g; let pane = ''; if (X) { try { pane = bgGcHtml(g, X); } catch (e) { console.warn('game card', e); } }
    const tb = (key, lab) => '<button type="button" role="tab" class="bg-btn bg-btn--chip bg-gc-tab' + ((pane ? s : '') === key ? ' is-on' : '') + '" aria-selected="' + ((pane ? s : '') === key) + '" data-gc="' + escapeHtml(key) + '">' + escapeHtml(lab) + '</button>';
    return '<div class="bg-gc" data-gc-code="' + escapeHtml(String(g.code || '')) + '"><div class="bg-gc-tabs" role="tablist">' + tb('', bgT('Scores')) + L.map(x => tb(x.key, bgT(x.label))).join('') + '</div><div class="bg-gc-scores"' + (pane ? ' hidden' : '') + '>' + scores + '</div><div class="bg-gc-pane"' + (pane ? '' : ' hidden') + '>' + pane + '</div></div>';
  } catch (e) { return scores; }
}
function bgGcPick(code, key) {
  _bgGc.sel[code] = key; try { if (key) localStorage.setItem('golf:gctab:' + code, key); else localStorage.removeItem('golf:gctab:' + code); } catch (e) {}
  const g = (state.game && String(state.game.code || '') === code) ? state.game : _bgGc.reg[code]; if (!g) return; let pane = ''; if (key) { const X = bgGcList(g).find(x => x.key === key); try { pane = X ? bgGcHtml(g, X) : ''; } catch (e) { console.warn('game card', e); } }
  document.querySelectorAll('.bg-gc').forEach(w => { if (w.dataset.gcCode !== code) return; w.querySelectorAll('.bg-gc-tab').forEach(b => { const on = b.dataset.gc === (pane ? key : ''); b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); }); const a = w.querySelector('.bg-gc-scores'), c = w.querySelector('.bg-gc-pane'); a.hidden = !!pane; c.hidden = !pane; c.innerHTML = pane; }); bgGcHelp();
}
function bgGcHelp() { try { const h = document.getElementById('bg-sc-stand-help'), p = document.querySelector('#bg-sc-stand .bg-gc-pane'); if (h) h.hidden = !!(p && !p.hidden); } catch (e) {} }
try { document.addEventListener('click', function (ev) { try { const b = ev.target && ev.target.closest && ev.target.closest('.bg-gc-tab'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); bgGcPick(b.closest('.bg-gc').dataset.gcCode, b.dataset.gc); try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} } catch (e) {} }, true); } catch (e) {}
