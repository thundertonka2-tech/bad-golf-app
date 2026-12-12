#!/usr/bin/env python3
"""v2261 (Tyler 12/12): "update the putts and GIRs on this screen. It looks dated compared to everything else."
The round results sheet's Putts & GIR block becomes the same player tiles as Putts & greens elsewhere
(photo circle, name, one box per stat). Same numbers, display only."""
import sys
EDITS = [
("""    html += `<h3 style="margin:0 0 8px">${lblBits.join(' & ')}</h3>`;
    html += `<div style="border:1px solid var(--border);border-radius:8px;padding:9px 12px;margin-bottom:14px">`;""",
"""    html += `<h3 style="margin:0 0 8px">${lblBits.join(' & ')}</h3>`;
    html += `<div class="bg-stt-list bg-stt-res" style="margin-bottom:14px">`;   // v2261: player tiles, like Putts & greens
    const _sttCols = (() => { try { return (typeof bgScStandColors === 'function') ? (bgScStandColors(g) || {}) : {}; } catch (e) { return {}; } })();
    const _sttBox = (lbl, big, sm) => `<div class="bg-stt-box"><span>${lbl}</span><b data-noi18n>${big}${sm ? `<small>${sm}</small>` : ''}</b></div>`;""", "wrapper"),
("""      const bits = [];
      if (sPuttsUsed && pTracked) bits.push(`${tp} putts (${(tp / pTracked).toFixed(1)}/hole)`);
      if (sGirUsed && girTracked) bits.push(`${girs} GIR (${Math.round(girs / girTracked * 100)}%)`);
      if (sFwUsed && fwTracked) bits.push(`${fwHit}/${fwTracked} FW (${Math.round(fwHit / fwTracked * 100)}%)`);
      if (sPenUsed && penTot) bits.push(`${penTot} penalt${penTot === 1 ? 'y' : 'ies'}`);
      if (sSandUsed && sandTracked) bits.push(`${sandSaves}/${sandTracked} sand (${Math.round(sandSaves / sandTracked * 100)}%)`);
      if (sMullUsed) { const _mt = bgMulliganTotal(g, p.id); bits.push(`🔁 ${_mt} mulligan${_mt === 1 ? '' : 's'}`); }   // v1821
      html += `<div style="display:flex;justify-content:space-between;${i > 0 ? 'margin-top:4px' : ''}"><div><strong>${displayFirst(p)}</strong></div><div>${bits.length ? bits.join(' · ') : 'not tracked'}</div></div>`;""",
"""      const bits = [];
      if (sPuttsUsed && pTracked) bits.push(_sttBox('Putts', tp, `${(tp / pTracked).toFixed(1)}/hole`));
      if (sGirUsed && girTracked) bits.push(_sttBox('GIR', girs, `${Math.round(girs / girTracked * 100)}%`));
      if (sFwUsed && fwTracked) bits.push(_sttBox('Fairways', `${fwHit}/${fwTracked}`, `${Math.round(fwHit / fwTracked * 100)}%`));
      if (sPenUsed && penTot) bits.push(_sttBox('Penalties', penTot, ''));
      if (sSandUsed && sandTracked) bits.push(_sttBox('Sand', `${sandSaves}/${sandTracked}`, `${Math.round(sandSaves / sandTracked * 100)}%`));
      if (sMullUsed) { const _mt = bgMulliganTotal(g, p.id); bits.push(_sttBox('Mulligans', _mt, '')); }   // v1821
      let _sttAv = ''; try { _sttAv = bgAvCircleHtml(p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo', _sttCols[p.id] || null, false); } catch (e) { _sttAv = ''; }
      html += `<div class="bg-stt-row">${_sttAv}<div class="bg-stt-nm">${escapeHtml(displayFirst(p))}</div><div class="bg-stt-boxes">${bits.length ? bits.join('') : '<span class="bg-stt-none">not tracked</span>'}</div></div>`;""", "rows"),
("""  .bg-stt-boxes { display: flex; gap: 8px; flex: 0 0 auto; margin-left: auto; }""",
"""  .bg-stt-boxes { display: flex; gap: 8px; flex: 0 0 auto; margin-left: auto; }
  .bg-stt-res .bg-stt-boxes { flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
  .bg-stt-res .bg-stt-nm { flex: 1 0 auto; max-width: 42%; }
  .bg-stt-res .bg-stt-box b small { display: block; font-size: 11px; line-height: 1.2; }
  .bg-stt-none { font-size: 13px; color: var(--bg-text-muted); }""", "css"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
