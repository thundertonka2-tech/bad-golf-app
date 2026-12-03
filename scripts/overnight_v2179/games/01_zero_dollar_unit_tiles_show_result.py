#!/usr/bin/env python3
"""v2179 overnight QA (games) -- patch 01.
Tyler's rule: "$0 bets still show their result (e.g. 'Kevin won (by 6)')".
The eleven 'units' game tiles (Hammer, Niners, High & Low, Marks, Hot Potato, Birdie Bump, Long Drive, Long Putt,
GIR Pool, Fewest Putts Pool; Low Net already had standings since v2159) read "No units yet." on a FINISHED $0 round,
so a $0 Niners / Birdie Bump / Long Putt never says who won. Same for a staked pool before it settles.
Fix: when a unit tile has no units to show, it shows the game's own result instead (points / holes / birdies / GIRs /
putts / who holds the potato / the long-drive & long-putt leader) with "<name> won (by N)" / "<name> leads" in the pill.
Display only -- the engine, settle-up and text are untouched. Applies to golf-app.html and www/index.html.
Usage: python3 01_zero_dollar_unit_tiles_show_result.py <repo root>
"""
import sys, os
root = sys.argv[1]
EDITS = [
 ("    let by = []; try { const ag = computeAllGameMoney(g); by = (ag && ag.byGame) || []; } catch (e) { by = []; }\n    const done = {};",
  "    let by = [], _agZ = null; try { const ag = computeAllGameMoney(g); _agZ = ag; by = (ag && ag.byGame) || []; } catch (e) { by = []; }   // v2179 overnight QA: keep the results for bgGtZeroResult\n    const done = {};"),
 ("      if (!live) { T.pill = TT('No units yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No units yet.')) + '</span>' }); }",
  "      if (!live && bgGtZeroResult(g, k, grp, _agZ, T)) { out.push(T); return; }   // v2179 overnight QA: a $0 (or not yet settled) game still shows its result\n      if (!live) { T.pill = TT('No units yet'); T.rows.push({ t: 'html', html: '<span class=\"bg-gt-muted\">' + escapeHtml(TT('No units yet.')) + '</span>' }); }"),
 ("    const lead = rows[0], tied = rows.filter(r => r.netPar === lead.netPar).length > 1;\n    T.pill = tied ? TT('Tied') + ' ' + bgScStandToPar(lead.netPar) : (((typeof displayFirst === 'function') ? displayFirst(lead.p, g.players) : lead.p.name) + ' ' + bgScStandToPar(lead.netPar));\n",
  "    const lead = rows[0], tied = rows.filter(r => r.netPar === lead.netPar).length > 1;\n    T.pill = tied ? TT('Tied') + ' ' + bgScStandToPar(lead.netPar) : (((typeof displayFirst === 'function') ? displayFirst(lead.p, g.players) : lead.p.name) + ' ' + bgScStandToPar(lead.netPar));\n    try { if (!tied && rows.length > 1 && (g.finishedAt || (typeof allHolesScored === 'function' && allHolesScored(g)))) T.pill = ((typeof displayFirst === 'function') ? displayFirst(lead.p, g.players) : lead.p.name) + ' ' + TT('won') + ' (' + TT('by') + ' ' + Math.abs(rows[1].netPar - lead.netPar) + ')'; } catch (e) {}   // v2179 overnight QA: a finished pool says who won\n"),
 ("function bgGtUnitTiles(g, M) {\n",
  r"""/* v2179 overnight QA (games): Tyler's rule "$0 bets still show their result (e.g. 'Kevin won (by 6)')". A units tile with
   nothing to settle (a $0 game, or a pool that pays at the finish) used to read "No units yet." even on a finished round.
   It now shows the game's own scoreboard from the engine results (or the card) and who won / leads. Display only. */
function bgGtZeroResult(g, k, grp, ag, T) {
  try {
    const TT = (typeof bgT === 'function') ? bgT : (x => x);
    const fn = p => (typeof displayFirst === 'function') ? displayFirst(p, g.players) : p.name;
    const bag = (grp ? g.groupGames : g.games) || {}; const cfg = bag[k]; if (!cfg || typeof cfg !== 'object') return false;
    const res = (ag && ag.results) ? ag.results[(grp ? 'grp:' : '') + k] : null;
    let parts = []; try { parts = getParticipants(g, cfg) || []; } catch (e) { parts = g.players || []; }
    let done = !!g.finishedAt; try { if (!done && typeof allHolesScored === 'function') done = !!allHolesScored(g); } catch (e) {}
    // one line per player: a figure and a word; hi = higher wins
    const perPlayer = (stat, unit, hi) => {
      const rows = parts.map(p => ({ p: p, v: stat(p) })).filter(x => x.v != null && isFinite(x.v));
      if (!rows.length) return false;
      rows.sort((a, b) => hi ? (b.v - a.v) : (a.v - b.v));
      rows.forEach(x => T.rows.push({ t: 'player', p: x.p, val: x.v + ' ' + TT(unit(x.v)), delta: '', cls: '' }));
      const top = rows.filter(x => x.v === rows[0].v);
      if (rows.length < 2) T.pill = fn(rows[0].p) + ' ' + rows[0].v;
      else if (top.length > 1) T.pill = done ? TT('Tied') : TT('All square');
      else T.pill = fn(rows[0].p) + ' ' + (done ? TT('won') : TT('leads')) + ' (' + TT('by') + ' ' + Math.abs(rows[0].v - rows[1].v) + ')';
      return true;
    };
    const sides = (aName, a, bName, b, unit) => {
      T.rows.push({ t: 'kv', k: aName, v: a + ' ' + TT(unit) }); T.rows.push({ t: 'kv', k: bName, v: b + ' ' + TT(unit) });
      T.pill = a === b ? (done ? TT('Tied') : TT('All square')) : ((a > b ? aName : bName) + ' ' + (done ? TT('won') : TT('leads')) + ' (' + TT('by') + ' ' + Math.abs(a - b) + ')');
      return true;
    };
    const pl = n => n === 1;
    if (k === 'niners' || k === 'marks') { if (!res || !res.points) return false; return perPlayer(p => res.points[p.id], n => k === 'marks' ? (pl(n) ? 'mark' : 'marks') : (pl(n) ? 'pt' : 'pts'), true); }
    if (k === 'birdiePool') {
      const nb = cfg.birdieBasis === 'net';
      return perPlayer(p => { let c = 0; for (let h = 0; h < 18; h++) { const s = g.scores && g.scores[p.id] ? g.scores[p.id][h] : null; if (s == null) continue; const par = parFor(g, p.id, h); const b = nb ? netHoleScore(s, effectiveHcp(p, g.hcpRules), siFor(g, p.id, h), par, g.hcpRules) : s; if (b - par <= -1) c++; } return c; }, n => pl(n) ? 'birdie' : 'birdies', true);
    }
    if (k === 'girPool' || k === 'puttsPool') {
      const st = {}; (_bgPoolStats(g, parts, null) || []).forEach(s => st[s.id] = s);
      if (k === 'girPool') return perPlayer(p => st[p.id] && st[p.id].scored ? st[p.id].girs : null, n => n === 1 ? 'GIR' : 'GIRs', true);
      return perPlayer(p => st[p.id] && st[p.id].puttHoles ? st[p.id].putts : null, n => pl(n) ? 'putt' : 'putts', false);
    }
    if (k === 'highLow') { const r = res && res.result; if (!r || !r.played) return false; return sides(r.teamA, r.aPts, r.teamB, r.bPts, 'pts'); }
    if (k === 'hammer') {
      const hr = (res && res.holeResults) || []; if (!hr.length) return false;
      if (cfg.mode === 'individual' || !(parts.length === 2 || parts.length === 4)) return perPlayer(p => hr.filter(x => Array.isArray(x.winnerIds) && x.winnerIds.length === 1 && x.winnerIds[0] === p.id).length, n => pl(n) ? 'hole' : 'holes', true);
      let sd = null; try { sd = _hammerSides(g, parts); } catch (e) { sd = null; } if (!sd) return false;
      let a = 0, b = 0; hr.forEach(x => { if (!x.winner) return; if (x.winner === sd.aNames) a++; else if (x.winner === sd.bNames) b++; });
      return sides(sd.aNames, a, sd.bNames, b, 'holes');
    }
    if (k === 'hotPotato') {
      if (!res || res.holder == null) return false; const hp = (g.players || []).find(p => p.id === res.holder); if (!hp) return false;
      T.rows.push({ t: 'kv', k: TT('Holding the potato'), v: fn(hp) }); T.rows.push({ t: 'kv', k: TT('Times it moved'), v: String(Math.max(0, (res.passes || 1) - 1)) });
      T.pill = fn(hp) + ' ' + (done ? TT('held it') : TT('holds it')); return true;
    }
    if (k === 'longDrive' || k === 'longPutt') {
      const ev = (res && res.events) || []; if (!ev.length) return false;
      ev.forEach(e => { const p = (g.players || []).find(x => x.id === e.playerId); if (p) T.rows.push({ t: 'player', p: p, val: String(e.name || '').slice(String(p.name || '').length).replace(/^\s*\(|\)\s*$/g, '') || TT('longest'), delta: '', cls: '' }); });
      const ws = ev.map(e => (g.players || []).find(x => x.id === e.playerId)).filter(Boolean); if (!ws.length) return false;
      T.pill = ws.length > 1 ? TT('Tied') : (fn(ws[0]) + ' ' + (done ? TT('won') : TT('leads'))); return true;
    }
    return false;
  } catch (e) { return false; }
}
function bgGtUnitTiles(g, M) {
"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
