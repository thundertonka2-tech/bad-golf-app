#!/usr/bin/env python3
"""v2469, part 2 (Tyler 12/29), the tourney card: a day's title is its date, with the players' bubbles in place of "Apr 26 - 1 group"; the second Leaderboard button is gone; Quota and Stableford
open to the whole field (no "Full standings" link), and on a leaderboard the tile itself opens. The corner X could hide a second question that opened right after it. Run after part 1. Safe to run twice."""
R = [
 (r"""  return _bgPotHeadHtml(r, r.live).replace('<div class="bg-pot-tile"', '<div class="bg-pot-tile" data-pool="' + (/^Quota/.test(String(r.pot)) ? 'quota' : 'stableford') + '"') + '<div class="bg-pot-win">' + A.map(row).join('') + '</div>' + (B.length || say ? '<details class="bg-pot-more bg-pot-all"><summary>Full standings</summary>' + B.map(row).join('') + (say ? '<div class="bg-pot-det">' + E(bgT(say)) + '</div>' : '') + '</details>' : '') + '</div>';
}""",
  r"""  const pk = 'data-pool="' + (/^Quota/.test(String(r.pot)) ? 'quota' : 'stableford') + '"', hd = _bgPotHeadHtml(r, r.live), rest = B.map(row).join('') + (say ? '<div class="bg-pot-det">' + E(bgT(say)) + '</div>' : ''), win = '<div class="bg-pot-win">' + A.map(row).join('');
  if (r._all || !rest) return hd.replace('<div class="bg-pot-tile"', '<div class="bg-pot-tile" ' + pk) + win + rest + '</div></div>';   // v2469: opened from its own row: everyone at once
  const k = String(r.pot) + '|' + String(r.sub || '');   // on a leaderboard the tile itself opens: a tap on the winner shows the field
  return hd.replace('<div class="bg-pot-tile"', '<details class="bg-pot-tile bg-pot-pl" data-pk="' + escAttr(k) + '" ' + pk + ((window._bgPlOpen || {})[k] ? ' open' : '')).replace('<div class="bg-pot-top">', '<summary><div class="bg-pot-top">').replace(/<\/div>$/, '<span class="t2-grp-caret" aria-hidden="true">\u25BE</span></div>') + win + '</div></summary><div class="bg-pot-win bg-pot-rest">' + rest + '</div></details>';
}
document.addEventListener('click', e => { try { const s = e.target && e.target.closest && e.target.closest('details.bg-pot-pl > summary'); if (s) { const d = s.parentElement; (window._bgPlOpen = window._bgPlOpen || {})[d.dataset.pk] = d.open ? 0 : 1; } } catch (x) {} }, true);   // stays open when the leaderboard refreshes"""),
 ("h = _bgPotTableHtml([r]), a", "h = _bgPotTableHtml([r.pq ? Object.assign({}, r, { _all: 1 }) : r]), a"),
 (".bg-pot-all > summary{padding-top:8px}", "details.bg-pot-pl > summary{list-style:none;cursor:pointer}details.bg-pot-pl > summary::-webkit-details-marker{display:none}.bg-pot-pl > summary .t2-grp-caret{flex:0 0 auto;opacity:.6;transition:transform .15s}.bg-pot-pl[open] > summary .t2-grp-caret{transform:rotate(180deg)}.bg-pot-tile .bg-pot-rest{margin-top:0}.bg-pot-win > .bg-pot-det{border-top:1px solid var(--bg-border);padding-top:8px}"),
 (r"""              '<span class="bg-t2x-gt">Day ' + d + '</span>' +
              '<span class="bg-t2x-meta">' + _dPill + '<span>' + (st.date ? t2esc(st.date) + ' \u00b7 ' : '') + st.n + ' group' + (st.n === 1 ? '' : 's') + '</span></span>'""",
  r"""              '<span class="bg-t2x-gt">' + _dTitle(st, d) + '</span>' +
              '<span class="bg-t2x-meta bg-t2x-dm">' + _dPill + bgT2xAvs([...new Set([].concat.apply([], st.gs.map(i => (i && i.memberNames) || [])))], true) + '</span>'"""),
 ("        groupLine = _dayNums.map((d, di) => {", r"""        /* v2469: the date is the title; two rounds on one date also say the course, or they would read the same */
        const _dTitle = (st, d) => { const x = st.ymd ? new Date(st.ymd + 'T00:00:00') : null; if (!x || isNaN(x)) return '<span>Day ' + d + '</span>'; const two = _dayNums.filter(n => _ds[n] && _ds[n].ymd === st.ymd).length > 1, c = (((t.settings || {}).dayCourses || {})[d] || {}).name; return '<span data-noi18n>' + t2esc(x.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })) + (two ? ' \u00b7 ' + t2esc(c || bgT('Day ' + d)) : '') + '</span>'; };
        groupLine = _dayNums.map((d, di) => {"""),
 (r"""function bgT2xAvs(names) {
  try {
    const list = (names || []).filter(Boolean); if (!list.length) return '';
    return '<span class="bg-t2x-gav">' + list.slice(0, 6).map(n => bgAvCircleHtml({ name: String(n) }, 'bg-ss-av', 'bg-ss-av-photo')).join('') + '</span>';""",
  r"""function bgT2xAvs(names, more) {   // v2469: more = say how many did not fit
  try {
    const list = (names || []).filter(Boolean); if (!list.length) return '';
    return '<span class="bg-t2x-gav">' + list.slice(0, 6).map(n => bgAvCircleHtml({ name: String(n) }, 'bg-ss-av', 'bg-ss-av-photo')).join('') + (more && list.length > 6 ? '<span class="bg-t2x-more" data-noi18n>+' + (list.length - 6) + '</span>' : '') + '</span>';"""),
 ("  .bg-t2x-meta{display:flex;", "  .bg-t2x-dm{margin-top:4px}.bg-t2x-more{align-self:center;margin-left:6px;font-size:13px;font-weight:700;color:var(--bg-text-muted)}\n  .bg-t2x-meta{display:flex;"),
 ("            c.click();\n", "            var wired = !!(c.onclick || c.getAttribute('onclick'));   // v2469: read before the tap -- a question clears its own handler, and the late close below then hid the next question\n            c.click();\n"),
 ("            if (!c.onclick && !c.getAttribute('onclick')) setTimeout(function () { try { if (ov.isConnected && x.isConnected", "            if (!wired) setTimeout(function () { try { if (ov.isConnected && x.isConnected"),
 (r"""      (_finishedish(t, _idx)
        ? '<button class="bg-btn bg-btn--full full t2-row-total" data-id="' + escAttr(t.id) + '" style="margin-top:10px;white-space:normal;line-height:1.25">Tourney leaderboard</button>'
        : '') +
""", "      // v2469 (Tyler): gone -- the Leaderboard button at the top of the card opens the same screen\n")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'bg-pot-pl' in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    L = s.split('\n'); i = [k for k, l in enumerate(L) if "#t2-list .t2-row-total'" in l]; assert len(i) == 1; del L[i[0]]; s = '\n'.join(L)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
