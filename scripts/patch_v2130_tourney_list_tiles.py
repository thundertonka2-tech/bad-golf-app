#!/usr/bin/env python3
"""v2130 (Tyler, 12/1, Tournaments tab screenshot: "we need the tiles for the games on the tourney tab as well").

The collapsed tournament rows (Completed list, and any event folded shut) become tiles like the round
tiles: a date block with the event's first play day (green, like the TOURNEY tag), the name 15 / 700
(two lines before it shortens), the status pill + "1 day · results & details" under it, chevron right.
An event's own picture shows as a small round thumb before the name; the default BG logo is left off.
Tap behaviour is unchanged (same button, same class, same data-id).

Run:  python3 scripts/patch_v2130_tourney_list_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2129', 'v2026.11.2130'

CSS = r"""
  /* v2130: Tournaments tab - collapsed event rows as tiles */
  html .bg-btn.t2-collapsed-row.bg-t2t,html[data-btnsys="on"] .bg-btn.t2-collapsed-row.bg-t2t{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;justify-content:flex-start;background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;border-radius:16px !important;padding:10px 12px !important;margin:0 0 10px !important;box-shadow:0 1px 2px rgba(15,27,45,.06) !important;color:var(--bg-text) !important;min-height:0}
  .bg-t2t .bg-rt-date{background:#cdeedb;color:#166534}
  :root[data-theme="dark"] .bg-t2t .bg-rt-date{background:#1b4a2f;color:#86efac}
  .bg-t2t .t2-crow-ttl{font-size:15px !important;font-weight:700 !important;color:var(--bg-text);white-space:normal !important;overflow:hidden;overflow-wrap:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.25}
  .bg-t2t .t2-crow-meta{font-size:13px !important;white-space:normal !important;overflow:visible !important}
  .bg-t2t .t2-crow-sub{margin-top:4px;flex-wrap:wrap;row-gap:3px}
  .bg-t2t .bg-t2t-thumb{display:inline-block;width:22px;height:22px;border-radius:50%;background-size:cover;background-position:center;vertical-align:-5px;margin-right:6px}
  .bg-t2t .t2-crow-caret{font-size:16px}"""

OLD = """      return '<button class="bg-btn bg-btn--full full t2-collapsed-row" data-id="' + t.id + '">' +
          '<span class="t2-crow-img" style="background-image:url(\\'' + _cs + '\\')"></span>' +
          '<span class="t2-crow-txt">' +
            '<span class="t2-crow-ttl">' + t2esc(t.name) + '</span>' +"""
NEW = """      /* v2130 (Tyler, 12/1): the event as a tile -- date block with its first play day (green, like the
         TOURNEY tag); its own picture (not the default logo) as a small thumb before the name. */
      let _t2d = '';
      try { const _pd = ((typeof _daysByT !== 'undefined' && _daysByT[t.id]) || []).map(r => r && r.play_date).filter(Boolean).sort(); _t2d = _pd[0] || String(t.created_at || '').slice(0, 10); } catch (e) { _t2d = ''; }
      let _t2db = '<span class="t2-crow-img" style="background-image:url(\\'' + _cs + '\\')"></span>';
      try {
        if (/^\\d{4}-\\d{2}-\\d{2}$/.test(_t2d)) {
          const _p = _t2d.split('-').map(Number); const _dt = new Date(_p[0], _p[1] - 1, _p[2]);
          _t2db = '<span class="bg-rt-date" aria-hidden="true"><span class="bg-rt-mon">' + t2esc(_dt.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()) + '</span><span class="bg-rt-day">' + _dt.getDate() + '</span></span>';
        }
      } catch (e) {}
      return '<button class="bg-btn bg-btn--full full t2-collapsed-row bg-t2t" data-id="' + t.id + '">' +
          _t2db +
          '<span class="t2-crow-txt">' +
            '<span class="t2-crow-ttl">' + (_ci ? '<span class="bg-t2t-thumb" style="background-image:url(\\'' + _ci + '\\')"></span>' : '') + t2esc(t.name) + '</span>' +"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }', '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        (OLD, NEW, 'row'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
