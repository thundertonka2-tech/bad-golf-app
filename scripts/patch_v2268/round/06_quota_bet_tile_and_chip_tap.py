#!/usr/bin/env python3
"""v2263 round 06 -- a Quota bet's GPS chip lands on its own game tile, and the tile reads like the Quota line.

Seen on the 12/12 round (Tyler vs Kevin, a no-stakes Quota inside a tournament group): tapping the GPS chip
"+5 pts vs Kevin" went to the Score screen and opened nothing. The tile "Quota: Tyler vs Kevin" was there, but the
chip looked for a tile called just "Quota": with other games on the card it stayed closed among them, and on a card
that also had a whole-group Quota the chip opened THAT tile instead. Same for a casual round's part-group Quota and
for every extra Quota bet.

Now
  * each Quota chip remembers which bet it is (who is in it, cart's own bet or not) and opens that bet's tile;
  * every Quota bet tile shows, per player: points, quota and -- while the round is live -- the pace figure v2261
    added to the Quota line ("8 pts · quota 31 · pace +1 thru 4"), with the difference to quota on the right;
  * a bet with no stakes says "No units on this bet."; a no-stakes whole-group Quota names the leader in its pill.
Tiles still start closed unless it is the only game. Display only: every figure is read from the Board's own Quota
card and bgQuotaPace (the function the chip uses); no payout code is touched.

    python3 06_quota_bet_tile_and_chip_tap.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run

FN = r"""/* v2263: Quota bet tiles. Finds each Quota tile's own bet (who is in it; the cart's own or not), tags the tile so
   its GPS chip can find it, and redraws its player rows as points · quota · pace with the difference on the right.
   Reads the tile's own rows (the Board's Quota card) and bgQuotaPace -- nothing is settled here. */
function bgGtQuotaDress(g, all) {
  try {
    if (!g || !Array.isArray(all) || !Array.isArray(g.players)) return;
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const bets = [];
    const add = (view, grp) => {
      try {
        if (!view || !view.games) return;
        const c = view.games.quota;
        if (c && typeof c === 'object' && !c._t2field && !view.games.teamQuota) {
          const ids = (Array.isArray(c.participants) && c.participants.length) ? c.participants : null;
          const ps = (g.players || []).filter(p => p && (!ids || ids.indexOf(p.id) >= 0));
          if (ps.length >= 2) bets.push({ grp: grp, cfg: c, view: view, players: ps, main: true });
        }
        (bgQuotaExtras(view) || []).forEach(x => bets.push({ grp: grp, cfg: x.cfg, view: x.view, players: x.players, main: false }));
      } catch (e) {}
    };
    add(g, false);
    try { const gv = (!g._noGroupGames && typeof bgGroupGamesView === 'function') ? bgGroupGamesView(g) : null; if (gv) add(gv, true); } catch (e) {}
    if (!bets.length) return;
    let me = null; try { me = (typeof gpsResolveMyId === 'function') ? gpsResolveMyId(g) : null; } catch (e) { me = null; }
    const rh = (typeof roundHoles === 'function') ? (roundHoles(g) || 18) : 18;
    const used = [];
    all.forEach(T => {
      try {
        if (!T || T.cross || T.pool || !Array.isArray(T.rows) || T.rows.length < 2) return;
        if (!(T.ikey === 'quota' || /^quota(\b|:)/i.test(String(T.name || '')))) return;
        if (T.rows.some(r => !r || r.t !== 'player' || !r.p || !r.p.id)) return;
        const ids = T.rows.map(r => r.p.id).sort().join('|');
        const B = bets.find(b => used.indexOf(b) < 0 && !!b.grp === !!T.grp && b.players.map(p => p.id).sort().join('|') === ids);
        if (!B) return;
        const num = s => { const n = Number(String(s == null ? '' : s).replace(/−/g, '-').replace(/[^\d.+-]/g, '')); return isFinite(n) ? n : null; };
        const rows = [];
        for (let i = 0; i < T.rows.length; i++) {
          const r = T.rows[i];
          const pm = /^(-?\d+)\s*pts?\b/.exec(String(r.val || '').replace(/−/g, '-')); if (!pm) return;
          const pts = Number(pm[1]);
          const res = r.delta ? num(r.delta) : (/\(\s*0\s*\)/.test(String(r.val || '')) ? 0 : null); if (res == null) return;
          let pace = null; try { pace = bgQuotaPace(B.view, B.cfg, r.p); } catch (e) { pace = null; }
          const live = !g.finishedAt && pace && pace.thru < rh;
          const sub = pts + ' ' + TT('pts') + ' · ' + TT('quota') + ' ' + (pts - res)
            + (live ? ' · ' + TT('pace') + ' ' + (pace.over ? _bgSg(pace.over) : 'E') + ' ' + TT('thru') + ' ' + pace.thru : '');
          rows.push({ t: 'fq', p: r.p, rk: '', me: !!(me && r.p.id === me), sub: sub, res: res, u: null, _over: pace ? pace.over : res, _thru: pace ? pace.thru : 0 });
        }
        rows.sort((a, b) => (b._over - a._over));   // the player ahead of pace first (the final difference once it is over); ties keep the Board's order
        used.push(B);
        T.qbet = { grp: !!B.grp, ids: ids };
        const stake = B.cfg.mode === 'perpoint' ? (Number(B.cfg.value) || 0) : (Number(B.cfg.buyin) || 0);
        if (!(stake > 0)) {
          // a no-stakes Quota for three or more: the leader in the pill (two players already say who is up)
          if (rows.length > 2 && rows.some(x => x._thru > 0)) {
            const done = !!g.finishedAt || rows.every(x => x._thru >= rh);
            const top = Math.max.apply(null, rows.map(x => x._over)); const L = rows.filter(x => x._over === top);
            const fn = p => { try { return displayFirst(p, g.players); } catch (e) { return String((p && p.name) || '').split(' ')[0]; } };
            T.pill = L.length > 1 ? (TT('Tied') + ' ' + _bgSg(top)) : (fn(L[0].p) + ' ' + (done ? TT('won') : bgQuotaPtsTxt(top)));
          }
          rows.push({ t: 'html', html: '<span class="bg-gt-muted">' + escapeHtml(TT('No units on this bet.')) + '</span>' });
        }
        T.rows = rows;
      } catch (e) {}
    });
  } catch (e) {}
}
"""

EDITS = [
    ("function bgGtAll(g) {", FN + "function bgGtAll(g) {", 'new bgGtQuotaDress'),
    ("  return bgGtAddHoleTeams(g, all);",
     "  try { bgGtQuotaDress(g, all); } catch (e) {}   // v2263: Quota bet tiles -- points · quota · pace, and the tag their GPS chip finds them by\n"
     "  return bgGtAddHoleTeams(g, all);",
     'bgGtAll: dress the Quota tiles'),
    ("      out.push({ gk: 'quota', side: 'left', label: ic, ik: 'quota', text: text, cls: I.mine ? (I.ahead > 0 ? 'pos' : (I.ahead < 0 ? 'neg' : 'even')) : 'even', title: I.title });",
     "      out.push({ gk: 'quota', side: 'left', label: ic, ik: 'quota', text: text, cls: I.mine ? (I.ahead > 0 ? 'pos' : (I.ahead < 0 ? 'neg' : 'even')) : 'even', title: I.title,\n"
     "        qbet: { grp: /^grp:/.test(String(x.key || '')), ids: (x.players || []).map(p => p.id).sort().join('|') } });   // v2263: which bet this chip is",
     'bgQuotaSideChips: the chip knows its bet'),
    ("    if (!T) return !!names[nm];",
     "    if (!T) return !!names[nm];\n"
     "    if (s && s.qbet) { if (T.qbet) return !T.cross && T.qbet.ids === s.qbet.ids && !!T.qbet.grp === !!s.qbet.grp; if (/^quota:/i.test(nm)) return false; }   // v2263: a Quota bet's chip opens that bet's own tile",
     'bgGtChipMatcher: Quota bet chip -> its own tile'),
]

if __name__ == '__main__':
    run(EDITS)
