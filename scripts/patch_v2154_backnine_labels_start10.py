#!/usr/bin/env python3
# v2154 (Tyler 12/02, picked "Both"): a Back 9 round shows its REAL hole numbers, 10-18, everywhere a player
# looks (GPS hole, hole picker, score screen, quick edit, Standard scorecard, shot card) -- the round still
# stores and plays holes 1-9 internally (v1275), so this is labels only. And "Start on 10" (b9first: all 18,
# 10-18 first) moves up onto the Holes switch next to 18 / Front 9 / Back 9.
import sys
EDITS = [
 # helper, next to bgIsBackNineRound
 ("function bgIsBackNineRound(g) {",
  "/* v2154: the hole NUMBER a player sees. A back-nine-only round plays/stores holes 1-9 but they are holes 10-18. */\n"
  "function bgHoleLbl(g, h) { try { return bgIsBackNineRound(g) && String((g && g.nineMode) || '') !== 'b9x2' ? (Number(h) + 9) : h; } catch (e) { return h; } }\n"
  "function bgIsBackNineRound(g) {", 1),
 # score screen
 ("  $('cur-hole').textContent = h;", "  $('cur-hole').textContent = bgHoleLbl(g, h);   // v2154", 1),
 # GPS flank: show the label, keep the played hole on data-h for the code that reads it back
 ("    el('gps-hole-num').textContent = hole;", "    { const _hn = el('gps-hole-num'); _hn.textContent = bgHoleLbl(state.game, hole); _hn.dataset.h = hole; }   // v2154", 1),
 ("  function _curHole(){ var n = parseInt(((document.getElementById('gps-hole-num') || {}).textContent || ''), 10); return n > 0 ? n : 1; }",
  "  function _curHole(){ var _e = document.getElementById('gps-hole-num') || {}; var n = parseInt((_e.dataset && _e.dataset.h) || _e.textContent || '', 10); return n > 0 ? n : 1; }   // v2154: data-h = played hole", 1),
 ("      try { var n = parseInt((byId('gps-hole-num') || {}).textContent, 10); if (n >= 1) return n; } catch (e) {}",
  "      try { var _e = byId('gps-hole-num') || {}; var n = parseInt((_e.dataset && _e.dataset.h) || _e.textContent, 10); if (n >= 1) return n; } catch (e) {}   // v2154", 1),
 # hole picker
 ("        + '<span class=\"ghp-num\">' + h + '</span>'\n        + '<span class=\"ghp-txt\"><span class=\"ghp-h\">' + esc(lblHole) + ' ' + h + '</span>'",
  "        + '<span class=\"ghp-num\">' + bgHoleLbl(g, h) + '</span>'   // v2154\n        + '<span class=\"ghp-txt\"><span class=\"ghp-h\">' + esc(lblHole) + ' ' + bgHoleLbl(g, h) + '</span>'", 1),
 # quick score edit popup
 ("'<div class=\"small-text\" style=\"color:var(--text-muted);margin-top:2px\">Hole ' + holeNo + (par != null ? ' · Par ' + par : '') + '</div>'",
  "'<div class=\"small-text\" style=\"color:var(--text-muted);margin-top:2px\">Hole ' + bgHoleLbl(g, holeNo) + (par != null ? ' · Par ' + par : '') + '</div>'", 1),
 # stroke pop-up
 ("    const sub = 'Hole ' + hole + (strokes > 1 ?", "    const sub = 'Hole ' + bgHoleLbl(g, hole) + (strokes > 1 ?", 1),
 # shot card + its share image
 ("    el('gps-shot-sub').textContent = 'Hole ' + hole + (g && g.course ? ' · ' + g.course : '');",
  "    el('gps-shot-sub').textContent = 'Hole ' + bgHoleLbl(g, hole) + (g && g.course ? ' · ' + g.course : '');", 1),
 ("      x.fillText('Hole ' + hole + (g && g.course ? ' · ' + g.course : '') + ' · ' + new Date().toLocaleDateString(), 540, 945);",
  "      x.fillText('Hole ' + bgHoleLbl(g, hole) + (g && g.course ? ' · ' + g.course : '') + ' · ' + new Date().toLocaleDateString(), 540, 945);", 1),
 # Standard (classic) scorecard: numbers 10-18, data-h keeps the played hole for the two header parsers
 ("  let html = '<thead><tr><th>' + (scrambleActive || ryderCupActive ? 'Team' : 'Player') + '</th>';\n  for (let i = 1; i <= 9; i++) html += `<th>${i}</th>`;\n  html += '<th>' + bgTotHeader('Out', _anyNet) + '</th>';\n  if (_n18) {",
  "  let html = '<thead><tr><th>' + (scrambleActive || ryderCupActive ? 'Team' : 'Player') + '</th>';\n  { const _bk = !_n18 && bgHoleLbl(g, 1) !== 1;   // v2154: a back nine reads 10-18\n    for (let i = 1; i <= 9; i++) html += _bk ? `<th data-h=\"${i}\">${i + 9}</th>` : `<th>${i}</th>`; }\n  html += '<th>' + bgTotHeader('Out', _anyNet) + '</th>';\n  if (_n18) {", 1),
 ("Array.from(hrows[0].cells).forEach((c, ci) => { if (!ci) return; const x = (c.childNodes[0] && c.childNodes[0].nodeType === 3 ? c.childNodes[0].textContent : c.textContent || '').trim(); const n = parseInt(x, 10);\n      D.cols.push((String(n) === x && n >= 1 && n <= 18) ?",
  "Array.from(hrows[0].cells).forEach((c, ci) => { if (!ci) return; const _dh = c.getAttribute && c.getAttribute('data-h'); const x = _dh || (c.childNodes[0] && c.childNodes[0].nodeType === 3 ? c.childNodes[0].textContent : c.textContent || '').trim(); const n = parseInt(x, 10);   // v2154: data-h = played hole\n      D.cols.push((String(n) === x && n >= 1 && n <= 18) ?", 1),
 ("      const t = String(c.textContent || '').trim();\n      if (i === 0) { map.order.push({ k: 'name', i: i }); return; }",
  "      const t = String((c.getAttribute && c.getAttribute('data-h')) || c.textContent || '').trim();   // v2154: data-h = played hole\n      if (i === 0) { map.order.push({ k: 'name', i: i }); return; }", 1),
 # Holes switch: Start on 10
 ("  #setup-holes-field.bg-sseg-on #nine-mode { display: none; }\n", "  #setup-holes-field.bg-sseg-on #nine-mode { display: none; }\n  html .bg-sseg-holes .bg-btn.bg-sseg-b, html[data-btnsys=\"on\"] .bg-sseg-holes .bg-btn.bg-sseg-b { padding: 0 2px !important; font-size: 12.5px !important; letter-spacing: -0.01em; }   /* v2154: five choices now */\n  @media (max-width: 374px){ html .bg-sseg-holes .bg-btn.bg-sseg-b, html[data-btnsys=\"on\"] .bg-sseg-holes .bg-btn.bg-sseg-b { font-size: 11.5px !important; } }\n", 1),
 ("[{ v: 'all18', l: '18' }, { v: 'front9', l: 'Front 9' }, { v: 'back9', l: 'Back 9' }, { v: 'more', l: 'More' }]",
  "[{ v: 'all18', l: '18' }, { v: 'b9first', l: 'Start 10' }, { v: 'front9', l: 'Front 9' }, { v: 'back9', l: 'Back 9' }, { v: 'more', l: 'More' }]   /* v2154: Start on 10 up front */", 1),
 ("      const main = ['all18', 'front9', 'back9'].includes(nm.value);", "      const main = ['all18', 'b9first', 'front9', 'back9'].includes(nm.value);", 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:60], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2153-->', '<!--BGVER=v2026.11.2154-->').replace("const BG_BUILD = 'v2026.11.2153';", "const BG_BUILD = 'v2026.11.2154';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
