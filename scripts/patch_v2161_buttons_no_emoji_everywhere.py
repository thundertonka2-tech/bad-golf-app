#!/usr/bin/env python3
# v2161 (Tyler 12/02: "Yes, lets do that too"): no emoji at the start of a button's label anywhere in the app -- the
# v2160 pass (Score / Board / active-round chooser) now runs on the whole page. It still leaves alone: icon-only
# buttons (a lone emoji), the bottom nav and its More sheet, game-tile icon circles, player bubbles, segment
# switches, player chips, badges, the weather / wind chips, and anything marked data-keep-icon.
import sys
OLD_START = "function bgBtnTidy(root) {"
OLD_END = "try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bgBtnTidyHook); else setTimeout(bgBtnTidyHook, 0); } catch (e) {}"
NEW = r"""const _BG_BTN_KEEP = '.bg-gt-ic, .bg-ss-av, .bg-gt-row, .bg-gt-mu, .bg-sseg, .junk-chip, .turn-banner .controls, .bottom-nav, .bnav-sheet, .bnav-scrim, [data-keep-icon], [class*="bdg"], [class*="bgb-"], [class*="-wx"], [class*="wind"], [class*="weather"], .gg-crow-ico, .t2-crow-img, .emoji-pick, [class*="emoji"]';
function _bgBtnTidyOne(b, RX) {
  try {
    if (b.closest(_BG_BTN_KEEP)) return;
    const full = (b.textContent || '').trim(); if (!full) return;
    const stripped = full.replace(RX, '').trim(); if (!stripped || stripped === full) return;   // icon-only buttons keep their icon
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) {
      if (!/\S/.test(n.nodeValue)) continue;
      if (n.parentElement && n.parentElement.closest('.bg-ss-av, .bg-gt-ic')) break;
      const t = n.nodeValue.replace(RX, '$1'); if (t !== n.nodeValue) n.nodeValue = t.replace(/^\s+/, '');
      break;   // only the first visible text: the label's start
    }
  } catch (e) {}
}
const _BG_BTN_RX = /^(\s*)(?:(?:\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{23E9}-\u{23FA}\u{231A}\u{231B}])️?\s*)+/u;
function bgBtnTidy(root) {
  try {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('button, [role="button"]')) _bgBtnTidyOne(root, _BG_BTN_RX);
    const up = root.closest && root.closest('button, [role="button"]'); if (up && up !== root) _bgBtnTidyOne(up, _BG_BTN_RX);
    root.querySelectorAll('button, [role="button"]').forEach(b => _bgBtnTidyOne(b, _BG_BTN_RX));
  } catch (e) {}
}
/* v2161: the whole page. One full pass, then only what changed (debounced), so scoring stays quick. */
function bgBtnTidyHook() {
  try {
    if (!document.body || document.body._bgBtnTidy) return;
    bgBtnTidy(document.body);
    const pend = new Set(); let t = null;
    const run = () => { t = null; const roots = Array.from(pend); pend.clear(); mo.disconnect();
      try { roots.forEach(r => { if (r && r.isConnected) bgBtnTidy(r); }); } catch (e) {}
      mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
    const mo = new MutationObserver(recs => {
      recs.forEach(r => {
        if (r.type === 'characterData') { const pe = r.target && r.target.parentElement; if (pe) pend.add(pe); }
        else { if (r.target && r.target.nodeType === 1 && r.target.closest && r.target.closest('button, [role="button"]')) pend.add(r.target); r.addedNodes && r.addedNodes.forEach(nd => { if (nd.nodeType === 1) pend.add(nd); else if (nd.parentElement) pend.add(nd.parentElement); }); }
      });
      if (pend.size && !t) t = setTimeout(run, 30);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.body._bgBtnTidy = mo;
  } catch (e) {}
}
try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bgBtnTidyHook); else setTimeout(bgBtnTidyHook, 0); } catch (e) {}"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    a = s.index(OLD_START); assert s.count(OLD_START) == 1
    b = s.index(OLD_END, a); assert b > a
    s = s[:a] + NEW + s[b + len(OLD_END):]
    s = s.replace('<!--BGVER=v2026.11.2160-->', '<!--BGVER=v2026.11.2161-->').replace("const BG_BUILD = 'v2026.11.2160';", "const BG_BUILD = 'v2026.11.2161';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
