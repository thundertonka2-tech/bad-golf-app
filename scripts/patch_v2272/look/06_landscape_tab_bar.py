#!/usr/bin/env python3
"""v2263 look 06 -- approved #17 (Tyler 12/12): rotation stays; with a phone turned sideways the bottom tab bar
shows icons only and is shorter, so Score / GPS / scorecards get the height.
Sideways phone = landscape and no taller than 500px (same test the GPS sideways fix uses). There: the five labels
are hidden to the eye (still read out by screen readers), each tab keeps a 44px tap area, the centre button sits
in the bar instead of standing above it, and the page's bottom gap shrinks to match. The notch / home-indicator
insets are still added on every side. Upright phones and tablets are untouched.
CSS only, one new block.
   python3 06_landscape_tab_bar.py golf-app.html www/index.html"""
from _common import run
ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
ADD = """/* v2263 look #17: phone turned sideways -- icons-only, shorter tab bar */
@media (orientation: landscape) and (max-height: 500px) {
  .bottom-nav { align-items: center; padding-top: 0; padding-bottom: env(safe-area-inset-bottom, 0px); }
  .bottom-nav .bnav-item { padding-top: 0; min-height: 44px; justify-content: center; gap: 0; }
  .bottom-nav .bnav-item .bn2-lbl, .bottom-nav .bnav-logo .lbl { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
  .bottom-nav .bnav-logo { margin-top: 0; min-width: 44px; min-height: 44px; display: flex; align-items: center; justify-content: center; }
  .bottom-nav .bnav-logo.bnav-attn::before, .bottom-nav .bnav-logo.bnav-attn-live::before { width: 50px; height: 50px; margin: -25px 0 0 -25px; }
  .bottom-nav .bnav-logo .circle, .bottom-nav .bnav-logo .circle.bn2-circle { width: 40px; height: 40px; border-width: 2px; box-shadow: none; }
  .bottom-nav .bnav-logo .circle.bn2-circle svg { width: 22px; height: 22px; }
  .bottom-nav .bnav-meta { bottom: calc(14px + env(safe-area-inset-bottom, 0px)); }
  .app { padding-bottom: calc(52px + env(safe-area-inset-bottom, 0px)); }
}
"""
run([(ANCHOR, ADD + ANCHOR, 'modal-lock anchor')])
