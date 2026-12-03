import sys
OLD = """        <div id="home-board"></div>
        <div id="home-highlights"></div>
      </div>
"""
NEW = """        <div id="home-board"></div>
      </div>
      <!-- v2203 (Tyler 12/3): "separate the game highlights for our friends and give it its own section right below this."
           Same #home-highlights node, now in its own card under the Friends card; the card hides when there is nothing to show. -->
      <div class="card" id="home-hl-card" hidden>
        <div id="home-highlights"></div>
      </div>
"""
HDR_OLD = """'<div class="bg-fh-hd"><span class="bg-fh-ttl0">' + (_scope === 'everyone' ? 'Highlights' : 'Friends highlights') + '</span><span class="bg-fh-when">Last 24 hours</span></div>'"""
HDR_NEW = """'<div class="bg-fh-hd"><span class="bg-fh-ttl0">' + (_scope === 'everyone' ? 'Highlights' : 'Friends highlights') + '</span><span class="bg-fh-when">Last 24 hours</span></div>'   /* v2203: card title (own card) */"""
FN_ANCHOR = "async function renderHomeLive() {"
FN = """/* v2203: the Friends highlights card shows only when the feed has something in it (and never to a signed-out guest). */
function _bgHlCardSync() {
  try {
    const c = document.getElementById('home-hl-card'), h = document.getElementById('home-highlights');
    if (!c || !h) return;
    const on = !h.hidden && !!h.innerHTML.trim();
    if (c.hidden === on) c.hidden = !on;
  } catch (e) {}
}
try {
  (function () {
    const go = function () { try { const h = document.getElementById('home-highlights'); if (!h || h._bgHlObs) return; h._bgHlObs = new MutationObserver(_bgHlCardSync); h._bgHlObs.observe(h, { childList: true, attributes: true, attributeFilter: ['hidden'] }); _bgHlCardSync(); } catch (e) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
} catch (e) {}
"""
CSS_ANCHOR = "  .bg-fh-hd{margin:16px 0 8px}\n"
CSS = CSS_ANCHOR + "  #home-hl-card .bg-fh-hd{margin:0 0 10px}   /* v2203: own card, title at the top */\n  #home-hl-card .bg-fh-ttl0{font-size:20px !important;font-weight:800}\n"
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in [(OLD, NEW), (HDR_OLD, HDR_NEW), (FN_ANCHOR, FN + FN_ANCHOR), (CSS_ANCHOR, CSS)]:
        assert t.count(a) == 1, (f, a[:60]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
