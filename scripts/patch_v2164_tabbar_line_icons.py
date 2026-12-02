import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    E = []
    # 1) sprite: outline icon set for the bar
    old = """  <symbol id="bn-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></symbol>"""
    new = old + """
  <!-- v2164 (Tyler: option A): one outline icon set for the tab bar, all drawn at the same weight -->
  <symbol id="bn2-home" viewBox="0 0 24 24"><path d="M5 12H3l9-9 9 9h-2"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M9.5 21v-5.5a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V21"/></symbol>
  <symbol id="bn2-cal" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M16 3v4M8 3v4M4 11h16"/><rect x="8" y="15" width="2.5" height="2.5" rx=".5"/></symbol>
  <symbol id="bn2-crew" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></symbol>
  <symbol id="bn2-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></symbol>
  <symbol id="bn2-score" viewBox="0 0 24 24"><path d="M4 20h4L18.5 9.5a2.83 2.83 0 0 0-4-4L4 16v4"/><path d="M13.5 6.5l4 4"/></symbol>
  <symbol id="bn2-flag" viewBox="0 0 24 24"><path d="M12 18V3l7 4-7 4"/><path d="M9 17.67C8.38 18.03 8 18.5 8 19c0 1.1 1.8 2 4 2s4-.9 4-2c0-.5-.38-.97-1-1.33"/></symbol>"""
    E.append((old, new, 'sprite'))
    # 2) item builder: outline icon in a pill, no emoji
    old = """'<span class="bem" aria-hidden="true">' + _BEMO[tab] + '</span>' : '<svg><use href="#bn-' + icon + '"/></svg>') + lbl + '</button>';"""
    new = """'<span class="bn2-ic" aria-hidden="true"><svg><use href="#bn2-' + (tab === 'score' ? 'score' : (tab === 'rounds' ? 'cal' : tab)) + '"/></svg></span>' : '<span class="bn2-ic" aria-hidden="true"><svg><use href="#bn2-' + icon + '"/></svg></span>') + '<span class="bn2-lbl">' + lbl + '</span></button>';   // v2164: outline icons + active pill (option A)"""
    E.append((old, new, 'item'))
    old = """'" onclick="bnavOpenMore()"><svg><use href="#bn-more"/></svg>More</button>';"""
    new = """'" onclick="bnavOpenMore()"><span class="bn2-ic" aria-hidden="true"><svg><use href="#bn2-more"/></svg></span><span class="bn2-lbl">More</span></button>';"""
    E.append((old, new, 'more'))
    # 3) centre: golf flag in the blue circle, word underneath
    old = """' onclick="bnavCenter()"><span class="circle">' + (live ? 'Round' : 'Play') + '</span></button>';"""
    new = """' onclick="bnavCenter()"><span class="circle bn2-circle"><svg aria-hidden="true"><use href="#bn2-flag"/></svg></span><span class="lbl bn2-clbl">' + (live ? 'Round' : 'Play') + '</span></button>';   // v2164"""
    E.append((old, new, 'center'))
    # 4) CSS
    old = """  .bottom-nav .bnav-logo.active .lbl { color: var(--bg-brand-dark, var(--bg-brand)); }"""
    new = old + """
  /* v2164 (Tyler, option A of three): thin outline icons, the open tab gets a soft blue pill behind its icon
     (replaces the 3px top bar), the label goes brand + bold. Play keeps its round blue button, now a golf flag
     with the word under it; its status ring (green / red while live) is unchanged. */
  .bottom-nav .bnav-item .bn2-ic { display: flex; align-items: center; justify-content: center; height: 28px; min-width: 50px; padding: 0 12px; border-radius: 999px; transition: background .15s; }
  .bottom-nav .bnav-item .bn2-ic svg { width: 23px; height: 23px; stroke: var(--bg-text-muted); opacity: 1; fill: none; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  .bottom-nav .bnav-item .bn2-lbl { font-size: 10.5px; font-weight: 500; color: var(--bg-text-muted); }
  .bottom-nav .bnav-item.active::before { display: none; }
  .bottom-nav .bnav-item.active .bn2-ic { background: rgba(24,95,165,.13); background: color-mix(in srgb, var(--bg-brand) 15%, transparent); }
  .bottom-nav .bnav-item.active .bn2-ic svg { stroke: var(--bg-brand); stroke-width: 1.9; }
  .bottom-nav .bnav-item.active .bn2-lbl { color: var(--bg-brand); font-weight: 700; }
  .bottom-nav .bnav-item { padding-top: 6px; gap: 2px; }
  .bottom-nav .bnav-logo { margin-top: -24px; }
  .bottom-nav .bnav-logo .circle.bn2-circle { width: 54px; height: 54px; padding: 0; }
  .bottom-nav .bnav-logo .circle.bn2-circle svg { width: 27px; height: 27px; stroke: #fff; fill: none; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
  .bottom-nav .bnav-logo .lbl.bn2-clbl { font-size: 10.5px; font-weight: 700; margin-top: 2px; }"""
    E.append((old, new, 'css'))
    for o, n, nm in E:
        c = s.count(o); assert c == 1, (path, nm, c); s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2163-->', '<!--BGVER=v2026.11.2164-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2163';", "const BG_BUILD = 'v2026.11.2164';", 1)
    assert 'BGVER=v2026.11.2164' in s and "BG_BUILD = 'v2026.11.2164'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
