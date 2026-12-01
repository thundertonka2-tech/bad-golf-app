#!/usr/bin/env python3
"""v2129 (Tyler, 12/1, Tee Times week screenshot: "can we do tiles here as well and that should cover it all for now").

Tee Times > week view: each day is a tile like the round tiles -- date block (DEC / 1; solid brand on
today), weekday 15 / 700 with "Dec 1 · 2 tee times" / "No tee times" / "Today" under it, pill "+ Add" on
the right; tee times sit inside their day's tile; an empty day is one compact tile (no separate
"No tee times" row); today's tile outlined; past days dimmed.

Run:  python3 scripts/patch_v2129_tee_times_week_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2128', 'v2026.11.2129'

CSS = r"""
  /* v2129: Tee Times week view, one tile per day */
  #panel-times .times-wk-day.bg-tw{background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:16px;padding:12px;margin:0 0 10px;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  #panel-times .times-wk-day.bg-tw.is-today{border-color:var(--bg-brand);box-shadow:0 0 0 1px var(--bg-brand)}
  #panel-times .bg-tw .times-wk-dh{display:flex;align-items:center;justify-content:flex-start;gap:12px;margin:0;padding:0;border-bottom:0 !important;color:var(--bg-text);font-weight:400}
  #panel-times .bg-tw.is-past{opacity:.6}
  #panel-times .bg-tw.is-past .times-wk-dh{opacity:1}
  .bg-tw-date{flex:none;width:46px;padding:6px 0;border-radius:12px;background:var(--bg-brand-tint);color:var(--bg-brand);display:flex;flex-direction:column;align-items:center;line-height:1.08}
  .bg-tw-mon{font-size:11px;font-weight:700;letter-spacing:.06em}
  .bg-tw-dnum{font-size:21px;font-weight:800;color:var(--bg-text)}
  .bg-tw.is-today .bg-tw-date{background:var(--bg-brand);color:#fff}
  .bg-tw.is-today .bg-tw-dnum{color:#fff}
  .bg-tw-wd{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .bg-tw-wdn{font-size:15px;font-weight:700;color:var(--bg-text)}
  .bg-tw-sub{font-size:13px;color:var(--bg-text-muted)}
  .bg-tw-sub b{color:var(--bg-brand);font-weight:700}
  #panel-times .bg-tw .bg-btn.times-wk-add{flex:none;margin-left:auto;height:36px;min-height:36px;padding:0 14px !important;border-radius:18px !important;font-size:13px !important;font-weight:700 !important}
  #panel-times .bg-tw .times-row{margin:10px 0 0 !important}
  #panel-times .bg-tw .times-row-course,#panel-times .bg-tw .times-row-time{font-size:15px !important}
  #panel-times .bg-tw .times-row-course{font-weight:700 !important}
  #panel-times .bg-tw .times-row-sub,#panel-times .bg-tw .times-row-slots{font-size:13px !important}
  @media (max-width: 374px){ .bg-tw-md{display:none} #panel-times .bg-tw .times-wk-dh{gap:10px} .bg-tw-date{width:42px} }"""

OLD_HEAD = """    html+='<div class="times-wk-day'+(isPastDay?' is-past':'')+'"><div class="times-wk-dh'+(isToday?' today':'')+'">'+
      '<span>'+d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})+'</span>'+"""
NEW_HEAD = """    /* v2129 (Tyler, 12/1): the day as a tile -- date block, weekday, "Dec 1 · 2 tee times" / "No tee times". */
    var _twMd=d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
    var _twSub=(isToday?'<b>Today</b> · ':'')+'<span class="bg-tw-md">'+_twMd+' · </span>'+(dl.length?(dl.length+(dl.length===1?' tee time':' tee times')):'No tee times');
    html+='<div class="times-wk-day bg-tw'+(isPastDay?' is-past':'')+(isToday?' is-today':'')+'"><div class="times-wk-dh'+(isToday?' today':'')+'">'+
      '<span class="bg-tw-date" aria-hidden="true"><span class="bg-tw-mon">'+d.toLocaleDateString(undefined,{month:'short'}).toUpperCase()+'</span><span class="bg-tw-dnum">'+d.getDate()+'</span></span>'+
      '<span class="bg-tw-wd"><span class="bg-tw-wdn">'+d.toLocaleDateString(undefined,{weekday:'long'})+'</span><span class="bg-tw-sub">'+_twSub+'</span></span>'+"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }', '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        (OLD_HEAD, NEW_HEAD, 'head'),
        ("    } else { html+='<div class=\"times-wk-empty\">No tee times</div>'; }",
         "    }   // v2129: an empty day says so on its tile -- no separate \"No tee times\" row", 'empty'),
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
