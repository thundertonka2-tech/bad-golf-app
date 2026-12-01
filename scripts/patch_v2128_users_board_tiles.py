#!/usr/bin/env python3
"""v2128 (Tyler, 12/1, Bad Golf Users screenshot: "do the tiles here as well both tabs everyone and friends
give it the new look and feel").

renderCrewLeaderboard draws BOTH scopes (Friends and Everyone), so one change covers both:
  * every person is a tile: rank badge (gold / silver / bronze for 1-3), round photo / initials,
    name 15 / 700 with "N rounds · Avg 82.4 · Hcp 9.1" under it, the sorted figure big on the right
    with its label (Units / Scoring avg / Rounds / Handicap); units green / red and still tap through
    to the units history; the leader's tile is tinted
  * Friends / Everyone switch and the sort chips in the round-filter pill look
  * the "Show everyone" button stays

Run:  python3 scripts/patch_v2128_users_board_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2127', 'v2026.11.2128'

CSS = r"""
  /* v2128: Bad Golf Users board as tiles (Friends + Everyone) */
  .bg-ul{display:flex;align-items:center;gap:12px;background:var(--bg-surface);border:1px solid var(--bg-border) !important;border-radius:16px;padding:10px 12px !important;margin:0 0 10px;box-shadow:0 1px 2px rgba(15,27,45,.06);cursor:pointer}
  .bg-ul.bg-ul--lead{background:var(--bg-brand-tint);border-color:color-mix(in srgb, var(--bg-brand) 35%, var(--bg-border)) !important}
  .bg-ul-rk{flex:none;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:var(--bg-text-muted);background:var(--bg-surface-sunk, #eef2f7)}
  .bg-ul-rk--1{background:#fde68a;color:#78350f}
  .bg-ul-rk--2{background:#e2e8f0;color:#334155}
  .bg-ul-rk--3{background:#fed7aa;color:#7c2d12}
  :root[data-theme="dark"] .bg-ul-rk--1{background:#a16207;color:#fef9c3}
  :root[data-theme="dark"] .bg-ul-rk--2{background:#475569;color:#f1f5f9}
  :root[data-theme="dark"] .bg-ul-rk--3{background:#9a3412;color:#ffedd5}
  .bg-ul .crew-avatar{width:44px !important;height:44px !important;min-width:44px;border-radius:50% !important;font-size:16px !important;font-weight:800}
  .bg-ul-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .bg-ul-nm{font-size:15px;font-weight:700;color:var(--bg-text);line-height:1.25;overflow:hidden;overflow-wrap:normal;word-break:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .bg-ul-sub{font-size:13px;color:var(--bg-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bg-ul-r{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1}
  .bg-ul-r .money{font-size:24px !important;font-weight:800 !important}
  .bg-ul-r .bg-ul-big{font-size:24px;font-weight:800;color:var(--bg-text)}
  .bg-ul-lbl{font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:4px}
  #crew-scope-seg{background:var(--bg-surface-sunk, #e8eef7);border-radius:14px;padding:4px;gap:4px;display:flex}
  #crew-scope-seg .bg-btn.bg-btn--seg{height:40px;border-radius:11px !important;font-size:14px !important;font-weight:700 !important;border:0 !important;background:transparent !important;color:var(--bg-text-muted) !important;box-shadow:none !important}
  #crew-scope-seg .bg-btn.bg-btn--seg.active{background:var(--bg-surface) !important;color:var(--bg-text) !important;box-shadow:0 1px 3px rgba(15,27,45,.15) !important}
  #crew-sort-chips .bg-btn.bg-sortchip{height:36px;min-height:36px;padding:0 14px !important;border-radius:18px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;color:var(--bg-text) !important;font-size:13px !important;font-weight:600 !important;box-shadow:none !important}
  #crew-sort-chips .bg-btn.bg-sortchip.active{background:var(--bg-brand) !important;border-color:var(--bg-brand) !important;color:#fff !important}
  #crew-lb-hint{font-size:13px !important}
  @media (max-width: 374px){ .bg-ul{gap:9px;padding:9px 10px !important} .bg-ul .crew-avatar{width:38px !important;height:38px !important;min-width:38px;font-size:14px !important} .bg-ul-r .money,.bg-ul-r .bg-ul-big{font-size:20px !important} .bg-ul-rk{width:22px;height:22px;font-size:11px} .bg-ul-lbl{font-size:10px} .bg-ul-nm{font-size:14.5px} #crew-sort-chips{gap:5px !important} #crew-sort-chips .bg-btn.bg-sortchip{padding:0 10px !important;font-size:12.5px !important} }"""

OLD_ROW_START = """    return '<div class="crew-player-row" data-name="' + (r.p.name || '').replace(/"/g, '&quot;') + '" ' +"""
NEW_ROW = r"""    /* v2128 (Tyler, 12/1): the person as a tile -- see the CSS block. Same .crew-player-row / data-name /
       .money[data-bets] hooks, so the tap wiring below is untouched. */
    try {
      const _nm = (r.p.name || '').replace(/"/g, '&quot;');
      const _bits = [];
      _bits.push(s.rounds + ' round' + (s.rounds === 1 ? '' : 's'));
      if (s.avg != null) _bits.push('Avg ' + s.avg.toFixed(1));
      if (s.hcp != null) _bits.push('Hcp ' + fmtHcp(s.hcp));
      const _lbl = _metricBy === 'rounds' ? 'Rounds' : (_metricBy === 'avg' ? 'Scoring avg' : (_metricBy === 'hcp' ? 'Handicap' : 'Units'));
      const _big = _metricBy === 'rounds' ? String(s.rounds) : metric;
      const _rk = (sortBy === 'name') ? '' : '<span class="bg-ul-rk' + (i < 3 ? ' bg-ul-rk--' + (i + 1) : '') + '" aria-label="Rank ' + _rank + '">' + _rank + '</span>';
      return '<div class="crew-player-row bg-ul' + ((i === 0 && sortBy !== 'name') ? ' bg-ul--lead' : '') + '" data-name="' + _nm + '" role="button" tabindex="0">' +
        _rk +
        crewAvatarHtml(r.p, false, (r.p && !r.p.avatar && _meNorm && normalizeNameSegment(r.p.name || '') === _meNorm) ? { nudge: true } : null) +
        '<span class="bg-ul-mid"><span class="bg-ul-nm">' + displayFull(r.p) + guestPillHtml(displayFull(r.p) || r.p.name || '', r.p) + testPillHtml(displayFull(r.p) || r.p.name || '') + '</span>' +
          '<span class="bg-ul-sub">' + escapeHtml(_bits.join(' · ')) + '</span></span>' +
        '<span class="bg-ul-r">' +
          (_showUnits ? '<span class="money ' + mcls + '" data-bets="1" title="See every round that moved this number" style="cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:4px">' + metric + '</span>'
                      : '<span class="bg-ul-big' + (_metricBy === 'money' ? ' money' : '') + '">' + escapeHtml(_big) + '</span>') +
          '<span class="bg-ul-lbl">' + _lbl + '</span>' +
        '</span>' +
      '</div>';
    } catch (eT) { console.warn('users tile', eT); }
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }', '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        (OLD_ROW_START, NEW_ROW + OLD_ROW_START, 'row'),
        # Enter / Space on a focused person tile opens them (rows are role=button now)
        ("  el.querySelectorAll('.crew-player-row').forEach(row => {\n",
         "  el.querySelectorAll('.crew-player-row').forEach(row => {\n    row.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCrewProfile(row.dataset.name); } };   // v2128\n", 'keys'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
