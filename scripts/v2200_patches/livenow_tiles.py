import sys
OLD = """      playersStr = g.players.map(p => {
        const t = _tot[p.id] || {};
        if (!(t.count > 0)) return escapeHtml(displayFirst(p, g.players));
        const _g = Math.round(t.gross), _n = Math.round(t.net);
        return escapeHtml(displayFirst(p, g.players)) + ' <span style="color:var(--text)">' + _g + '</span>' +
          ((_noHcp || _n === _g) ? '' : ' <span style="opacity:.8">· ' + _n + ' net</span>');
      }).join('<br>');"""
NEW = """      /* v2200 (Tyler 12/3: "add the player tiles here as well"): one tile per player -- photo, name, gross big, net under it. */
      playersStr = '<div class="bg-lv-pl">' + g.players.map(p => {
        const t = _tot[p.id] || {};
        const _has = t.count > 0;
        const _g = _has ? Math.round(t.gross) : null, _n = _has ? Math.round(t.net) : null;
        let _av = ''; try { _av = bgAvCircleHtml(p, 'bg-rt-av bg-lv-av', 'bg-rt-av-photo'); } catch (e) { _av = ''; }
        return '<div class="bg-lv-p">' + _av
          + '<span class="bg-lv-nm">' + escapeHtml(displayFirst(p, g.players)) + '</span>'
          + '<span class="bg-lv-sc">' + (_has ? '<span class="bg-lv-g">' + _g + '</span>' + ((_noHcp || _n === _g) ? '' : '<span class="bg-lv-n">' + _n + ' net</span>') : '<span class="bg-lv-n">no score yet</span>') + '</span>'
          + '</div>';
      }).join('') + '</div>';"""
OLD2 = """        '<div class="small-text" style="color:var(--text-muted);line-height:1.5">' + playersStr + '</div>' +   // v1610: gross · net per player (already escaped)"""
NEW2 = """        playersStr +   // v1610: gross · net per player (already escaped); v2200: as player tiles"""
CSS_ANCHOR = "  .bg-rt-av + .bg-rt-av{margin-left:-6px}\n"
CSS = CSS_ANCHOR + """  /* v2200: Live now player tiles */
  .bg-lv-pl{display:flex;flex-direction:column;gap:6px;margin-top:8px}
  .bg-lv-p{display:flex;align-items:center;gap:10px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:12px;padding:6px 10px;min-width:0}
  .bg-lv-p .bg-lv-av{width:34px;height:34px;font-size:13px;box-shadow:none}
  .bg-lv-nm{flex:1;min-width:0;font-size:14px;font-weight:700;color:var(--bg-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .bg-lv-sc{display:flex;flex-direction:column;align-items:flex-end;line-height:1.1;flex:none}
  .bg-lv-g{font-size:20px;font-weight:900;color:var(--bg-text)}
  .bg-lv-n{font-size:11px;color:var(--bg-text-muted)}
"""
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in [(OLD, NEW), (OLD2, NEW2), (CSS_ANCHOR, CSS), ("BGVER=v2026.11.2199", "BGVER=v2026.11.2200"), ("const BG_BUILD = 'v2026.11.2199';", "const BG_BUILD = 'v2026.11.2200';")]:
        assert t.count(a) == 1, (f, a[:60]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
