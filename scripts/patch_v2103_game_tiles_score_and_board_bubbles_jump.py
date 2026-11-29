#!/usr/bin/env python3
# v2026.11.2103 -- Tyler, 11/29 11:25-11:35:
#  - "update this area [Game results] to match what we did with the scorecard tiles" -> sample B (a tile per game,
#    player rows, tap to open); "we need a button here for the classic or tile view as well";
#  - "create tiles for every game we have, then when they click the bubble on the GPS screen ... it takes them to
#    that particular tile on the scoring screen" -> both screens; scroll to the tile, open it, close the others;
#  - game tabs on the scorecard tiles: only "when they go back to the classic view";
#  - "make sure we keep the time somewhere" (the round timer).
# How: the Board's own Game results painter is untouched and stays the single source. A tile list is BUILT FROM what
# it painted (#game-results-list), so the tiles can never disagree with the Standard view, and every game the Board
# can show gets a tile with no per-game code. The Score screen runs the same painter (debounced) and shows the tiles.
import io
OLD_V, NEW_V = 'v2026.11.2102', 'v2026.11.2103'

JS = r'''/* ============================================================
   v2103 GAME TILES. Source of truth = what renderBoard painted into #game-results-list (.game-result blocks:
   .head > .lbl + .val, then .sub lines, buttons, tables). bgGtModel reads that; bgGtHtml draws a tile per game:
   lines that are "Player: value" become player rows (circle, name, number), F/B/O lines become boxes, "H7: ..."
   lines become hole rows, anything else stays as its own line. Buttons are proxied to the originals.
   ============================================================ */
var _bgGT = { openScore: {}, closedBoard: {}, want: null, t: null, obs: null, sig: '' };
function bgGtMode() { try { return localStorage.getItem('bg_gt_view') === 'standard' ? 'standard' : 'tiles'; } catch (e) { return 'tiles'; } }
function _bgGtNorm(s) { return String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
function _bgGtPlayer(g, label) {
  try {
    const want = _bgGtNorm(label).toLowerCase(); if (!want || want.length > 48) return null;
    const ps = (g && g.players) || []; let hit = null, n = 0;
    ps.forEach(p => { if (!p) return; const names = [p.name, (typeof displayFull === 'function') ? displayFull(p) : null, (typeof displayFirst === 'function') ? displayFirst(p, ps) : null, p.firstName];
      if (names.some(x => x && _bgGtNorm(x).toLowerCase() === want)) { if (hit !== p) { hit = p; n++; } } });
    return n === 1 ? hit : null;
  } catch (e) { return null; }
}
function bgGtModel(g) {
  const out = [];
  try {
    const src = document.getElementById('game-results-list'); if (!src) return out;
    const seen = {};
    Array.from(src.children).forEach((card, ci) => {
      try {
        if (!card.classList || !card.classList.contains('game-result')) return;
        const head = card.querySelector(':scope > .head'), lblEl = head && head.querySelector('.lbl'), valEl = head && head.querySelector('.val');
        if (!lblEl) return;
        const grp = !!lblEl.querySelector('.bg-grp-tag');
        let lbl = ''; lblEl.childNodes.forEach(nd => { if (nd.nodeType === 1 && nd.classList && nd.classList.contains('bg-grp-tag')) return; lbl += nd.textContent; }); lbl = _bgGtNorm(lbl);
        let icon = '', rest = lbl; const im = /^([^A-Za-z0-9(]+)\s*(.*)$/.exec(lbl); if (im && im[2]) { icon = _bgGtNorm(im[1]); rest = im[2]; }
        let name = rest, terms = ''; const tm = /^(.*?)\s*\((.*)\)\s*$/.exec(rest); if (tm && tm[1]) { name = tm[1]; terms = tm[2]; }
        let key = (grp ? 'grp:' : '') + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (seen[key]) key += '-' + (seen[key] + 1); seen[key.replace(/-\d+$/, '')] = (seen[key.replace(/-\d+$/, '')] || 0) + 1;
        const T = { key: key, ci: ci, icon: icon, name: name, terms: terms, grp: grp, pill: _bgGtNorm(valEl ? valEl.textContent : '').replace(/^[\s\u00b7]+|[\s\u00b7]+$/g, ''), rows: [] };
        let seg = null, bi = 0;
        Array.from(card.children).forEach(ch => {
          if (ch === head) return;
          if (ch.tagName === 'BUTTON') { seg = null; T.rows.push({ t: 'btn', label: _bgGtNorm(ch.textContent), bi: bi++ }); return; }
          const isSub = ch.classList && ch.classList.contains('sub');
          const txt = _bgGtNorm(ch.textContent);
          if (!txt && !ch.querySelector('img,svg,table,canvas')) return;
          if (!isSub || ch.querySelector('table,button,input,select')) { seg = null; ch.querySelectorAll('button').forEach(() => { bi++; }); T.rows.push({ t: 'html', html: ch.innerHTML.replace(/\sid="[^"]*"/g, '') }); return; }
          let m = /^(F|B|O|Front|Back|Overall|Total|18)\s*:\s*(.+)$/.exec(txt);
          if (m) { const k = ({ F: 'Front', B: 'Back', O: 'Overall' })[m[1]] || m[1]; if (!seg) { seg = { t: 'seg', items: [] }; T.rows.push(seg); } seg.items.push({ k: k, v: m[2] }); return; }
          seg = null;
          m = /^H(\d{1,2})(?:\s*\(([^)]*)\))?\s*(?::|\u2014|\u2013)\s*(.+)$/.exec(txt);
          if (m) { T.rows.push({ t: 'hole', hole: m[1], note: m[2] || '', text: m[3] }); return; }
          m = /^([^:]{1,48}):\s*(.+)$/.exec(txt);
          const p = m ? _bgGtPlayer(g, m[1]) : null;
          if (p) { let val = m[2], delta = '', cls = ''; const d = /\s*\(?([+−-]\s?[\d.,]+)\)?\s*$/.exec(val); if (d && d.index > 0) { delta = d[1].replace(/\s/g, ''); val = val.slice(0, d.index); cls = /^\+/.test(delta) ? 'pos' : 'neg'; } T.rows.push({ t: 'player', p: p, val: _bgGtNorm(val), delta: delta, cls: cls }); return; }
          T.rows.push({ t: 'html', html: ch.innerHTML.replace(/\sid="[^"]*"/g, '') });
        });
        out.push(T);
      } catch (e) {}
    });
  } catch (e) {}
  return out;
}
function bgGtHtml(g, M, where) {
  const TT = (typeof bgT === 'function') ? bgT : (x => x), E = escapeHtml;
  if (!M.length) return '';
  const cols = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {};
  return M.map(T => {
    const open = where === 'board' ? !_bgGT.closedBoard[T.key] : !!_bgGT.openScore[T.key];
    const longPill = T.pill.length > 10;   // a short status sits on the right; anything longer goes under the name so the name never gets squeezed
    let h = '<div class="bg-gt-card' + (open ? ' bg-gt-open' : '') + '" data-gt-key="' + E(T.key) + '">'
      + '<button type="button" class="bg-btn bg-gt-row" data-gt-toggle="' + E(T.key) + '" aria-expanded="' + (open ? 'true' : 'false') + '">'
      + '<span class="bg-gt-ic" aria-hidden="true" data-noi18n>' + E(T.icon || '⛳') + '</span>'
      + '<span class="bg-gt-nm"><span class="bg-gt-name">' + E(T.name) + '</span>'
      + ((T.terms || T.grp) ? '<span class="bg-gt-terms">' + E(T.terms) + (T.grp ? (T.terms ? ' · ' : '') + E(TT('your group')) : '') + '</span>' : '')
      + (longPill ? '<span class="bg-gt-sum">' + E(T.pill) + '</span>' : '') + '</span>'
      + (T.pill && !longPill ? '<span class="bg-gt-pill">' + E(T.pill) + '</span>' : '')
      + '<span class="bg-gt-car" aria-hidden="true">' + (open ? '▲' : '▼') + '</span></button>';
    if (open) {
      h += '<div class="bg-gt-body">';
      if (!T.rows.length) h += '<div class="bg-gt-line bg-gt-muted">' + E(TT('Nothing to show yet.')) + '</div>';
      T.rows.forEach(r => {
        if (r.t === 'player') h += '<div class="bg-gt-line bg-gt-pl">' + ((typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(r.p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[r.p.id] || 'var(--accent)', false) : '') + '<span class="bg-gt-pn">' + E((typeof displayFull === 'function') ? displayFull(r.p) : r.p.name) + '</span><span class="bg-gt-pv' + ((r.val.length + r.delta.length) <= 16 ? ' bg-gt-pv-s' : '') + '">' + E(r.val) + (r.delta ? '<small class="' + r.cls + '" data-noi18n>' + E(r.delta) + '</small>' : '') + '</span></div>';
        else if (r.t === 'seg') h += '<div class="bg-gt-seg">' + r.items.map(x => '<div class="bg-gt-sg"><span>' + E(TT(x.k)) + '</span><b>' + E(x.v) + '</b></div>').join('') + '</div>';
        else if (r.t === 'hole') h += '<div class="bg-gt-line bg-gt-hl"><span class="bg-gt-hole" data-noi18n>' + E(r.hole) + '</span><span class="bg-gt-ht">' + E(r.text) + (r.note ? ' <small>(' + E(r.note) + ')</small>' : '') + '</span></div>';
        else if (r.t === 'btn') h += '<button type="button" class="bg-btn bg-btn--sm bg-btn--full bg-gt-btn" data-gt-btn="' + T.ci + ':' + r.bi + '">' + E(r.label) + '</button>';
        else h += '<div class="bg-gt-line bg-gt-txt">' + r.html + '</div>';
      });
      h += '</div>';
    }
    return h + '</div>';
  }).join('');
}
function _bgGtClick(where, ev) {
  try {
    const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    const pb = t.closest('[data-gt-btn]');
    if (pb) { const a = String(pb.dataset.gtBtn).split(':'), src = document.getElementById('game-results-list'); const card = src && src.children[Number(a[0])]; const b = card && card.querySelectorAll('button')[Number(a[1])]; if (b) b.click(); return; }
    const tg = t.closest('[data-gt-toggle]'); if (!tg) return;
    const k = tg.dataset.gtToggle;
    if (where === 'board') { if (_bgGT.closedBoard[k]) delete _bgGT.closedBoard[k]; else _bgGT.closedBoard[k] = 1; }
    else { if (_bgGT.openScore[k]) delete _bgGT.openScore[k]; else _bgGT.openScore[k] = 1; }
    bgGtPaint(true);
  } catch (e) {}
}
function bgGtPaint(force) {
  try {
    const g = state.game, card = document.getElementById('game-results-card'), bl = document.getElementById('game-tiles-list'), sw = document.getElementById('bg-gt-switch');
    const sec = document.getElementById('score-games-section'), sl = document.getElementById('score-game-tiles');
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const M = g ? bgGtModel(g) : [];
    const std = bgGtMode() === 'standard';
    if (card) card.classList.toggle('bg-gt-standard', std || !M.length);
    if (sw) { sw.style.display = M.length ? '' : 'none'; sw.textContent = TT(std ? 'Tiles' : 'Standard'); sw.onclick = function () { try { localStorage.setItem('bg_gt_view', std ? 'tiles' : 'standard'); } catch (e) {} bgGtPaint(true); }; }
    if (bl) { const h = (std || !g) ? '' : bgGtHtml(g, M, 'board'); if (force || bl._gtH !== h) { bl._gtH = h; bl.innerHTML = h; } bl.onclick = function (ev) { _bgGtClick('board', ev); }; }
    if (sec && sl) {
      const live = !!(g && M.length);
      sec.style.display = live ? '' : 'none';
      // a GPS bubble asked for one game: open it, close the rest
      let want = null;
      if (live && _bgGT.want) { const rx = _bgGT.want; want = M.find(T => rx.test(T.name)) || null; if (want) { _bgGT.openScore = {}; _bgGT.openScore[want.key] = 1; } }
      const h = live ? bgGtHtml(g, M, 'score') : '';
      if (force || sl._gtH !== h) { sl._gtH = h; sl.innerHTML = h; }
      sl.onclick = function (ev) { _bgGtClick('score', ev); };
      if (_bgGT.want && _bgGT.wantReady) {
        const el = want ? sl.querySelector('[data-gt-key="' + String(want.key).replace(/"/g, '') + '"]') : sec;
        _bgGT.want = null; _bgGT.wantReady = false;
        if (el && el.scrollIntoView) setTimeout(function () { try { el.scrollIntoView({ block: 'start', behavior: 'auto' }); window.scrollBy(0, -72); } catch (e) {} }, 60);
      }
    }
  } catch (e) {}
}
// The Board painter is the source: any change it (or a late field repaint) makes is picked up here.
function _bgGtWatch() {
  try {
    if (_bgGT.obs || !window.MutationObserver) return;
    const src = document.getElementById('game-results-list'); if (!src) return;
    _bgGT.obs = new MutationObserver(function () { clearTimeout(_bgGT.t); _bgGT.t = setTimeout(function () { bgGtPaint(false); }, 60); });
    _bgGT.obs.observe(src, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
}
// Score screen: run the Board's painter (it is the only place the game results are computed) a moment after the
// screen settles, never while a finger is on it. now=true is the GPS-bubble path.
function bgGtScoreRefresh(now) {
  try {
    _bgGtWatch();
    clearTimeout(_bgGT.rt);
    const run = function () {
      try {
        if (!state.game) return;
        const onScore = !!(document.getElementById('panel-score') && document.getElementById('panel-score').classList.contains('active'));
        if (!onScore && !now) return;
        if (typeof renderBoard === 'function') renderBoard();
        if (_bgGT.want) _bgGT.wantReady = true;
        clearTimeout(_bgGT.t); bgGtPaint(true);
      } catch (e) {}
    };
    if (now) { run(); return; }
    _bgGT.rt = setTimeout(function () { try { if (typeof bgWhenNotTouching === 'function') bgWhenNotTouching(run, 'gt-score'); else run(); } catch (e) { run(); } }, 500);
  } catch (e) {}
}
// A GPS bubble: go to the Score screen, straight to that game's tile, open; the other game tiles close.
function bgGoGameTile(rx) {
  try {
    _bgGT.want = rx; _bgGT.wantReady = false;
    if (typeof switchTab === 'function') switchTab('score');
    setTimeout(function () { try { bgGtScoreRefresh(true); } catch (e) {} }, 30);
  } catch (e) {}
}
try { window.bgGtModel = bgGtModel; window.bgGtPaint = bgGtPaint; window.bgGoGameTile = bgGoGameTile; window.bgGtScoreRefresh = bgGtScoreRefresh; } catch (e) {}
'''

CSS = r'''  /* v2103: a tile per game (Score screen + Game results) */
  #game-results-card:not(.bg-gt-standard) #game-results-list { display: none; }
  #game-results-card.bg-gt-standard #game-tiles-list { display: none; }
  .bg-gt-h2 { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .bg-gt-h2 .bg-btn { flex: 0 0 auto; min-height: 44px !important; padding-left: 14px; padding-right: 14px; }
  #game-tiles-list, #score-game-tiles { display: flex; flex-direction: column; gap: 10px; }
  .bg-gt-card { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden; }
  .bg-gt-card.bg-gt-open { border-color: var(--bg-brand); }
  .bg-gt-card .bg-gt-row { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 60px; padding: 10px 12px; margin: 0; background: transparent !important; border: 0 !important; border-radius: 0; box-shadow: none !important; text-align: left; color: inherit; font: inherit; white-space: normal; }
  .bg-gt-ic { flex: 0 0 auto; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; background: rgba(127,140,155,.16); }
  .bg-gt-nm { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .bg-gt-name { font-weight: 800; font-size: 17px; line-height: 1.2; overflow-wrap: break-word; }
  .bg-gt-terms { font-weight: 500; font-size: 12.5px; color: var(--bg-text-muted); line-height: 1.3; overflow-wrap: break-word; }
  .bg-gt-sum { font-weight: 700; font-size: 13px; color: var(--bg-brand); line-height: 1.3; overflow-wrap: anywhere; }
  .bg-gt-pill { flex: 0 0 auto; max-width: 46%; background: rgba(79,143,217,.16); color: var(--bg-brand); font-weight: 700; font-size: 12.5px; border-radius: 999px; padding: 4px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bg-gt-car { flex: 0 0 auto; font-size: 11px; color: var(--bg-text-muted); }
  .bg-gt-body { border-top: 1px solid var(--bg-border); padding: 8px 12px 12px; }
  .bg-gt-line { display: flex; align-items: center; gap: 10px; padding: 7px 0; min-width: 0; font-size: 14px; }
  .bg-gt-line + .bg-gt-line { border-top: 1px solid var(--bg-border); }
  .bg-gt-txt { display: block; line-height: 1.45; color: var(--text); overflow-wrap: anywhere; }
  .bg-gt-txt table { max-width: 100%; }
  .bg-gt-muted { color: var(--bg-text-muted); }
  .bg-gt-card .bg-gt-av { width: 30px; height: 30px; font-size: 12px; flex: 0 0 auto; }
  .bg-gt-pn { flex: 1 1 auto; min-width: 0; font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bg-gt-pv { flex: 0 1 auto; max-width: 62%; font-weight: 800; font-size: 14.5px; text-align: right; overflow-wrap: anywhere; }
  .bg-gt-pv.bg-gt-pv-s { flex: 0 0 auto; max-width: none; white-space: nowrap; }
  .bg-gt-txt .bg-el-row { flex-wrap: nowrap; }
  .bg-gt-txt .bg-el-row > * { min-width: 0; max-width: 100%; }
  .bg-gt-txt .bg-el-row > :last-child { flex: 1 1 auto; }
  .bg-gt-txt .bg-el-row * { white-space: normal !important; overflow-wrap: anywhere; }
  .bg-gt-txt > * { max-width: 100%; }
  .bg-gt-pv small { font-weight: 700; font-size: 12.5px; margin-left: 6px; white-space: nowrap; }
  .bg-gt-pv small.pos { color: var(--bg-success); } .bg-gt-pv small.neg { color: var(--bg-danger); }
  .bg-gt-seg { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 6px; padding: 6px 0; }
  .bg-gt-sg { background: rgba(127,140,155,.14); border-radius: 10px; padding: 6px 6px; text-align: center; min-width: 0; }
  .bg-gt-sg span { display: block; font-size: 11px; color: var(--bg-text-muted); }
  .bg-gt-sg b { display: block; font-size: 13.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .bg-gt-hole { flex: 0 0 auto; min-width: 28px; height: 28px; border-radius: 8px; background: rgba(127,140,155,.16); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; }
  .bg-gt-ht { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; } .bg-gt-ht small { color: var(--bg-text-muted); }
  .bg-gt-card .bg-gt-btn { margin-top: 8px; min-height: 44px; }
  #score-round-duration { float: right; font-size: 13px; font-weight: 500; color: var(--bg-text-muted); }
'''

JS2 = r'''
/* v2103 (Tyler 11:41: "update these two sections to the more modern look as well" - Units standings and Per-game
   breakdown). The breakdown was a wide table you swipe sideways; on a phone it is now a tile per player: circle,
   name, total, and a box per game. Built FROM the table the Board painted (group and tournament scopes alike), so
   the figures are the table's own. */
var _bgBD = { obs: null, t: null };
function bgBdTilesPaint() {
  try {
    const bd = document.getElementById('money-breakdown'); if (!bd) return;
    const tbl = bd.querySelector('table'); const old = bd.querySelector('.bg-bd-tiles');
    if (!tbl) { if (old) old.remove(); return; }
    const N = _bgGtNorm, E = escapeHtml, g = state.game;
    const heads = Array.from(tbl.querySelectorAll('thead th')).map(th => N(th.textContent));
    const rows = Array.from(tbl.querySelectorAll('tbody tr')).map(tr => Array.from(tr.cells).map(td => N(td.textContent)));
    const sig = JSON.stringify([heads, rows]);
    if (old && old.dataset.sig === sig && tbl.parentElement.classList.contains('bg-bd-hide')) return;
    if (old) old.remove();
    if (heads.length < 3 || !rows.length) return;
    const cols = (g && typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {};
    const cls = t => /^(\+|W$)/.test(t) ? 'pos' : (/^([−-]\s?\d|L$)/.test(t) ? 'neg' : 'zero');
    let h = '';
    rows.forEach(r => {
      if (r.length < 3) return;
      const p = g ? _bgGtPlayer(g, r[0]) : null, tot = r[r.length - 1];
      h += '<div class="bg-bd-card"><div class="bg-bd-top">' + ((p && typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', cols[p.id] || 'var(--accent)', false) : '')
        + '<span class="bg-bd-nm">' + E(r[0]) + '</span><span class="bg-bd-tot money ' + cls(tot) + '" data-noi18n>' + E(tot) + '</span></div><div class="bg-bd-grid">';
      for (let i = 1; i < r.length - 1; i++) h += '<div class="bg-bd-g"><span>' + E(heads[i] || '') + '</span><b class="money ' + cls(r[i]) + '" data-noi18n>' + E(r[i]) + '</b></div>';
      h += '</div></div>';
    });
    const box = document.createElement('div'); box.className = 'bg-bd-tiles'; box.dataset.sig = sig; box.innerHTML = h;
    const wrap = tbl.parentElement; wrap.classList.add('bg-bd-hide');
    Array.from(bd.children).forEach(c => { if (c !== wrap && /swipe horizontally/i.test(c.textContent || '') && (c.textContent || '').length < 80) c.classList.add('bg-bd-hide'); });
    wrap.parentNode.insertBefore(box, wrap.nextSibling);
  } catch (e) {}
}
function _bgBdWatch() {
  try {
    if (_bgBD.obs || !window.MutationObserver) return;
    const bd = document.getElementById('money-breakdown'); if (!bd) return;
    _bgBD.obs = new MutationObserver(function () { clearTimeout(_bgBD.t); _bgBD.t = setTimeout(bgBdTilesPaint, 40); });
    _bgBD.obs.observe(bd, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
}
try { window.bgBdTilesPaint = bgBdTilesPaint; } catch (e) {}
try { setTimeout(function () { _bgBdWatch(); bgBdTilesPaint(); }, 1500); } catch (e) {}   // tournament scopes paint the breakdown without the group Board
'''

CSS2 = r'''  /* v2103: Units standings + Per-game breakdown, the tile look */
  #money-board { display: flex; flex-direction: column; gap: 8px; }
  #money-board .lb-row { grid-template-columns: 24px minmax(0, 1fr) auto; grid-template-areas: 'pos name money' 'pos score money'; column-gap: 10px; row-gap: 0; align-items: center; position: relative; min-height: 60px; padding: 10px 12px; background: var(--bg-surface); border: 1px solid var(--bg-border) !important; border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); font-size: 15px; }
  #money-board .lb-row > .pos:first-child { grid-area: pos; font-weight: 800; font-size: 15px; text-align: center; color: var(--bg-text-muted); }
  #money-board .lb-row .name { grid-area: name; align-self: end; display: block; overflow: visible; font-weight: 800; font-size: 16px; }
  #money-board .lb-row .name .bg-lb-nm { display: block; min-width: 0; white-space: normal; overflow-wrap: break-word; line-height: 1.2; }
  #money-board .lb-row .name .bg-gt-av { position: absolute; left: 46px; top: 50%; transform: translateY(-50%); width: 34px; height: 34px; font-size: 13px; }
  #money-board .lb-row:has(.bg-gt-av) .name, #money-board .lb-row:has(.bg-gt-av) .score { padding-left: 42px; }
  #money-board .lb-row .score { grid-area: score; align-self: start; text-align: left; font-size: 12.5px; line-height: 1.3; color: var(--bg-text-muted); white-space: nowrap; }
  #money-board .lb-row .money { grid-area: money; font-weight: 800; font-size: 22px; white-space: nowrap; text-align: right; }
  #money-board .lb-row .money.pos { color: var(--bg-success); }   /* '.lb-row .pos' (the place number) was greying a winner's units */
  #money-board .lb-stats-row { border-bottom: 0; margin-top: -4px; padding: 0 12px 2px 46px; white-space: normal; }
  .bg-bd-hide { display: none !important; }
  .bg-bd-tiles { display: flex; flex-direction: column; gap: 8px; }
  .bg-bd-card { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); padding: 10px 12px 12px; }
  .bg-bd-top { display: flex; align-items: center; gap: 10px; min-height: 40px; }
  .bg-bd-nm { flex: 1 1 auto; min-width: 0; font-weight: 800; font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bg-bd-tot { flex: 0 0 auto; font-weight: 800; font-size: 22px; white-space: nowrap; }
  .bg-bd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; margin-top: 8px; }
  .bg-bd-g { background: rgba(127,140,155,.14); border-radius: 10px; padding: 6px 6px; text-align: center; min-width: 0; }
  .bg-bd-g span { display: block; font-size: 11px; color: var(--bg-text-muted); line-height: 1.25; overflow-wrap: anywhere; }
  .bg-bd-g b { display: block; font-size: 15px; white-space: nowrap; }
'''

def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)
    rep('css', "  /* v2102: Score screen clean-up */\n", CSS + CSS2 + "  /* v2102: Score screen clean-up */\n")
    rep('js', "// v2102 (Tyler): the GPS Card sheet opens on the tiles; \"Standard\" is the sheet as it was.\n", JS + JS2 + "// v2102 (Tyler): the GPS Card sheet opens on the tiles; \"Standard\" is the sheet as it was.\n")
    # Board: the Game results card gets the tile list and the Standard / Tiles button
    rep('board-html', "      <div class=\"card\" id=\"game-results-card\">\n        <h2>Game results</h2>\n        <div id=\"game-results-list\"></div>",
        "      <div class=\"card\" id=\"game-results-card\">\n        <h2 class=\"bg-gt-h2\"><span>Game results</span><button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm\" id=\"bg-gt-switch\">Standard</button></h2>\n        <div id=\"game-tiles-list\"></div>\n        <div id=\"game-results-list\"></div>")
    # Score screen: the Games section under the scorecard, and the round time beside the Scorecard title
    rep('score-time', "        <h3 style=\"margin:0 0 2px\">📋 Scorecard</h3>", "        <h3 style=\"margin:0 0 2px\">📋 Scorecard <span id=\"score-round-duration\" data-noi18n></span></h3>")
    rep('score-html', "        <div id=\"scorecard-score-tab-legend\"></div>\n      </div>\n",
        "        <div id=\"scorecard-score-tab-legend\"></div>\n      </div>\n"
        "      <!-- v2103 (Tyler): a tile for every game, under the scorecard. A GPS bubble lands on its tile. -->\n"
        "      <div id=\"score-games-section\" style=\"display:none;margin-top:18px\">\n        <h3 style=\"margin:0 0 8px\">🎲 Games</h3>\n        <div id=\"score-game-tiles\"></div>\n      </div>\n")
    # the Board painter finished -> tiles (also covered by the observer; this makes the first paint immediate)
    rep('board-hook', "  _bgPaintGameCards(g, results, false);\n", "  _bgPaintGameCards(g, results, false);\n  try { _bgGtWatch(); clearTimeout(_bgGT.t); _bgGT.t = setTimeout(function () { bgGtPaint(false); }, 0); } catch (e) {}   // v2103\n")
    # Score screen paints -> refresh the game tiles a moment later; copy the round time
    rep('score-hook', "    try { dst.onclick = _bgScoreTabCardClick; } catch (e) {}\n",
        "    try { dst.onclick = _bgScoreTabCardClick; } catch (e) {}\n"
        "    try { const _rd = document.getElementById('round-duration'), _sd = document.getElementById('score-round-duration'); if (_sd) _sd.textContent = _rd ? (_rd.textContent || '') : ''; } catch (e) {}   // v2103: the round time, on the Score screen too\n"
        "    try { bgGtScoreRefresh(false); } catch (e) {}   // v2103\n")
    # tabs only in the Standard view: the tiles are strokes; each game has its own tile
    rep('tabs-off', "    const D = bgScStandDom(g);\n    const teamOnly = D.teams.length > 0 && !D.order.length;",
        "    const D = bgScStandDom(g);\n    if (!_bgScStand.tabsInTiles) { D.mode = 'strokes'; D.tabs = []; D.bands = []; D.cap = ''; D.label = ''; }   // v2103 (Tyler): game tabs live in the Standard view only\n    const teamOnly = D.teams.length > 0 && !D.order.length;")
    # GPS bubbles -> that game's tile on the Score screen
    rep('bubbles', "    el('gps-shot-share').onclick = shareShot;\n",
        "    // v2103 (Tyler): a game bubble lands on THAT game's tile on the Score screen (it used to open the Board).\n"
        "    [['gps-quota-bubble', /quota/i], ['gps-elevens-bubble', /11.s/i], ['gps-stableford-bubble', /stableford/i], ['gps-bbb-bubble', /bingo/i], ['gps-splix-bubble', /spli/i], ['gps-niners-bubble', /niners/i], ['gps-nassau-bubble', /nassau/i], ['gps-pog-bubble', /pot of gold/i]].forEach(function (pr) {\n"
        "      const _gb = el(pr[0]); if (!_gb) return;\n"
        "      _gb.onclick = () => { try { try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e2) {} close(); bgGoGameTile(pr[1]); } catch (e) {} };\n"
        "    });\n"
        "    el('gps-shot-share').onclick = shareShot;\n")
    # Units standings: each row carries the player's circle (group scope), and the breakdown is repainted as tiles
    rep('lb-av', "      nameHtml: nameStr + _hcpHtml,\n", "      nameHtml: (function () { try { return bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', (bgScStandColors(g) || {})[p.id] || 'var(--accent)', false); } catch (e) { return ''; } })() + '<span class=\"bg-lb-nm\">' + nameStr + _hcpHtml + '</span>',   // v2103\n")
    rep('bd-hook', "  mb.innerHTML = _t2PayoutBoardRowsHtml(_boardRows, { preSorted: true });\n", "  mb.innerHTML = _t2PayoutBoardRowsHtml(_boardRows, { preSorted: true });\n  try { _bgBdWatch(); clearTimeout(_bgBD.t); _bgBD.t = setTimeout(bgBdTilesPaint, 0); } catch (e) {}   // v2103\n")

    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)
for p in ('golf-app.html', 'www/index.html'):
    patch(p)
