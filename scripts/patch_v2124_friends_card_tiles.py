#!/usr/bin/env python3
"""v2124 (Tyler, 12/1): the Home Friends card (message board + Friends highlights) in the tile look.

Picked on the design canvas (Friends A), with Tyler's answers:
  * A's layout: message board in its own rounded panel (my circle, pill input, round Post),
    each highlight a tile with the friend's circle, a title, course + time ago, big number right
  * C's grouping: one tile per friend round - their birdies / eagles / aces ride inside it as chips
  * counts on the buttons ("Fist bump · 3", "Comment · 1")
  * line icons instead of the 👊 💬 🏆 emoji

Run:  python3 scripts/patch_v2124_friends_card_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2123', 'v2026.11.2124'

CSS = r"""
  /* v2124: Friends card - message board panel + highlight tiles */
  .bg-fb{background:var(--bg-surface-sunk, #f6f9fe);border:1px solid var(--bg-border);border-radius:16px;padding:12px;margin-top:4px;display:flex;flex-direction:column;gap:10px}
  .bg-fb-hd,.bg-fh-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .bg-fb-ttl,.bg-fh-ttl0{font-size:15px;font-weight:700;color:var(--bg-text)}
  .bg-fb-pill{font-size:10px;font-weight:800;letter-spacing:.06em;color:var(--bg-text-muted);background:var(--bg-brand-tint);border-radius:8px;padding:3px 8px}
  .bg-fb-cmp{display:flex;align-items:center;gap:8px}
  .bg-fb-cmp input{flex:1;min-width:0;height:44px;box-sizing:border-box;border:1px solid var(--bg-border);border-radius:22px !important;padding:0 16px !important;font-size:16px;background:var(--bg-surface);color:var(--bg-text)}
  .bg-fb-cmp .bg-btn{flex:none;height:44px;border-radius:22px;padding:0 18px}
  .bg-fb-av{width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;overflow:hidden;flex-shrink:0}
  .bg-fb-av img,.bg-fh-av img{width:100%;height:100%;object-fit:cover;display:block}
  .bg-fb-msg{display:flex;gap:10px;align-items:flex-start;padding:2px 0}
  .bg-fb-msg > .bg-fb-av{width:32px;height:32px;font-size:12px}
  .bg-fb-body{flex:1;min-width:0;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:4px 14px 14px 14px;padding:8px 10px}
  .bg-fb-empty{font-size:13px;color:var(--bg-text-muted);text-align:center;padding:4px 0 2px}
  .bg-fh-hd{margin:16px 0 8px}
  .bg-fh-when{font-size:12px;color:var(--bg-text-muted)}
  .bg-fh{background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:16px;padding:12px;margin:0 0 10px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bg-fh-top{display:flex;align-items:center;gap:12px;min-width:0;border-radius:12px;outline-offset:3px}
  .bg-fh-av{width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:16px;overflow:hidden;flex-shrink:0}
  .bg-fh-ic{width:44px;height:44px;border-radius:50%;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;background:var(--bg-brand-tint)}
  .bg-fh-ic > span{margin:0 !important;width:22px !important;height:22px !important}
  .bg-fh-ic svg{width:22px;height:22px}
  .bg-fh-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .bg-fh-t{font-size:15px;font-weight:700;color:var(--bg-text);line-height:1.3;overflow-wrap:anywhere}
  .bg-fh-t.bg-fh-t--long{font-size:14px;font-weight:600}
  .bg-fh-s{font-size:13px;color:var(--bg-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bg-fh-r{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1}
  .bg-fh-big{font-size:30px;font-weight:800;color:var(--bg-text)}
  .bg-fh-tp{font-size:12px;font-weight:700;margin-top:4px;color:var(--bg-text-muted)}
  .bg-fh-tp--over{color:#b45309}
  .bg-fh-tp--under{color:#15803d}
  :root[data-theme="dark"] .bg-fh-tp--over{color:#fbbf24}
  :root[data-theme="dark"] .bg-fh-tp--under{color:#4ade80}
  .bg-fh-chev{flex:none;color:var(--bg-text-muted)}
  .bg-fh-chips{display:flex;flex-wrap:wrap;gap:6px}
  .bg-fh-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;border-radius:10px;padding:4px 10px;background:#dcfce7;color:#166534}
  .bg-fh-chip::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.8}
  .bg-fh-chip--eagle{background:#dbeafe;color:#1e40af}
  .bg-fh-chip--ace{background:#fef3c7;color:#92400e}
  :root[data-theme="dark"] .bg-fh-chip{background:#1b4a2f;color:#86efac}
  :root[data-theme="dark"] .bg-fh-chip--eagle{background:#1e3a8a;color:#bfdbfe}
  :root[data-theme="dark"] .bg-fh-chip--ace{background:#5b4310;color:#fde68a}
  .bg-fh-acts{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:8px;border-top:1px solid var(--bg-border);padding-top:10px}
  .bg-fh-acts .bg-btn.bg-fh-act{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;min-width:0;width:100%;overflow:hidden;height:40px;min-height:40px;padding:0 8px !important;letter-spacing:0;border-radius:18px;border:1px solid var(--bg-border);background:var(--bg-surface-sunk, #f6f9fe);color:var(--bg-text);font-size:13px !important;font-weight:600;cursor:pointer}
  .bg-fh-acts .bg-btn.bg-fh-act svg{width:16px;height:16px;flex:none}
  .bg-fh-acts .bg-btn.bg-fh-act.is-on{background:var(--bg-brand) !important;border-color:var(--bg-brand) !important;color:#fff !important}
  .bg-fh-act .cnt:not(:empty)::before{content:'\00B7\00A0'}
  .bg-fh-act .cnt{font-weight:800}
  .bg-fh-bumpers{font-size:12px;color:var(--bg-text-muted);margin-top:-4px}
  .bg-fh .hl-comments{margin:0 !important}
  @media (max-width: 374px){ .bg-fb-cmp .bg-fb-av{display:none} .bg-fh-av,.bg-fh-ic{width:38px;height:38px;font-size:14px} .bg-fh-big{font-size:26px} .bg-fh-top{gap:10px} .bg-fh-acts .bg-btn.bg-fh-act svg{display:none} .bg-fh-acts .bg-btn.bg-fh-act{font-size:12.5px !important;padding:0 6px !important} }"""

ICON_BUMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10h3zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"></path></svg>'
ICON_CMT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"></path></svg>'

BOARD_HEAD_OLD = """    '<div style="margin-top:10px;border-top:1px solid var(--border);padding-top:8px">' +
      '<div style="font-weight:600;margin-bottom:6px">&#128172; Friends message board <span class="small-text" style="color:var(--text-muted);font-weight:400">friends only</span></div>' +
      '<div style="display:flex;gap:6px;align-items:center;margin-bottom:2px">' +
        '<input id="home-board-input" aria-label="Post to your friends" placeholder="Post to your friends&#8230;" maxlength="500" style="flex:1;min-width:0;font-size:16px;padding:8px 10px">' +
        '<button class="bg-btn bg-btn--primary" id="home-board-post" style="flex:0 0 auto">Post</button>' +
      '</div>' +"""
BOARD_HEAD_NEW = """    /* v2124 (Tyler, 12/1): the board in the tile look - its own rounded panel, my circle, pill input. */
    '<div class="bg-fb">' +
      '<div class="bg-fb-hd"><span class="bg-fb-ttl">Message board</span><span class="bg-fb-pill">FRIENDS ONLY</span></div>' +
      '<div class="bg-fb-cmp">' +
        (function () { try { return _meName ? bgAvCircleHtml({ name: _meName }, 'bg-fb-av', 'bg-fb-av-photo') : ''; } catch (e) { return ''; } })() +
        '<input id="home-board-input" aria-label="Post to your friends" placeholder="Post to your friends&#8230;" maxlength="500">' +
        '<button class="bg-btn bg-btn--primary" id="home-board-post" type="button">Post</button>' +
      '</div>' +"""

MSG_HEAD_OLD = """        return '<div class="bd-item" data-id="' + escAttr(m.id || '') + '" style="' + rowCss + '">' +
          '<div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">' +"""
MSG_HEAD_NEW = """        return '<div class="bd-item bg-fb-msg" data-id="' + escAttr(m.id || '') + '">' +
          (function () { try { return bgAvCircleHtml({ name: m.name || '' }, 'bg-fb-av', 'bg-fb-av-photo'); } catch (e) { return ''; } })() +
          '<div class="bg-fb-body">' +   /* v2124 */
          '<div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">' +"""

MSG_TAIL_OLD = """            '</div>' +
          '</div>' +
        '</div>';
      }).join('') : '<div class="help-text" style="padding:8px 0">No messages from your friends yet &#8212; say something.</div>') +"""
MSG_TAIL_NEW = """            '</div>' +
          '</div>' +
          '</div>' +   /* v2124: .bg-fb-body */
        '</div>';
      }).join('') : '<div class="bg-fb-empty">No messages yet &#8212; say something.</div>') +"""

HL_TILES = r"""      /* v2124 (Tyler, 12/1): highlights as tiles. One tile per friend ROUND - the birdies / eagles /
         aces in it ride inside as chips (Tyler: "C") - and every other highlight (bomb, Hero Tax,
         brag) its own tile. The round tile keeps the round's best key for reactions: the finished
         line's key when there is one, so fist bumps and comments on "X finished" carry over. */
      const _hlTiles = [];
      try {
        const _grp = new Map();
        items.forEach(it => {
          const k = String(it.key || '').split('|');
          const isHit = it.type === 'ace' || it.type === 'eagle' || it.type === 'birdie';
          if ((isHit || it.type === 'finished') && k.length >= 3) {
            const gk = k[0] + '|' + k[2];
            let g = _grp.get(gk);
            if (!g) { g = { kind: 'round', fin: null, hits: [], w: it.w, t: it.t, first: it }; _grp.set(gk, g); _hlTiles.push(g); }
            if (it.type === 'finished') g.fin = it; else g.hits.push(it);
            if (it.w < g.w) g.w = it.w;
          } else _hlTiles.push({ kind: 'one', it: it, w: it.w, t: it.t });
        });
        _hlTiles.forEach(g => { if (g.kind === 'round') { g.it = g.fin || g.first; g.hits.sort((a, b) => a.w - b.w || ((+String(a.key).split('|')[3]) - (+String(b.key).split('|')[3]))); } });
        _hlTiles.sort((a, b) => a.w - b.w || (b.it.y || 0) - (a.it.y || 0) || b.t - a.t);
      } catch (e) { _hlTiles.length = 0; items.forEach(it => _hlTiles.push({ kind: 'one', it: it, w: it.w, t: it.t })); }
      const _hlShown = _hlTiles.slice(0, _hlExpanded ? HL_MAX : HL_PREVIEW);
      const _hlAgo = t => { try { return (typeof _boardTimeAgo === 'function') ? _boardTimeAgo(t) : ''; } catch (e) { return ''; } };
      const _chip = h => { const hole = String(h.key || '').split('|')[3]; const n = (hole !== undefined && hole !== '') ? ' #' + (Number(hole) + 1) : '';
        return '<span class="bg-fh-chip bg-fh-chip--' + h.type + '">' + (h.type === 'ace' ? 'Hole-in-one' : (h.type === 'eagle' ? 'Eagle' : 'Birdie')) + (n ? ' on' + n : '') + '</span>'; };
      hlEl.innerHTML =
        '<div class="bg-fh-hd"><span class="bg-fh-ttl0">' + (_scope === 'everyone' ? 'Highlights' : 'Friends highlights') + '</span><span class="bg-fh-when">Last 24 hours</span></div>' +
        _hlShown.map(tl => {
          const it = tl.it;
          let _hr = null, _hc = '';
          try { _hc = String(it.key || '').split('|')[0]; _hr = _hc ? _hlRound[_hc] : null; } catch (e) { _hr = null; }
          const _hlOpenAttrs = _hr ? ' data-code="' + escAttr(_hc) + '" data-fin="' + (_hr.fin ? '1' : '0') + '" data-course="' + escAttr(_hr.course || '') + '"' : '';
          let lead = '', title = '', sub = '', right = '', chips = '', long = false;
          if (tl.kind === 'round') {
            const nm = it.pname || '';
            const first = it.pfirst || String(nm).split(/\s+/)[0] || 'Someone';
            try { lead = bgAvCircleHtml({ name: nm }, 'bg-fh-av', 'bg-fh-av-photo'); } catch (e) { lead = ''; }
            title = escapeHtml(first) + (tl.fin ? ' finished a round' : ' is playing');
            sub = escapeHtml(it.course || (_hr && _hr.course) || '') + (tl.t ? ' · ' + escapeHtml(_hlAgo(tl.t)) : '');
            if (tl.fin && tl.fin.gross != null) {
              const tp = tl.fin.tp;
              right = '<span class="bg-fh-r"><span class="bg-fh-big">' + escapeHtml(String(tl.fin.gross)) + '</span>'
                + (tp != null ? '<span class="bg-fh-tp ' + (tp > 0 ? 'bg-fh-tp--over' : (tp < 0 ? 'bg-fh-tp--under' : '')) + '">' + (tp > 0 ? '+' + tp : (tp === 0 ? 'E' : tp)) + '</span>' : '') + '</span>';
            }
            chips = tl.hits.length ? '<div class="bg-fh-chips">' + tl.hits.map(_chip).join('') + '</div>' : '';
          } else {
            lead = '<span class="bg-fh-ic" aria-hidden="true">' + hlIcon(it.type) + '</span>';
            title = escapeHtml(it.txt); long = String(it.txt || '').length > 48;
            sub = tl.t ? escapeHtml(_hlAgo(tl.t)) : '';
          }
          if (!right && _hr) right = '<svg class="bg-fh-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>';
          return '<div class="hl-item bg-fh" data-key="' + escAttr(it.key || '') + '"' + _hlOpenAttrs + '>' +
            '<div class="hl-open bg-fh-top"' + (_hr ? ' role="button" tabindex="0" title="Open this round"' : '') + (_hr ? ' style="cursor:pointer"' : '') + '>' +
              lead +
              '<span class="bg-fh-mid"><span class="bg-fh-t' + (long ? ' bg-fh-t--long' : '') + '">' + title + '</span>' + (sub ? '<span class="bg-fh-s">' + sub + '</span>' : '') + '</span>' +
              right +
            '</div>' +
            chips +
            '<div class="bg-fh-acts">' +
              '<button class="bg-btn hl-bump bg-fh-act" type="button" title="Fist bump" aria-pressed="false">""" + ICON_BUMP + r"""Fist bump<span class="cnt"></span></button>' +
              '<button class="bg-btn hl-cmt-toggle bg-fh-act" type="button" title="Comment">""" + ICON_CMT + r"""Comment<span class="cnt"></span></button>' +
            '</div>' +
            '<div class="hl-bumpers bg-fh-bumpers" style="display:none"></div>' +
            '<div class="hl-comments" style="display:none">' +
              '<div class="hl-cmt-list"></div>' +
              '<div style="display:flex;gap:6px;margin-top:4px;align-items:center">' +
                '<input class="hl-cmt-input" placeholder="Add a comment…" maxlength="280" style="flex:1;min-width:0;font-size:12px;padding:6px 8px">' +
                '<button class="bg-btn bg-btn--primary hl-cmt-send" type="button">Send</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('') +
        (_hlTiles.length > HL_PREVIEW ? '<button id="home-highlights-showmore" class="bg-btn bg-btn--full bg-btn--sm small" type="button">' + (_hlExpanded ? 'Show fewer' : 'Show more (' + Math.min(_hlTiles.length, HL_MAX) + ')') + '</button>' : '');
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }',
         '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        (BOARD_HEAD_OLD, BOARD_HEAD_NEW, 'board head'),
        (MSG_HEAD_OLD, MSG_HEAD_NEW, 'msg head'),
        (MSG_TAIL_OLD, MSG_TAIL_NEW, 'msg tail'),
        # item fields the tiles need: who, course, gross / to-par
        ("items.push({ w: 3.5, type: 'finished', txt: displayFirst(p) + ' finished — ' + gross + tpStr + ' at ' + course, t: x.t, key: gc + '|finished|' + p.id, mine: isMine });",
         "items.push({ w: 3.5, type: 'finished', txt: displayFirst(p) + ' finished — ' + gross + tpStr + ' at ' + course, t: x.t, key: gc + '|finished|' + p.id, mine: isMine, pname: p.name, pfirst: displayFirst(p), course: g.course || '', gross: gross, tp: holesWithPar ? toPar : null });   // v2124: tile fields", 'finished fields'),
        ("txt: 'HOLE-IN-ONE — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|ace|' + p.id + '|' + h, mine: isMine });",
         "txt: 'HOLE-IN-ONE — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|ace|' + p.id + '|' + h, mine: isMine, pname: p.name, pfirst: displayFirst(p), course: g.course || '' });", 'ace fields'),
        ("txt: 'Eagle — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|eagle|' + p.id + '|' + h, mine: isMine });",
         "txt: 'Eagle — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|eagle|' + p.id + '|' + h, mine: isMine, pname: p.name, pfirst: displayFirst(p), course: g.course || '' });", 'eagle fields'),
        ("txt: 'Birdie — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|birdie|' + p.id + '|' + h, mine: isMine });",
         "txt: 'Birdie — ' + displayFirst(p) + ', #' + (h + 1) + ' at ' + course, t: x.t, key: gc + '|birdie|' + p.id + '|' + h, mine: isMine, pname: p.name, pfirst: displayFirst(p), course: g.course || '' });", 'birdie fields'),
        # reactions: class toggle on the tile button instead of inline colours; no emoji
        ("      bumpBtn.style.background = iBumped ? 'var(--accent)' : 'transparent';\n      bumpBtn.style.color = iBumped ? '#fff' : 'var(--text-muted)';",
         "      if (bumpBtn.classList.contains('bg-fh-act')) { bumpBtn.classList.toggle('is-on', iBumped); bumpBtn.setAttribute('aria-pressed', iBumped ? 'true' : 'false'); }   // v2124\n"
         "      else { bumpBtn.style.background = iBumped ? 'var(--accent)' : 'transparent'; bumpBtn.style.color = iBumped ? '#fff' : 'var(--text-muted)'; }", 'bump class'),
        ("if (firsts.length) { bm.textContent = '👊 ' + firsts.join(', '); bm.style.display = ''; }",
         "if (firsts.length) { bm.textContent = (bm.classList.contains('bg-fh-bumpers') ? 'Fist bumps from ' : '👊 ') + firsts.join(', '); bm.style.display = ''; }", 'bumpers text'),
        (": '<div class=\"small-text\" style=\"color:var(--text-muted)\">No comments yet — say something 👊</div>';",
         ": '<div class=\"small-text\" style=\"color:var(--text-muted)\">No comments yet — say something.</div>';", 'no-comments text'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)

    # highlights paint: from the _hlShown line through the closing of hlEl.innerHTML
    a = "      const _hlShown = items.slice(0, _hlExpanded ? HL_MAX : HL_PREVIEW);\n"
    b = "        '</div>';\n      { const _hlBtn = document.getElementById('home-highlights-showmore');"
    assert src.count(a) == 1 and src.count(b) == 1, (path, 'hl paint')
    i = src.index(a); j = src.index(b)
    src = src[:i] + HL_TILES + src[j + len("        '</div>';\n"):]

    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
