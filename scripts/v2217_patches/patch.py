import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2216';""", """const BG_BUILD = 'v2026.11.2217';""", 'build')
add("""<!--BGVER=v2026.11.2216-->""", """<!--BGVER=v2026.11.2217-->""", 'bgver')

# right side: no more extra-quota bubbles; a main Quota that is only part of the group leaves the right side too
add("""  function updateQuotaBubble() {
    try { updateQuotaExtraBubbles(); } catch (e) {}   // v2216
    const b = el('gps-quota-bubble');""",
"""  function updateQuotaBubble() {
    /* v2217 (Tyler 12/4: "We put them on the wrong side. The right side should show any main tournament or group
       game. The left side should show any cross bets or bets in the group that are not for everyone."): the extra
       Quota bets are chips in the LEFT column now (updateGpsMoneyMatch), and so is a main Quota that only some of
       the group are in. CTP and the money pill stay on the left (Tyler: "Keep both on the left"). */
    try { document.querySelectorAll('.gps-qx-bubble').forEach(function (x) { x.style.display = 'none'; }); } catch (e) {}
    try { const _g0 = state.game; if (_g0 && _g0.games && _g0.games.quota && !_g0.games.teamQuota && typeof bgQuotaMainLabel === 'function' && bgQuotaMainLabel(_g0)) { const _b0 = el('gps-quota-bubble'); if (_b0) _b0.style.display = 'none'; return; } } catch (e) {}
    const b = el('gps-quota-bubble');""", 'right side')

# the left-column chips
add("""  try { const _bb = _gpsBestBallStatus(g, myId); if (_bb) statuses.unshift(_bb); } catch (e) {}
  statuses = statuses.slice(0, 6);  // matches + huckles, stacked""",
"""  try { const _bb = _gpsBestBallStatus(g, myId); if (_bb) statuses.unshift(_bb); } catch (e) {}
  try { if (typeof bgQuotaSideChips === 'function') bgQuotaSideChips(g, myId).forEach(s => statuses.push(s)); } catch (e) {}   // v2217: Quota bets that aren't the whole group
  statuses = statuses.slice(0, 6);  // matches + huckles, stacked""", 'left chips')

# chip builder (global, testable), next to bgQuotaExtraBubbleInfo
add("""function bgQuotaMainLabel(g) {""",
"""/* v2217: left-column chips for the Quota bets that aren't the whole group -- every extra bet, plus the main Quota when
   only some of the card are in it. "+2 vs Kevin" when I'm in it, "Kevin up 1" / "Kevin v Rolo AS" when I'm not.
   Green when I'm ahead, red when behind, white otherwise. The 🎯 lead gives the chip its icon and its tap target. */
function bgQuotaSideChips(g, myId) {
  const out = [];
  try {
    if (!g || !g.games) return out;
    let ic = '\\u{1F3AF}'; try { ic = bgGameIcon('quota') || ic; } catch (e) {}
    const views = [];
    try {
      const c = g.games.quota;
      if (c && !g.games.teamQuota && !c._t2field && bgQuotaMainLabel(g)) {
        const ids = Array.isArray(c.participants) ? c.participants : [];
        const ps = (g.players || []).filter(p => p && ids.indexOf(p.id) >= 0);
        if (ps.length >= 2) views.push({ key: 'quota', cfg: c, view: g, players: ps, label: bgQuotaMainLabel(g) });
      }
    } catch (e) {}
    try { (bgQuotaExtras(g) || []).forEach(x => views.push(x)); } catch (e) {}
    if (!views.length) return out;
    const info = bgQuotaExtraBubbleInfo(Object.assign({}, g, { games: Object.assign({}, g.games, { quotaMore: [] }) }), myId);   // warm-up no-op keeps signatures aligned
    void info;
    views.forEach(x => {
      const I = _bgQuotaReadOne(g, x, myId);
      if (!I) return;
      let text = '';
      if (I.mine) text = I.val + ' ' + I.sub;          // "+2 vs Kevin"
      else if (I.val === 'AS') text = I.sub + ' AS';   // "Kevin v Rolo AS"
      else text = I.sub.replace(/ up$/, '') + ' up ' + String(I.val).replace(/^\\+/, '');   // "Kevin up 1"
      out.push({ label: ic, ik: 'quota', text: text, cls: I.mine ? (I.ahead > 0 ? 'pos' : (I.ahead < 0 ? 'neg' : 'even')) : 'even', title: I.title });
    });
  } catch (e) {}
  return out;
}
/* one bet's live read (quota scaled to the holes played, as the v2216 bubbles did) */
function _bgQuotaReadOne(g, x, myId) {
  try {
    const fn = p => { try { return displayFirst(p, g.players); } catch (e) { return String((p && p.name) || '').split(' ')[0]; } };
    const sg = n => n > 0 ? '+' + n : (n < 0 ? '\\u2212' + Math.abs(n) : 'AS');
    const ordL = n => n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : (n + 'th');
    const view = x.view || g;
    const cp = computeQuotaPoints(view, x.cfg, x.players);
    const rh = (typeof roundHoles === 'function') ? (roundHoles(g) || 18) : 18;
    const rows = x.players.map(p => {
      let over = null;
      try {
        const pts = cp.points[p.id]; let q = _bgQuotaTargetPlayed(view, x.cfg, p);
        const sc = (g.scores && g.scores[p.id]) || []; let n = 0; for (let i = 0; i < rh; i++) if (sc[i] != null && sc[i] !== '') n++;
        if (!g.finishedAt && n < rh && q != null) q = Math.round(q * n / rh);
        if (pts != null && q != null) over = (n === 0 && !g.finishedAt) ? 0 : pts - q;
      } catch (e) {}
      return { p: p, over: over };
    });
    const me = rows.find(r => r.p.id === myId);
    let val = 'AS', sub = '', ahead = 0;
    if (rows.length === 2) {
      const a = rows[0], c = rows[1], d = ((a && a.over) || 0) - ((c && c.over) || 0);
      if (me) { const opp = me === a ? c : a; ahead = me === a ? d : -d; val = sg(ahead); sub = 'vs ' + fn(opp.p); }
      else if (d === 0) { val = 'AS'; sub = fn(a.p) + ' v ' + fn(c.p); }
      else { val = '+' + Math.abs(d); sub = fn(d > 0 ? a.p : c.p) + ' up'; }
    } else {
      const so = rows.filter(r => r.over != null).sort((p, q) => q.over - p.over);
      if (me && so.length) { const pl = so.findIndex(r => r.p.id === myId) + 1; val = pl ? ordL(pl) : '\\u2014'; sub = 'of ' + rows.length; ahead = pl === 1 ? 1 : (pl === rows.length ? -1 : 0); }
      else if (so.length >= 2) { const gap = so[0].over - so[1].over; val = gap ? '+' + gap : 'AS'; sub = gap ? fn(so[0].p) + ' up' : rows.length + ' players'; }
      else { val = 'AS'; sub = rows.length + ' players'; }
    }
    return { mine: !!me, val: val, sub: sub, ahead: ahead, title: x.label + ' \\u2014 ' + rows.map(r => fn(r.p) + ' ' + (r.over == null ? '\\u2014' : (r.over > 0 ? '+' : '') + r.over)).join(' \\u00b7 ') };
  } catch (e) { return null; }
}
function bgQuotaMainLabel(g) {""", 'chip builder')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
# follow-up: removed two placeholder lines ("warm-up no-op") from bgQuotaSideChips.
