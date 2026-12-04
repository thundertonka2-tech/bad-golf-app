import sys
P = []
def add(old, new, name): P.append((old, new, name))
add("""const BG_BUILD = 'v2026.11.2211';""", """const BG_BUILD = 'v2026.11.2212';""", 'build')
add("""<!--BGVER=v2026.11.2211-->""", """<!--BGVER=v2026.11.2212-->""", 'bgver')
add("""  @media (max-width: 374px){ .bg-rt-chips{gap:4px} .bg-rt-chips .bg-btn.bg-rt-chip{padding:0 8px !important;font-size:12px !important;min-width:0 !important;letter-spacing:0 !important} }""",
"""  @media (max-width: 374px){ .bg-rt-chips{gap:4px} .bg-rt-chips .bg-btn.bg-rt-chip{padding:0 8px !important;font-size:12px !important;min-width:0 !important;letter-spacing:0 !important} }
  /* v2212 (Tyler 12/4: "the All, Live ... buttons are not centering right in mobile and the All button gets scrunched"):
     the four chips fill the row edge to edge, words centred, All never narrower than a real button. */
  .bg-rt-chips{flex-wrap:nowrap}
  .bg-rt-chips .bg-btn.bg-rt-chip{flex:1 1 auto;min-width:54px !important;justify-content:center;text-align:center;white-space:nowrap;padding:0 10px !important}
  .bg-rt-chips .bg-btn.bg-rt-chip[data-rf="all"]{flex-grow:1.4}
  @media (max-width: 400px){ .bg-rt-chips{gap:6px} .bg-rt-chips .bg-btn.bg-rt-chip{padding:0 6px !important;font-size:12.5px !important;letter-spacing:-.01em} }""", 'chips')
add("""  .modal-overlay, .modal, .bdg-ov, .bdg-sheet, .bg-sheet, .sheet { overflow-x: hidden; overscroll-behavior-x: none; }""",
"""  .modal-overlay, .modal, .bdg-ov, .bdg-sheet, .bg-sheet, .sheet { overflow-x: hidden; overscroll-behavior-x: none; }
  /* v2212 (Tyler 12/4, Course requests: "another screen that is not locked and moves around when I click it"): the
     admin pages built as inline full-screen overlays (Course requests and ~30 more) missed v2185's lock. Any fixed
     overlay hung off <body> now refuses to slide sideways, and long text inside wraps instead of widening the page. */
  body > div[style*="position:fixed"][style*="overflow-y:auto"], body > div[style*="position: fixed"][style*="overflow-y: auto"], body > div[id$="-ov"] { overflow-x: hidden !important; overscroll-behavior-x: none; }
  #cr-queue-ov, #cr-queue-ov * { min-width: 0; }
  #cr-queue-ov { overflow-wrap: anywhere; }""", 'lock')
add("""  ov.style.cssText = 'position:fixed;inset:0;z-index:100010;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch';
  ov.innerHTML = '<div style="padding:calc(14px + env(safe-area-inset-top,0px)) 14px 40px;max-width:720px;margin:0 auto">'""",
"""  ov.style.cssText = 'position:fixed;inset:0;z-index:100010;background:var(--bg);overflow-y:auto;overflow-x:hidden;overscroll-behavior:none;-webkit-overflow-scrolling:touch';   // v2212: locked sideways
  ov.innerHTML = '<div style="padding:calc(14px + env(safe-area-inset-top,0px)) 14px 40px;max-width:720px;margin:0 auto;box-sizing:border-box;width:100%;overflow-x:hidden">'""", 'cr ov')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old); assert c == 1, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
