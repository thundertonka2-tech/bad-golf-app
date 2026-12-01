#!/usr/bin/env python3
"""v2131 (Tyler, 12/1: "Lets go with C but keep the icons for the badges"; locked badges shown by default;
the how-to line only when you tap a badge).

Badges tab, design canvas option C, with the real badge artwork (bgBadgeCoin):
  * header "Bad Golf Badges" + "13 of 77" (+ "3 NEW")
  * Recently earned: swipe cards, newest first (record.last || record.first), big coin with its
    xN / level pip, name, date (· N× / Level II), NEW tag while unseen
  * Almost there: levelled badges not yet maxed, closest to the next level first (top 3): coin,
    "Regulars II", "7 / 10", "3 more to Level II" (the how-to line only on tap), progress bar in the category colour
  * All badges: per category "Bad Golf · 4 of 21" and a grid of coins, earned first, locked greyed
  * every coin / card opens the existing badge sheet (bgOpenBadge); seen / backfill / recompute
    logic in renderBadgesTab is untouched -- only the markup it paints changes

Run:  python3 scripts/patch_v2131_badges_tab_recent_almost.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2130', 'v2026.11.2131'

CSS = r"""
  /* v2131: Badges tab - option C (recently earned, almost there, all badges) */
  .bgb-hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:4px 0 12px}
  .bgb-hd h2{margin:0}
  .bgb-cnt{font-size:13px;color:var(--bg-text-muted);white-space:nowrap}
  .bgb-cnt b{color:#b91c1c;font-weight:800;margin-left:6px}
  .bgb-sec{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:16px 0 8px}
  .bgb-sec > span:first-child{font-size:15px;font-weight:700;color:var(--bg-text)}
  .bgb-sec > span + span{font-size:13px;color:var(--bg-text-muted)}
  .bgb-strip{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;margin:0 -2px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
  .bgb-strip .bg-btn.bgb-rc{flex:none;width:138px;scroll-snap-align:start;position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 10px 12px !important;background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;border-radius:18px !important;color:var(--bg-text) !important;box-shadow:0 1px 2px rgba(15,27,45,.06) !important;min-height:0;white-space:normal}
  .bgb-rc-new{position:absolute;top:8px;left:8px;background:#fdeeee;color:#b91c1c;font-size:10px;font-weight:800;letter-spacing:.05em;border-radius:7px;padding:2px 6px}
  :root[data-theme="dark"] .bgb-rc-new{background:#5a2122;color:#fca5a5}
  .bgb-rc-nm{font-size:14px;font-weight:700;text-align:center;line-height:1.2}
  .bgb-rc-when{font-size:12px;color:var(--bg-text-muted);text-align:center}
  .bgb-empty{background:var(--bg-surface);border:1px dashed var(--bg-border);border-radius:16px;padding:16px;font-size:13px;color:var(--bg-text-muted);text-align:center}
  .bg-btn.bgb-al{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;justify-content:flex-start;background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;border-radius:16px !important;padding:12px !important;margin:0 0 10px !important;color:var(--bg-text) !important;box-shadow:0 1px 2px rgba(15,27,45,.06) !important;min-height:0;white-space:normal}
  .bgb-al-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
  .bgb-al-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
  .bgb-al-nm{font-size:15px;font-weight:700}
  .bgb-al-pr{font-size:13px;font-weight:700;white-space:nowrap}
  .bgb-al-how{font-size:13px;color:var(--bg-text-muted);line-height:1.35}
  .bgb-bar{height:6px;border-radius:3px;background:var(--bg-surface-sunk, #e8eef7);overflow:hidden}
  .bgb-bar > span{display:block;height:100%;border-radius:3px}
  .bgb-cat{background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:18px;padding:14px;margin:0 0 10px;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bgb-cat-hd{display:flex;align-items:center;gap:8px;margin:0 0 12px}
  .bgb-cat-dot{width:10px;height:10px;border-radius:50%;flex:none}
  .bgb-cat-nm{font-size:15px;font-weight:700;flex:1;min-width:0}
  .bgb-cat-ct{font-size:13px;color:var(--bg-text-muted)}
  .bgb-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:12px 8px;justify-items:center}
  .bgb-wall .bg-btn.bgb-w{border:0 !important;background:transparent !important;box-shadow:none !important;padding:0 !important;min-height:0;width:auto;line-height:0}
  .bgb-wall .bdg-coin.off{opacity:.55;filter:grayscale(1)}
  @media (max-width: 374px){ .bgb-strip .bg-btn.bgb-rc{width:124px} .bgb-wall{grid-template-columns:repeat(auto-fill,minmax(46px,1fr))} }"""

HELPER = r"""/* v2131 (Tyler, 12/1): Badges tab option C, real badge artwork. Markup only -- renderBadgesTab
   still owns the seen / backfill / recompute passes. */
function bgBadgesTabHtml(st, earned, unseen) {
  const rec = id => (st.badges || {})[id] || null;
  const whenOf = r => { const v = r && (r.last || r.first); const n = (typeof v === 'number') ? v : (v ? Date.parse(v) : 0); return isNaN(n) ? 0 : n; };
  let h = '<div class="bgb-hd"><h2>Bad Golf Badges</h2><span class="bgb-cnt">' + earned.length + ' of ' + BG_BADGES.length + (unseen.length ? '<b>' + unseen.length + ' NEW</b>' : '') + '</span></div>';
  // Recently earned
  const recent = earned.slice().sort((a, b) => whenOf(rec(b.id)) - whenOf(rec(a.id))).slice(0, 10);
  h += '<div class="bgb-sec"><span>Recently earned</span>' + (earned.length > recent.length ? '<span>' + recent.length + ' newest</span>' : '') + '</div>';
  if (recent.length) {
    h += '<div class="bgb-strip">' + recent.map(b => {
      const r = rec(b.id);
      const lvl = (b.thresholds && r && r.level) ? ('Level ' + BG_BADGE_ROMAN[r.level - 1]) : '';
      const when = bgBadgeDate(r && (r.last || r.first)) + (lvl ? ' · ' + lvl : ((r && r.count > 1 && !b.thresholds) ? ' · ' + r.count + '×' : ''));
      return '<button type="button" class="bg-btn bgb-rc" onclick="bgOpenBadge(\'' + b.id + '\')" aria-label="' + escAttr(b.name + (r && r.seen === false ? ', new' : '')) + '">' +
        (r && r.seen === false ? '<span class="bgb-rc-new">NEW</span>' : '') +
        bgBadgeCoin(b, 72, r) +
        '<span class="bgb-rc-nm">' + escapeHtml(b.name) + '</span><span class="bgb-rc-when">' + escapeHtml(when) + '</span></button>';
    }).join('') + '</div>';
  } else {
    h += '<div class="bgb-empty">Finish a round to earn your first badge.</div>';
  }
  // Almost there: levelled badges with a next level to reach
  const close = BG_BADGES.filter(b => Array.isArray(b.thresholds) && b.thresholds.length).map(b => {
    const r = rec(b.id); const lvl = (r && r.level) || 0; const n = (r && (r.n != null ? r.n : r.count)) || 0;
    const next = b.thresholds[lvl]; if (next == null) return null;
    return { b, r, lvl, n, next, pct: Math.max(0, Math.min(1, n / next)) };
  }).filter(Boolean).sort((a, b) => b.pct - a.pct).slice(0, 3);
  if (close.length) {
    h += '<div class="bgb-sec"><span>Almost there</span></div>';
    h += close.map(x => {
      const c = BG_BADGE_CATS[x.b.cat] || { color: 'var(--bg-brand)' };
      return '<button type="button" class="bg-btn bgb-al" onclick="bgOpenBadge(\'' + x.b.id + '\')">' + bgBadgeCoin(x.b, 48, x.r) +
        '<span class="bgb-al-mid"><span class="bgb-al-top"><span class="bgb-al-nm">' + escapeHtml(x.b.name) + ' ' + BG_BADGE_ROMAN[x.lvl] + '</span>' +
          '<span class="bgb-al-pr" style="color:' + c.color + '">' + x.n + ' / ' + x.next + '</span></span>' +
          '<span class="bgb-al-how">' + (x.next - x.n) + ' more to ' + (x.lvl ? 'Level ' + BG_BADGE_ROMAN[x.lvl] : 'earn it') + '</span>' +   /* Tyler: the how-to line only when you tap */
          '<span class="bgb-bar"><span style="width:' + Math.round(x.pct * 100) + '%;background:' + c.color + '"></span></span></span></button>';
    }).join('');
  }
  // All badges, by category, earned first
  h += '<div class="bgb-sec"><span>All badges</span><span>Tap one to see how to earn it</span></div>';
  Object.keys(BG_BADGE_CATS).forEach(k => {
    const c = BG_BADGE_CATS[k];
    const items = BG_BADGES.filter(b => b.cat === k);
    const got = items.filter(b => earned.indexOf(b) >= 0);
    const sorted = got.concat(items.filter(b => got.indexOf(b) < 0));
    h += '<div class="bgb-cat"><div class="bgb-cat-hd"><span class="bgb-cat-dot" style="background:' + c.color + '"></span><span class="bgb-cat-nm">' + escapeHtml(c.name) + '</span><span class="bgb-cat-ct">' + got.length + ' of ' + items.length + '</span></div>' +
      '<div class="bgb-wall">' + sorted.map(b => {
        const r = rec(b.id); const on = got.indexOf(b) >= 0;
        return '<button type="button" class="bg-btn bgb-w" onclick="bgOpenBadge(\'' + b.id + '\')" aria-label="' + escAttr(b.name + (on ? '' : ', locked')) + '" title="' + escAttr(b.name) + '">' + bgBadgeCoin(b, 52, on ? r : null, { newDot: true }) + '</button>';
      }).join('') + '</div></div>';
  });
  return h;
}
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }', '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        ('async function renderBadgesTab() {', HELPER + 'async function renderBadgesTab() {', 'helper'),
        ("      h += '</details>';   // v1699\n    });\n    el.innerHTML = h;",
         "      h += '</details>';   // v1699\n    });\n    try { h = bgBadgesTabHtml(st, earned, unseen); } catch (eT) { console.warn('badges C', eT); }   // v2131: option C; the old list stays as the fallback\n    el.innerHTML = h;", 'swap'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
