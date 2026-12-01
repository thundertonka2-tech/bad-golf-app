#!/usr/bin/env python3
"""v2139 (Tyler 12/01): "anything we can do on the rest of the screen here to make it more user friendly
and inline with the rest of the app?" -- round setup Players and round settings. Tyler's picks: A
(everything on the page, as tiles), keep the up/down arrows, handicap % as quick picks + Custom, Holes
as 18 / Front 9 / Back 9 + More.
The real controls (#nine-mode, #hcp-basis, #hcp-pct, the track-* / round-private / hcp-no-handicaps
checkboxes) stay the source of truth; the new switches drive them and dispatch the same events."""
import sys

EDITS = []
def E(old, new, name): EDITS.append((old, new, name))

LOCK = '<svg class="bg-sst-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6z"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/></svg>'

# ---------------- player row ----------------
E("""      <button type="button" class="bg-btn bg-btn--seg reorder-btn reorder-up" title="Move up">▲</button>
      <button type="button" class="bg-btn bg-btn--seg reorder-btn reorder-down" title="Move down">▼</button>""",
"""      <button type="button" class="bg-btn bg-btn--seg reorder-btn reorder-up" title="Move up" aria-label="Move up"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
      <button type="button" class="bg-btn bg-btn--seg reorder-btn reorder-down" title="Move down" aria-label="Move down"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>""",
"reorder icons")
E("""    <button type="button" class="bg-btn bg-btn--danger bg-btn--ghost bg-btn--icon remove player-remove-top" title="Remove player">×</button>""",
"""    <button type="button" class="bg-btn bg-btn--danger bg-btn--ghost bg-btn--icon remove player-remove-top" title="Remove player" aria-label="Remove player"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg><span class="pr-rm-l">Remove</span></button>""",
"remove icon")
E("""        head.innerHTML = '<span class="pr-dot"></span><span class="pr-name"></span><span class="pr-meta"></span><span class="pr-chev">▾</span>';""",
"""        head.innerHTML = '<span class="pr-av"></span><span class="pr-txt"><span class="pr-name"></span><span class="pr-line"><span class="pr-dot"></span><span class="pr-meta"></span></span></span><span class="pr-chev">▾</span>';   // v2139: picture circle, name over HCP / tees""",
"head markup")
E("""    const meta = [(hcp && hcp.value !== '' ? 'HCP ' + hcp.value : ''), (_adj != null ? 'Adj ' + _adj : ''), teeLbl].filter(Boolean).join(' · ');""",
"""    const meta = [(hcp && hcp.value !== '' ? 'HCP ' + hcp.value : ''), (_adj != null ? 'Plays ' + _adj : ''), (teeLbl ? teeLbl + ' tees' : '')].filter(Boolean).join(' · ');   // v2139: plain words
    try { const _av = head.querySelector('.pr-av'); const _full = ((fn ? fn.value.trim() : '') + ' ' + (ln ? ln.value.trim() : '')).trim();
      if (_av && _av.dataset.nm !== _full) { _av.dataset.nm = _full; _av.innerHTML = _full ? bgAvCircleHtml({ name: _full }, 'bg-ss-av', 'bg-ss-av-photo') : ''; }
      const _nmF = head.querySelector('.pr-name'); if (_nmF) _nmF.dataset.full = _full; } catch (e) {}""",
"meta words")
E("""    const nmEl = head.querySelector('.pr-name'); if (nmEl) nmEl.textContent = nm;""",
"""    const nmEl = head.querySelector('.pr-name'); if (nmEl) nmEl.textContent = (nmEl.dataset.full || nm);   // v2139: full name on the tile""",
"full name")

# ---------------- private ----------------
E("""<span class="tk-lbl">🔒 Keep this round private</span><span class="tk-sw"></span></label>""",
"""<span class="bg-sst-ico">""" + LOCK + """</span><span class="tk-lbl">Private round</span><span class="tk-sw"></span></label>""",
"private label")
E("""          <h3 style="margin-top:14px">Handicap rules</h3>""", """          <h3 style="margin-top:14px">Handicaps</h3>""", "hcp title")

# ---------------- CSS ----------------
E("""  /* Follow-up A — round setup: collapsed tap-to-expand player rows (accordion) */""",
"""  /* v2139 (Tyler 12/01): round setup players and settings as tiles */
  #setup-card-players .player-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 8px; padding: 10px 12px; border: 1px solid var(--bg-border); border-radius: 14px; background: var(--bg-surface); box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  #setup-card-players .player-row:last-child { border-bottom: 1px solid var(--bg-border); padding-bottom: 10px; }
  #setup-card-players .player-row > .pr-head { order: 0; }
  #setup-card-players .player-row > .name-row { order: 1; flex: 1 1 100%; flex-direction: row; }
  #setup-card-players .player-row > .name-row input[type=text] { flex: 1 1 0; }
  #setup-card-players .player-row > .hcp-row { order: 2; }
  #setup-card-players .player-row > .tee-select-box { order: 3; }
  #setup-card-players .player-row > .reorder-col { order: 4; flex-direction: row; gap: 6px; }
  #setup-card-players .player-row > .player-remove-top { order: 5; margin-left: auto; align-self: center; }
  #setup-card-players .player-row > :not(.pr-head):not(.name-row):not(.hcp-row):not(.tee-select-box):not(.reorder-col):not(.player-remove-top) { order: 6; }
  html #setup-card-players .player-row .reorder-btn, html[data-btnsys="on"] #setup-card-players .player-row .reorder-btn { width: 34px; height: 32px; min-height: 32px; border-radius: 9px !important; padding: 0 !important; }
  #setup-card-players .player-row .reorder-btn svg { width: 16px; height: 16px; }
  html #setup-card-players .player-row .player-remove-top, html[data-btnsys="on"] #setup-card-players .player-row .player-remove-top { width: auto; height: 32px; min-height: 32px; padding: 0 10px !important; gap: 5px; border-radius: 9px !important; font-size: 13px !important; font-weight: 600 !important; }
  #setup-card-players .player-row .player-remove-top svg { width: 15px; height: 15px; }
  #setup-card-players .player-row .pr-head { gap: 10px; padding: 0; }
  #setup-card-players .player-row .pr-head .pr-av { flex: 0 0 auto; display: flex; }
  #setup-card-players .player-row .pr-head .pr-av .bg-ss-av { width: 36px; height: 36px; font-size: 13px; }
  #setup-card-players .player-row .pr-head .pr-av:empty { width: 36px; height: 36px; border-radius: 50%; background: var(--bg-border); }
  #setup-card-players .player-row .pr-head .pr-txt { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  #setup-card-players .player-row .pr-head .pr-name { font-size: 15px !important; font-weight: 700 !important; color: var(--bg-text); white-space: normal !important; overflow: visible !important; overflow-wrap: normal; word-break: normal; }
  #setup-card-players .player-row .pr-head .pr-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
  #setup-card-players .player-row .pr-head .pr-dot { width: 10px; height: 10px; }
  #setup-card-players .player-row .pr-head .pr-meta { font-size: 13px; white-space: normal; }
  #setup-card-players .player-row:not(.pr-collapsed) > .pr-head { padding-bottom: 4px; }
  #setup-holes-field > label, #setup-hcp-block > h3 { font-size: 15px !important; font-weight: 700 !important; color: var(--bg-text) !important; margin: 14px 0 6px !important; text-transform: none !important; letter-spacing: 0 !important; }
  .bg-sseg { display: flex; gap: 3px; padding: 3px; border-radius: 12px; background: var(--bg-soft, var(--surface-3)); border: 1px solid var(--bg-border); }
  html .bg-sseg .bg-btn.bg-sseg-b, html[data-btnsys="on"] .bg-sseg .bg-btn.bg-sseg-b { flex: 1 1 0; min-width: 0; height: 36px; min-height: 36px; padding: 0 4px !important; border: 1px solid transparent !important; border-radius: 9px !important; background: transparent !important; color: var(--bg-text-muted) !important; font-size: 13px !important; font-weight: 600 !important; white-space: nowrap; box-shadow: none !important; }
  html .bg-sseg .bg-btn.bg-sseg-b.is-on, html[data-btnsys="on"] .bg-sseg .bg-btn.bg-sseg-b.is-on { background: var(--bg-surface) !important; color: var(--bg-text) !important; border-color: var(--bg-border) !important; font-weight: 700 !important; box-shadow: 0 1px 2px rgba(0,0,0,.08) !important; }
  #setup-holes-field.bg-sseg-on #nine-mode { display: none; }
  #setup-hcp-block .bg-sseg-on-basis #hcp-basis, #setup-hcp-block .bg-sseg-on-basis > label { display: none; }
  #setup-hcp-block .bg-sseg-on-pct #hcp-pct, #setup-hcp-block .bg-sseg-on-pct #hcp-pct + .help-text { display: none !important; }
  #setup-tracking-block, #setup-private-block, #setup-hcp-block { margin: 12px 0 0 !important; padding: 12px; border: 1px solid var(--bg-border); border-radius: 14px; background: var(--bg-surface); box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  #setup-tracking-block > div:first-child { text-transform: none !important; letter-spacing: 0 !important; font-size: 15px !important; color: var(--bg-text) !important; margin: 0 0 8px !important; }
  #setup-tracking-block .track-row { border: 1px solid var(--bg-border) !important; background: var(--bg-surface); border-radius: 10px; }
  #setup-tracking-block .track-row .tk-lbl { color: var(--bg-text-muted); font-weight: 600; }
  #setup-tracking-block .track-row:has(input:checked) { background: #e3eefb !important; border-color: #5b9be0 !important; }
  #setup-tracking-block .track-row:has(input:checked) .tk-lbl { color: #0c447c; font-weight: 700; }
  :root[data-theme="dark"] #setup-tracking-block .track-row:has(input:checked) { background: #16324f !important; }
  :root[data-theme="dark"] #setup-tracking-block .track-row:has(input:checked) .tk-lbl { color: #9cc8f5; }
  #setup-hcp-block > h3 { margin-top: 0 !important; }
  #setup-private-block .track-row { justify-content: flex-start !important; gap: 10px; border: none !important; background: none !important; padding: 0 !important; min-height: 32px; }
  #setup-private-block .track-row .tk-lbl { color: var(--bg-text) !important; font-size: 15px; font-weight: 700; }
  #setup-private-block .track-row .tk-lbl::before { content: none !important; }
  #setup-private-block .bg-sst-ico { display: flex; color: var(--bg-text-muted); }
  .bg-sst-svg { width: 20px; height: 20px; }
  #setup-private-block .track-row .tk-sw { display: block !important; position: relative; margin-left: auto; width: 44px; height: 26px; border-radius: 999px; background: var(--bg-border); flex: 0 0 auto; transition: background .15s; }
  #setup-private-block .track-row .tk-sw::after { display: block !important; content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.2); transition: left .15s; }
  #setup-private-block .track-row:has(input:checked) .tk-sw { background: var(--bg-brand); }
  #setup-private-block .track-row:has(input:checked) .tk-sw::after { left: 21px; }
  #setup-private-block > .help-text { margin: 4px 0 0 30px !important; font-size: 13px; }
  .bg-sseg-more { margin-top: 8px; }
  .bg-pct-cur { font-size: 12px; color: var(--bg-text-muted); margin-top: 6px; }
  /* Follow-up A — round setup: collapsed tap-to-expand player rows (accordion) */""",
"css")
# the private row: un-highlight the whole chip when checked (the switch shows the state)
E("""  .track-row:has(input:checked) { background: var(--bg-brand); border-color: var(--bg-brand); }""",
"""  .track-row:has(input:checked) { background: var(--bg-brand); border-color: var(--bg-brand); }
  #setup-private-block .track-row:has(input:checked) { background: none !important; }   /* v2139: the switch carries the state */""",
"private checked")

# ---------------- JS: segmented switches ----------------
E("""function bgEnhancePlayerRows() {""",
r"""/* v2139 (Tyler 12/01): Holes (18 / Front 9 / Back 9 + More), Handicap basis (Own / Off the low) and
   Handicap % (70 / 80 / 90 / 100 + Custom) as segmented switches. Each drives the real control and
   fires the event its listeners already expect; bgSetupSegSync() re-reads them (values are also set
   by code when a round or template loads), so the switch never disagrees with the form. */
function _bgSseg(host, cls, items, onPick) {
  let box = host.querySelector(':scope > .bg-sseg.' + cls);
  if (!box) {
    box = document.createElement('div'); box.className = 'bg-sseg ' + cls; box.setAttribute('role', 'group');
    box.innerHTML = items.map(it => '<button type="button" class="bg-btn bg-btn--seg bg-sseg-b" data-v="' + it.v + '" aria-pressed="false">' + it.l + '</button>').join('');
    box.addEventListener('click', ev => { const b = ev.target && ev.target.closest ? ev.target.closest('.bg-sseg-b') : null; if (!b) return; try { onPick(b.dataset.v); } catch (e) {} try { bgSetupSegSync(); } catch (e) {} });
  }
  return box;
}
function _bgSsegMark(box, v) { box.querySelectorAll('.bg-sseg-b').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
function bgSetupSegSync() {
  try {
    // Holes
    const hf = document.getElementById('setup-holes-field'), nm = document.getElementById('nine-mode');
    if (hf && nm) {
      const box = _bgSseg(hf, 'bg-sseg-holes', [{ v: 'all18', l: '18' }, { v: 'front9', l: 'Front 9' }, { v: 'back9', l: 'Back 9' }, { v: 'more', l: 'More' }], v => {
        if (v === 'more') { hf.dataset.more = '1'; return; }
        hf.dataset.more = ''; if (nm.value !== v) { nm.value = v; nm.dispatchEvent(new Event('change', { bubbles: true })); }
      });
      if (!box.parentNode) nm.parentNode.insertBefore(box, nm);
      const main = ['all18', 'front9', 'back9'].includes(nm.value);
      const more = !main || hf.dataset.more === '1';
      _bgSsegMark(box, more ? 'more' : nm.value);
      hf.classList.toggle('bg-sseg-on', !more);
      nm.classList.toggle('bg-sseg-more', more);
    }
    // Handicap basis
    const hb = document.getElementById('hcp-basis');
    if (hb) {
      const fld = hb.closest('.field');
      const box = _bgSseg(fld, 'bg-sseg-basis', [{ v: 'full', l: 'Own handicap' }, { v: 'lowest', l: 'Off the low' }], v => { if (hb.value !== v) { hb.value = v; hb.dispatchEvent(new Event('change', { bubbles: true })); } });
      if (!box.parentNode) fld.appendChild(box);
      _bgSsegMark(box, hb.value); fld.classList.add('bg-sseg-on-basis');
    }
    // Handicap %
    const hp = document.getElementById('hcp-pct');
    if (hp) {
      const fld = hp.closest('.field');
      const box = _bgSseg(fld, 'bg-sseg-pct', [{ v: '70', l: '70%' }, { v: '80', l: '80%' }, { v: '90', l: '90%' }, { v: '100', l: '100%' }, { v: 'custom', l: 'Custom' }], v => {
        if (v === 'custom') { fld.dataset.custom = '1'; return; }
        fld.dataset.custom = '';
        if (String(hp.value) !== v) { hp.value = v; hp.dispatchEvent(new Event('input', { bubbles: true })); hp.dispatchEvent(new Event('change', { bubbles: true })); }
      });
      if (!box.parentNode) { const lab = fld.querySelector('label'); if (lab && lab.nextSibling) fld.insertBefore(box, lab.nextSibling); else fld.appendChild(box); }
      const quick = ['70', '80', '90', '100'].includes(String(hp.value));
      const custom = !quick || fld.dataset.custom === '1';
      _bgSsegMark(box, custom ? 'custom' : String(hp.value));
      fld.classList.toggle('bg-sseg-on-pct', !custom);
    }
  } catch (e) {}
}
try {
  const _bgSsegStart = () => { try { bgSetupSegSync(); } catch (e) {} setInterval(() => { try { const c = document.getElementById('setup-card-players'); if (c && c.offsetParent) bgSetupSegSync(); } catch (e) {} }, 700); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _bgSsegStart); else setTimeout(_bgSsegStart, 0);
} catch (e) {}
function bgEnhancePlayerRows() {""",
"seg js")

E("<!--BGVER=v2026.11.2138-->", "<!--BGVER=v2026.11.2139-->", "bgver")
E("const BG_BUILD = 'v2026.11.2138';", "const BG_BUILD = 'v2026.11.2139';", "build")

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        c = s.count(o)
        assert c == 1, f"{p}: {name}: {c}"
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
