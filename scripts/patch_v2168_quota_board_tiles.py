import sys
NEW = r'''function _t2FieldQuotaHtml(fq) {
  /* v2168 (Tyler 12/02, after Bad Golf Wednesday: "clean this up and give it the tile views"): the field Quota
     block on the Event Leaderboard as tiles. A summary tile (pool / entry / payout + one line per paid place),
     then one tile per player -- rank, bubble, full name, "21 pts · quota 21", the +/- in a box and the units big.
     The scoring rules drop to a one-line footnote. Data and ranking are unchanged (v1935 / v2055). */
  try {
    if (!fq || !Array.isArray(fq.standings) || !fq.standings.length) return '';
    const E = escapeHtml, st = fq.standings, nm = s => normalizeNameSegment(String(s || ''));
    const _pos = []; st.forEach((x, i) => { const pv = i ? st[i - 1] : null; _pos.push((pv && pv.result === x.result && pv.flight === x.flight) ? _pos[i - 1] : (i + 1)); });
    const _cnt = {}; _pos.forEach((p, i) => { const k = p + '|' + (st[i].flight || ''); _cnt[k] = (_cnt[k] || 0) + 1; });
    const sg = v => (v > 0 ? '+' : (v < 0 ? '−' : '')) + Math.abs(v);
    const m = v => { const r = Math.round((Number(v) || 0) * 100) / 100; return Number.isInteger(r) ? String(r) : r.toFixed(2); };
    const done = fq.complete !== false;
    const days = Array.isArray(fq.perDay) ? fq.perDay : [];
    let h = '<div id="ev-field-quota" class="bg-qf" style="scroll-margin-top:12px">';
    h += '<h3 class="bg-qf-h">Quota <span>' + st.length + ' player' + (st.length === 1 ? '' : 's') + '</span></h3>';
    // summary tile
    try {
      const d0 = days[0] || {};
      const pool = Number(fq.pool) || 0, buy = Number(d0.buyin != null ? d0.buyin : fq.buyin) || 0, pay = d0.payout || fq.payout;
      if (pool > 0 || buy > 0) {
        h += '<div class="bg-qf-sum"><div class="bg-qf-boxes">'
          + '<div class="bg-stt-box"><span>Pool</span><b>' + E(m(pool)) + '</b></div>'
          + (buy > 0 ? '<div class="bg-stt-box"><span>Entry</span><b>' + E(m(buy)) + '</b></div>' : '')
          + '<div class="bg-stt-box"><span>Pays</span><b>' + E(pay === '8020' ? '80/20' : 'Winner') + '</b></div></div>';
        const ordn = n => n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : (n + 'th');
        days.forEach(d => {
          if (!d || d.complete === false || !Array.isArray(d.places)) return;
          d.places.forEach(p => {
            const n = (p.names || []).length;
            const lbl = (days.length > 1 ? 'Day ' + d.day + ' · ' : '') + (p.tied && n > 1 ? 'T' : '') + ordn(p.place) + (p.pct && p.pct !== 100 ? ' ' + p.pct + '%' : '');
            const txt = (p.tied && n > 1)
              ? m(p.share) + ', split ' + n + ' ways (tied at ' + sg(Number(p.stat) || 0) + ') = ' + m(p.each) + ' each'
              : m(p.share) + ' → ' + (p.names || []).join(', ') + ' (' + sg(Number(p.stat) || 0) + ' vs quota)';
            h += '<div class="bg-qf-place"><b>' + E(lbl) + '</b><span>' + E(txt) + '</span></div>';
          });
        });
        if (!done) h += '<div class="bg-qf-place bg-qf-wait"><span>' + E('Paid once every group is in.') + '</span></div>';
        h += '</div>';
      }
    } catch (e) {}
    try {   // v2010 (cross audit F): an early-finished day says which holes counted
      if (fq.early) {
        const _em = Object.keys(fq.early).length > 1;
        const _en = Object.keys(fq.early).map(Number).sort((a, b) => a - b).map(d => (_em ? (bgT('Day ' + d) + ' · ') : '') + (fq.early[d].length ? bgT('Scored on holes ' + _bgEarlyRanges(fq.early[d]) + ' (ended early)') : bgT('No hole was finished by every group (ended early)'))).join(' · ');
        if (_en) h += '<div class="small-text bg-qf-note">' + E(_en) + '</div>';
      }
    } catch (e) {}
    h += '<div class="bg-fst-list bg-qf-list">';
    st.forEach((x, i) => {
      const pts = Number(x.points) || 0, res = Number(x.result) || 0, quota = pts - res;
      const u = (done && fq.money) ? (Number(fq.money[nm(x.name)]) || 0) : null;
      const k = _pos[i] + '|' + (x.flight || '');
      const rk = (_cnt[k] > 1 ? 'T' : '') + _pos[i];
      const win = u != null && u > 0.005;
      let av = ''; try { av = bgAvCircleHtml({ name: x.name || x.first || '' }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { av = ''; }
      h += '<div class="bg-fs-row bg-fst-row bg-qf-row' + (win ? ' is-win' : '') + '">'
        + '<span class="bg-et-pos">' + E(rk) + '</span>' + av
        + '<div class="bg-fs-main"><strong>' + E(x.name || x.first || '') + (x.flight ? '<span class="bg-pill">F' + E(String(x.flight)) + '</span>' : '') + '</strong>'
        + '<div class="small-text">' + E(pts + ' pts · quota ' + quota) + '</div></div>'
        + '<div class="bg-stt-box bg-qf-res ' + (res > 0 ? 'up' : (res < 0 ? 'dn' : '')) + '"><span>vs quota</span><b>' + E(sg(res)) + '</b></div>'
        + '<span class="bg-fst-big"><span class="bg-fs-amt' + (u == null ? '' : (u > 0.005 ? ' pos' : (u < -0.005 ? ' neg' : ''))) + '">' + (u == null ? '—' : E(sg(Math.round(u * 100) / 100))) + '</span><small>Units</small></span>'
        + '</div>';
    });
    h += '</div>';
    h += '<div class="small-text bg-qf-note">Bogey 1 · Par 2 · Birdie 4 · Eagle 6 · Albatross 8. Quota is 36 minus handicap. Units are net of the entry.</div>';
    h += '</div>';
    return h;
  } catch (e) { return ''; }
}
'''
CSS = '''  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }
  /* v2168 (Tyler 12/02): field Quota on the Event Leaderboard as tiles */
  .bg-qf-h { margin: 16px 0 8px; font-size: 17px; font-weight: 800; }
  .bg-qf-h span { font-size: 13px; font-weight: 600; color: var(--bg-text-muted); margin-left: 4px; }
  .bg-qf-sum { background: var(--bg-surface); border: 1px solid var(--bg-border); border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); padding: 10px 12px; margin-bottom: 8px; }
  .bg-qf-boxes { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
  .bg-qf-boxes .bg-stt-box { flex: 1 1 0; }
  .bg-qf-place { display: flex; gap: 8px; align-items: baseline; padding: 5px 0 0; font-size: 13.5px; line-height: 1.35; }
  .bg-qf-place b { flex: 0 0 auto; font-weight: 800; color: var(--bg-success); white-space: nowrap; }
  .bg-qf-place span { flex: 1 1 auto; min-width: 0; overflow-wrap: break-word; color: var(--bg-text); }
  .bg-qf-wait span { color: var(--bg-text-muted); font-weight: 600; }
  .bg-qf-row .bg-qf-res { min-width: 56px; }
  .bg-qf-row .bg-qf-res.up b { color: var(--bg-success); }
  .bg-qf-row .bg-qf-res.dn b { color: var(--bg-danger-text, var(--danger-text)); }
  .bg-qf-row.is-win { border-color: var(--bg-success) !important; box-shadow: 0 0 0 1px var(--bg-success) inset, 0 1px 3px rgba(0,0,0,0.08); }
  .bg-qf-note { color: var(--bg-text-muted) !important; margin: 6px 2px 0; line-height: 1.4; }
  @container (max-width: 340px) { .bg-qf-row .bg-qf-res { min-width: 48px; padding: 4px 6px; } .bg-qf-row .bg-fs-amt { font-size: 19px; } }'''
def patch(path):
    s = open(path, encoding='utf-8').read()
    a = s.index('function _t2FieldQuotaHtml(fq) {'); b = s.index('// ===== FIELD-WIDE TEAM QUOTA STANDING (v1084, Tyler) =====', a)
    s = s[:a] + NEW + s[b:]
    o = '  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }'
    assert s.count(o) == 1; s = s.replace(o, CSS)
    s = s.replace('<!--BGVER=v2026.11.2167-->', '<!--BGVER=v2026.11.2168-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2167';", "const BG_BUILD = 'v2026.11.2168';", 1)
    assert 'BGVER=v2026.11.2168' in s and "BG_BUILD = 'v2026.11.2168'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
