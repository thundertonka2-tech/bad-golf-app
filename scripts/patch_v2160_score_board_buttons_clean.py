#!/usr/bin/env python3
# v2160 (Tyler 12/02: "lets get rid of all these icons on the buttons, clean them up and keep everything with the
# new modern look"): the Score and Board screens' buttons lose their emoji (Game Totals, Text Final Standings, Invite
# friends, Edit round settings, Edit scorecard, Copy to GHIN, Back to home, Reopen, Delete, End round early, Finish
# round ...) -- in the markup, and by a small pass on both panels for labels code sets later. Icon-only buttons (a
# lone emoji, e.g. the photo button) keep theirs. The secondary buttons get the tile look (white, soft border,
# 14px corners, 48px); primary / danger buttons get the same corners and height.
import sys
CSS_ANCHOR = "  /* v2159 (Tyler 12/02): player chips with the picture circle; Long Putt length in the tile header */\n"
CSS = """  /* v2160 (Tyler 12/02): Score + Board buttons -- no emoji, the tile look */
  html #panel-board .bg-btn.bg-btn--full:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-gt-row):not(.bg-gt-btn):not(.bg-btn--sm):not(.bg-btn--chip),
  html[data-btnsys="on"] #panel-board .bg-btn.bg-btn--full:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-gt-row):not(.bg-gt-btn):not(.bg-btn--sm):not(.bg-btn--chip),
  html #panel-score .bg-btn.bg-btn--full:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-gt-row):not(.bg-gt-btn):not(.bg-btn--sm):not(.bg-btn--chip),
  html[data-btnsys="on"] #panel-score .bg-btn.bg-btn--full:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-gt-row):not(.bg-gt-btn):not(.bg-btn--sm):not(.bg-btn--chip)
    { min-height:48px; height:auto; border-radius:14px !important; background:var(--bg-surface) !important; border:1px solid var(--bg-border) !important; color:var(--bg-text) !important; font-size:15px !important; font-weight:700 !important; box-shadow:0 1px 3px rgba(0,0,0,.08) !important; }
  html #panel-board .bg-btn.bg-btn--primary:not(.bg-btn--sm), html[data-btnsys="on"] #panel-board .bg-btn.bg-btn--primary:not(.bg-btn--sm),
  html #panel-board .bg-btn.bg-btn--danger:not(.bg-btn--sm), html[data-btnsys="on"] #panel-board .bg-btn.bg-btn--danger:not(.bg-btn--sm),
  html #panel-score #bg-gt-backmap, html[data-btnsys="on"] #panel-score #bg-gt-backmap
    { min-height:50px; border-radius:14px !important; font-size:15px !important; font-weight:800 !important; }
  html #new-round-confirm-modal .bg-btn, html[data-btnsys="on"] #new-round-confirm-modal .bg-btn { min-height:48px; border-radius:14px !important; font-size:15px !important; font-weight:700 !important; }
  html #new-round-confirm-modal .bg-btn:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-btn--ghost), html[data-btnsys="on"] #new-round-confirm-modal .bg-btn:not(.bg-btn--primary):not(.bg-btn--danger):not(.bg-btn--ghost) { background:var(--bg-surface) !important; border:1px solid var(--bg-border) !important; color:var(--bg-text) !important; box-shadow:0 1px 3px rgba(0,0,0,.08) !important; }
"""
SCRIPT_ANCHOR = "/* v2144 (Tyler 12/01): game panels carry no emoji (the tile look). One pass after each paint strips a"
SCRIPT = """/* v2160 (Tyler 12/02): no emoji on the Score / Board screens' buttons. Strips a LEADING emoji from a button's own
   label (text nodes, not the game tiles' icon circles or player bubbles); a button that is only an emoji keeps it. */
function bgBtnTidy(root) {
  try {
    if (!root) return;
    const RX = /^(\\s*)(?:(?:\\d\\uFE0F?\\u20E3|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B50}\\u{2B06}\\u{23E9}-\\u{23FA}\\u{231A}\\u{231B}])\\uFE0F?\\s*)+/u;
    root.querySelectorAll('button, [role="button"]').forEach(b => {
      if (b.closest('.bg-gt-ic, .bg-ss-av, .bg-gt-row, .bg-gt-mu, .bg-sseg, .junk-chip, .turn-banner .controls')) return;
      const full = (b.textContent || '').trim(); if (!full) return;
      const stripped = full.replace(RX, '').trim(); if (!stripped || stripped === full) return;   // icon-only buttons keep their icon
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) {
        if (!/\\S/.test(n.nodeValue)) continue;
        if (n.parentElement && n.parentElement.closest('.bg-ss-av, .bg-gt-ic')) break;
        const t = n.nodeValue.replace(RX, '$1'); if (t !== n.nodeValue) n.nodeValue = t.replace(/^\\s+/, '');
        break;   // only the first visible text: the label's start
      }
    });
  } catch (e) {}
}
function bgBtnTidyHook() {
  try {
    ['panel-score', 'panel-board', 'new-round-confirm-modal'].forEach(id => {
      const p = document.getElementById(id); if (!p || p._bgBtnTidy) return;
      bgBtnTidy(p);
      let t = null;
      const mo = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = null; mo.disconnect(); bgBtnTidy(p); mo.observe(p, { childList: true, subtree: true, characterData: true }); }, 0); });
      mo.observe(p, { childList: true, subtree: true, characterData: true });
      p._bgBtnTidy = mo;
    });
  } catch (e) {}
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bgBtnTidyHook); else setTimeout(bgBtnTidyHook, 0); } catch (e) {}
""" + SCRIPT_ANCHOR
EDITS = [
 (CSS_ANCHOR, CSS + CSS_ANCHOR, 1),
 (SCRIPT_ANCHOR, SCRIPT, 1),
 ('<button id="btn-bets-breakdown" class="bg-btn bg-btn--full full">📋 Game Totals</button>', '<button id="btn-bets-breakdown" class="bg-btn bg-btn--full full">Game Totals</button>', 1),
 ('<button id="btn-text-settle" class="bg-btn bg-btn--primary bg-btn--full primary full">📲 Text Final Standings</button>', '<button id="btn-text-settle" class="bg-btn bg-btn--primary bg-btn--full primary full">Text Final Standings</button>', 1),
 ('id="btn-invite-friends" style="display:none;margin-top:16px;margin-bottom:12px">📨 Invite friends to this round</button>', 'id="btn-invite-friends" style="display:none;margin-top:16px;margin-bottom:12px">Invite friends to this round</button>', 1),
 ('id="btn-board-edit-settings" style="flex:1">✏️ Edit round settings</button>', 'id="btn-board-edit-settings" style="flex:1">Edit round settings</button>', 1),
 ('id="btn-board-edit-scorecard" style="flex:1">📝 Edit scorecard</button>', 'id="btn-board-edit-scorecard" style="flex:1">Edit scorecard</button>', 1),
]
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, nw, c in EDITS:
        assert s.count(o) == c, (p, o[:70], s.count(o)); s = s.replace(o, nw)
    s = s.replace('<!--BGVER=v2026.11.2159-->', '<!--BGVER=v2026.11.2160-->').replace("const BG_BUILD = 'v2026.11.2159';", "const BG_BUILD = 'v2026.11.2160';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
