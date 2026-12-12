#!/usr/bin/env python3
"""v2260 mobile 04 -- Home > Message board: Reply / Edit / Delete under a message were 24-40px wide with Edit right beside
Delete, and the round Post / Send button was 38px. Each word now sits in a 44px-wide tap area and the round button's
tap area is 44px (the button itself looks the same)."""
from _common import run, css
BLOCK = '''/* v2260 mobile QA: message board actions -- 44px wide tap areas (touch only) */
@media (pointer: coarse) {
  .bg-btn.bg-cm-a.bd-reply, .bg-btn.bg-cm-a.bd-edit, .bg-btn.bg-cm-a.bg-cm-a--del { min-width: 44px; justify-content: center; }
  .bg-btn.bg-cm-a.bd-reply { justify-content: flex-start; }
  html[data-btnsys="on"] .bg-btn.bg-cm-send::after { left: -3px; right: -3px; }
}
'''
old, new = css(BLOCK)
run([(old, new, 'css anchor (board actions)')])
