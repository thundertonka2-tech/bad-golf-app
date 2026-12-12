#!/usr/bin/env python3
"""v2263 round 08 (decision #11) -- Edit scores card on phones: one row per hole.

The card was two nine-wide grids (hole 1-9 + Out, 10-18 + In + Tot). On a phone each needs about 505px, so you
dragged the table sideways inside the sheet to reach the other holes -- the one place on the course with a
sideways drag. On a phone (screen up to 640px wide) the card is now a list: one row per hole -- hole number, par,
then one score box per player -- with Out / In / Tot rows. Player names stay pinned at the top while it scrolls.

What did NOT change: the boxes are the same `input.sce-cell` elements with the same data-pid / data-h, wired to
the same `change` handler, onScoreCellEdit(), which is untouched -- so the consent gate, bracket gate, 1-15 clamp,
max-score rule, junk syncing and saveGame() are byte-for-byte what they were. The Out / In / Tot cells keep the
ids that handler repaints. A read-only card (finished round, spectator, team card) gets the same list with marks
instead of boxes. Wider screens keep the grid exactly as before.

    python3 08_edit_scores_one_row_per_hole.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263 (Tyler #11): Edit scores card on a phone -- one row per hole, nothing slides sideways */
  #score-edit-body.sce-rows { overflow: visible !important; }
  #score-edit-body.sce-rows table.sce-rt { table-layout: fixed; width: 100%; margin-bottom: 4px; }
  #score-edit-body.sce-rows .sce-rt th.sce-h, #score-edit-body.sce-rows .sce-rt td.sce-h { width: 38px; font-weight: 800; font-size: 14px; }
  #score-edit-body.sce-rows .sce-rt th.sce-p, #score-edit-body.sce-rows .sce-rt td.sce-p { width: 32px; color: var(--bg-text-muted); font-weight: 700; font-size: 13px; }
  #score-edit-body.sce-rows .sce-rt thead th { position: sticky; top: -1px; z-index: 2; background: var(--surface-2, var(--surface-3)); height: 34px; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #score-edit-body.sce-rows .sce-rt td { height: 48px; font-size: 15px; font-weight: 700; }
  #score-edit-body.sce-rows .sce-rt tr.sce-sum td { height: 40px; font-weight: 800; font-size: 13px; background: var(--surface-2, var(--surface-3)); }
  #score-edit-body.sce-rows input.sce-cell { width: 100%; min-width: 0; height: 44px; min-height: 44px; border-radius: 8px; }
  /* the sheet gives the list the width on a phone: slimmer margins, and on the narrowest phones slimmer Hole / Par columns */
  #score-edit-modal.sce-rows-ov { padding-left: 6px; padding-right: 6px; }
  #score-edit-modal.sce-rows-ov > .modal { width: 100% !important; padding-left: 10px !important; padding-right: 10px !important; }
  @media (max-width: 360px) {
    #score-edit-body.sce-rows .sce-rt th.sce-h, #score-edit-body.sce-rows .sce-rt td.sce-h { width: 28px; font-size: 13px; }
    #score-edit-body.sce-rows .sce-rt th.sce-p, #score-edit-body.sce-rows .sce-rt td.sce-p { width: 24px; font-size: 12px; }
    #score-edit-body.sce-rows .sce-rt th, #score-edit-body.sce-rows .sce-rt td { padding: 1px; }
    #score-edit-body.sce-rows .sce-rt thead th.sce-h, #score-edit-body.sce-rows .sce-rt thead th.sce-p { font-size: 10px; }
  }
"""

ROWS = r"""  /* v2263 (Tyler #11): on a phone, one row per hole (hole, par, a box per player) instead of the nine-wide grids.
     Same input.sce-cell boxes, same data-pid / data-h, same change handler -- only the table around them differs. */
  let _sceRows = false;
  try { _sceRows = !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches); } catch (e) { _sceRows = false; }
  const _sceRowsHtml = () => {
    const nH = (_n18e === 9) ? 9 : 18, hasIn = nH > 9;
    let h = '<table class="sce-rt"><thead><tr><th class="sce-h">Hole</th><th class="sce-p">Par</th>';
    players.forEach(p => { const nm = (typeof displayFirst === 'function') ? displayFirst(p) : (p.name || '?'); h += '<th class="sce-n" title="' + escAttr(nm) + '">' + escapeHtml(nm) + '</th>'; });
    h += '</tr></thead><tbody>';
    const ents = players.map(p => bgNineTotals(g, p));
    const parSum = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += (g.pars[i] || 0); return t || '–'; };
    const sumRow = (label, a, b, key, netKey) => {
      let r = '<tr class="sce-sum"><td class="sce-h">' + label + '</td><td class="sce-p">' + parSum(a, b) + '</td>';
      players.forEach((p, k) => { const v = _sceSegTotal((g.scores && g.scores[p.id]) || [], a, b); r += '<td class="tot" id="sce-tot-' + key + '-' + escAttr(p.id) + '">' + (v != null ? bgGrossNetInner(v, ents[k][netKey], '–') : '–') + '</td>'; });
      return r + '</tr>';
    };
    for (let i = 0; i < nH; i++) {
      h += '<tr><td class="sce-h">' + (i + 1) + '</td><td class="sce-p">' + (g.pars[i] != null ? g.pars[i] : '–') + '</td>';
      players.forEach(p => {
        const s = ((g.scores && g.scores[p.id]) || [])[i];
        h += canEdit
          ? '<td><input class="sce-cell" type="number" inputmode="numeric" min="1" max="15" data-pid="' + escAttr(p.id) + '" data-h="' + i + '" value="' + (s != null ? s : '') + '"></td>'
          : '<td>' + (s != null ? skinMark(s, g.pars[i], !!(skinMap[i] && skinMap[i][p.id])) : '–') + '</td>';
      });
      h += '</tr>';
      if (i === 8) h += sumRow('Out', 0, 9, 'out', 'outNet');
    }
    if (hasIn) h += sumRow('In', 9, 18, 'in', 'inNet');
    h += sumRow('Tot', 0, nH, 'tot', 'net');
    return h + '</tbody></table>';
  };
  try { host.classList.toggle('sce-rows', _sceRows); const _sm = document.getElementById('score-edit-modal'); if (_sm) _sm.classList.toggle('sce-rows-ov', _sceRows); } catch (e) {}
"""

EDITS = [
    css(CSS),
    ("  host.innerHTML = (_bgTeamRO", ROWS + "  host.innerHTML = (_bgTeamRO", 'buildScoreEditCard: the phone layout builder'),
    (": '') + bgScFrameHtml((_n18e === 9) ? seg(0, 9, 'Out') : seg(0, 18, 'In'), g, { single: true });",
     ": '') + (_sceRows ? _sceRowsHtml() : bgScFrameHtml((_n18e === 9) ? seg(0, 9, 'Out') : seg(0, 18, 'In'), g, { single: true }));",
     'buildScoreEditCard: phones get the rows, wider screens keep the grid'),
]

if __name__ == '__main__':
    run(EDITS)
