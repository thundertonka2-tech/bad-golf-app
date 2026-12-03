#!/usr/bin/env python3
# v2182 Tyler decision Q30: every emoji-only icon becomes an outline SVG from the #bn2-* sprite (same 24x24 stroke-only
# drawing as the tab bar and the More sheet; the CSS supplies fill:none, the stroke and its width):
#   - Score screen: the ✏️ (edit settings), 📨 (share join link) and 📷 (album photo) icon buttons
#   - Info screen: the game-group / section icon boxes (🏌️ 👥 🃏 🎯 📘 📊 🏆, plus 🏅 Leagues and 🧭 Good to know so the
#     column is one set) -- the per-game tile icons inside the groups are untouched
#   - Info screen: the 📘 User / 🛠 Admin Documentation links (and the 🔒 Privacy / 📄 Terms pair in the same card)
# New sprite symbols: bn2-camera, bn2-send, bn2-cards, bn2-target, bn2-book, bn2-tool, bn2-lock, bn2-doc.
# Reused: bn2-score (pencil), bn2-user, bn2-crew, bn2-chart, bn2-trophy, bn2-medal, bn2-bulb.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 03_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
I = lambda sym, extra='': '<svg class="bg-ico2' + extra + '" aria-hidden="true"><use href="#bn2-' + sym + '"/></svg>'
EDITS = [
    # --- sprite: new outline symbols, drawn like their neighbours (stroke only, round caps from the CSS) ---
    ('  <symbol id="bn-score" viewBox="0 0 24 24">',
     '  <!-- v2182 Tyler decision Q30: outline icons for the last emoji-only icons (Score buttons, Info sections, doc links) -->\n'
     '  <symbol id="bn2-camera" viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.2" r="3.6"/></symbol>\n'
     '  <symbol id="bn2-send" viewBox="0 0 24 24"><path d="M21 3L10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/></symbol>\n'
     '  <symbol id="bn2-cards" viewBox="0 0 24 24"><rect x="9.5" y="3.5" width="10" height="14.5" rx="1.8"/><path d="M7.5 6.6L5 7.3a1.8 1.8 0 0 0-1.2 2.2l2.9 10.7a1.8 1.8 0 0 0 2.2 1.3l5.4-1.5"/><path d="M14.5 8.2l-1.7 2.5 1.7 2.5 1.7-2.5z"/></symbol>\n'
     '  <symbol id="bn2-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/></symbol>\n'
     '  <symbol id="bn2-book" viewBox="0 0 24 24"><path d="M5 18.5V5.5A1.5 1.5 0 0 1 6.5 4H19v13H6.5A1.5 1.5 0 0 0 5 18.5 1.5 1.5 0 0 0 6.5 20H19"/><path d="M9 8h6M9 11h4"/></symbol>\n'
     '  <symbol id="bn2-tool" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.3 6.3a2.1 2.1 0 0 1-3-3l6.3-6.3a6 6 0 0 1 7.9-7.9z"/></symbol>\n'
     '  <symbol id="bn2-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></symbol>\n'
     '  <symbol id="bn2-doc" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h5"/></symbol>\n'
     '  <symbol id="bn-score" viewBox="0 0 24 24">'),
    # --- CSS: the icon at the button's own text colour, tab-bar weight ---
    ('  #btn-sc-photo { border-radius: 12px; font-size: 21px; padding: 0; }',
     '  #btn-sc-photo { border-radius: 12px; font-size: 21px; padding: 0; }\n'
     '  /* v2182 Tyler decision Q30: outline sprite icons in place of emoji-only icons (same stroke as the tab bar) */\n'
     '  .bg-ico2 { width: 22px; height: 22px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; vertical-align: middle; pointer-events: none; }\n'
     '  #btn-sc-photo, #btn-share-join-score, #btn-edit-settings-score { display: inline-flex; align-items: center; justify-content: center; }\n'
     '  .gg-crow-ico .bg-ico2 { width: 21px; height: 21px; stroke: var(--bg-brand); stroke-width: 1.7; }\n'
     '  .bg-doc-link .bg-ico2 { width: 18px; height: 18px; margin: -3px 7px 0 0; stroke-width: 1.9; }\n'
     '  .bg-doc-link--sm .bg-ico2 { width: 15px; height: 15px; margin: -2px 5px 0 0; }'),
    # --- Score screen icon buttons ---
    ('title="Invite players — share the join link" style="flex:0 0 auto;width:54px;line-height:1" onclick="shareGameInvite()">📨</button>',
     'title="Invite players — share the join link" style="flex:0 0 auto;width:54px;line-height:1" onclick="shareGameInvite()">' + I('send') + '</button>   <!-- v2182 Tyler decision Q30: outline icon, not 📨 -->'),
    ("title=\"Edit current round's settings\" style=\"display:none;flex:0 0 auto;width:54px;line-height:1\">✏️</button>",
     "title=\"Edit current round's settings\" style=\"display:none;flex:0 0 auto;width:54px;line-height:1\">" + I('score') + '</button>   <!-- v2182 Tyler decision Q30: outline pencil, not ✏️ -->'),
    ('style="display:none;flex:0 0 56px;margin-top:10px">📷</button>',
     'style="display:none;flex:0 0 56px;margin-top:10px">' + I('camera') + '</button>   <!-- v2182 Tyler decision Q30: outline camera, not 📷 -->'),
    # --- Info: documentation + legal links ---
    ('>📘 User Documentation</a>', ' class="bg-doc-link">' + I('book') + 'User Documentation</a>'),
    ('>🛠 Admin Documentation</a>', ' class="bg-doc-link">' + I('tool') + 'Admin Documentation</a>'),
    ('>🔒 Privacy Policy</a>', ' class="bg-doc-link bg-doc-link--sm">' + I('lock') + 'Privacy Policy</a>'),
    ('>📄 Terms of Service</a>', ' class="bg-doc-link bg-doc-link--sm">' + I('doc') + 'Terms of Service</a>'),
    # --- Info: the section icon boxes ---
    ("s.innerHTML = '<span class=\"t2-crow-img gg-crow-ico\">' + _icoTxt + '</span>' +",
     "s.innerHTML = '<span class=\"t2-crow-img gg-crow-ico\">' + _bgInfoSecIco(_icoTxt) + '</span>' +   // v2182 Tyler decision Q30: outline icon"),
    ('function bgBuildInfoBets() {',
     "// v2182 Tyler decision Q30: the Info section icon boxes draw an outline sprite icon instead of the emoji. Keyed on the\n"
     "// section's emoji (never translated), so it holds in every language; anything unknown gets the book.\n"
     "function _bgInfoSecIco(emo) {\n"
     "  try {\n"
     "    const k = String(emo || '').replace(/\\uFE0F/g, '').trim();\n"
     "    const M = { '\\uD83C\\uDFCC': 'user', '\\uD83D\\uDC65': 'crew', '\\uD83C\\uDCCF': 'cards', '\\uD83C\\uDFAF': 'target', '\\uD83D\\uDCD8': 'book',\n"
     "      '\\uD83D\\uDCCA': 'chart', '\\uD83C\\uDFC6': 'trophy', '\\uD83C\\uDFC5': 'medal', '\\uD83E\\uDDED': 'bulb' };\n"
     "    return '<svg class=\"bg-ico2\" aria-hidden=\"true\"><use href=\"#bn2-' + (M[k] || 'book') + '\"/></svg>';\n"
     "  } catch (e) { return emo || ''; }\n"
     "}\n"
     'function bgBuildInfoBets() {'),
]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:70], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
