import sys
A1 = """      (shown.length ? shown.map(m => {
        const reps = Array.isArray(m.replies) ? m.replies.slice().sort((a, b) => (a.at || 0) - (b.at || 0)) : [];
        const rOpen = !!repOpen[m.id];
        const hidden = rOpen ? 0 : Math.max(0, reps.length - BOARD_REPLY_PREVIEW);
        const rShown = reps.slice(hidden);
        return '<div class="bd-item bg-cm-th" data-id="' + escAttr(m.id || '') + '">' +
          bubble(m, false, '<button class="bg-btn bg-cm-a bd-reply" type="button">Reply</button>') +
          (reps.length > BOARD_REPLY_PREVIEW ?
            '<button class="bg-btn bg-cm-a bg-cm-more bd-more-replies" type="button" data-id="' + escAttr(m.id || '') + '">' +
              (rOpen ? 'Show fewer replies' : 'Show ' + hidden + ' earlier repl' + (hidden === 1 ? 'y' : 'ies')) +
            '</button>' : '') +
          rShown.map(r => bubble(r, true, '')).join('') +"""
B1 = """      (shown.length ? shown.map(m => {
        const reps = Array.isArray(m.replies) ? m.replies.slice().sort((a, b) => (a.at || 0) - (b.at || 0)) : [];
        const rOpen = !!repOpen[m.id];
        const hidden = rOpen ? 0 : Math.max(0, reps.length - BOARD_REPLY_PREVIEW);
        const rShown = reps.slice(hidden);
        /* v2203 (Tyler: "allow us to collapse the conversation when there is more than one. Highlight it when there
           is a new reply"): a thread with replies starts folded to its first message plus an "N replies" pill; replies
           from someone else that arrived since this phone last opened the thread light the thread up with "N new". */
        const tOpen = !!thOpen[m.id];
        const newN = reps.filter(r => !_isMine(r) && (r.at || 0) > _seenOf(m.id)).length;
        if (tOpen && reps.length) _markSeen(m.id, reps[reps.length - 1].at || Date.now());
        const togBtn = reps.length ? '<button class="bg-btn bg-cm-tog bd-thread-tog' + (newN && !tOpen ? ' bg-cm-tog--new' : '') + '" type="button" data-id="' + escAttr(m.id || '') + '" aria-expanded="' + (tOpen ? 'true' : 'false') + '">'
          + '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (tOpen ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"></path></svg>'
          + (tOpen ? 'Hide' : reps.length + ' repl' + (reps.length === 1 ? 'y' : 'ies')) + ((newN && !tOpen) ? '<span class="bg-cm-new">' + newN + ' new</span>' : '') + '</button>' : '';
        return '<div class="bd-item bg-cm-th' + ((newN && !tOpen) ? ' bg-cm-th--new' : '') + '" data-id="' + escAttr(m.id || '') + '">' +
          bubble(m, false, '<button class="bg-btn bg-cm-a bd-reply" type="button">Reply</button>' + togBtn) +
          (tOpen ? (
          (reps.length > BOARD_REPLY_PREVIEW ?
            '<button class="bg-btn bg-cm-a bg-cm-more bd-more-replies" type="button" data-id="' + escAttr(m.id || '') + '">' +
              (rOpen ? 'Show fewer replies' : 'Show ' + hidden + ' earlier repl' + (hidden === 1 ? 'y' : 'ies')) +
            '</button>' : '') +
          rShown.map(r => bubble(r, true, '')).join('')) : '') +"""
A2 = """  const _meKey = (function () { try { return normalizeNameSegment(String(_meName || '').trim()); } catch (e) { return ''; } })();"""
B2 = A2 + """
  const thOpen = (state._boardThreadOpen = state._boardThreadOpen || {});
  const SEEN_KEY = 'bg_board_seen_v1';
  let _seen = null;
  try { _seen = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (e) { _seen = null; }
  if (!_seen || typeof _seen !== 'object') { _seen = { _init: Date.now() }; try { localStorage.setItem(SEEN_KEY, JSON.stringify(_seen)); } catch (e) {} }   // first run: everything already here counts as seen
  const _seenOf = id => Number(_seen[id] || _seen._init || 0);
  const _markSeen = (id, at) => { try { if (Number(at) > _seenOf(id)) { _seen[id] = Number(at); const ks = Object.keys(_seen).filter(k => k !== '_init'); if (ks.length > 300) ks.sort((a, b) => _seen[a] - _seen[b]).slice(0, ks.length - 300).forEach(k => delete _seen[k]); localStorage.setItem(SEEN_KEY, JSON.stringify(_seen)); } } catch (e) {} };"""
A3 = """    el.querySelectorAll('.bd-more-replies').forEach(b => {"""
B3 = """    el.querySelectorAll('.bd-thread-tog').forEach(b => {
      b.onclick = (e) => { e.stopPropagation(); const bid = b.dataset.id; state._boardThreadOpen = state._boardThreadOpen || {}; state._boardThreadOpen[bid] = !state._boardThreadOpen[bid]; renderHomeBoard(); };
    });
""" + A3
A4 = """    if (send && rin) send.onclick = () => { const v = rin.value; rin.value = ''; postCrewBoardMessage(v, id); };
    if (rin) rin.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = rin.value; rin.value = ''; postCrewBoardMessage(v, id); } };"""
B4 = """    const _openTh = () => { try { state._boardThreadOpen = state._boardThreadOpen || {}; state._boardThreadOpen[id] = true; } catch (e) {} };   // v2203: my reply opens the thread so I see it land
    if (send && rin) send.onclick = () => { const v = rin.value; rin.value = ''; _openTh(); postCrewBoardMessage(v, id); };
    if (rin) rin.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = rin.value; rin.value = ''; _openTh(); postCrewBoardMessage(v, id); } };"""
CSS_ANCHOR = "  .bg-cm-rbox{margin-top:4px}\n"
CSS = CSS_ANCHOR + """  .bg-cm-acts{align-items:center;flex-wrap:wrap}
  .bg-btn.bg-cm-tog{display:inline-flex;align-items:center;gap:5px;min-height:26px;padding:2px 9px !important;border-radius:13px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;box-shadow:none !important;color:var(--bg-text-muted);font-size:12px !important;font-weight:700}
  .bg-btn.bg-cm-tog--new{border-color:var(--bg-brand) !important;color:var(--bg-brand)}
  .bg-cm-new{margin-left:2px;background:var(--bg-brand);color:#fff;border-radius:9px;padding:1px 7px;font-size:11px;font-weight:800}
  .bg-cm-th--new{border-left:3px solid var(--bg-brand);padding-left:6px;margin-left:-9px;background:color-mix(in srgb, var(--bg-brand) 7%, transparent);border-radius:0 10px 10px 0}
"""
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in [(A1, B1), (A2, B2), (A3, B3), (A4, B4), (CSS_ANCHOR, CSS)]:
        assert t.count(a) == 1, (f, a[:70]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
