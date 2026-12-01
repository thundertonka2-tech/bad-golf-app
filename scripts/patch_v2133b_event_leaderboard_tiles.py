#!/usr/bin/env python3
"""v2133 part 2 (Tyler 12/01): "make these same updates to the tournament leaderboard".
- Standings - whole field: the side-scrolling table becomes one tile per player
  (rank, avatar, full name, net to par big, gross / thru underneath).
- Full scorecard: the same player tiles + Standard switch the Games sheet has (bgRbTiles).
  One-day event: the tiles ARE the standings, so the standings tiles step aside (v2110 rule).
- Awards and Units by day: money rows as .bg-et-row tiles (opts.tiles on the shared renderer).
- Version bump 2132 -> 2133.
"""
import sys

EDITS = []
def E(old, new, name):
    EDITS.append((old, new, name))

# ---------- CSS ----------
E("""  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }""",
"""  .bg-et-list { display: flex; flex-direction: column; gap: 8px; }
  /* v2133 (Tyler 12/01): event leaderboard standings as tiles */
  .bg-fst-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 6px; container-type: inline-size; }
  .bg-fst-row .bg-fst-big { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; line-height: 1; }
  .bg-fst-row .bg-fst-big small { font-size: 12px; font-weight: 600; color: var(--bg-text-muted); margin-top: 3px; }
  .bg-fst-row.is-wd { opacity: .7; }
  .bg-fst-row .bg-pill { margin-left: 6px; vertical-align: 2px; }
  .bg-evsc #rb-sc-head { margin: 14px 0 6px; font-size: 15px; font-weight: 700; }
  .bg-et-list.bg-et-tiles { margin-bottom: 6px; }""",
"css")

# ---------- Standings tiles ----------
OLD_ST_START = """      html += '<h3 style="margin:6px 0 4px">Standings — whole field</h3>';"""
OLD_ST_END = """      html += '</tbody></table></div>';
    }
    return html;"""

def standings(src):
    a = src.index(OLD_ST_START)
    b = src.index(OLD_ST_END, a)
    assert src.count(OLD_ST_START) == 1 and src.count(OLD_ST_END) == 1
    old_block = src[a:b + len(OLD_ST_END)]
    new_block = """      html += '<h3 class="bg-fst-h" style="margin:6px 0 6px;font-size:15px;font-weight:700">Standings — whole field</h3>';
      const _fPos = []; _fieldList.forEach((r, i) => { const pv = i ? _fieldList[i - 1] : null; _fPos.push((pv && r.netToPar != null && pv.netToPar === r.netToPar) ? _fPos[i - 1] : (i + 1)); });
      const _fN = {}; _fieldList.forEach((r, i) => { if (r.netToPar != null) _fN[_fPos[i]] = (_fN[_fPos[i]] || 0) + 1; });
      /* v2133 (Tyler 12/01): the side-scrolling table is now one tile per player -- same look as the
         scorecard tiles. Full name on the tile (whole words, never broken), net to par big, gross and
         thru under the name. Order and ties are unchanged (v1925). */
      html += '<div class="bg-field-stand bg-fst-list">';
      _fieldList.forEach((r, i) => {
        const has = !!r.thru;
        const rk = r.netToPar != null ? ((_fN[_fPos[i]] > 1 ? 'T' : '') + _fPos[i]) : '\\u2014';
        let av = ''; try { av = bgAvCircleHtml({ name: r.name || r.first || '' }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { av = ''; }
        const sub = !has ? 'No scores yet'
          : ((r.toPar != null ? 'Gross ' + _evFmtTp(r.toPar) : '') + (r.gross != null ? ' \\u00b7 ' + r.gross : '') + (r.net != null ? ' \\u00b7 Net ' + r.net : '') + ' \\u00b7 ' + (r.fin ? 'Finished' : 'Thru ' + r.thru));
        html += '<div class="bg-fs-row bg-fst-row' + (r.wd ? ' is-wd' : '') + '">'
          + '<span class="bg-et-pos">' + escapeHtml(String(rk)) + '</span>' + av
          + '<div class="bg-fs-main"><strong>' + escapeHtml(r.name || r.first || '') + (r.wd ? '<span class="bg-pill" title="Withdrawn">WD</span>' : '') + '</strong>'
          + '<div class="small-text">' + escapeHtml(sub.replace(/^ \\u00b7 /, '')) + '</div></div>'
          + '<span class="bg-fst-big"><span class="bg-fs-amt">' + (r.netToPar != null ? _evFmtTp(r.netToPar) : '\\u2014') + '</span><small>Net</small></span>'
          + '</div>';
      });
      html += '</div>';
    }
    return html;"""
    # keep the old table builder reachable for reference is not needed: the data and order are unchanged
    return src[:a] + new_block + src[b + len(OLD_ST_END):]

# ---------- Payout rows: tiles option ----------
E("""  return sorted.map((r, i) => {
    const m = (r.id != null && typeof _bw[r.id] === 'number') ? _bw[r.id] : (r.net || 0);
    const cls = m > 0.005 ? 'pos' : (m < -0.005 ? 'neg' : 'zero');
    const nameCell = (r.nameHtml != null) ? r.nameHtml : escapeHtml(r.first || r.name || '?');""",
"""  if (o.tiles) {   // v2133 (Tyler 12/01): the event leaderboard's Awards / Units by day as tiles
    try {
      return '<div class="bg-et-list bg-et-tiles">' + sorted.map((r, i) => {
        const m = (r.id != null && typeof _bw[r.id] === 'number') ? _bw[r.id] : (r.net || 0);
        const cls = m > 0.005 ? 'positive' : (m < -0.005 ? 'negative' : 'zero');
        let av = ''; try { av = bgAvCircleHtml({ name: r.name || r.first || '' }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { av = ''; }
        return '<div class="bg-et-row"><span class="bg-et-pos">' + (i + 1) + '</span>' + av
          + '<span class="bg-et-nm">' + escapeHtml(r.name || r.first || '?') + '</span>'
          + '<span class="rt-bd-money bg-et-amt ' + cls + '">' + signed(m) + '</span></div>';
      }).join('') + '</div>';
    } catch (e) {}
  }
  return sorted.map((r, i) => {
    const m = (r.id != null && typeof _bw[r.id] === 'number') ? _bw[r.id] : (r.net || 0);
    const cls = m > 0.005 ? 'pos' : (m < -0.005 ? 'neg' : 'zero');
    const nameCell = (r.nameHtml != null) ? r.nameHtml : escapeHtml(r.first || r.name || '?');""",
"payout tiles")

E("""      html += '<div style="margin-top:6px">' + _t2PayoutBoardRowsHtml(dp.pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), {}) + '</div>';""",
"""      html += '<div style="margin-top:6px">' + _t2PayoutBoardRowsHtml(dp.pay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), { tiles: true }) + '</div>';""",
"units by day tiles")
E("""    html += '<div style="margin-top:6px">' + _t2PayoutBoardRowsHtml(combinedPay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), {}) + '</div></details>';""",
"""    html += '<div style="margin-top:6px">' + _t2PayoutBoardRowsHtml(combinedPay.rows.map(r => ({ id: r.id, name: r.name, first: r.first, net: r.net || 0 })), { tiles: true }) + '</div></details>';""",
"event total tiles")
E("""          html += _t2PayoutBoardRowsHtml(_dRows.map(function (r) {
            return { id: r.id, name: r.name, first: r.first, net: r.net || 0 };
          }), {});""",
"""          html += _t2PayoutBoardRowsHtml(_dRows.map(function (r) {
            return { id: r.id, name: r.name, first: r.first, net: r.net || 0 };
          }), { tiles: true });   // v2133: tiles""",
"awards tiles")
E("""      html += '<h3 style="margin:14px 0 8px">\\ud83c\\udfc6 Awards</h3>';""",
"""      html += '<h3 style="margin:14px 0 8px;font-size:15px;font-weight:700">Awards</h3>';   // v2133: no emoji on the tile screens""",
"awards heading")

# ---------- Standings wrapper + Full scorecard on the leaderboard ----------
E("""    html += _t2FieldStandingsHtml(list, evPlayers, t) || '';   // v1903 (audit #2 P2): the event, for its withdrawn list""",
"""    { const _fsH = _t2FieldStandingsHtml(list, evPlayers, t) || '';   // v1903 (audit #2 P2): the event, for its withdrawn list
      if (_fsH) html += '<div class="bg-rb-fieldstd">' + _fsH + '</div>'; }   // v2133: steps aside while a one-day event's scorecard is in tiles""",
"standings wrap")
E("""      if (_fsc) html += '<h3 style="margin:14px 0 4px">Full scorecard</h3>' + _fsc; }""",
"""      if (_fsc) html += '<div class="bg-evsc"><h3 id="rb-sc-head">Full scorecard</h3><div class="bg-evsc-body">' + _fsc + '</div></div>'; }   // v2133: tiles + Standard switch (bgEvScTiles)""",
"full scorecard wrap")
E("""    body.innerHTML = _tabsHtml + (_evlbTab ? _grpHtml : (html || '<div class="help-text">No scores in this event yet.</div>'));""",
"""    body.innerHTML = _tabsHtml + (_evlbTab ? _grpHtml : (html || '<div class="help-text">No scores in this event yet.</div>'));
    if (!_evlbTab) { try { bgEvScTiles(body, _rawRounds); } catch (e) {} }   // v2133""",
"paint hook")

# ---------- bgEvScTiles ----------
E("""function bgRbTilesClear(body) {""",
"""/* v2133 (Tyler 12/01): the event leaderboard's Full scorecard gets the Games sheet's player tiles and
   Standard switch. The tiles come from bgRbTiles (one implementation); the classic field card stays in
   #rb-scorecard under them for the Standard view, and the Matches / Quota tabs keep working because only
   the Strokes pane is swapped. One-day event: the tiles rank the field, so the standings tiles step aside
   (body gets .bg-rb-tiles). Several days: the tiles show the latest day that has cards. */
function bgEvScTiles(lb, raw) {
  try {
    const wrap = lb.querySelector('.bg-evsc'); if (!wrap) return;
    const box = wrap.querySelector('.bg-evsc-body'); const hd = wrap.querySelector('#rb-sc-head'); if (!box || !hd) return;
    const tgt = box.querySelector('.evt-sc-pane[data-pane="strokes"]') || box;
    if (!tgt.querySelector('#rb-scorecard')) { const sc = document.createElement('div'); sc.id = 'rb-scorecard'; while (tgt.firstChild) sc.appendChild(tgt.firstChild); tgt.appendChild(sc); }
    const rounds = (raw || []).map(r => (r && r.data) ? r.data : r).filter(r => r && Array.isArray(r.players) && r.players.length && r.t2 && !(r.games && (r.games.scramble || r.games.ryderCup)));
    if (!rounds.length) return;
    const days = {}; rounds.forEach(r => { days[Number(r.t2.day || 1)] = 1; });
    const dl = Object.keys(days).map(Number).sort((a, b) => a - b); const day = dl[dl.length - 1];
    const live = r => { try { return (r.scores || []).some(s => s && Object.keys(s).length); } catch (e) { return true; } };
    const onDay = rounds.filter(r => Number(r.t2.day || 1) === day);
    const g = onDay.find(live) || onDay[0]; if (!g) return;
    if (dl.length > 1 && !hd.querySelector('#rb-sc-view')) hd.textContent = 'Full scorecard \\u00b7 Day ' + day;
    // a scope that holds the scorecard ids but, on a multi-day event, not the cumulative standings
    const scope = dl.length > 1 ? wrap : lb;
    bgRbTiles(scope, g, raw);
  } catch (e) {}
}
function bgRbTilesClear(body) {""",
"bgEvScTiles")

E("<!--BGVER=v2026.11.2132-->", "<!--BGVER=v2026.11.2133-->", "bgver")
E("const BG_BUILD = 'v2026.11.2132';", "const BG_BUILD = 'v2026.11.2133';", "bg_build")

for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        c = src.count(old)
        assert c == 1, f"{path}: {name}: {c} matches"
        src = src.replace(old, new)
    src = standings(src)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
