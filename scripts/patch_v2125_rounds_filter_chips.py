#!/usr/bin/env python3
"""v2125 (Tyler, 12/1: "my screen does not look like your mock up. It's missing the all, live and
upcoming tabs on the home screen and rounds tab").

The picked mock (canvas Final - A + live card) had a header "Your rounds  ·  N rounds" and filter
chips All / Live / Upcoming / Complete. v2123 shipped the tiles without them. This adds:
  * Home > Your rounds: title + "N rounds" count on one line, the four chips under it (the old help
    line goes, as in the mock); the chips filter the tiles, Show all counts what the filter keeps.
  * Rounds tab: the same four chips (+ count) at the top of the tab. Live = live / unfinished rounds;
    Upcoming = Open + Scheduled rounds cards and any not-yet-started round; Complete = the completed
    sections (regular, tournament, league) + Enter a Past Round. All = the tab as before.
  * A short line when a filter has nothing ("No live rounds right now.").

Run:  python3 scripts/patch_v2125_rounds_filter_chips.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2124', 'v2026.11.2125'

CHIPS = ('<button class="bg-btn bg-rt-chip" type="button" data-rf="all" aria-pressed="true">All</button>'
         '<button class="bg-btn bg-rt-chip" type="button" data-rf="live" aria-pressed="false">Live</button>'
         '<button class="bg-btn bg-rt-chip" type="button" data-rf="upcoming" aria-pressed="false">Upcoming</button>'
         '<button class="bg-btn bg-rt-chip" type="button" data-rf="complete" aria-pressed="false">Complete</button>')

CSS = r"""
  /* v2125: All / Live / Upcoming / Complete chips (Home > Your rounds, Rounds tab) */
  .bg-rt-fhd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 10px}
  .bg-rt-fhd h2{margin:0}
  .bg-rt-fcnt{font-size:13px;color:var(--bg-text-muted);white-space:nowrap}
  .bg-rt-chips{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
  .bg-rt-chips .bg-btn.bg-rt-chip{height:36px;min-height:36px;width:auto;flex:none;padding:0 14px !important;border-radius:18px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;color:var(--bg-text) !important;font-size:13px !important;font-weight:600 !important;box-shadow:none !important}
  .bg-rt-chips .bg-btn.bg-rt-chip.is-on{background:var(--bg-brand) !important;border-color:var(--bg-brand) !important;color:#fff !important}
  .bg-rt-chips .bg-rt-fcnt{margin-left:auto}
  .bg-rt-fempty{font-size:13px;color:var(--bg-text-muted);text-align:center;padding:14px 0}
  #rounds-filter-bar{margin:4px 0 12px}
  #panel-rounds[data-rf="live"] .bg-rf-up,#panel-rounds[data-rf="live"] .bg-rf-done,#panel-rounds[data-rf="complete"] .bg-rf-up,#panel-rounds[data-rf="upcoming"] .bg-rf-done{display:none !important}
  /* v2125 (Tyler, 12/1: "make sure everything on the home page uses the same CSS ... Some is bold some is
     not. Just be more consistent."). One type scale on Home: card title 20 / 800, section + tile title
     15 / 700, secondary 13 / 400, small labels 12. */
  #panel-home .card h2{font-size:20px !important;font-weight:800 !important;line-height:1.2;letter-spacing:-.01em}
  #panel-home .card > h2{margin:0 0 10px}
  #panel-home .card .help-text,#panel-home .card > p{font-size:13px !important;line-height:1.45;font-weight:400 !important}
  #panel-home .bg-rt-sub,#panel-home .bg-rt-pn{font-size:13px}
  #panel-home .bg-fb-ttl,#panel-home .bg-fh-ttl0{font-size:15px;font-weight:700}
  #home-board .bg-fb-body > div:first-child > span:first-child{font-size:14px !important;font-weight:700 !important}
  #home-board .bd-txt{font-size:14px !important;line-height:1.45}
  #home-board .bg-fb-body [style*="border-left"] .bd-txt{font-size:13px !important}
  #home-board .bg-fb-body [style*="border-left"] span[style*="font-weight:600"]{font-size:13px !important;font-weight:700 !important}
  #home-board .bd-reply,#home-board .bd-edit,#home-board .bd-del{font-size:13px !important;font-weight:600 !important}
  #home-board .bg-fb-body .small-text{font-size:12px !important}
  .bg-rl > .bg-btn.bg-btn{font-size:15px !important;font-weight:800 !important}
  #home-highlights .hl-cmt-list > div{font-size:13px !important;line-height:1.45}
  #home-highlights .hl-cmt-input{font-size:16px !important;height:40px;box-sizing:border-box;border-radius:20px !important;padding:0 14px !important}
  #home-highlights .hl-cmt-send{height:40px;border-radius:20px}
  @media (max-width: 374px){ #panel-home .card h2{font-size:19px !important} }
  @media (max-width: 374px){ .bg-rt-chips{gap:4px} .bg-rt-chips .bg-btn.bg-rt-chip{padding:0 8px !important;font-size:12px !important;min-width:0 !important;letter-spacing:0 !important} }"""

HELPER = r"""/* v2125: the Rounds tab chips -- panel state, chip look, count and the "nothing here" line. */
function bgRoundsFilterPaint(counts) {
  try {
    const rf = state._roundsFilter || 'all';
    const panel = document.getElementById('panel-rounds'); if (panel) panel.setAttribute('data-rf', rf);
    const bar = document.getElementById('rounds-filter-bar');
    if (bar) bar.querySelectorAll('.bg-rt-chip').forEach(b => {
      const on = b.dataset.rf === rf; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.onclick = () => { state._roundsFilter = b.dataset.rf; try { if (typeof window._bgApplyRoundsFilter === 'function') window._bgApplyRoundsFilter(); else bgRoundsFilterPaint(counts); } catch (e) {} };
    });
    let total = 0;
    ['rounds-list', 'rounds-tourney-list', 'rounds-league-list'].forEach(id => { const h = document.getElementById(id); if (h) total += h.querySelectorAll('.rounds-row').length; });
    const cnt = document.getElementById('rounds-filter-count'); if (cnt) cnt.textContent = total ? total + ' round' + (total === 1 ? '' : 's') : '';
    const em = document.getElementById('rounds-filter-empty');
    if (em) {
      const got = counts ? (counts.main.m + counts.tourney.m + counts.league.m) : 1;
      const none = rf !== 'all' && !got;
      let msg = '';
      if (none) {
        if (rf === 'live') msg = 'No live rounds right now.';
        else if (rf === 'complete') msg = 'No completed rounds yet.';
        else { const tl = document.getElementById('tourney-list'); msg = (tl && tl.children.length) ? 'Your scheduled rounds are above.' : 'No upcoming rounds.'; }
      }
      em.textContent = msg; em.style.display = none ? '' : 'none';
    }
  } catch (e) {}
}
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }',
         '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        ('function tourneyTrophy(is) {', HELPER + 'function tourneyTrophy(is) {', 'helper'),
        # ---- Home markup
        ('        <h2 style="margin:0 0 8px">Your rounds</h2>\n        <p class="help-text" style="margin:0 0 6px">Upcoming, live &amp; completed rounds — tap to jump in or view the recap.</p>\n        <div id="home-invites-list"></div>',
         '        <div class="bg-rt-fhd"><h2>Your rounds</h2><span class="bg-rt-fcnt" id="home-rounds-count"></span></div>\n'
         '        <div class="bg-rt-chips" id="home-rounds-filter" role="group" aria-label="Show rounds">' + CHIPS + '</div>\n'
         '        <div class="bg-rt-fempty" id="home-rounds-empty" style="display:none"></div>\n'
         '        <div id="home-invites-list"></div>', 'home markup'),
        # ---- Rounds tab markup
        ('<div class="panel" id="panel-rounds">',
         '<div class="panel" id="panel-rounds" data-rf="all">\n      <div id="rounds-filter-bar"><div class="bg-rt-chips" role="group" aria-label="Show rounds">' + CHIPS + '<span class="bg-rt-fcnt" id="rounds-filter-count"></span></div></div>', 'rounds bar'),
        ('<div class="card" id="open-rounds-card" style="display:none">', '<div class="card bg-rf-up" id="open-rounds-card" style="display:none">', 'open up'),
        ('<div class="card" id="scheduled-rounds-card">', '<div class="card bg-rf-up" id="scheduled-rounds-card">', 'sched up'),
        ('<button id="btn-rounds-past" class="bg-btn bg-btn--primary bg-btn--full full"', '<button id="btn-rounds-past" class="bg-btn bg-btn--primary bg-btn--full full bg-rf-done"', 'past done'),
        ('      <div style="margin:22px 0 10px;border-top:2px solid var(--border);padding-top:16px">\n        <h2 style="margin:0">Completed rounds</h2>',
         '      <div class="bg-rf-done" style="margin:22px 0 10px;border-top:2px solid var(--border);padding-top:16px">\n        <h2 style="margin:0">Completed rounds</h2>', 'completed hd'),
        ('<input type="text" id="rounds-search" placeholder="Search course, player or date…" style="width:100%;margin-bottom:10px">',
         '<input type="text" id="rounds-search" class="bg-rf-done" placeholder="Search course, player or date…" style="width:100%;margin-bottom:10px">\n        <div class="bg-rt-fempty" id="rounds-filter-empty" style="display:none"></div>', 'search'),
        ('      <div style="margin:22px 0 10px;border-top:2px solid var(--border);padding-top:16px">\n        <h2 style="margin:0">Tournaments</h2>',
         '      <div class="bg-rf-up" style="margin:22px 0 10px;border-top:2px solid var(--border);padding-top:16px">\n        <h2 style="margin:0">Tournaments</h2>', 'tourney hd'),
        ('<div class="card" id="rounds-tourney-setup-card">', '<div class="card bg-rf-up" id="rounds-tourney-setup-card">', 'tourney setup'),
        # ---- Home: tag each tile with its status, filter in the cap
        ("        const _type = r.isTourney ? 't' : (r.isLeague ? 'l' : '');\n",
         "        const _type = r.isTourney ? 't' : (r.isLeague ? 'l' : '');\n        const _st = _liveRow ? 'live' : (r.kind === 'completed' ? 'complete' : 'upcoming');   // v2125: filter chips\n", 'home st'),
        ("        const rowEls = Array.from(list.children);\n        const shown = state._homeRoundsExpanded ? rowEls : rowEls.slice(0, ROUNDS_PREVIEW_HOME);",
         "        /* v2125: All / Live / Upcoming / Complete. A row with no status (old markup) only shows under All. */\n"
         "        const _hrf = state._homeRoundsFilter || 'all';\n"
         "        const _allEls = Array.from(list.children);\n"
         "        const rowEls = _allEls.filter(r => _hrf === 'all' || r.dataset.st === _hrf);\n"
         "        _allEls.forEach(r => { if (rowEls.indexOf(r) < 0) r.style.display = 'none'; });\n"
         "        const _ub = (_hrf === 'all') ? _unbuilt : (_hrf === 'complete' ? Math.max(0, (state._homeRoundsHistTotal || 0) - rowEls.length) : 0);\n"
         "        const shown = state._homeRoundsExpanded ? rowEls : rowEls.slice(0, ROUNDS_PREVIEW_HOME);", 'home filter'),
        ("          if (rowEls.length > ROUNDS_PREVIEW_HOME || _unbuilt > 0) {\n            moreBtn.style.display = '';\n            moreBtn.textContent = state._homeRoundsExpanded ? 'Show fewer' : ('Show all ' + (rowEls.length + _unbuilt) + ' rounds');",
         "          if (rowEls.length > ROUNDS_PREVIEW_HOME || _ub > 0) {\n            moreBtn.style.display = '';\n            moreBtn.textContent = state._homeRoundsExpanded ? 'Show fewer' : ('Show all ' + (rowEls.length + _ub) + ' rounds');", 'home more'),
        # ---- Rounds tab: status on each row, filter in applyRoundsFilter
        ("    _place(row, unfinished ? 'live' :",
         "    row.dataset.st = isScheduled ? 'upcoming' : (unfinished ? 'live' : 'complete');   // v2125: filter chips\n    _place(row, unfinished ? 'live' :", 'recent st'),
        ("    _place(row, (s.t2Id ||", "    row.dataset.st = 'complete';   // v2125\n    _place(row, (s.t2Id ||", 'past st'),
        ("      const matched = rows.filter(r => q === '' || r.textContent.toLowerCase().includes(q));\n      const collapsed = (q === '' && !expandedFor(k));",
         "      const _bgRf = (T.list === 'rounds-list') ? (state._roundsFilter || 'all') : 'all';   // v2125: chips belong to the Rounds tab only\n"
         "      const matched = rows.filter(r => (q === '' || r.textContent.toLowerCase().includes(q)) && (_bgRf === 'all' || r.dataset.st === _bgRf));\n"
         "      const collapsed = (q === '' && !expandedFor(k));", 'rounds filter'),
        ("    paintMore(moreBtn, counts.main, !!state._roundsExpanded);",
         "    paintMore(moreBtn, counts.main, !!state._roundsExpanded);\n    if (T.list === 'rounds-list') { try { window._bgApplyRoundsFilter = applyRoundsFilter; bgRoundsFilterPaint(counts); } catch (e) {} }   // v2125", 'rounds paint'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    # both Home builders (live card + tile) carry the status
    old = "cls: 'home-invite-row', attrs: ' data-i=\"' + i + '\"', tapCls: 'home-row-tap'"
    assert src.count(old) == 2, (path, 'home attrs')
    src = src.replace(old, "cls: 'home-invite-row', attrs: ' data-i=\"' + i + '\" data-st=\"' + _st + '\"', tapCls: 'home-row-tap'")
    # chips + count + empty line, painted every time the cap runs (end of applyHomeRoundsCap)
    old = "            moreBtn.style.display = 'none';\n          }\n        }\n      };"
    assert src.count(old) == 1, (path, 'home cap end')
    src = src.replace(old, old[:-len("      };")] + r"""        try {   // v2125
          const _fb = document.getElementById('home-rounds-filter');
          if (_fb) _fb.querySelectorAll('.bg-rt-chip').forEach(b => {
            const on = b.dataset.rf === _hrf; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.onclick = () => { state._homeRoundsFilter = b.dataset.rf; applyHomeRoundsCap(); };
          });
          const _tot = _allEls.length + _unbuilt;
          const _cn = document.getElementById('home-rounds-count'); if (_cn) _cn.textContent = _tot ? _tot + ' round' + (_tot === 1 ? '' : 's') : '';
          const _em = document.getElementById('home-rounds-empty');
          if (_em) { const none = _hrf !== 'all' && !rowEls.length && !_ub; _em.textContent = none ? ({ live: 'No live rounds right now.', upcoming: 'No upcoming rounds.', complete: 'No completed rounds yet.' }[_hrf] || '') : ''; _em.style.display = none ? '' : 'none'; }
        } catch (e) {}
      };""")
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
