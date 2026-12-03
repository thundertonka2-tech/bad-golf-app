import sys, re
START = "  const rowCss = 'padding:7px 0;border-top:1px solid var(--border)';"
END = "  const inp = document.getElementById('home-board-input');"
NEW = r"""  /* v2203 (Tyler 12/3: "make the message board more modern and look like text messages back and forth. save as
     much screen space as possible ... when I go to reply the comment box is tiny and I can't see what I am typing"):
     chat bubbles -- mine on the right in brand blue, friends on the left with their photo, replies threaded under
     the message they answer, small Reply / Edit / Delete links, and a full-width growing reply box (16px, so iOS
     does not zoom) that keeps the thread on screen above the keyboard. Same bd-* hooks as before. */
  const _meKey = (function () { try { return normalizeNameSegment(String(_meName || '').trim()); } catch (e) { return ''; } })();
  const _isMine = m => { try { return !!(_meKey && m && m.name && normalizeNameSegment(String(m.name).trim()) === _meKey); } catch (e) { return false; } };
  const _ta = (cls, ph, val, id) => '<textarea' + (id ? ' id="' + id + '"' : '') + ' class="bg-cm-ta' + (cls ? ' ' + cls : '') + '" rows="1" maxlength="500" placeholder="' + ph + '" aria-label="' + ph + '" enterkeyhint="send">' + (val ? escapeHtml(val) : '') + '</textarea>';
  const _send = (cls, lbl, id) => '<button class="bg-btn bg-btn--primary bg-cm-send' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' type="button" aria-label="' + lbl + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path></svg></button>';
  const tools = (m) => {
    if (!_boardCanEdit(m, _meEmail, _meName)) return '';
    const id = escAttr(m.id || '');
    return '<button class="bg-btn bg-cm-a bd-edit" type="button" data-id="' + id + '">Edit</button>' +
           '<button class="bg-btn bg-cm-a bg-cm-a--del bd-del" type="button" data-id="' + id + '">Delete</button>';
  };
  const editedTag = m => (m && m.editedAt) ? '<span class="bg-cm-ed"> (edited)</span>' : '';
  const editBox = (m) => _boardCanEdit(m, _meEmail, _meName) ?
    ('<div class="bd-editbox bg-cm-box" data-id="' + escAttr(m.id || '') + '" style="display:none">' +
      _ta('bd-edit-input', 'Edit message', m.txt || '') +
      '<button class="bg-btn bg-btn--primary bd-edit-save bg-cm-save" type="button">Save</button>' +
      '<button class="bg-btn bd-edit-cancel bg-cm-a" type="button">Cancel</button>' +
    '</div>') : '';
  const av = (nm) => { try { return bgAvCircleHtml({ name: nm || '' }, 'bg-fb-av bg-cm-av', 'bg-fb-av-photo'); } catch (e) { return ''; } };
  const bubble = (m, isReply, extraActs) => {
    const mine = _isMine(m);
    return '<div class="bg-cm' + (mine ? ' bg-cm--me' : '') + (isReply ? ' bg-cm--r' : '') + '">' +
      (mine ? '' : av(m.name)) +
      '<div class="bg-cm-col">' +
        '<div class="bg-cm-meta">' + (mine ? '' : '<b>' + escapeHtml(m.name || '') + '</b> ') + '<span>' + _boardTimeAgo(m.at) + '</span></div>' +
        '<div class="bg-cm-bub bd-txt" data-id="' + escAttr(m.id || '') + '">' + escapeHtml(m.txt || '') + editedTag(m) + '</div>' +
        editBox(m) +
        ((extraActs || tools(m)) ? '<div class="bg-cm-acts">' + (extraActs || '') + tools(m) + '</div>' : '') +
      '</div>' +
    '</div>';
  };

  el.innerHTML =
    '<div class="bg-fb bg-chat">' +
      '<div class="bg-fb-hd"><span class="bg-fb-ttl">Message board</span><span class="bg-fb-pill">FRIENDS ONLY</span></div>' +
      '<div class="bg-cm-cmp">' + _ta('', 'Message friends&#8230;', '', 'home-board-input') + _send('', 'Post', 'home-board-post') + '</div>' +
      (shown.length ? shown.map(m => {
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
          rShown.map(r => bubble(r, true, '')).join('') +
          '<div class="bd-reply-box bg-cm-box bg-cm-rbox" style="display:none">' + _ta('bd-reply-input', 'Reply&#8230;', '') + _send('bd-reply-send', 'Send reply') + '</div>' +
        '</div>';
      }).join('') : '<div class="bg-fb-empty">No messages yet &#8212; say something.</div>') +
      (msgs.length > BOARD_PREVIEW ?
        '<button id="home-board-showmore" class="bg-btn bg-btn--full bg-btn--sm small" type="button" style="width:100%">' +
          (expanded ? 'Show fewer' : 'Show more (' + msgs.length + ')') +
        '</button>' : '') +
    '</div>';
  try { _bgBoardWireTyping(el); } catch (e) {}
"""
WIRE_OLD = "    if (tog && rb) tog.onclick = () => { rb.style.display = rb.style.display === 'none' ? 'block' : 'none'; const i2 = rb.querySelector('.bd-reply-input'); if (i2 && rb.style.display !== 'none') i2.focus(); };"
WIRE_NEW = "    if (tog && rb) tog.onclick = () => { rb.style.display = rb.style.display === 'none' ? 'flex' : 'none'; const i2 = rb.querySelector('.bd-reply-input'); if (i2 && rb.style.display !== 'none') i2.focus(); };   // v2203: flex row"
SEND_OLD = "    if (rin) rin.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const v = rin.value; rin.value = ''; postCrewBoardMessage(v, id); } };"
SEND_NEW = "    if (rin) rin.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = rin.value; rin.value = ''; postCrewBoardMessage(v, id); } };"
POST_OLD = "  if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const v = inp.value; inp.value = ''; postCrewBoardMessage(v, null); } };"
POST_NEW = "  if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = inp.value; inp.value = ''; postCrewBoardMessage(v, null); } };"
EDIT_OLD = "        box.style.display = open ? 'none' : 'block';"
EDIT_NEW = "        box.style.display = open ? 'none' : 'flex';   // v2203"
EDK_OLD = "      if (i4) i4.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); editCrewBoardMessage(bid, i4.value); } };"
EDK_NEW = "      if (i4) i4.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); editCrewBoardMessage(bid, i4.value); } };"
FN_ANCHOR = "// v1140 PERF: this 40-row window pulls the FULL data blob for 40 rounds (hundreds of"
FN = r"""/* v2203: board typing -- the boxes grow with the text (up to ~5 lines), and once the keyboard is up the box is put
   just above it so the bubbles you are answering stay on screen right above what you are typing. */
function _bgBoardGrow(t) { try { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 132) + 'px'; } catch (e) {} }
function _bgBoardReveal(t) {
  try {
    if (document.activeElement !== t) return;
    let vb = window.innerHeight;
    try { const vv = window.visualViewport; if (vv && vv.height) vb = Math.min(vb, vv.height + (vv.offsetTop || 0)); } catch (e) {}
    try { const kb = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--kb-height')) || 0; if (kb > 0) vb = Math.min(vb, window.innerHeight - kb); } catch (e) {}
    if (vb >= window.innerHeight - 40 && ('ontouchstart' in window)) vb = window.innerHeight - Math.min(340, Math.round(window.innerHeight * 0.44));
    const box = t.closest('.bg-cm-box, .bg-cm-cmp') || t;
    const r = box.getBoundingClientRect();
    const want = vb - 10;   // the box's bottom sits just above the keyboard
    const dy = r.bottom - want;
    if (Math.abs(dy) > 4) window.scrollBy({ top: dy, behavior: 'auto' });
  } catch (e) {}
}
function _bgBoardWireTyping(root) {
  try {
    root.querySelectorAll('textarea.bg-cm-ta').forEach(t => {
      t.addEventListener('input', () => _bgBoardGrow(t));
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) setTimeout(() => _bgBoardGrow(t), 0); });
      try { const sb = t.parentElement && t.parentElement.querySelector('.bg-cm-send'); if (sb) sb.addEventListener('click', () => setTimeout(() => _bgBoardGrow(t), 0)); } catch (e) {}
      t.addEventListener('focus', () => { _bgBoardGrow(t); [120, 380, 700].forEach(ms => setTimeout(() => _bgBoardReveal(t), ms)); });
    });
    if (!window._bgBoardVvWired && window.visualViewport) {
      window._bgBoardVvWired = true;
      window.visualViewport.addEventListener('resize', () => { try { const a = document.activeElement; if (a && a.classList && a.classList.contains('bg-cm-ta')) _bgBoardReveal(a); } catch (e) {} });
    }
  } catch (e) {}
}

"""
CSS_ANCHOR = "  .bg-fb-empty{font-size:13px;color:var(--bg-text-muted);text-align:center;padding:4px 0 2px}\n"
CSS = CSS_ANCHOR + """  /* v2203: Message board as text-message bubbles */
  .bg-fb.bg-chat{padding:10px;gap:8px}
  .bg-cm-cmp,.bg-cm-box{display:flex;align-items:flex-end;gap:6px;min-width:0}
  .bg-cm-ta{flex:1;min-width:0;width:100%;box-sizing:border-box;resize:none;overflow-y:auto;font:inherit;font-size:16px;line-height:1.3;padding:8px 14px;min-height:38px;max-height:132px;border:1px solid var(--bg-border);border-radius:19px;background:var(--bg-surface);color:var(--bg-text)}
  .bg-cm-ta:focus{outline:none;border-color:var(--bg-brand);box-shadow:0 0 0 2px color-mix(in srgb, var(--bg-brand) 22%, transparent)}
  .bg-btn.bg-cm-send{flex:none;width:38px;height:38px;min-height:38px;padding:0 !important;border-radius:50% !important;display:inline-flex;align-items:center;justify-content:center}
  .bg-btn.bg-cm-save{flex:none;min-height:38px;border-radius:19px !important;padding:0 14px !important}
  .bg-cm-th{display:flex;flex-direction:column;gap:4px;padding-top:6px;border-top:1px solid var(--bg-border)}
  .bg-cm-th:first-of-type{border-top:none}
  .bg-cm{display:flex;align-items:flex-start;gap:6px;max-width:100%}
  .bg-cm--me{justify-content:flex-end}
  .bg-cm--r{padding-left:18px}
  .bg-cm--r.bg-cm--me{padding-left:0}
  .bg-cm .bg-cm-av{width:28px !important;height:28px !important;font-size:11px !important;margin-top:15px}
  .bg-cm--r .bg-cm-av{width:24px !important;height:24px !important;font-size:10px !important}
  .bg-cm-col{display:flex;flex-direction:column;min-width:0;max-width:82%}
  .bg-cm--me .bg-cm-col{align-items:flex-end}
  .bg-cm-meta{font-size:11px;color:var(--bg-text-muted);margin:0 10px 2px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .bg-cm-meta b{color:var(--bg-text);font-weight:700}
  .bg-cm-bub{font-size:15px;line-height:1.35;padding:7px 12px;border-radius:18px 18px 18px 5px;background:var(--bg-surface);border:1px solid var(--bg-border);color:var(--bg-text);overflow-wrap:anywhere;white-space:pre-wrap}
  .bg-cm--me .bg-cm-bub{background:var(--bg-brand);border-color:var(--bg-brand);color:#fff;border-radius:18px 18px 5px 18px}
  .bg-cm--r .bg-cm-bub{font-size:14px;padding:6px 11px}
  .bg-cm-ed{opacity:.7;font-size:11px}
  .bg-cm-acts{display:flex;gap:12px;margin:2px 10px 0}
  .bg-btn.bg-cm-a{border:none !important;background:transparent !important;box-shadow:none !important;color:var(--bg-text-muted);font-size:12px !important;font-weight:600;padding:2px 0 !important;min-height:22px;cursor:pointer}
  .bg-btn.bg-cm-a--del{color:var(--danger-text, #b42318)}
  .bg-btn.bg-cm-more{align-self:flex-start;margin-left:52px;color:var(--bg-brand)}
  .bg-cm-col .bd-editbox{width:100%;min-width:220px}
  .bg-cm-rbox{margin-top:4px}
  @media (max-width: 374px){ .bg-fb.bg-chat{padding:8px} .bg-cm--r{padding-left:10px} .bg-cm-col{max-width:86%} }
  :root[data-theme="dark"] .bg-cm-bub{background:#1c2a3c;border-color:#2a3b52}
  :root[data-theme="dark"] .bg-cm--me .bg-cm-bub{background:var(--bg-brand);border-color:var(--bg-brand)}
"""
for f in sys.argv[1:]:
    t = open(f).read()
    s = t.index(START); e = t.index(END)
    assert t.count(START) == 1 and t.count(END) == 1 and s < e
    t = t[:s] + NEW + t[e:]
    for a, b in [(WIRE_OLD, WIRE_NEW), (SEND_OLD, SEND_NEW), (POST_OLD, POST_NEW), (EDIT_OLD, EDIT_NEW), (EDK_OLD, EDK_NEW), (FN_ANCHOR, FN + FN_ANCHOR), (CSS_ANCHOR, CSS),
                 ("BGVER=v2026.11.2202", "BGVER=v2026.11.2203"), ("const BG_BUILD = 'v2026.11.2202';", "const BG_BUILD = 'v2026.11.2203';")]:
        assert t.count(a) == 1, (f, a[:70]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
