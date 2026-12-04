import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2215';""", """const BG_BUILD = 'v2026.11.2216';""", 'build')
add("""<!--BGVER=v2026.11.2215-->""", """<!--BGVER=v2026.11.2216-->""", 'bgver')

add("""  function updateQuotaBubble() {
    const b = el('gps-quota-bubble');""",
"""  /* v2216 (Tyler 12/4: "We had three quota games going on ... The only bubble that would show on the GPS screen
     was the main quota game. We should see all three."): one bubble per extra Quota bet (games.quotaMore), right
     under the main one. Each is scored on that bet's own view (bgQuotaExtras), the way the Board settles it.
       - a head-to-head I'm in:      my margin ("+2" / "-1" / "AS") over "vs Kevin"
       - a head-to-head I'm not in:  the lead ("+1") over "Kevin up" ("Kevin v Rolo" while all square)
       - three or more players:      my place ("1st" over "of 3"), or the leader's lead when I'm not in it */
  function _bgQxRows(x) {
    const cp = computeQuotaPoints(x.view, x.cfg, x.players);
    return x.players.map(p => {
      let over = null;
      try { const pts = cp.points[p.id]; const q = _bgQuotaTargetPlayed(x.view, x.cfg, p); if (pts != null && q != null) over = pts - q; } catch (e) {}
      return { p: p, over: over };
    });
  }
  function updateQuotaExtraBubbles() {
    const main = el('gps-quota-bubble');
    const old = Array.prototype.slice.call(document.querySelectorAll('.gps-qx-bubble'));
    const hideAll = () => { old.forEach(b => { b.style.display = 'none'; }); };
    try {
      if (!main || mode !== 'view') return hideAll();
      const g = state.game;
      if (!g || !g.games || !Array.isArray(g.games.quotaMore) || !g.games.quotaMore.length || typeof bgQuotaExtras !== 'function') return hideAll();
      if (typeof computeQuotaPoints !== 'function' || typeof _bgQuotaTargetPlayed !== 'function') return hideAll();
      const xs = bgQuotaExtras(g);
      const myId = spectate ? spectate.pid : gpsResolveMyId(g);
      const fn = p => { try { return displayFirst(p, g.players); } catch (e) { return String((p && p.name) || '').split(' ')[0]; } };
      const sg = n => n > 0 ? '+' + n : (n < 0 ? '\\u2212' + Math.abs(n) : 'AS');
      const ordL = n => n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : (n + 'th');
      let after = main;
      xs.forEach((x, i) => {
        const id = 'gps-quota-bubble-x' + (i + 1);
        let b = document.getElementById(id);
        if (!b) {
          b = document.createElement('div'); b.id = id; b.className = 'gps-qx-bubble';
          b.innerHTML = '<div class="lbl"></div><div class="val">\\u2014</div><div class="sub"></div>';
          b.onclick = () => { try { try { state._gpsReturn = (state.game && state.currentHole != null) ? state.currentHole : true; } catch (e2) {} close(); bgGoGameTile(/quota/i); } catch (e) {} };
        }
        if (after && after.parentNode && b.previousSibling !== after) after.parentNode.insertBefore(b, after.nextSibling);
        after = b;
        let rows = []; try { rows = _bgQxRows(x); } catch (e) { rows = []; }
        const scored = rows.filter(r => r.over != null);
        const me = rows.find(r => r.p.id === myId);
        let val = 'AS', sub = '';
        if (x.players.length === 2) {
          const a = rows[0], c = rows[1];
          const d = ((a && a.over) || 0) - ((c && c.over) || 0);
          if (me) { const opp = me === a ? c : a; const md = me === a ? d : -d; val = sg(md); sub = 'vs ' + fn(opp.p); }
          else if (d === 0) { val = 'AS'; sub = fn(a.p) + ' v ' + fn(c.p); }
          else { val = '+' + Math.abs(d); sub = fn(d > 0 ? a.p : c.p) + ' up'; }
        } else {
          const so = scored.slice().sort((p, q) => q.over - p.over);
          if (me && so.length) { const pl = so.findIndex(r => r.p.id === myId) + 1; val = pl ? ordL(pl) : '\\u2014'; sub = 'of ' + x.players.length; }
          else if (so.length >= 2) { const gap = so[0].over - so[1].over; val = gap ? '+' + gap : 'AS'; sub = gap ? fn(so[0].p) + ' up' : x.players.length + ' players'; }
          else { val = 'AS'; sub = x.players.length + ' players'; }
        }
        _bgBubbleLbl(b.querySelector('.lbl'), 'quota', 'Quota');
        const v = b.querySelector('.val'); if (v) v.textContent = val;
        const s = b.querySelector('.sub'); if (s) s.textContent = sub;
        b.title = x.label + ' \\u2014 ' + rows.map(r => fn(r.p) + ' ' + (r.over == null ? '\\u2014' : (r.over > 0 ? '+' : '') + r.over)).join(' \\u00b7 ');
        b.style.display = 'block';
      });
      old.forEach(b => { const n = parseInt(String(b.id).replace('gps-quota-bubble-x', ''), 10); if (!(n >= 1 && n <= xs.length)) b.style.display = 'none'; });
    } catch (e) { hideAll(); }
  }
  function updateQuotaBubble() {
    try { updateQuotaExtraBubbles(); } catch (e) {}   // v2216
    const b = el('gps-quota-bubble');""", 'extra bubbles')

add("""    try { const _qb = el('gps-quota-bubble'); if (_qb) _qb.style.display = 'none'; } catch (e) {}
    try { const _pg = el('gps-pog-bubble');""",
"""    try { const _qb = el('gps-quota-bubble'); if (_qb) _qb.style.display = 'none'; } catch (e) {}
    try { document.querySelectorAll('.gps-qx-bubble').forEach(function (x) { x.style.display = 'none'; }); } catch (e) {}   // v2216
    try { const _pg = el('gps-pog-bubble');""", 'hide on new hole')

add("""  #gps-elevens-bubble .sub, #gps-bbb-bubble .sub, #gps-nassau-bubble .sub, #gps-pog-bubble .sub, #gps-quota-bubble .sub {""",
"""  /* v2216: the extra Quota bet bubbles wear the Quota bubble's look */
  .gps-qx-bubble {
    display: none; text-align: center; color: var(--bg-text-inverse); cursor: pointer; pointer-events: auto;
    background: rgba(14,58,100,0.55); backdrop-filter: blur(6px);
    border: 1px solid rgba(255,255,255,0.25); border-radius: 12px;
    padding: 5px 11px; box-shadow: 0 3px 12px rgba(0,0,0,0.5);
    text-shadow: 0 1px 4px rgba(0,0,0,0.55);
  }
  .gps-qx-bubble .lbl { font-size: var(--gps-lbl); font-weight: 800; letter-spacing: 0.08em; opacity: 0.92; }
  .gps-qx-bubble .val { font-size: var(--gps-num); font-weight: 900; line-height: 1.05; }
  .gps-qx-bubble .sub { font-size: var(--gps-lbl); font-weight: 800; line-height: 1.1; margin-top: 1px; opacity: 0.95; white-space: nowrap; max-width: 120px; overflow: hidden; text-overflow: ellipsis; }
  #gps-elevens-bubble .sub, #gps-bbb-bubble .sub, #gps-nassau-bubble .sub, #gps-pog-bubble .sub, #gps-quota-bubble .sub {""", 'css')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
# follow-up applied after this script: the scoring moved into a global bgQuotaExtraBubbleInfo(g, myId) (placed before
# bgQuotaMainLabel) so it can be tested; updateQuotaExtraBubbles on the GPS screen only paints what it returns.
# follow-up 2: the live read scales each player's quota to the holes he has played (full quota once all are in or the
# round is finished), so a bet starts all square instead of giving the higher handicap a head start.
