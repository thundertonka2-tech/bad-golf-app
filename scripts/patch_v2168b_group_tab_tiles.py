import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    E = []
    # 1) bgScStandDom can read any decorated card
    E.append(("""function bgScStandDom(g) {
  const D = { tabs: [], mode: 'strokes', cols: [], head: [], players: {}, order: [], teams: [], bb: [], bands: [], cap: '', label: '' };
  try {
    const t = document.getElementById('scorecard-score-tab'); if (!t) return D;""",
"""function bgScStandDom(g, tbl) {
  const D = { tabs: [], mode: 'strokes', cols: [], head: [], players: {}, order: [], teams: [], bb: [], bands: [], cap: '', label: '' };
  try {
    const t = (tbl && tbl.nodeType === 1) ? tbl : document.getElementById('scorecard-score-tab'); if (!t) return D;   // v2168: any decorated card (Event Leaderboard group tab)""", 'dom'))
    # 2) bgRbTiles: opts.tabs -> the card's own tabs (Strokes / Units / Quota / matches / points games) in the tiles
    E.append(("""function bgRbTiles(body, g, raw) {
  try {""", """function bgRbTiles(body, g, raw, opts) {
  try {""", 'sig'))
    E.append(("""      h = bgScStandHtml(g, M) || '';
    }
    const on = !!h;
    host.innerHTML = h; host.style.display = on ? '' : 'none'; sc.style.display = on ? 'none' : '';""",
"""      /* v2168 (Tyler 12/02: "make sure to do the same for units, strokes and quota tabs also any other tabs that may be
         added"): on the Event Leaderboard's group tab the tiles carry the card's own tabs. They are read off the classic
         card (bgScStandDom), so whatever game tabs that card has -- Units, Quota, a match, a points game -- come along. */
      let _D = null;
      try { if (opts && opts.tabs && !M._field) { const _tb = sc.querySelector('table.scorecard'); if (_tb && _tb.querySelector('caption .sc-tab')) { _D = bgScStandDom(g, _tb); if (!_D.tabs.length) _D = null; } } } catch (e) { _D = null; }
      h = (_D ? bgScStandHtml(g, M, _D) : bgScStandHtml(g, M)) || '';
    }
    const on = !!h;
    host.innerHTML = h; host.style.display = on ? '' : 'none'; sc.style.display = on ? 'none' : '';""", 'D'))
    E.append(("""    sw.onclick = function () { try { localStorage.setItem('bg_rb_sc_view', on ? 'standard' : 'tiles'); } catch (e) {} bgRbTiles(body, g, raw); };
    host.onclick = function (ev) { try { const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return;""",
"""    sw.onclick = function () { try { localStorage.setItem('bg_rb_sc_view', on ? 'standard' : 'tiles'); } catch (e) {} bgRbTiles(body, g, raw, opts); };
    host.onclick = function (ev) { try {
      const tb = ev.target && ev.target.closest ? ev.target.closest('[data-ss-tab]') : null;   // v2168: a game tab -> the classic card switches, the tiles follow
      if (tb) { const _ct = sc.querySelector('table.scorecard'); const cb = _ct && Array.from(_ct.querySelectorAll('caption .sc-tab')).find(b => b.dataset.mode === tb.dataset.ssTab); if (cb && typeof bgScTab === 'function') bgScTab(null, cb); bgRbTiles(body, g, raw, opts); return; }
      const tg = ev.target && ev.target.closest ? ev.target.closest('[data-ss-toggle]') : null; if (!tg) return;""", 'click'))
    for o, n, nm in E[:2]:
        c = s.count(o); assert c == 1, (path, nm, c); s = s.replace(o, n)
    a = s.index("function bgRbTiles(body, g, raw, opts) {"); b = s.index("function bgEvScTiles(lb, raw) {", a)
    seg = s[a:b]
    for o, n, nm in E[2:]:
        c = seg.count(o); assert c == 1, (path, nm, c); seg = seg.replace(o, n)
    s = s[:a] + seg + s[b:]
    # the toggle's own repaint keeps opts
    a = s.index("function bgRbTiles(body, g, raw, opts) {"); b = s.index("function bgEvScTiles(lb, raw) {", a)
    seg = s[a:b]; seg2 = seg.replace("if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgRbTiles(body, g, raw); }", "if (_bgScStand.open[id]) delete _bgScStand.open[id]; else _bgScStand.open[id] = 1; bgRbTiles(body, g, raw, opts); }")
    assert seg2 != seg; s = s[:a] + seg2 + s[b:]
    # 3) Event Leaderboard group tab: units as tiles, scorecard with the switch + tiles
    old = """          let _u = '';
          try {
            const _urows = (_one[0] && _one[0].rows) || [];"""
    new = """          let _u = '';
          _evGrpRound = _rg;   // v2168
          try {
            const _urows = (_one[0] && _one[0].rows) || [];
            /* v2168 (Tyler 12/02): the group's units as tiles -- bubble, full name, units big. */
            _u = '<div class="card bg-evgrp-units"><h3 class="bg-sec">' + escapeHtml(_lbl) + ' \\u2014 units</h3>'
              + (_urows.length
                  ? '<div class="bg-fst-list">' + _urows.map(r => { const _rv = (typeof r.whole === 'number') ? r.whole : bgWhole(Number(r.net));
                      const _p = (_rg.players || []).find(p => p && (p.name === r.name || (typeof displayFull === 'function' && displayFull(p) === r.name))) || { name: String(r.name || '') };
                      let _av = ''; try { _av = bgAvCircleHtml(_p, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { _av = ''; }
                      return '<div class="bg-fs-row bg-fst-row">' + _av + '<div class="bg-fs-main"><strong>' + escapeHtml(String(r.name || '?')) + '</strong></div>'
                        + '<span class="bg-fst-big"><span class="bg-fs-amt' + (_rv > 0 ? ' pos' : (_rv < 0 ? ' neg' : '')) + '">' + (_rv > 0 ? '+' : (_rv < 0 ? '\\u2212' : '')) + Math.abs(_rv) + '</span><small>Units</small></span></div>'; }).join('') + '</div>'
                  : '<div class="help-text">No units games were played in this group.</div>')
              + '</div>';
            if (false) {"""
    assert s.count(old) == 1; s = s.replace(old, new)
    old = """                  : '<div class="help-text">No units games were played in this group.</div>')
              + '</div>';
          } catch (e) { _u = ''; }"""
    new = """                  : '<div class="help-text">No units games were played in this group.</div>')
              + '</div>';
            }
          } catch (e) { _u = ''; }"""
    assert s.count(old) == 1; s = s.replace(old, new)
    old = """          _grpHtml = _u + (_sc ? ('<div class="card"><div class="bg-sec">Scorecard</div>' + _sc + '</div>') : '');"""
    new = """          _grpHtml = _u + (_sc ? ('<div class="card bg-evgrp-sc"><h3 class="bg-sec" id="rb-sc-head">Scorecard</h3><div id="rb-scorecard">' + _sc + '</div></div>') : '');   // v2168: Standard / Tiles"""
    assert s.count(old) == 1; s = s.replace(old, new)
    old = """    let _grpHtml = '';"""
    new = """    let _grpHtml = '';
    let _evGrpRound = null;   // v2168"""
    assert s.count(old) == 1; s = s.replace(old, new)
    old = """    if (!_evlbTab) { try { bgEvScTiles(body, _rawRounds); } catch (e) {} }   // v2133"""
    new = old + """
    else { try { const _gc = body.querySelector('.bg-evgrp-sc'); if (_gc && _evGrpRound) bgRbTiles(_gc, _evGrpRound, null, { tabs: true }); } catch (e) {} }   // v2168: a group's card as tiles, with its game tabs"""
    assert s.count(old) == 1; s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
