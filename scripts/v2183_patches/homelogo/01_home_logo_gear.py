#!/usr/bin/env python3
# v2183 Tyler 12/03 home logo: "lots of white space in the middle that we could use for a bad golf logo and we show the
# profile picture twice".
#   1. The Bad Golf mascot logo (bundled bg_mascot_logo.webp, PNG fallback via <picture>) sits in the empty middle of the
#      HOME card header -- between the handicap index block and the icons -- centred in that free space, never taller than
#      the header (the card stays v2182's height). Decorative (alt="" + aria-hidden). It shrinks with the space and is
#      hidden under 360px so the index + trend pill are never squeezed. Only Home asks for it (opts.homeLogo): the Stats
#      card and the Friends player cards share the builder and stay exactly as v2182.
#   2. The Me bubble (my photo, a second copy of the photo on the left) is gone from the top right.
#   3. The BG logo image icon is gone too; in its place an outline SETTINGS gear (new #bn2-gear sprite symbol, same stroke
#      as the envelope / tab bar). The gear KEEPS the id #bg-me-btn, so the same wiring (bgToggleMeMenu), the same menu
#      (My clubs / My shots / Profile) and the same handlers run. #bg-me-av is gone, so bgPaintMeBtn() returns at its
#      first line and can never paint a photo back in (there is no other writer of that element).
#      Envelope left of the gear on one line, vertically centred, both 44px; the unread badge stays on the envelope.
#   Also copies the asset files into <repo>/ and <repo>/www/ (iOS bundle, works offline).
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 01_home_logo_gear.py <repo_root>
import sys, os, shutil
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), 'assets')   # $A/assets/bg_mascot_logo.{png,webp}

# ---- the assets ----
for nm in ('bg_mascot_logo.png', 'bg_mascot_logo.webp'):
    src = os.path.join(ASSETS, nm)
    if not os.path.exists(src): src = os.path.join('/tmp/logo', nm)
    assert os.path.exists(src), ('missing asset', nm)
    for d in ('', 'www'):
        dst = os.path.join(ROOT, d, nm)
        if os.path.islink(dst): os.remove(dst)
        shutil.copyfile(src, dst)
    print('asset', nm, 'ok')

EDITS = []
# ---- CSS: the v2182 cluster becomes [envelope][gear] on one row; the logo slot ----
EDITS.append(("""  html #home-hcp-card > #home-card-actions { position: absolute; top: 6px; right: 8px; margin: 0; display: grid;
    grid-template-columns: 44px 44px; grid-template-rows: 44px 44px; justify-items: center; align-items: center; }
  html #home-hcp-card #bg-inbox-btn { grid-column: 1; grid-row: 1; }
  html #home-hcp-card #bg-brand-mark { display: block; grid-column: 2; grid-row: 1; width: 28px; height: 28px; border-radius: 8px; margin: 0; }
  html #home-hcp-card #bg-me-btn { grid-column: 2; grid-row: 2; }
  html #home-hcp-card > #home-my-hcp > .bg-hk-head { padding-right: 84px; min-height: 76px; }
""", """  /* v2183 Tyler 12/03 home logo: [envelope] [gear] on ONE row (the BG logo icon and the Me bubble are gone; the gear is
     #bg-me-btn and opens the same Me menu). The 84px reserve and the 76px header height stay exactly as v2182 so the
     card keeps its height; the mascot logo takes the free middle of the header instead. */
  html #home-hcp-card > #home-card-actions { position: absolute; top: 6px; right: 8px; margin: 0; display: grid;
    grid-template-columns: 44px 44px; grid-template-rows: 44px; justify-items: center; align-items: center; }
  html #home-hcp-card #bg-inbox-btn { grid-column: 1; grid-row: 1; }
  html #home-hcp-card #bg-me-btn { grid-column: 2; grid-row: 1; }
  html #home-hcp-card > #home-my-hcp > .bg-hk-head { padding-right: 84px; min-height: 76px; }
  /* v2183 Tyler 12/03 home logo: the mascot logo in the middle of the Home header. The text block takes only what it
     needs (flex 0 1 auto) and the logo slot gets the rest (flex 1 1 0), so the logo can never squeeze or wrap the index,
     the trend pill or the basis line -- it shrinks instead, and under 360px it is hidden. Only Home emits it. */
  .bg-hk-logo { display: none; }
  #home-hcp-card .bg-hk-head > .bg-hk-txt { flex: 0 1 auto; }
  #home-hcp-card .bg-hk-head > .bg-hk-logo { display: flex; flex: 1 1 0; min-width: 0; align-self: stretch; align-items: center; justify-content: center;
    pointer-events: none; -webkit-user-select: none; user-select: none; }
  #home-hcp-card .bg-hk-logo img { display: block; width: auto; height: auto; max-width: 100%; max-height: 76px; -webkit-user-drag: none; }
  /* From 360px up the logo also takes the air around it: 6px from the text instead of the header's 12px gap, and its
     slot runs right up to the envelope's 44px tap box (78px reserve instead of 84 -- the glyph's own inset still leaves
     ~10px of visible air). Measured at 390: 70x44 instead of 58x36. */
  @media (min-width: 360px) {
    #home-hcp-card .bg-hk-head > .bg-hk-logo { margin-left: -6px; }
    html #home-hcp-card > #home-my-hcp > .bg-hk-head { padding-right: 78px; }
  }
  /* Under 360px the slot would be under ~40px wide -- too small to read -- so it is hidden and the header is v2182's. */
  @media (max-width: 359px) {
    #home-hcp-card .bg-hk-head > .bg-hk-logo { display: none; }
    #home-hcp-card .bg-hk-head > .bg-hk-txt { flex: 1 1 auto; }
  }
"""))
EDITS.append(("""  #bg-me-btn[aria-expanded="true"] .bg-me-av { box-shadow: 0 0 0 2px var(--bg-surface, var(--surface)), 0 0 0 4px var(--bg-brand); }
""", """  #bg-me-btn[aria-expanded="true"] .bg-me-av { box-shadow: 0 0 0 2px var(--bg-surface, var(--surface)), 0 0 0 4px var(--bg-brand); }
  /* v2183 Tyler 12/03 home logo: #bg-me-btn is now an outline gear, drawn like the envelope beside it */
  #bg-me-btn { color: var(--bg-text-muted); border-radius: 12px; }
  #bg-me-btn:active, #bg-me-btn[aria-expanded="true"] { background: var(--surface-2); }
  #bg-me-btn svg.bg-hdr-line { width: 25px; height: 25px; display: block; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
"""))
# ---- markup: no BG logo image, gear instead of the Me bubble (same id, same menu) ----
EDITS.append(("""        <img id="bg-brand-mark" src="BadGolfIcon.jpg" alt="" aria-hidden="true">
""", """        <!-- v2183 Tyler 12/03 home logo: the BG logo icon is gone from here; the mascot logo sits in the middle of the header -->
"""))
EDITS.append(("""        <button class="bg-btn" type="button" id="bg-me-btn" aria-label="My clubs, My shots and Profile" aria-haspopup="menu" aria-expanded="false" title="My game"><span id="bg-me-av" class="bg-me-av" aria-hidden="true">?</span></button>
""", """        <!-- v2183 Tyler 12/03 home logo: the Me bubble (my photo again) is now a settings gear -- same id, same Me menu -->
        <button class="bg-btn" type="button" id="bg-me-btn" aria-label="Settings" aria-haspopup="menu" aria-expanded="false" title="Settings"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="bg-hdr-line"><use href="#bn2-gear"/></svg></button>
"""))
# ---- the sprite: an outline gear in the bn2 set ----
EDITS.append(("""  <symbol id="bn2-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></symbol>
""", """  <symbol id="bn2-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></symbol>
  <!-- v2183 Tyler 12/03 home logo: settings gear (Home header, opens the Me menu) -->
  <symbol id="bn2-gear" viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></symbol>
"""))
# ---- the builder: the logo slot, only when Home asks for it ----
EDITS.append(("""        '<div class="small-text bg-hk-basis">' + escapeHtml(calc.basis || '') + '</div>' +
      '</div></div>' +""", """        '<div class="small-text bg-hk-basis">' + escapeHtml(calc.basis || '') + '</div>' +
      '</div>' +
      // v2183 Tyler 12/03 home logo: the mascot logo in the free middle of the HOME header only (Stats / Friends cards
      // do not pass opts.homeLogo and stay as v2182). Bundled file, so it works offline; webp with the PNG as fallback.
      ((opts && opts.homeLogo) ? '<picture class="bg-hk-logo" aria-hidden="true"><source srcset="bg_mascot_logo.webp" type="image/webp">' +
        '<img src="bg_mascot_logo.png" alt="" width="360" height="224" decoding="async" draggable="false"></picture>' : '') +
      '</div>' +"""))
# ---- renderHome's three paints of #home-my-hcp ask for it ----
EDITS.append(("""          myEl.innerHTML = buildHomeKpiHtml(mine, true) + _acts;""",
              """          myEl.innerHTML = buildHomeKpiHtml(mine, true, { homeLogo: true }) + _acts;   // v2183 Tyler 12/03 home logo"""))
EDITS.append(("""          myEl.innerHTML = buildHomeKpiHtml(mine, true) +
            '<div class="help-text" style="margin-top:10px">""",
              """          myEl.innerHTML = buildHomeKpiHtml(mine, true, { homeLogo: true }) +   // v2183 Tyler 12/03 home logo
            '<div class="help-text" style="margin-top:10px">"""))
EDITS.append(("""          try { _stub = buildHomeKpiHtml({ name: me || 'You', scoreHistory: [], avatar: null, hcp: null }, true); } catch (e) { _stub = ''; }""",
              """          try { _stub = buildHomeKpiHtml({ name: me || 'You', scoreHistory: [], avatar: null, hcp: null }, true, { homeLogo: true }); } catch (e) { _stub = ''; }   // v2183 Tyler 12/03 home logo"""))
# ---- bgPaintMeBtn: the gear is not a photo bubble -- say so where the next reader looks ----
EDITS.append(("""    const el = document.getElementById('bg-me-av'); if (!el) return;
""", """    // v2183 Tyler 12/03 home logo: #bg-me-btn is a settings gear now and #bg-me-av no longer exists, so this returns here
    // and never paints a photo into the header again (the photo shows on the left of the card).
    const el = document.getElementById('bg-me-av'); if (!el) return;
"""))

for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    assert 'bn2-gear' not in src and 'bg-hk-logo' not in src, (f, 'already patched')
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:80], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
