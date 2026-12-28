#!/usr/bin/env python3
# v2446 look 05 (Tyler 12/28) -- League > Configure carts gets the tile look and player bubbles (it was plain names under a line).
#   * every group (field week) / every fixture (team week) is a tile, same border / corners / rows as the tournament carts tiles
#   * every player is a bubble + name (+ handicap, + team); players in a cart read A to Z
#   * the scorekeeper's row also says "Scorekeeper" under the name (a word, not the red dot alone)
#   * a fixture's two sides each stay in one piece (picture + name), so a long name no longer leaves its picture behind
# Looks only: the scorekeeper dot (20 px dot, 44 px tap area), tee times, moving a player and what is saved are untouched.
#   python3 scripts/patch_v2446_look_05_league_carts_tiles.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
CSS_ANCHOR = '.bg-shx-ttl { padding-right: 48px !important; }\n'
CSS = ('/* v2446 (Tyler 12/28): League > Configure carts -- tiles + player bubbles (values copied from the tournament carts tiles, .t2c-grp / .t2c-gh / .t2c-row / .t2c-pn) */\n'
 '#lg-carts-modal .lgc-grp{border:1px solid var(--border);border-radius:14px;padding:10px 12px 6px;margin-top:10px;background:var(--bg-surface)}\n'
 '#lg-carts-modal .lgc-gh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding-bottom:6px;border-bottom:1px solid var(--border)}\n'
 '#lg-carts-modal .lgc-gt{flex:1 1 150px;min-width:0;font-weight:800;font-size:16px}\n'
 '#lg-carts-modal .lgc-side{display:inline-block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom} #lg-carts-modal .lgc-side .bg-nmw{overflow-wrap:normal}\n'
 '#lg-carts-modal .lgc-row{display:flex;align-items:center;gap:10px;min-height:52px;box-sizing:border-box;padding:6px 2px;border-top:1px solid var(--border)}\n'
 '#lg-carts-modal .lgc-gh + .lgc-row{border-top:0}\n'
 '#lg-carts-modal .lgc-pn{flex:1;min-width:0}\n'
 '#lg-carts-modal .lgc-n{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
 '#lg-carts-modal .lgc-k{display:block;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--bg-success);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
 '#lg-carts-modal .lgc-tm{display:block;font-size:12px;color:var(--text-muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
 '#lg-carts-modal .lgc-row .lg-cart-move{max-width:38% !important}\n'
 '@media (max-width:360px){#lg-carts-modal .lgc-row{flex-wrap:wrap} #lg-carts-modal .lgc-row .lg-cart-move{flex:0 0 calc(100% - 70px);width:calc(100% - 70px) !important;box-sizing:border-box;max-width:none !important;margin:0 0 4px 70px}}\n')   # a narrow phone: the picker goes under the name, so neither is cut
DOT_RO = """(on ? '<span style="flex:0 0 auto;width:16px;height:16px;border-radius:50%;background:#e5352b"></span>' : '<span style="flex:0 0 auto;width:16px"></span>')) +"""
EDITS = [
 # A to Z helper, beside the roster lookup inside the carts sheet
 ("""      const hcpNum = (mid) => { const v = hcpOf[mid]; return (v == null || v === '') ? 99 : Number(v); };""",
  """      const hcpNum = (mid) => { const v = hcpOf[mid]; return (v == null || v === '') ? 99 : Number(v); };
      /* v2446 (Tyler 12/28): tile look + player bubbles; the players of a cart read A to Z (what is saved keeps its order) */
      const _lgcAz = (mids) => { try { return (mids || []).slice().sort(function (a, b) { return String((byId[a] || {}).display_name || '').localeCompare(String((byId[b] || {}).display_name || ''), undefined, { sensitivity: 'base', numeric: true }); }); } catch (e) { return mids || []; } };""",
  'A to Z helper'),
 # ---- field week: a group tile ----
 ("""        h += '<div style="padding:8px 0;border-top:1px solid var(--border)">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">' +
            '<div style="flex:1;min-width:0;font-weight:600">Group ' + lgEsc(g.g) + (st ?""",
  """        h += '<div class="lgc-grp">' +
          '<div class="lgc-gh">' +
            '<div class="lgc-gt">Group ' + lgEsc(g.g) + (st ?""", 'group tile head'),
 ("""          (g.mids.length ? g.mids.map(function (mid) {""",
  """          (g.mids.length ? _lgcAz(g.mids).map(function (mid) {""", 'group players A to Z'),
 ("""            return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0 7px 2px">' +
              (amCommish ? dot(on, 'data-kind="group" """,
  """            return '<div class="lgc-row">' +
              (amCommish ? dot(on, 'data-kind="group" """, 'group player row'),
 ("""              '<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + fn(full) + hcpTxt(hcpOf[mid]) + '</div></div>' +
              moveSel + '</div>';""",
  """              (m ? t2Av(m) : '') + '<div class="lgc-pn"><div class="lgc-n">' + fn(full) + hcpTxt(hcpOf[mid]) + '</div>' + (on ? '<span class="lgc-k">Scorekeeper</span>' : '') + '</div>' +
              moveSel + '</div>';""", 'group player bubble + name'),
 # ---- team week: a fixture tile ----
 ("""        const mem = membersOf(mu);""",
  """        const mem = _t2Az(membersOf(mu));   // v2446: A to Z""", 'fixture players A to Z'),
 ("""        h += '<div style="padding:8px 0;border-top:1px solid var(--border)">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">' +
            '<div style="flex:1;min-width:0;font-weight:600">' + lgNm(entName(mu, mu.a_entrant_id)) + ' <span class="help-text" style="font-size:12px">v</span> ' + lgNm(entName(mu, mu.b_entrant_id)) + (st ?""",
  """        h += '<div class="lgc-grp">' +
          '<div class="lgc-gh">' +
            '<div class="lgc-gt"><span class="lgc-side">' + lgNm(entName(mu, mu.a_entrant_id)) + '</span> <span class="help-text" style="font-size:12px">v</span> <span class="lgc-side">' + lgNm(entName(mu, mu.b_entrant_id)) + '</span>' + (st ?""", 'fixture tile head'),
 ("""            return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0 7px 2px">' +
              (amCommish ? dot(on, 'data-kind="fixture" """,
  """            return '<div class="lgc-row">' +
              (amCommish ? dot(on, 'data-kind="fixture" """, 'fixture player row'),
 ("""              '<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + fn(m.display_name) + hcpTxt(hcpOf[m.id]) + '</div>' +
              (side ? '<div style="font-size:11px;color:var(--text-muted);margin-top:1px">' + lgEsc(side) + '</div>' : '') + '</div></div>';""",
  """              t2Av(m) + '<div class="lgc-pn"><div class="lgc-n">' + fn(m.display_name) + hcpTxt(hcpOf[m.id]) + '</div>' + (on ? '<span class="lgc-k">Scorekeeper</span>' : '') +
              (side ? '<span class="lgc-tm" data-noi18n>' + lgEsc(side) + '</span>' : '') + '</div></div>';""", 'fixture player bubble + name'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read(); done = 0
    if CSS in src: done += 1
    else:
        assert src.count(CSS_ANCHOR) == 1, 'style anchor: expected exactly 1 in %s, found %d' % (path, src.count(CSS_ANCHOR))
        src = src.replace(CSS_ANCHOR, CSS_ANCHOR + CSS)
    for old, new, name in EDITS:
        if new in src: done += 1; continue
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    if done == len(EDITS) + 1: print('already applied: ' + path); continue
    open(path, 'w', encoding='utf-8').write(src); print('patched: ' + path)
sys.exit(0)
