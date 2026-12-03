#!/usr/bin/env python3
# v2179 overnight QA (ui) -- 02: runtime no-emoji for titles + dark-mode contrast fixes + small a11y/layout fixes.
#  a) bgBtnTidy (v2160/v2161) also strips a LEADING emoji from h1-h4, <summary> and the modal/wizard title classes,
#     so titles built at runtime (Info modal "👑 Banker", "⚙️Additional settings", "🃏Junk") lose theirs too.
#     Its regex also gains ⬅/⬇ (U+2B05/2B07): "⬇ Or try auto-import from OpenStreetMap" kept its arrow.
#  b) Dark mode's red->orange / green->bright pass (v1787/v1798) skipped text sitting on a LIGHT background:
#     the white TOURNEY / LEAGUE tags on the blue live-round card went #4ade80 / #ff8c42 on white (1.7:1 / 2.2:1).
#  c) Contrast: .gps-panel h3 is brand-dark blue on the always-dark GPS panel (1.9:1) -> light blue;
#     dark "Live"/"active" pill green #0f6e56 on #264135 (1.8:1) -> #4ade80; dark .bg-gt-pill brand blue on its
#     own tint (3.8:1) -> #7bb6e8 (~6:1).
#     A title whose emoji sits in its own icon box (.t2-crow-img / .gg-crow-ico) keeps it -- the box would be left empty.
#  d) Tournament wizard step dots get aria-labels (the done ones read only "✓").
#  e) Event Leaderboard Quota rows at 320px: the "VS QUOTA" box label shrinks so +25 Units stops spilling past the tile.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 02_....py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
EDITS = [
 # a) regex
 ("const _BG_BTN_RX = /^(\\s*)(?:(?:\\d️?⃣|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B50}\\u{2B06}\\u{23E9}-\\u{23FA}\\u{231A}\\u{231B}])️?\\s*)+/u;",
  "const _BG_BTN_RX = /^(\\s*)(?:(?:\\d️?⃣|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B50}\\u{2B05}-\\u{2B07}\\u{2139}\\u{23E9}-\\u{23FA}\\u{231A}\\u{231B}])️?\\s*)+/u;   // v2179 overnight QA: + ⬅/⬇/ℹ️ (the GPS \"⬇ Or try auto-import\" and \"ℹ️ About Bad Golf\" buttons kept theirs)\n"
  "const _BG_TITLE_SEL = 'h1, h2, h3, h4, summary, .bg-info-modal-title, .t2-wiz-title, .course-list-group-label, .t2-bets-heading-tourney, .t2-bets-heading-group';   // v2179 overnight QA: titles lose a leading emoji too (Tyler: no emoji on section titles)"),
 ("    if (root.matches && root.matches('button, [role=\"button\"]')) _bgBtnTidyOne(root, _BG_BTN_RX);\n    const up = root.closest && root.closest('button, [role=\"button\"]'); if (up && up !== root) _bgBtnTidyOne(up, _BG_BTN_RX);\n    root.querySelectorAll('button, [role=\"button\"]').forEach(b => _bgBtnTidyOne(b, _BG_BTN_RX));",
  "    const _sel = 'button, [role=\"button\"], ' + _BG_TITLE_SEL;   // v2179 overnight QA: buttons AND titles\n    if (root.matches && root.matches(_sel)) _bgBtnTidyOne(root, _BG_BTN_RX);\n    const up = root.closest && root.closest(_sel); if (up && up !== root) _bgBtnTidyOne(up, _BG_BTN_RX);\n    root.querySelectorAll(_sel).forEach(b => _bgBtnTidyOne(b, _BG_BTN_RX));"),
 # b) dark tagger
 ("      var r = +m[0], g = +m[1], b = +m[2];\n      if (r >= 150 && g < 130 && b < 130 && (r - g) > 60 && (r - b) > 60) el.classList.add('bg-dk-red');",
  "      var r = +m[0], g = +m[1], b = +m[2];\n"
  "      // v2179 overnight QA: text on a LIGHT chip (the white TOURNEY / LEAGUE tags on the blue live card) keeps its dark colour --\n"
  "      // bright green / orange on white was 1.7:1. Only checked for the red/green candidates, so the pass stays cheap.\n"
  "      if (((r >= 150 && g < 130 && b < 130 && (r - g) > 60 && (r - b) > 60) || (g >= 100 && (g - r) > 40 && (g - b) > 25 && r < 160))) {\n"
  "        try { var _n = el, _i = 0; while (_n && _n.nodeType === 1 && _i < 8) { var _bc = (getComputedStyle(_n).backgroundColor || '').match(/[\\d.]+/g); if (_bc && (_bc.length < 4 || +_bc[3] > 0.5)) { if ((+_bc[0] + +_bc[1] + +_bc[2]) / 3 > 200) return; break; } _n = _n.parentElement; _i++; } } catch (e) {}\n"
  "      }\n"
  "      if (r >= 150 && g < 130 && b < 130 && (r - g) > 60 && (r - b) > 60) el.classList.add('bg-dk-red');"),
 # c) contrast CSS
 ("  .gps-panel h3 { font-size: 18px; font-weight: 700; margin-bottom: 6px; color: var(--bg-brand-dark); }",
  "  .gps-panel h3 { font-size: 18px; font-weight: 700; margin-bottom: 6px; color: var(--bg-brand-dark); }\n"
  "  .gps-panel h3 { color: #7bb6e8; }   /* v2179 overnight QA: the panel is always dark - brand-dark blue on it read 1.9:1 */"),
 ("  .bg-pill-live{ background:var(--bgx-surf-93); color:#0f6e56; }",
  "  .bg-pill-live{ background:var(--bgx-surf-93); color:#0f6e56; }\n"
  "  :root[data-theme=\"dark\"] .bg-pill-live{ color:#4ade80; }   /* v2179 overnight QA: was #0f6e56 on #264135 (1.8:1) */\n"
  "  :root[data-theme=\"dark\"] .bg-gt-pill{ color:#7bb6e8; }   /* v2179 overnight QA: game-tile pills, brand blue on its own tint was 3.8:1 */"),
 # d) wizard dots
 ("(isCur ? '' : '') + (reachable ? '' : ' lk') + '\" data-wi=\"' + i + '\"' + (reachable ? '' : ' disabled') + '>'", None),
 # e) quota row
 ("  @container (max-width: 340px) { .bg-qf-row .bg-qf-res { min-width: 48px; padding: 4px 6px; } .bg-qf-row .bg-fs-amt { font-size: 19px; } }",
  "  @container (max-width: 340px) { .bg-qf-row .bg-qf-res { min-width: 48px; padding: 4px 6px; } .bg-qf-row .bg-fs-amt { font-size: 19px; } }\n"
  "  @container (max-width: 340px) { .bg-qf-row .bg-qf-res span { font-size: 9px; letter-spacing: 0; } }   /* v2179 overnight QA: at 320px the VS QUOTA label pushed +25 Units past the tile */"),
]
EDITS.append(("      if (n.parentElement && n.parentElement.closest('.bg-ss-av, .bg-gt-ic')) break;",
  "      if (n.parentElement && n.parentElement.closest('.bg-ss-av, .bg-gt-ic, .t2-crow-img, .gg-crow-ico, [data-keep-icon]')) break;   // v2179 overnight QA: a title's own icon box (Info / Configure Day rows) keeps its icon"))
D_OLD = "(isCur ? ' cur' : '') + (reachable ? '' : ' lk') + '\" data-wi=\"' + i + '\"' + (reachable ? '' : ' disabled') + '>'"
D_NEW = "(isCur ? ' cur' : '') + (reachable ? '' : ' lk') + '\" data-wi=\"' + i + '\" aria-label=\"Step ' + (i + 1) + (done ? ', done' : '') + (isCur ? ', current' : '') + '\"' + (reachable ? '' : ' disabled') + '>'   /* v2179 overnight QA: the done dots read only a check mark */ + ''"
EDITS = [e for e in EDITS if e[1] is not None] + [(D_OLD, D_NEW)]
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, src.count(old), old[:100])
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print(f, 'ok', len(EDITS), 'edits')
