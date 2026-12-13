#!/usr/bin/env python3
"""v2263 look 04 -- approved #21 (Tyler 12/12): one sheet header pattern everywhere -- title on the left, boxed X in
the top-right corner (the pattern most sheets already had).
  - Tournament setup steps (the second pattern): the title was centred, 19px black, with an oversized X. It is now
    left, 17px bold dark blue, with the standard X. "Step 4 of 16" follows it to the left.
  - Sheets that had NO X, only Close / Done / Cancel at the bottom (the third pattern): they get the standard X in the
    top-right corner. It presses that sheet's own Cancel / Close / Done, so it closes exactly the way that button
    does today; the bottom button stays. Bottom sheets (round details, badge, avatar picker) get it too.
  - A pop-up that is a question with no way out but an answer (Game invite, Friend request, "What brings you
    here?") is left as it is: there is nothing for an X to press.
  - Extra header buttons are kept (the add-players picker keeps its count and Done, on a line under the title).
The X has no text of its own (the mark is drawn by CSS), so Back / Escape still find and press the same button
they did before. Backdrop taps are not touched.
JS: one additive block after bgDismissTop (try/catch, MutationObserver on sheets only). CSS: one new block.
SHARED: adds .bg-shx (the injected X) and restyles .modal .t2-wiz-title and #t2-home-close (size only).
   python3 04_one_sheet_header.py golf-app.html www/index.html"""
from _common import run
CSS_ANCHOR = "html.bg-modal-lock, body.bg-modal-lock { overflow: hidden !important; }"
CSS = """/* v2263 look #21: one sheet header -- title left, boxed X top-right */
.bg-shx-box { position: relative; }
html .bg-btn.bg-shx, html[data-btnsys="on"] .bg-btn.bg-shx { position: absolute; top: 10px; right: 10px; z-index: 3; margin: 0; line-height: 1; width: 44px; min-width: 44px; height: 44px; min-height: 44px !important; padding: 0; flex: 0 0 auto; font-size: 17px !important; font-weight: 600 !important; border-radius: 10px !important; }
.bg-shx-hrow { flex-wrap: wrap !important; row-gap: 8px; }
.bg-shx-hrow > h2 { flex: 1 0 100% !important; box-sizing: border-box; padding-right: 48px !important; }
.bg-shx-hrow > h2 ~ * { margin-left: auto; }
.bg-btn.bg-shx::before { content: "\\2715"; }
.bg-shx-ttl { padding-right: 48px !important; }
.bdg-sheet.bg-shx-box > .bg-btn.bg-shx { top: 14px; right: 12px; }
.modal .t2-wiz-title { font-size: 17px; font-weight: 700; line-height: 1.3; text-align: left; color: var(--bg-brand-dark); margin: 2px 48px 2px 0; }
.modal .t2-wiz-title + .small-text { text-align: left !important; }
#t2-home-close { font-size: 17px !important; padding: 0 !important; }
html .bg-btn.bg-si-x, html[data-btnsys="on"] .bg-btn.bg-si-x { width: 44px; min-width: 44px; height: 44px; min-height: 44px; padding: 0; font-size: 17px; }
"""
JS_ANCHOR = "window.bgDismissTop = bgDismissTop;"
JS = r"""
/* v2263 look #21 (Tyler 12/12: "One sheet header pattern everywhere (title left, boxed X top-right)").
   A sheet that has no X of its own gets the standard one in its top-right corner. It presses the sheet's own
   Cancel / Close / Done, so the sheet closes exactly as that button closes it. The mark is drawn by CSS and the
   button has no text, so bgDismissTop (Back / Escape) still picks the same closer it always did. A pop-up with
   no closer at all (an invite, a forced choice) gets no X. */
(function bgSheetXHook() {
  try {
    if (typeof MutationObserver !== 'function' || !document.body) { try { document.addEventListener('DOMContentLoaded', bgSheetXHook); } catch (e) {} return; }
    if (document.body._bgShx) return;
    var SEL = '.modal-overlay, .bdg-ov';
    var GLYPH = /^[✕✖×]$/;
    var WORDS = ['Cancel', 'Close', 'Done', 'Skip', 'Got it', 'OK', 'Back'];
    var tr = function (s) { try { return (typeof bgT === 'function') ? bgT(s) : s; } catch (e) { return s; } };
    var shown = function (b) { try { return !!(b && b.getClientRects().length); } catch (e) { return false; } };
    var bad = function (b) {
      try {
        var c = (typeof b.className === 'string') ? b.className : '';
        if (c.indexOf('bg-btn--danger') >= 0) return true;
        return /\b(remove|delete|reject)\b|-rm\b|-del\b/i.test((b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + c);
      } catch (e) { return false; }
    };
    var boxOf = function (ov) { try { return ov.classList.contains('bdg-ov') ? ov.querySelector('.bdg-sheet') : ov.querySelector('.modal'); } catch (e) { return null; } };
    var btnsOf = function (ov, mine) { return Array.prototype.slice.call(ov.querySelectorAll('button, [role="button"]')).filter(function (b) { return b !== mine && !b.classList.contains('bg-shx') && shown(b) && !bad(b); }); };
    var closerOf = function (ov, mine) {
      var c = ov.querySelector('[data-esc-close]'); if (c && c !== mine) return c;
      if (ov.id) { try { c = ov.querySelector('#' + CSS.escape(ov.id) + '-x'); } catch (e) { c = null; } if (c && c !== mine) return c; }
      var bs = btnsOf(ov, mine);
      for (var i = 0; i < WORDS.length; i++) {
        var w = WORDS[i], wt = tr(w);
        for (var j = 0; j < bs.length; j++) { var t = (bs[j].textContent || '').replace(/\s+/g, ' ').trim(); if (t === w || t === wt) return bs[j]; }
      }
      return bs.length === 1 ? bs[0] : null;   // a single "Let's go" / "Got it" is the way out
    };
    /* the sheet's own X: a non-destructive button whose whole label is the mark, in the top-right of the box */
    var ownX = function (box) {
      var br = null, list = box.querySelectorAll('button, [role="button"]');
      for (var i = 0; i < list.length; i++) {
        var b = list[i]; if (b.classList.contains('bg-shx') || !GLYPH.test((b.textContent || '').trim()) || bad(b)) continue;
        if (!shown(b)) { if (/(^|[-_])(x|close)$/i.test(b.id || '') || /bg-btn--icon/.test(String(b.className))) return true; continue; }   // hidden on purpose (the sign-in gate)
        br = br || box.getBoundingClientRect(); var r = b.getBoundingClientRect();
        if (r.top - br.top < 76 && (r.left + r.width / 2) > (br.left + br.width / 2)) return true;
      }
      return false;
    };
    var fix = function (ov) {
      try {
        if (!ov || !ov.isConnected) return;
        var isB = ov.classList.contains('bdg-ov');
        if (!isB && !ov.classList.contains('show')) return;
        if (ov.id === 'auth-modal') return;
        var box = boxOf(ov); if (!box) return;
        var mine = ov.querySelector('.bg-shx');
        if (ownX(box)) { if (mine) mine.remove(); return; }
        if (mine && mine.isConnected) return;
        if (!closerOf(ov, null)) return;
        var x = document.createElement('button'); x.type = 'button';
        x.className = 'bg-btn bg-btn--ghost bg-btn--icon bg-shx'; x.setAttribute('aria-label', 'Close');
        x.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          try {
            var hide = function () { if (isB) ov.style.display = 'none'; else ov.classList.remove('show'); };
            var c = closerOf(ov, x); if (!c) { hide(); return; }
            c.click();
            /* a closer nobody wired (a sheet shown before its own set-up ran): close the way Back does */
            if (!c.onclick && !c.getAttribute('onclick')) setTimeout(function () { try { if (ov.isConnected && x.isConnected && (isB ? ov.style.display !== 'none' : ov.classList.contains('show'))) hide(); } catch (e) {} }, 350);
          } catch (e) {}
        });
        box.classList.add('bg-shx-box');
        box.appendChild(x);
        /* the title keeps clear of the X; a header row that already carries buttons on its right (the add-players
           picker's count + Done) keeps them, on a line of their own under the title */
        try {
          var h = box.querySelector('h2, .t2-wiz-title'), row = h && h.parentElement !== box ? h.parentElement : null;
          if (row && row.parentElement === box && row === box.firstElementChild && h === row.firstElementChild && row.querySelector('button') && /flex/.test(getComputedStyle(row).display)) row.classList.add('bg-shx-hrow');
          else if (h && (h === box.firstElementChild || (row && row === box.firstElementChild && h === row.firstElementChild)) && getComputedStyle(h).textAlign !== 'center') h.classList.add('bg-shx-ttl');
        } catch (e) {}
      } catch (e) {}
    };
    var pend = new Set(), timer = null;
    var flush = function () { timer = null; var a = Array.from(pend); pend.clear(); a.forEach(fix); };
    var mo = new MutationObserver(function (recs) {
      try {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i], t = r.target; if (!t || t.nodeType !== 1) continue;
          if (r.type === 'childList' && t === document.body) { for (var k = 0; k < r.addedNodes.length; k++) { var n = r.addedNodes[k]; if (n.nodeType === 1 && n.matches && n.matches(SEL)) pend.add(n); } continue; }
          var ov = t.closest ? t.closest(SEL) : null; if (ov) pend.add(ov);
        }
        if (pend.size && !timer) timer = setTimeout(flush, 0);
      } catch (e) {}
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.body._bgShx = mo;
    try { Array.prototype.slice.call(document.querySelectorAll(SEL)).forEach(fix); } catch (e) {}
    try { window._bgSheetXFix = fix; } catch (e) {}
  } catch (e) {}
})();"""
run([
 (CSS_ANCHOR, CSS + CSS_ANCHOR, 'modal-lock anchor'),
 (JS_ANCHOR, JS_ANCHOR + JS, 'after bgDismissTop'),
])
