#!/usr/bin/env python3
"""v2263 round 09 (decision #12) -- My clubs: one 44px "more" button per club instead of three small ones.

Each club tile had Move up / Move down / Remove as three 30-34px icon buttons 2px apart, with Remove right beside
Move down. Now the tile has one 44px "more" button (three dots); tapping it opens a small menu with the same three
actions, each a 44px row with its name written out. The first club's "Move up" and the last club's "Move down" are
greyed out. The menu stays open after a move (so a club can be walked several places), closes after Remove, on a
tap anywhere else, and on Back / Escape.

The three actions are the SAME buttons (.club-up / .club-down / .club-remove) with the same handlers that
wireClubRows already gives them -- they just live inside the menu now -- so collecting, saving and reordering the
bag are untouched.

    python3 09_my_clubs_more_button.py golf-app.html www/index.html
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import run, css

CSS = """  /* v2263 (Tyler #12): My clubs -- one 44px "more" button; the three actions open in a small menu */
  .bg-ct-tools { position: relative; }
  #clubs-list .bg-btn.bg-ct-more { min-width: 44px !important; min-height: 44px !important; width: 44px !important; height: 44px !important; padding: 0 !important; border: 0 !important; background: transparent; box-shadow: none; border-radius: 12px; color: var(--text-muted); margin: -5px 0; }
  #clubs-list .bg-btn.bg-ct-more:hover, #clubs-list .bg-btn.bg-ct-more[aria-expanded="true"] { color: var(--text); background: var(--bg-surface-2, var(--surface-2)); }
  .bg-ct-menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 40; display: flex; flex-direction: column; gap: 2px; min-width: 190px; padding: 6px; background: var(--bg-surface, var(--surface)); border: 1px solid var(--bg-border, var(--border)); border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.28); }
  .bg-ct-menu[hidden] { display: none; }
  .bg-ct-menu.bg-ct-menu-up { top: auto; bottom: calc(100% + 4px); }
  #clubs-list .bg-ct-menu .bg-btn.bg-ct-tool { display: flex; align-items: center; justify-content: flex-start; gap: 10px; width: 100% !important; min-width: 0 !important; height: 44px !important; min-height: 44px !important; padding: 0 12px !important; font-size: 15px; font-weight: 700; color: var(--text); white-space: nowrap; }
  #clubs-list .bg-ct-menu .bg-btn.bg-ct-tool svg { flex: 0 0 auto; color: var(--text-muted); }
  #clubs-list .bg-ct-menu .bg-btn.bg-ct-del, #clubs-list .bg-ct-menu .bg-btn.bg-ct-del svg { color: var(--danger); }
  #clubs-list .bg-ct-menu .bg-btn.bg-ct-tool:disabled { opacity: .38; cursor: default; }
"""

JS = r"""/* v2263 (Tyler #12): the My clubs "more" menu. One listener on the list (rows come and go); the three actions inside
   the menu keep the handlers wireClubRows gave them. */
function bgClubMenuSync(list) {
  try {
    const rows = Array.from(list.querySelectorAll('.club-row'));
    rows.forEach((r, i) => { const u = r.querySelector('.club-up'), d = r.querySelector('.club-down'); if (u) u.disabled = (i === 0); if (d) d.disabled = (i === rows.length - 1); });
  } catch (e) {}
}
function bgClubMenuClose(list, except) {
  try {
    (list || document).querySelectorAll('.bg-ct-menu').forEach(m => { if (m === except || m.hidden) return; m.hidden = true; const b = m.parentNode && m.parentNode.querySelector('.club-more'); if (b) b.setAttribute('aria-expanded', 'false'); });
  } catch (e) {}
}
function bgClubMoreWire(list) {
  try {
    if (!list) return;
    bgClubMenuSync(list);
    if (list._bgMoreWired) return; list._bgMoreWired = 1;
    list.addEventListener('click', function (ev) {
      try {
        const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
        const mb = t.closest('.club-more');
        if (mb) {
          const m = mb.parentNode.querySelector('.bg-ct-menu'); if (!m) return;
          const open = m.hidden; bgClubMenuClose(list, open ? m : null);
          m.hidden = !open; mb.setAttribute('aria-expanded', open ? 'true' : 'false');
          if (open) {
            bgClubMenuSync(list);
            m.classList.remove('bg-ct-menu-up');
            try { const r = m.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight; if (r.bottom > vh - 84 && mb.getBoundingClientRect().top - r.height > 60) m.classList.add('bg-ct-menu-up'); } catch (e) {}
          }
          return;
        }
        if (t.closest('.bg-ct-menu .club-remove')) { bgClubMenuClose(list); setTimeout(function () { bgClubMenuSync(list); }, 0); return; }
        if (t.closest('.bg-ct-menu')) { setTimeout(function () { bgClubMenuSync(list); }, 0); return; }
        bgClubMenuClose(list);
      } catch (e) {}
    });
    document.addEventListener('click', function (ev) { try { if (!(ev.target && ev.target.closest && ev.target.closest('.bg-ct-tools'))) bgClubMenuClose(list); } catch (e) {} });
    document.addEventListener('keydown', function (ev) { try { if (ev.key === 'Escape') bgClubMenuClose(list); } catch (e) {} });
  } catch (e) {}
}
"""

EDITS = [
    css(CSS),
    ("    '<span class=\"bg-ct-tools\">' +\n    '<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm bg-btn--icon small club-up bg-ct-tool\" aria-label=\"Move up\" title=\"Move up\">' + chevUp + '</button>' +",
     "    '<span class=\"bg-ct-tools\">' +\n"
     "    '<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--icon club-more bg-ct-more\" aria-label=\"More\" title=\"More\" aria-haspopup=\"true\" aria-expanded=\"false\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1.9\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.9\" fill=\"currentColor\"/><circle cx=\"19\" cy=\"12\" r=\"1.9\" fill=\"currentColor\"/></svg></button>' +   /* v2263 (Tyler #12) */\n"
     "    '<span class=\"bg-ct-menu\" role=\"menu\" hidden>' +\n"
     "    '<button type=\"button\" class=\"bg-btn bg-btn--ghost bg-btn--sm bg-btn--icon small club-up bg-ct-tool\" aria-label=\"Move up\" title=\"Move up\">' + chevUp + '<span>Move up</span></button>' +",
     'club tile: the more button and the menu opening'),
    ("aria-label=\"Move down\" title=\"Move down\">' + chevDn + '</button>' +",
     "aria-label=\"Move down\" title=\"Move down\">' + chevDn + '<span>Move down</span></button>' +",
     'club tile: Move down written out'),
    ("aria-label=\"Remove club\" title=\"Remove club\">' + xIc + '</button>' +\n    '</span>' +",
     "aria-label=\"Remove club\" title=\"Remove club\">' + xIc + '<span>Remove club</span></button>' +\n    '</span>' +\n    '</span>' +",
     'club tile: Remove written out, menu closed'),
    ("  list.querySelectorAll('.club-down').forEach(b => b.onclick = () => move(b, false));",
     "  list.querySelectorAll('.club-down').forEach(b => b.onclick = () => move(b, false));\n"
     "  try { bgClubMoreWire(list); } catch (e) {}   // v2263 (Tyler #12): the one \"more\" button per club",
     'wireClubRows: wire the more menu'),
    ("(function wireClubsPanel() {", JS + "(function wireClubsPanel() {", 'more-menu functions'),
]

if __name__ == '__main__':
    run(EDITS)
