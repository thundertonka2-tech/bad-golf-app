#!/usr/bin/env python3
"""v2134 (Tyler 12/01, "yeah lets add this"): a Day 1 / Day 2 switch on the tournament leaderboard's
Full scorecard tiles. Multi-day events only; the tiles open on the day being played (latest day with
scores), the pick sticks through the 15 s refresh, and the chips hide in Standard (that card shows
every day already)."""
import sys
OLD_START = "function bgEvScTiles(lb, raw) {"
OLD_END = "function bgRbTilesClear(body) {"
NEW = r"""function bgEvScTiles(lb, raw) {
  try {
    const wrap = lb.querySelector('.bg-evsc'); if (!wrap) return;
    const box = wrap.querySelector('.bg-evsc-body'); const hd = wrap.querySelector('#rb-sc-head'); if (!box || !hd) return;
    const tgt = box.querySelector('.evt-sc-pane[data-pane="strokes"]') || box;
    if (!tgt.querySelector('#rb-scorecard')) { const sc = document.createElement('div'); sc.id = 'rb-scorecard'; while (tgt.firstChild) sc.appendChild(tgt.firstChild); tgt.appendChild(sc); }
    const rounds = (raw || []).map(r => (r && r.data) ? r.data : r).filter(r => r && Array.isArray(r.players) && r.players.length && r.t2 && !(r.games && (r.games.scramble || r.games.ryderCup)));
    if (!rounds.length) return;
    const dayOf = r => Number(r.t2.day || 1);
    const live = r => { try { return Object.keys(r.scores || {}).some(k => { const a = r.scores[k]; return Array.isArray(a) ? a.some(v => v != null && v !== '') : !!(a && Object.keys(a).length); }); } catch (e) { return false; } };
    const dl = Array.from(new Set(rounds.map(dayOf))).sort((a, b) => a - b);
    const multi = dl.length > 1;
    /* v2134 (Tyler 12/01): Day 1 / Day 2 switch on the tiles. Opens on the day being played (latest
       day with a score), the pick is kept per event for the 15 s refresh. */
    const tid = String((rounds[0].t2 && rounds[0].t2.tournamentId) || '');
    window._bgEvScDay = window._bgEvScDay || {};
    let day = window._bgEvScDay[tid];
    if (!dl.includes(day)) { const played = dl.filter(d => rounds.some(r => dayOf(r) === d && live(r))); day = played.length ? played[played.length - 1] : dl[0]; }
    const onDay = rounds.filter(r => dayOf(r) === day);
    const g = onDay.find(live) || onDay[0]; if (!g) return;
    // a scope that holds the scorecard ids but, on a multi-day event, not the cumulative standings
    const scope = multi ? wrap : lb;
    bgRbTiles(scope, g, raw);
    let bar = wrap.querySelector('.bg-evsc-days');
    if (multi) {
      if (!bar) { bar = document.createElement('div'); bar.className = 'bg-evsc-days'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Day'); hd.parentNode.insertBefore(bar, hd.nextSibling); }
      bar.innerHTML = dl.map(d => '<button type="button" role="tab" class="bg-btn bg-btn--chip bg-evsc-day' + (d === day ? ' is-on' : '') + '" data-day="' + d + '" aria-selected="' + (d === day ? 'true' : 'false') + '">Day ' + d + '</button>').join('');
      bar.style.display = (bgRbScView() === 'tiles') ? '' : 'none';
      bar.onclick = function (ev) { try { const b = ev.target && ev.target.closest ? ev.target.closest('.bg-evsc-day') : null; if (!b) return; const d = Number(b.dataset.day); if (d === window._bgEvScDay[tid] && d === day) return; window._bgEvScDay[tid] = d; bgEvScTiles(lb, raw); } catch (e) {} };
    } else if (bar) bar.remove();
    // the Standard / Tiles switch comes back through here so the day chips follow it
    const sw = hd.querySelector('#rb-sc-view');
    if (sw) sw.onclick = function () { try { localStorage.setItem('bg_rb_sc_view', bgRbScView() === 'tiles' ? 'standard' : 'tiles'); } catch (e) {} bgEvScTiles(lb, raw); };
  } catch (e) {}
}
"""
CSS_OLD = "  .bg-evsc #rb-sc-head { margin: 14px 0 6px; font-size: 15px; font-weight: 700; }"
CSS_NEW = CSS_OLD + "\n  .bg-evsc-days { display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 8px; }   /* v2134 */"
for path in sys.argv[1:]:
    s = open(path, encoding='utf-8').read()
    assert s.count(OLD_START) == 1 and s.count(OLD_END) == 1
    a = s.index(OLD_START); b = s.index(OLD_END)
    s = s[:a] + NEW + s[b:]
    for o, n in [(CSS_OLD, CSS_NEW), ("<!--BGVER=v2026.11.2133-->", "<!--BGVER=v2026.11.2134-->"), ("const BG_BUILD = 'v2026.11.2133';", "const BG_BUILD = 'v2026.11.2134';")]:
        assert s.count(o) == 1, o; s = s.replace(o, n)
    open(path, 'w', encoding='utf-8').write(s); print('patched', path)
# Also applied by hand in v2134 (both files): standings tile sub line uses 'Thru ' + r.thru so
# "Thru 29" never splits across two lines.
