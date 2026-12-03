#!/usr/bin/env python3
# v2182 score facelift A ("Tile card") -- VISUAL ONLY.
# The hole score-entry player cards on the Score screen get the game-tile look:
#   * header: player photo bubble, bold name, "HCP 4 . left the round?" under it, the hole score big
#     and blue on the right with its label (Par / Birdie / ...) under it;
#   * the same 8 one-tap buttons (same order, labels, ids, data-*), restyled as clean rounded tiles
#     with no ringed boxes; selected stays solid blue;
#   * the Putts / FW / GIR strip moves INSIDE the player's card as a hairline footer (same nodes,
#     same buttons, same handlers -- the node is moved, not rebuilt).
# Nothing in renderScoreEntry's builder or any handler changes: one post-pass (bgFlDecorate) runs
# after the handlers are bound, adds a class + a bubble + a label span and moves the strip node.
# Settings > "Classic score buttons" (localStorage bg_classic_score = '1') skips the post-pass, so the
# DOM and the look are exactly v2181's. Stepper mode (bg_score_entry = 'stepper') is never touched.
# Usage: python3 01_score_card_facelift.py <repo root>
import sys, os

ROOT = sys.argv[1]
FILES = ['golf-app.html', 'www/index.html']

CSS_ANCHOR = '  .score-entry--grid .score-stepper { justify-self: end; }\n'
CSS_NEW = CSS_ANCHOR + r'''  /* v2182 score facelift A: "Tile card" look for the one-tap score cards. Every rule is gated on .bgfl,
     which only bgFlDecorate() adds (never in Classic mode, never in Stepper mode). */
  #score-entries .score-entry.bgfl { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); padding: 12px; margin-bottom: 10px; gap: 10px; }
  #score-entries .score-entry.bgfl .score-head { gap: 10px; align-items: center; }
  #score-entries .score-entry.bgfl .bgfl-av { width: 40px; height: 40px; font-size: 14px; flex: 0 0 auto; }
  #score-entries .score-entry.bgfl .bgfl-who { flex: 1 1 auto; min-width: 0; }
  #score-entries .score-entry.bgfl .name { font-weight: 700; font-size: 15px; line-height: 1.2; color: var(--bg-text); overflow-wrap: anywhere; }
  #score-entries .score-entry.bgfl .meta { font-size: 12px; line-height: 1.35; margin-top: 1px; }
  #score-entries .score-entry.bgfl .score-stepper { flex-direction: column; align-items: flex-end; justify-content: center; border: 0; border-radius: 0; background: transparent; overflow: visible; min-width: 48px; flex: 0 0 auto; }
  #score-entries .score-entry.bgfl .score-stepper .val { font-size: 24px; font-weight: 800; line-height: 1.05; color: var(--bg-brand); padding: 0; min-width: 0; text-align: right; }
  #score-entries .score-entry.bgfl .score-stepper .val.empty { font-size: 20px; font-weight: 400; color: var(--bg-text-muted); opacity: .7; }
  #score-entries .score-entry.bgfl .bgfl-lbl { display: block; font-size: 11px; font-weight: 600; line-height: 1.2; color: var(--bg-text-muted); white-space: nowrap; text-align: right; min-height: 13px; }
  #score-entries .score-entry.bgfl .score-stepper .pop-dot { top: 0; right: -9px; }
  #score-entries .score-entry.bgfl .score-grid { gap: 6px; }
  #score-entries .score-entry.bgfl .score-grid .sg { min-height: 52px; padding: 6px 2px; gap: 2px; border: 1px solid var(--bg-border); border-radius: 10px; background: var(--bg-surface); box-shadow: none; color: var(--bg-text); }
  #score-entries .score-entry.bgfl .score-grid .sg small { font-size: 10.5px; font-weight: 600; letter-spacing: .1px; text-transform: none; color: var(--bg-text-muted); white-space: nowrap; }
  #score-entries .score-entry.bgfl .score-grid .sg > span:first-child { width: auto; height: auto; margin: 0; border: 0; border-radius: 0; box-shadow: none; font-size: 20px; font-weight: 700; line-height: 1.1; color: inherit; }
  #score-entries .score-entry.bgfl .score-grid .sg .sg-n.sc-eagle, #score-entries .score-entry.bgfl .score-grid .sg .sg-n.sc-birdie { color: var(--score-good); }
  #score-entries .score-entry.bgfl .score-grid .sg .sg-n.sc-bogey, #score-entries .score-entry.bgfl .score-grid .sg .sg-n.sc-double { color: var(--score-bad); }
  #score-entries .score-entry.bgfl .score-grid .sg:nth-child(6) .sg-n, #score-entries .score-entry.bgfl .score-grid .sg:nth-child(7) .sg-n { color: var(--bg-text-muted); }   /* triple / quad: muted */
  #score-entries .score-entry.bgfl .score-grid .sg.is-on { background: var(--bg-brand); border-color: var(--bg-brand); color: #fff; }
  #score-entries .score-entry.bgfl .score-grid .sg.is-on > span:first-child, #score-entries .score-entry.bgfl .score-grid .sg.is-on .sg-n, #score-entries .score-entry.bgfl .score-grid .sg.is-on small { color: #fff; opacity: 1; }
  #score-entries .score-entry.bgfl > .putt-row { margin: 0 -12px -12px; padding: 8px 12px 10px; border-top: 1px solid var(--bg-border); gap: 8px 10px; }
  #score-entries .score-entry.bgfl > .putt-row .fw-chip, #score-entries .score-entry.bgfl > .putt-row .gir-chip { min-height: 44px; }
  #score-entries .score-entry.bgfl > .putt-row .putt-stepper { border-color: var(--bg-border); }
  #score-entries .score-entry.bgfl > .putt-row .putt-stepper button { height: 44px; }
  #score-entries .score-entry.bgfl.bgfl-out { display: flex; align-items: center; gap: 10px; opacity: .85; }
  @media (max-width: 359px) {
    #score-entries .score-entry.bgfl { padding: 10px; }
    #score-entries .score-entry.bgfl > .putt-row { margin: 0 -10px -10px; padding: 8px 10px 10px; }
    #score-entries .score-entry.bgfl .bgfl-av { width: 34px; height: 34px; font-size: 12px; }
    #score-entries .score-entry.bgfl .score-grid { gap: 5px; }
    #score-entries .score-entry.bgfl .score-grid .sg small { font-size: 9.5px; }
    #score-entries .score-entry.bgfl > .putt-row { gap: 6px; }
    #score-entries .score-entry.bgfl > .putt-row .fw-chip { padding-left: 10px; padding-right: 10px; }
    #score-entries .score-entry.bgfl > .putt-row .putt-grp { gap: 6px; }
    #score-entries .score-entry.bgfl > .putt-row .putt-stepper button { width: 40px; min-width: 40px; }
    #score-entries .score-entry.bgfl > .putt-row .putt-stepper .pval { min-width: 28px; }
    #score-entries .score-entry.bgfl > .putt-row .gir { min-width: 0; }
  }
'''

HTML_ANCHOR = 'data-se="stepper" aria-pressed="false" style="flex:1 1 0">Stepper</button>\n            </div>\n          </div>\n'
HTML_NEW = HTML_ANCHOR + '''          <!-- v2182 score facelift A: fall back to the pre-v2182 score buttons for a while (device pref bg_classic_score, default off = new look). -->
          <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;cursor:pointer;margin-top:10px">
            <span style="font-weight:500">Classic score buttons<br><span class="small-text" style="color:var(--text-muted);font-weight:400">The score screen's player cards as they looked before: ringed numbers, Putts / FW / GIR under the card. Off = the new tile cards.</span></span>
            <input type="checkbox" id="pref-classic-score" class="bg-sw" style="width:auto;margin:0;transform:scale(1.3);flex:0 0 auto">
          </label>
'''

JS_ANCHOR = 'function renderScoreEntry() {\n  const g = state.game;\n'
JS_NEW = r'''// v2182 score facelift A: Tyler picked option A ("Tile card") for the hole score cards -- a VISUAL-ONLY pass.
// renderScoreEntry builds and wires every card exactly as before; bgFlDecorate() then only adds a class, a
// photo bubble, a label under the big score, and moves the existing Putts/FW/GIR strip node into the card.
// No handler, id, data-* or control order changes. Settings "Classic score buttons" turns the pass off.
const KEY_CLASSIC_SCORE = 'bg_classic_score';
function bgFlClassic() { try { return localStorage.getItem(KEY_CLASSIC_SCORE) === '1'; } catch (e) { return false; } }
function bgFlLabel(n, par) {
  try {
    if (n == null || !isFinite(n) || !isFinite(par)) return '';
    if (n === 1) return 'Ace';
    const d = n - par;
    const L = { '-3': 'Albatross', '-2': 'Eagle', '-1': 'Birdie', '0': 'Par', '1': 'Bogey', '2': 'Double', '3': 'Triple', '4': 'Quad' };
    if (L[String(d)]) return L[String(d)];
    return d > 0 ? ('+' + d) : ('−' + Math.abs(d));
  } catch (e) { return ''; }
}
function bgFlPaintLabels(root) {
  try {
    (root || document).querySelectorAll('#score-entries .score-entry.bgfl').forEach(row => {
      try {
        const v = row.querySelector('.score-stepper .val'); const l = row.querySelector('.bgfl-lbl'); if (!v || !l) return;
        const t = String(v.textContent || '').trim(); const n = /^\d+$/.test(t) ? Number(t) : null;
        const s = row.classList.contains('bgfl-out') ? '' : bgFlLabel(n, Number(row.dataset.bgflPar));
        if (l.textContent !== s) l.textContent = s;
      } catch (e) {}
    });
  } catch (e) {}
}
function bgFlSetClassic(on) {
  try { localStorage.setItem(KEY_CLASSIC_SCORE, on ? '1' : '0'); } catch (e) {}
  try { document.documentElement.classList.toggle('bg-classic-score', !!on); } catch (e) {}
  try { if (state && state.game && typeof renderScoreEntry === 'function') renderScoreEntry(); } catch (e) {}
  try { showToast(on ? 'Classic score buttons on' : 'New score cards on'); } catch (e) {}
}
function bgFlDecorate(container, g, h) {
  try {
    try { document.documentElement.classList.toggle('bg-classic-score', bgFlClassic()); const _sw = document.getElementById('pref-classic-score'); if (_sw && _sw.checked !== bgFlClassic()) _sw.checked = bgFlClassic(); } catch (e) {}
    if (!container || !g || bgFlClassic() || bgScoreEntryMode() !== 'grid') return;
    let cols = {}; try { cols = (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {}; } catch (e) { cols = {}; }
    Array.prototype.slice.call(container.children).forEach(row => {
      try {
        if (!row.classList || !row.classList.contains('score-entry') || row.classList.contains('bgfl')) return;
        const v = row.querySelector('.score-stepper .val[id^="val-"]'); if (!v) return;
        const pid = v.id.slice(4);
        const p = (g.players || []).find(x => x && String(x.id) === pid); if (!p) return;
        const grid = row.classList.contains('score-entry--grid');
        const head = grid ? row.querySelector('.score-head') : row;
        const who = head && head.firstElementChild; if (!who || !who.querySelector('.name')) return;
        let par = 4; try { par = Number(parFor(g, p.id, h - 1)) || Number((g.pars || [])[h - 1]) || 4; } catch (e) {}
        row.dataset.bgflPar = String(par);
        row.classList.add('bgfl'); if (!grid) row.classList.add('bgfl-out');
        who.classList.add('bgfl-who');
        let av = ''; try { av = bgAvCircleHtml(p, 'bg-ss-av bgfl-av', 'bg-ss-av-photo', cols[p.id] || null, false); } catch (e) { av = ''; }
        if (av) who.insertAdjacentHTML('beforebegin', av);
        const st = v.parentElement; if (st && !st.querySelector('.bgfl-lbl')) st.insertAdjacentHTML('beforeend', '<span class="bgfl-lbl" aria-hidden="true"></span>');
        const nx = row.nextElementSibling;
        if (nx && nx.classList && nx.classList.contains('putt-row')) row.appendChild(nx);   // same node, same buttons, same handlers
      } catch (e) {}
    });
    bgFlPaintLabels(container);
    // A score tap only rewrites #val-<pid> (no repaint); keep the label under it in step.
    if (!container._bgFlObs && typeof MutationObserver === 'function') {
      container._bgFlObs = new MutationObserver(function () { try { bgFlPaintLabels(container); } catch (e) {} });
      container._bgFlObs.observe(container, { subtree: true, childList: true, characterData: true });
    }
  } catch (e) {}
}
(function () {   // v2182 score facelift A: wire Settings > Classic score buttons
  const wire = function () {
    try {
      const el = document.getElementById('pref-classic-score'); if (!el) return;
      el.checked = bgFlClassic();
      el.onchange = function () { bgFlSetClassic(!!el.checked); };
      document.documentElement.classList.toggle('bg-classic-score', bgFlClassic());
    } catch (e) {}
  };
  try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire(); } catch (e) {}
})();
''' + JS_ANCHOR

CALL_ANCHOR = '    // Ryder Cup: dim individual scores on scramble/altshot segments\n    if (ryderCupTeamHole) {\n'
CALL_NEW = '    try { bgFlDecorate(container, g, h); } catch (e) {}   // v2182 score facelift A: tile-card look (visual only; off in Classic mode)\n\n' + CALL_ANCHOR

EDITS = [(CSS_ANCHOR, CSS_NEW), (HTML_ANCHOR, HTML_NEW), (JS_ANCHOR, JS_NEW), (CALL_ANCHOR, CALL_NEW)]

for f in FILES:
    fp = os.path.join(ROOT, f)
    src = open(fp, encoding='utf-8').read()
    if 'v2182 score facelift A' in src:
        print(f, 'already patched'); continue
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:70], src.count(old))
        src = src.replace(old, new, 1)
    open(fp, 'w', encoding='utf-8').write(src)
    print(f, 'patched')
