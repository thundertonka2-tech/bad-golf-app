import sys
HELP = r'''/* v2169 (Tyler 12/02, after Bad Golf Wednesday: "The TV Board should show the main pool games and where everyone
   stands along with the scores"). Two additions above / beside the net-to-par list:
   - a card per event pool (skins, CTP, long putt, quota, stableford, low net ...) straight from bgPotRowsForEvent --
     the same rows as Game Totals -- with who has it, the first line of how, the units and "still live";
   - a standings column per points pool (Quota / Stableford): place, name, +/- (or points), units once it is paid. */
function _bgTvPoolsHtml(T, raw) {
  try {
    const rows = (typeof bgPotRowsForEvent === 'function') ? (bgPotRowsForEvent(T, raw) || []) : [];
    if (!rows.length) return '';
    return '<div class="bgtv-pools">' + rows.map(r => {
      const d = String(r.detail || '').split('\n')[0];
      return '<div class="bgtv-pool' + (r.none ? ' none' : '') + '"><div class="t" data-noi18n>' + t2esc(String(r.pot || '').replace(/^[^\w(]+/, '')) + (r.note ? ' <span class="live">' + t2esc(r.note) + '</span>' : '') + '</div>'
        + '<div class="w" data-noi18n>' + t2esc(r.winner || '—') + (r.wins > 0.005 ? ' <span class="a">+' + t2esc(String(Math.round(r.wins * 100) / 100)) + '</span>' : '') + '</div>'
        + (d ? '<div class="d" data-noi18n>' + t2esc(d) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  } catch (e) { return ''; }
}
function _bgTvPointsCols(T, raw) {
  const out = [];
  try {
    [['quota', 'Quota pool'], ['stableford', 'Stableford pool']].forEach(k => {
      let r = null;
      try { r = k[0] === 'quota' ? t2ComputeFieldQuota(raw, T, null) : t2ComputeFieldStableford(raw, T, null); } catch (e) { r = null; }
      if (!r || !Array.isArray(r.standings) || !r.standings.length) return;
      const isQ = k[0] === 'quota', nm = s => normalizeNameSegment(String(s || ''));
      const val = x => isQ ? (Number(x.result) || 0) : (Number(x.points) || 0);
      const st = r.standings, done = r.complete !== false;
      const sg = v => v > 0 ? '+' + v : (v < 0 ? '−' + Math.abs(v) : (isQ ? '0' : '0'));
      let h = '<div class="bgtv-col bgtv-ptcol"><div class="bgtv-coltitle">' + k[1] + ((r.pool || 0) > 0 ? ' · ' + t2esc(String(r.pool)) : '') + (done ? '' : ' <span class="live">live</span>') + '</div>'
        + '<div class="bgtv-head bgtv-q"><span class="p">#</span><span class="n"></span><span class="v">' + (isQ ? '+/−' : 'Pts') + '</span><span class="v">' + (done ? 'Units' : 'Thru') + '</span></div><div class="bgtv-scroll"><div class="bgtv-list">';
      st.forEach((x, i) => {
        let pos = i + 1; for (let j = i - 1; j >= 0 && val(st[j]) === val(x) && st[j].flight === x.flight; j--) pos = j + 1;
        const tie = st.filter(y => val(y) === val(x) && y.flight === x.flight).length > 1;
        const u = (done && r.money) ? (Number(r.money[nm(x.name)]) || 0) : null;
        const v = val(x);
        h += '<div class="bgtv-row bgtv-q' + (u != null && u > 0.005 ? ' top win' : '') + '"><span class="p">' + (tie ? 'T' : '') + pos + '</span>'
          + '<span class="n" data-noi18n>' + t2esc(x.name || x.first || '') + '</span>'
          + '<span class="v ' + (isQ ? (v > 0 ? 'qup' : (v < 0 ? 'qdn' : 'even')) : 'even') + '">' + (isQ ? sg(v) : v) + '</span>'
          + '<span class="v ' + (u == null ? 'thru' : (u > 0.005 ? 'uup' : (u < -0.005 ? 'udn' : 'thru'))) + '">' + (u == null ? t2esc(String(x.thru || '')) : sg(Math.round(u * 100) / 100)) + '</span></div>';
      });
      out.push(h + '</div></div></div>');
    });
  } catch (e) {}
  return out;
}
async function _bgTvRender() {'''
CSS_ADD = r"""    + '#bgtv .bgtv-pools{flex:0 0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21vw),1fr));gap:1.2vw;margin:0 0 1.6vh}'
    + '#bgtv .bgtv-pool{background:#0d1d31;border:1px solid #1c3350;border-radius:1.4vh;padding:1.1vh 1.1vw;min-width:0}'
    + '#bgtv .bgtv-pool .t{font-size:clamp(11px,2vh,24px);font-weight:800;color:#f2b600;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#bgtv .bgtv-pool .w{font-size:clamp(15px,3.2vh,40px);font-weight:800;line-height:1.15;margin-top:.3vh;overflow-wrap:anywhere}'
    + '#bgtv .bgtv-pool .w .a,#bgtv .bgtv-row .uup{color:#4ade80}'
    + '#bgtv .bgtv-pool .d{font-size:clamp(10px,1.8vh,22px);color:#9db4cc;margin-top:.3vh;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    + '#bgtv .bgtv-pool.none .w{color:#7f98b3}'
    + '#bgtv .live{font-size:.7em;font-weight:700;color:#4ade80;text-transform:none;letter-spacing:0;margin-left:.4em}'
    + '#bgtv .bgtv-head.bgtv-q,#bgtv .bgtv-row.bgtv-q{grid-template-columns:clamp(30px,7vh,90px) minmax(0,1fr) clamp(44px,10vh,130px) clamp(50px,11vh,140px)!important}'
    + '#bgtv .bgtv-row .qup{color:#4ade80}#bgtv .bgtv-row .qdn{color:#93c5fd}#bgtv .bgtv-row .udn{color:#fca5a5}'
    + '#bgtv .bgtv-row.win{background:rgba(74,222,128,.08);border-radius:.8vh}'
    + '#bgtv .bgtv-msg{"""
def patch(path):
    s = open(path, encoding='utf-8').read()
    o = "async function _bgTvRender() {"; assert s.count(o) == 1; s = s.replace(o, HELP)
    o = "    + '#bgtv .bgtv-msg{"; assert s.count(o) == 1; s = s.replace(o, CSS_ADD)
    o = """  } else cols = [_bgTvTable(M.rows, '', multi)];"""
    n = o + """
  /* v2169: the pools on top, each points pool's standings beside the scores */
  let _poolsH = '', _ptCols = [];
  try {
    const _T = { id: (S.opts.t && S.opts.t.id) || S.opts.tid, name: data.name, num_days: data.num_days, settings: data.settings || {} };
    _poolsH = _bgTvPoolsHtml(_T, data.rounds || []);
    _ptCols = _bgTvPointsCols(_T, data.rounds || []);
  } catch (e) { _poolsH = ''; _ptCols = []; }
  if (_ptCols.length && !(M.flights > 1)) cols = cols.map((c, i) => i ? c : c.replace('<div class="bgtv-col">', '<div class="bgtv-col"><div class="bgtv-coltitle">Scores \\u00b7 net to par</div>'));
  cols = _ptCols.concat(cols);"""
    assert s.count(o) == 1; s = s.replace(o, n)
    o = """    + '<div class="bgtv-cols" style="grid-template-columns:repeat(' + cols.length + ',minmax(0,1fr))">' + cols.join('') + '</div>'"""
    n = """    + _poolsH + '<div class="bgtv-cols" style="grid-template-columns:repeat(' + cols.length + ',minmax(0,1fr))">' + cols.join('') + '</div>'"""
    assert s.count(o) == 1; s = s.replace(o, n)
    o = """  if (!multi) el.querySelectorAll('.bgtv-col').forEach(c => c.classList.add('no-today'));"""
    n = """  if (!multi) el.querySelectorAll('.bgtv-col:not(.bgtv-ptcol)').forEach(c => c.classList.add('no-today'));"""
    assert s.count(o) == 1; s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2168-->', '<!--BGVER=v2026.11.2169-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2168';", "const BG_BUILD = 'v2026.11.2169';", 1)
    assert 'BGVER=v2026.11.2169' in s and "BG_BUILD = 'v2026.11.2169'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
# NOTE (same session): after this patcher ran, _bgTvPoolsHtml was replaced in place (CTP holes grouped into one card,
# Quota/Stableford cards skipped when their standings column shows) and a phone-width rule for the .bgtv-q columns
# was added. Those edits were applied by an inline script; golf-app.html / www/index.html on main are the source of truth.
