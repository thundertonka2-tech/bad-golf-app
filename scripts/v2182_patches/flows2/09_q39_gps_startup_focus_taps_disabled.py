# v2182 Tyler decision Q39 (fix all four):
#  1. The GPS map never auto-opens at startup during a live round: a round restored on launch stays on Home until
#     the player goes into it (Score / Resume / Join / GPS). The automatic opener (openPlayGps: group-hole follow,
#     return-to-map) stands down until then; every explicit GPS tap (gpsView.open) is unchanged.
#  2. The GPS ✕ is out of the tab order (tabindex -1, aria-hidden) whenever it is hidden: map closed, normal
#     viewing (Score is the exit there) and under the loading screen.
#  3. Tap targets >= 44 px: the "left the round?" / "bring back" link (was 35 px) and the round rows at 320 px
#     (.bg-rt-main 43 px, friends' live rows .bg-fh-top 42 px).
#  4. A disabled Delete round looks disabled: opacity .45 and the default cursor.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _common import run
E = [
 # 1
 ("async function openPlayGps() {\n  try {\n    if (state.viewOnlyMode) return;\n",
  "async function openPlayGps() {\n  try {\n    if (state.viewOnlyMode) return;\n"
  "    // v2182 Tyler decision Q39: never auto-open the map at startup -- a live round restored on launch waits on Home until the\n"
  "    // player goes into it (Score / Resume / Join set _scoreResumeAsked); a GPS tap uses gpsView.open directly and still works.\n"
  "    if (state.game && !state.game.finishedAt && !state._scoreResumeAsked) return;\n"),
 # 2
 ("// Console + URL-flag access for the one-time library sweep.\n",
  "/* v2182 Tyler decision Q39: the GPS ✕ is only in the tab order (and the accessibility tree) while it can be seen -- not\n"
  "   while the map is closed, not in normal viewing (Score is the exit there), not under the loading screen. */\n"
  "(function () {\n"
  "  try {\n"
  "    const sync = function () {\n"
  "      try {\n"
  "        const ov = document.getElementById('gps-overlay'), x = document.getElementById('gps-close'), ld = document.getElementById('gps-loading');\n"
  "        if (!ov || !x) return;\n"
  "        const vis = ov.classList.contains('open') && getComputedStyle(x).display !== 'none' && !(ld && ld.classList.contains('show') && !ov.classList.contains('gps-unavail'));\n"
  "        if (vis) { if (x.getAttribute('tabindex') === '-1') x.removeAttribute('tabindex'); x.removeAttribute('aria-hidden'); }\n"
  "        else { x.setAttribute('tabindex', '-1'); x.setAttribute('aria-hidden', 'true'); if (document.activeElement === x) { try { x.blur(); } catch (e) {} } }\n"
  "      } catch (e) {}\n"
  "    };\n"
  "    const go = function () {\n"
  "      try {\n"
  "        const ov = document.getElementById('gps-overlay'), ld = document.getElementById('gps-loading'); if (!ov) return;\n"
  "        const mo = new MutationObserver(sync); mo.observe(ov, { attributes: true, attributeFilter: ['class'] }); if (ld) mo.observe(ld, { attributes: true, attributeFilter: ['class'] });\n"
  "        sync();\n"
  "      } catch (e) {}\n"
  "    };\n"
  "    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();\n"
  "  } catch (e) {}\n"
  "})();\n"
  "// Console + URL-flag access for the one-time library sweep.\n"),
 # 3
 ("  .bg-leave-lnk { color: var(--info); text-decoration: underline; cursor: pointer; font-weight: 600; display: inline-block; padding: 14px 0 4px; margin: -14px 0 -4px; white-space: nowrap; }",
  "  .bg-leave-lnk { color: var(--info); text-decoration: underline; cursor: pointer; font-weight: 600; display: inline-block; padding: 24px 6px 4px; margin: -24px -6px -4px; white-space: nowrap; }   /* v2182 Tyler decision Q39: 44 px tap (11px x 1.5 + 24 + 4), grown UPWARD only -- the Eagle/Birdie buttons below stay clear */"),
 ("  .bg-rt-main{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:3px;border-radius:12px}",
  "  .bg-rt-main{flex:1 1 0;min-width:0;min-height:44px;display:flex;align-items:center;gap:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:3px;border-radius:12px}   /* v2182 Tyler decision Q39: 44 px rows at 320 */"),
 ("  .bg-fh-top{display:flex;align-items:center;gap:12px;min-width:0;border-radius:12px;outline-offset:3px}",
  "  .bg-fh-top{display:flex;align-items:center;gap:12px;min-width:0;min-height:44px;border-radius:12px;outline-offset:3px}   /* v2182 Tyler decision Q39: 44 px rows at 320 */"),
 # 4
 ("  html[data-btnsys=\"on\"] .bg-btn.bg-btn:disabled,\n",
  "  /* v2182 Tyler decision Q39: a disabled Delete round reads as disabled -- faded, plain cursor */\n"
  "  #btn-delete-round:disabled, #rb-delete:disabled, #btn-delete-scheduled:disabled,\n"
  "  html[data-btnsys=\"on\"] #btn-delete-round:disabled, html[data-btnsys=\"on\"] #rb-delete:disabled, html[data-btnsys=\"on\"] #btn-delete-scheduled:disabled { opacity: .45 !important; cursor: default !important; }\n"
  "  html[data-btnsys=\"on\"] .bg-btn.bg-btn:disabled,\n"),
]
run(E)
