#!/usr/bin/env python3
"""v2123 (Tyler, 12/1): Home "Your rounds" and the Rounds tab lists become tiles.

Picked from the design canvas "Bad Golf - Your Rounds redesign options" (Final = A + live card):
  * every round is a tile: date block, course, avatars of who played, gross in big type
  * a live round I am in is a blue card at the top with a Join round button
    ("Resume scoring" when this phone is the one keeping score)
  * tournament rounds are green, league rounds red, casual rounds stay plain; no trophy
  * home / away is a small muted house / map-pin icon in front of the course name
  * the Rounds tab lists (Regular / Tournament / League) use the same tiles and live card

Run:  python3 scripts/patch_v2123_your_rounds_tiles.py golf-app.html www/index.html
"""
import sys

OLD_VER, NEW_VER = 'v2026.11.2122', 'v2026.11.2123'

CSS = r"""
  /* v2123: round tiles (Home > Your rounds, Rounds tab) + the blue live-round card */
  .bg-rt{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--bg-surface);border:1px solid var(--bg-border) !important;border-radius:16px;padding:10px 12px !important;margin:0 0 10px !important;box-shadow:0 1px 2px rgba(15,27,45,.06);box-sizing:border-box;width:100%}
  .bg-rt-main{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:3px;border-radius:12px}
  .bg-rt-date{flex:none;width:46px;padding:6px 0;border-radius:12px;background:var(--bg-brand-tint);color:var(--bg-brand);display:flex;flex-direction:column;align-items:center;line-height:1.08}
  .bg-rt-mon{font-size:11px;font-weight:700;letter-spacing:.06em}
  .bg-rt-day{font-size:21px;font-weight:800;color:var(--bg-text)}
  .bg-rt-date--none{padding:10px 0}
  .bg-rt-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
  .bg-rt-crs{display:flex;align-items:center;gap:6px;min-width:0}
  .bg-rt-ha{flex:none;color:var(--bg-text-muted)}
  .bg-rt-cn{font-weight:700;font-size:15px;color:var(--bg-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .bg-rt-tag{flex:none;font-size:10px;font-weight:800;letter-spacing:.06em;border-radius:8px;padding:2px 7px}
  .bg-rt-sub{font-size:12px;color:var(--bg-text-muted);line-height:1.4;overflow-wrap:anywhere}
  .bg-rt-ppl{display:flex;flex-wrap:wrap;align-items:center;gap:3px 6px;min-width:0}
  .bg-rt-avs{display:inline-flex;flex:none}
  .bg-rt-av{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:10px;overflow:hidden;flex-shrink:0;box-shadow:0 0 0 2px var(--bg-surface)}
  .bg-rt-av img{width:100%;height:100%;object-fit:cover;display:block}
  .bg-rt-av + .bg-rt-av{margin-left:-6px}
  .bg-rt-pn{flex:1 1 130px;font-size:12px;color:var(--bg-text-muted);line-height:1.35;min-width:0;overflow-wrap:normal}
  .bg-rt-gr{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1}
  .bg-rt-gn{font-size:30px;font-weight:800;color:var(--bg-text)}
  .bg-rt-gl{font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:4px}
  .bg-rt > .bg-btn{flex:none}
  .bg-rt-extras{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px}
  .bg-rt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .bg-rt--t{background:#eaf8ef;border-color:#86d4a3 !important}
  .bg-rt--t .bg-rt-date,.bg-rt--t .bg-rt-tag{background:#cdeedb;color:#166534}
  .bg-rt--t .bg-rt-av{box-shadow:0 0 0 2px #eaf8ef}
  .bg-rt--l{background:#fdeeee;border-color:#f2a8a8 !important}
  .bg-rt--l .bg-rt-date,.bg-rt--l .bg-rt-tag{background:#fbd6d6;color:#b91c1c}
  .bg-rt--l .bg-rt-av{box-shadow:0 0 0 2px #fdeeee}
  :root[data-theme="dark"] .bg-rt--t{background:#12301f;border-color:#2f7a4c !important}
  :root[data-theme="dark"] .bg-rt--t .bg-rt-date,:root[data-theme="dark"] .bg-rt--t .bg-rt-tag{background:#1b4a2f;color:#86efac}
  :root[data-theme="dark"] .bg-rt--t .bg-rt-av{box-shadow:0 0 0 2px #12301f}
  :root[data-theme="dark"] .bg-rt--l{background:#3a1718;border-color:#8a3434 !important}
  :root[data-theme="dark"] .bg-rt--l .bg-rt-date,:root[data-theme="dark"] .bg-rt--l .bg-rt-tag{background:#5a2122;color:#fca5a5}
  :root[data-theme="dark"] .bg-rt--l .bg-rt-av{box-shadow:0 0 0 2px #3a1718}
  :root[data-theme="dark"] .bg-rt--t .bg-rt-day,:root[data-theme="dark"] .bg-rt--l .bg-rt-day{color:var(--bg-text)}
  .bg-rl{background:var(--bg-brand);color:#fff;border:0 !important;border-radius:18px;padding:14px !important;margin:2px 0 12px !important;display:flex;flex-direction:column;gap:12px;box-shadow:0 6px 16px rgba(31,95,191,.28);box-sizing:border-box;width:100%}
  .bg-rl-main{display:flex;flex-direction:column;gap:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:3px;border-radius:12px}
  .bg-rl-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .bg-rl-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.18);border-radius:12px;padding:4px 10px;font-size:12px;font-weight:800;letter-spacing:.05em}
  .bg-rl-dot{width:8px;height:8px;border-radius:50%;background:#4ade80}
  .bg-rl-tag{font-size:10px;font-weight:800;letter-spacing:.06em;border-radius:8px;padding:3px 8px;background:#fff;color:var(--bg-brand)}
  .bg-rl--t .bg-rl-tag{color:#166534}
  .bg-rl--l .bg-rl-tag{color:#b91c1c}
  .bg-rl-row{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}
  .bg-rl-crs{display:flex;align-items:center;gap:6px;font-size:17px;font-weight:700;min-width:0}
  .bg-rl-crs .bg-rl-cn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .bg-rl .bg-rt-ha{color:#fff}
  .bg-rl-big{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1}
  .bg-rl-bn{font-size:38px;font-weight:800}
  .bg-rl-bl{font-size:12px;opacity:.92;margin-top:3px}
  .bg-rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}
  .bg-rl-p{background:rgba(255,255,255,.14);border-radius:12px;padding:7px 8px;display:flex;align-items:center;gap:6px;min-width:0}
  .bg-rl-av{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:10px;overflow:hidden;flex-shrink:0;box-shadow:0 0 0 2px #fff}
  .bg-rl-av img{width:100%;height:100%;object-fit:cover;display:block}
  .bg-rl-pn{font-size:13px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
  .bg-rl-ps{font-size:14px;font-weight:800}
  .bg-rl-sub{font-size:13px;opacity:.94;line-height:1.4;overflow-wrap:anywhere}
  .bg-rl > .bg-btn.bg-btn{background:#fff !important;color:var(--bg-brand) !important;border-color:#fff !important;font-weight:800;min-height:46px;width:100%;font-size:15px}
  .bg-rl-extras{display:flex;flex-wrap:wrap;gap:6px}
  .bg-rt-key{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:12px;color:var(--bg-text-muted);margin:2px 0 8px}
  .bg-rt-key:empty{display:none}
  .bg-rt-key > span{display:inline-flex;align-items:center;gap:5px}
  .bg-rt-sw{width:12px;height:12px;border-radius:4px;border:1px solid var(--bg-border);background:var(--bg-surface)}
  .bg-rt-sw--t{background:#eaf8ef;border-color:#86d4a3}
  .bg-rt-sw--l{background:#fdeeee;border-color:#f2a8a8}
  :root[data-theme="dark"] .bg-rt-sw--t{background:#12301f;border-color:#2f7a4c}
  :root[data-theme="dark"] .bg-rt-sw--l{background:#3a1718;border-color:#8a3434}
  @media (max-width: 374px){ .bg-rt{padding:9px 10px !important} .bg-rt-main{gap:9px} .bg-rt-date{width:40px} .bg-rt-day{font-size:18px} .bg-rt-gn{font-size:25px} .bg-rt-cn{font-size:14px} .bg-rl-bn{font-size:32px} .bg-rl-crs{font-size:16px} }"""

HELPERS = r"""/* v2123 (Tyler, 12/1): "I loved the UI updates we did for the scorecards and all the new tiles" ->
   Home "Your rounds" and the Rounds tab lists as tiles. Picked on the design canvas: A's tiles +
   B's blue live card. Gross is the big number. Tournament = green, league = red, casual plain, no
   trophy. Home / away = a small muted house / map-pin in front of the course name.
   One builder for both screens so they cannot drift. */
function bgHomeAwayIcon(courseId, courseName) {
  try {
    if (!courseId && courseName === 'Sim Games') return bgHomeAwayBadge(courseId, courseName);
    const v = bgIsHomeCourse(courseId, courseName);
    if (v === null) return '';
    const lbl = v ? 'Home course' : 'Away round';
    const path = v ? '<path d="M3 11l9-7 9 7"></path><path d="M5 10v10h14V10"></path>'
                   : '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"></path><circle cx="12" cy="9.5" r="2.5"></circle>';
    return '<svg class="bg-rt-ha" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' + lbl + '"><title>' + lbl + '</title>' + path + '</svg>';
  } catch (e) { return ''; }
}
function _bgRtWhen(v) {
  try {
    if (v == null || v === '') return null;
    let d;
    if (typeof v === 'number') d = new Date(v);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) d = new Date(v + 'T12:00:00');
    else d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  } catch (e) { return null; }
}
/* "Steve 73 · Gregory 83" -> [{name, gross}]; null when any piece is not "name number"
   (a team-ball line, "In progress", a tee time). */
function bgRtParseScoreLine(line) {
  try {
    const segs = String(line || '').split(' · ').map(x => x.trim()).filter(Boolean);
    if (!segs.length || segs.length > 12) return null;
    const out = [];
    for (const sg of segs) { const m = sg.match(/^(.+?)\s+(-?\d{1,3})$/); if (!m) return null; out.push({ name: m[1], gross: m[2] }); }
    return out;
  } catch (e) { return null; }
}
function _bgRtIsMe(nm) {
  try {
    const n = (typeof normalizeNameSegment === 'function') ? normalizeNameSegment(String(nm || '')) : String(nm || '').toLowerCase().trim();
    if (!n) return false;
    const mine = (typeof bgMyNames === 'function' ? bgMyNames() : []).map(x => (typeof normalizeNameSegment === 'function') ? normalizeNameSegment(String(x || '')) : String(x || '').toLowerCase().trim()).filter(Boolean);
    if (mine.indexOf(n) >= 0) return true;
    if (n.indexOf(' ') < 0) return mine.some(m => m.split(' ')[0] === n);   // crew lines often carry first names only
    return false;
  } catch (e) { return false; }
}
/* Other players from a score line: me (or `skip`, a friend whose Stats I am looking at) dropped,
   first names shown (full name kept for the photo). */
function bgRtOthersFromLine(line, skip) {
  const p = bgRtParseScoreLine(line); if (!p) return null;
  const _nk = (x) => String(x || '').trim().toLowerCase();
  const rest = p.filter(x => skip ? (_nk(x.name) !== _nk(skip) && _nk(x.name) !== _nk(String(skip).split(/\s+/)[0])) : !_bgRtIsMe(x.name));
  const firsts = rest.map(x => String(x.name).trim().split(/\s+/)[0]);
  return rest.map((x, i) => ({ name: (firsts.filter(f => f === firsts[i]).length > 1) ? x.name : firsts[i], full: x.name, gross: x.gross }));
}
function bgRoundTileHtml(o) {
  o = o || {};
  const type = o.type === 't' ? 't' : (o.type === 'l' ? 'l' : 'c');
  const d = _bgRtWhen(o.when);
  let mon = '', dateTxt = '';
  try { if (d) { mon = d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(); dateTxt = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + d.toLocaleDateString(); } } catch (e) {}
  const dateBox = d
    ? '<span class="bg-rt-date" aria-hidden="true"><span class="bg-rt-mon">' + escapeHtml(mon) + '</span><span class="bg-rt-day">' + d.getDate() + '</span></span>'
    : '<span class="bg-rt-date bg-rt-date--none" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"></path><path d="M6 4h11l-3 4 3 4H6"></path></svg></span>';
  const tag = type === 't' ? '<span class="bg-rt-tag">TOURNEY</span>' : (type === 'l' ? '<span class="bg-rt-tag">LEAGUE</span>' : '');
  const others = Array.isArray(o.others) ? o.others : [];
  let avs = '';
  try { avs = others.slice(0, 4).map(x => bgAvCircleHtml({ name: x.full || x.name }, 'bg-rt-av', 'bg-rt-av-photo')).join(''); } catch (e) { avs = ''; }
  const CAP = 5;
  const names = others.slice(0, CAP).map(x => escapeHtml(String(x.name)) + ((x.gross != null && x.gross !== '') ? ' ' + escapeHtml(String(x.gross)) : '')).join(' · ')
    + (others.length > CAP ? ' · +' + (others.length - CAP) + ' more' : '');
  const hasGross = (o.gross != null && o.gross !== '');
  const right = hasGross ? '<span class="bg-rt-gr"><span class="bg-rt-gn">' + escapeHtml(String(o.gross)) + '</span><span class="bg-rt-gl">Gross</span></span>' : '';
  const aria = escapeHtml((o.course || 'Round') + (dateTxt ? ', ' + dateTxt.split(' ').slice(0, 3).join(' ') : '') + (hasGross ? ', gross ' + o.gross : '') + (type === 't' ? ', tournament' : (type === 'l' ? ', league' : '')));
  return '<div class="bg-rt bg-rt-x bg-rt--' + type + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '>'
    + '<div class="bg-rt-main ' + (o.tapCls || '') + '"' + (o.tapAttrs || '') + (o.noRole ? '' : ' role="button" tabindex="0" aria-label="' + aria + '"') + '>'
      + dateBox
      + '<span class="bg-rt-mid">'
        + '<span class="bg-rt-crs">' + (o.noHa ? '' : bgHomeAwayIcon(o.courseId || '', o.course)) + '<span class="bg-rt-cn">' + escapeHtml(String(o.course || 'Round')) + '</span></span>'
        + (o.subHtml ? '<span class="bg-rt-sub">' + o.subHtml + '</span>' : '')
        + ((tag || avs || names) ? '<span class="bg-rt-ppl">' + tag + (avs ? '<span class="bg-rt-avs">' + avs + '</span>' : '') + (names ? '<span class="bg-rt-pn">' + names + '</span>' : '') + '</span>' : '')
        + (dateTxt ? '<span class="bg-rt-sr">' + escapeHtml(dateTxt) + '</span>' : '')
      + '</span>'
      + right
    + '</div>'
    + (o.btnHtml || '')
    + (o.extrasHtml ? '<div class="bg-rt-extras">' + o.extrasHtml + '</div>' : '')
    + '</div>';
}
/* The blue card for a live round I am in. sub = the round's score line when it has one
   ("Tyler 29 · Steve 30 · Gregory 33"): split into player boxes, my own number big on the right. */
function bgRoundLiveCardHtml(o) {
  o = o || {};
  const type = o.type === 't' ? 't' : (o.type === 'l' ? 'l' : 'c');
  const parsed = bgRtParseScoreLine(o.sub);
  let mine = null;
  try { if (parsed) mine = parsed.find(p => _bgRtIsMe(p.name)) || null; } catch (e) {}
  if (!mine && parsed && o.meName) {
    const f = String(o.meName).trim().split(/\s+/)[0].toLowerCase();
    mine = parsed.find(p => String(p.name).trim().split(/\s+/)[0].toLowerCase() === f) || null;
  }
  let grid = '';
  try {
    if (parsed && parsed.length <= 8) grid = parsed.map(p => '<span class="bg-rl-p">' + bgAvCircleHtml({ name: p.name }, 'bg-rl-av', 'bg-rl-av-photo')
      + '<span class="bg-rl-pn">' + escapeHtml(p === mine ? 'You' : String(p.name).trim().split(/\s+/)[0]) + '</span><span class="bg-rl-ps">' + escapeHtml(p.gross) + '</span></span>').join('');
  } catch (e) { grid = ''; }
  const tag = type === 't' ? '<span class="bg-rl-tag">TOURNEY</span>' : (type === 'l' ? '<span class="bg-rl-tag">LEAGUE</span>' : '');
  return '<div class="bg-rl bg-rt-x bg-rl--' + type + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '>'
    + '<div class="bg-rl-main ' + (o.tapCls || '') + '"' + (o.tapAttrs || '') + ' role="button" tabindex="0" aria-label="' + escapeHtml('Live round at ' + (o.course || 'the course')) + '">'
      + '<span class="bg-rl-top"><span class="bg-rl-pill"><span class="bg-rl-dot" aria-hidden="true"></span>LIVE</span>' + tag + '</span>'
      + '<span class="bg-rl-row"><span class="bg-rl-crs">' + bgHomeAwayIcon(o.courseId || '', o.course) + '<span class="bg-rl-cn">' + escapeHtml(String(o.course || 'Round')) + '</span></span>'
        + (mine ? '<span class="bg-rl-big"><span class="bg-rl-bn">' + escapeHtml(mine.gross) + '</span><span class="bg-rl-bl">Gross so far</span></span>' : '') + '</span>'
      + (grid ? '<span class="bg-rl-grid">' + grid + '</span>' : (o.sub ? '<span class="bg-rl-sub">' + escapeHtml(String(o.sub)) + '</span>' : ''))
    + '</div>'
    + (o.btnHtml || '')
    + (o.extrasHtml ? '<div class="bg-rl-extras">' + o.extrasHtml + '</div>' : '')
    + '</div>';
}
/* Rounds tab rows are made with createElement; give that element the tile's class + insides. */
function _bgRtAdopt(row, html) {
  try {
    const t = document.createElement('div'); t.innerHTML = html;
    const el = t.firstElementChild; if (!el) return false;
    row.style.cssText = '';
    row.className = el.className;
    row.innerHTML = el.innerHTML;
    return true;
  } catch (e) { return false; }
}
/* Which of the two kinds of tile key lines apply to what is on screen. */
function bgRoundsKeyHtml(types, ha) {
  try {
    const b = [];
    if (types.t || types.l) {
      if (types.t) b.push('<span><span class="bg-rt-sw bg-rt-sw--t"></span>Tournament</span>');
      if (types.l) b.push('<span><span class="bg-rt-sw bg-rt-sw--l"></span>League</span>');
      b.push('<span><span class="bg-rt-sw"></span>Casual</span>');
    }
    const ic = (h) => '<svg class="bg-rt-ha" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (h ? '<path d="M3 11l9-7 9 7"></path><path d="M5 10v10h14V10"></path>' : '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"></path><circle cx="12" cy="9.5" r="2.5"></circle>') + '</svg>';
    if (ha) { b.push('<span>' + ic(true) + 'Home course</span>'); b.push('<span>' + ic(false) + 'Away</span>'); }
    return b.join('');
  } catch (e) { return ''; }
}
try {
  if (!window._bgRtKeyWired) {
    window._bgRtKeyWired = true;
    document.addEventListener('keydown', function (e) {
      try {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const t = e.target;
        if (t && t.classList && (t.classList.contains('bg-rt-main') || t.classList.contains('bg-rl-main'))) { e.preventDefault(); t.click(); }
      } catch (err) {}
    });
  }
} catch (e) {}

"""

HOME_TILE = r"""      const _liveRow = _bgRowIsLive(r);
      /* v2123 (Tyler, 12/1): tiles + the blue live card -- see bgRoundTileHtml. Same classes and
         data-i as before, so every tap / button wiring below is untouched. Falls back to the old
         row if anything in the builder throws. */
      try {
        const _type = r.isTourney ? 't' : (r.isLeague ? 'l' : '');
        if (_liveRow) {
          const _lbl = (r.code && _bgHomeLastCode && r.code === _bgHomeLastCode) ? 'Resume scoring' : 'Join round';
          return bgRoundLiveCardHtml({ course: r.course, courseId: r.courseId || '', type: _type, sub: r.sub, meName: meName,
            cls: 'home-invite-row', attrs: ' data-i="' + i + '"', tapCls: 'home-row-tap', tapAttrs: ' data-i="' + i + '"',
            btnHtml: '<button class="bg-btn bg-btn--sm small home-invite-btn" data-i="' + i + '" type="button">' + escapeHtml(_lbl) + '</button>',
            extrasHtml: extras });
        }
        const _done = r.kind === 'completed';
        let _when = null;
        if (_done) _when = r.date;
        else if (r.tourney && r.tourney.date) _when = r.tourney.date;
        else if (typeof r.sortAt === 'number' && isFinite(r.sortAt)) _when = r.sortAt;
        let _sub = '';
        if (_done) {
          if (r.sim || r.imported || r.manual) _sub += chipForRow(r);
          if (r.tileNote) _sub += escapeHtml(String(r.tileNote));
          else if (r.gross == null || r.sim) _sub += escapeHtml(String(r.sub || ''));
        } else {
          _sub = chipForRow(r) + escapeHtml(String(r.sub || ''));
        }
        const _btn = (r.action === 'View' || r.kind === 'scheduled') ? '' : '<button class="bg-btn bg-btn--sm small home-invite-btn" data-i="' + i + '" type="button">' + escapeHtml(r.action) + '</button>';
        return bgRoundTileHtml({ when: _when, course: r.course, courseId: r.courseId || '', type: _type,
          gross: (_done && !r.sim) ? r.gross : null, others: _done ? r.others : null, subHtml: _sub,
          cls: 'home-invite-row', attrs: ' data-i="' + i + '"', tapCls: 'home-row-tap', tapAttrs: ' data-i="' + i + '"',
          btnHtml: _btn, extrasHtml: extras });
      } catch (eT) { console.warn('round tile', eT); }
"""

HOME_LEAGUE = r"""        || !!(r.gameCode && _tc.has(r.gameCode)) || !!(r.code && _tc.has(r.code));
    });
  } catch (e) {}
  /* v2123: league rounds get their own (red) tile. Live league groups and scheduled league weeks
     are leagues by construction; finished ones by the stamp on the archive or by game code. */
  try {
    const _lcH = await leagueRoundCodes(rows.filter(r => r && !r.isTourney).map(r => r && (r.gameCode || r.code)).filter(Boolean));
    rows.forEach(r => {
      if (!r || r.isTourney) return;
      r.isLeague = (r.kind === 'lgRound') || (r.kind === 'evSched' && r.evKind === 'lg') || !!r.lgSid
        || !!(r.gameCode && _lcH.has(r.gameCode)) || !!(r.code && _lcH.has(r.code));
    });
  } catch (e) {}"""

HOME_KEY_PAINT = r"""    list._bgRowsHtml = _rowsHtml;
    list.innerHTML = _rowsHtml;
    /* v2123: the small key under the tiles - only the kinds that are actually on screen. */
    try {
      const _k = document.getElementById('home-rounds-key');
      if (_k) {
        const _ty = { t: rows.some(x => x && x.isTourney), l: rows.some(x => x && x.isLeague) };
        const _ha = rows.some(x => { try { return x && bgIsHomeCourse(x.courseId || '', x.course) !== null; } catch (e) { return false; } });
        _k.innerHTML = bgRoundsKeyHtml(_ty, _ha);
      }
    } catch (e) {}"""

def find_between(s, start, end, after=0):
    i = s.index(start, after)
    j = s.index(end, i) + len(end)
    return i, j

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('<div id="home-invites-list"></div>',
         '<div id="home-invites-list"></div>\n        <div class="bg-rt-key" id="home-rounds-key" aria-label="Tile colours"></div>', 'home key slot'),
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }',
         '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        ('function tourneyTrophy(is) {', HELPERS + 'function tourneyTrophy(is) {', 'helpers'),
        ("let meName = null; try { meName = await getMeName(); } catch (e) {}\n  const rows = [];\n  const _bgPaintHomeRows",
         "let meName = null; try { meName = await getMeName(); } catch (e) {}\n  let _bgHomeLastCode = null; try { _bgHomeLastCode = await getLastGameCode(); } catch (e) {}   // v2123: Resume scoring vs Join round\n  const rows = [];\n  const _bgPaintHomeRows", 'last code'),
        ("      const _liveRow = _bgRowIsLive(r);\n", HOME_TILE, 'home tile'),
        ("arr.push({ pid: pid, name: first, gross: s.gross });",
         "arr.push({ pid: pid, name: first, full: String(p.name || '').trim(), gross: s.gross });   // v2123: full name for the tile photo", 'partner full'),
        ("              others: (_partners.get(_pKey(s)) || []),   // v886: who else played, and what they shot",
         "              lgSid: s.lgSid || null,   // v2123: red league tile\n"
         "              tileNote: ((bgIsSimRound(s) ? bgSimRecLine(s) : ((s.gross == null && s.gameCode && _recLine6[s.gameCode]) ? _recLine6[s.gameCode] : ''))\n"
         "                + (s.hcpOff ? ((bgIsSimRound(s) || (s.gross == null && s.gameCode && _recLine6[s.gameCode])) ? ' · ' : '') + 'Not in HCP' : '')),   // v2123: the tile shows date + gross itself\n"
         "              others: (_partners.get(_pKey(s)) || []),   // v886: who else played, and what they shot", 'tile note'),
        ("        || !!(r.gameCode && _tc.has(r.gameCode)) || !!(r.code && _tc.has(r.code));\n    });\n  } catch (e) {}", HOME_LEAGUE, 'home league'),
        ("    list._bgRowsHtml = _rowsHtml;\n    list.innerHTML = _rowsHtml;", HOME_KEY_PAINT, 'home key paint'),
        ("try { if (isLive) { row.classList.add('bg-live-row');",
         "try { if (isLive && !row.classList.contains('bg-rt-x')) { row.classList.add('bg-live-row');", 'rounds live outline off for tiles'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)

    # Rounds tab: recent (live / unfinished / not-yet-archived) rows
    start = "      ${btnLabel === 'View' ? '' : `<button class=\"bg-btn bg-btn--sm small recent-open-btn\"${btnStyle}>${btnLabel}</button>`}\n    `;\n"
    assert src.count(start) == 1, (path, 'recent tpl end')
    src = src.replace(start, start + r"""    /* v2123 (Tyler, 12/1: "make these same changes on the Rounds tab so they work the same way"): same
       tile / live card as Home. Classes recent-row-tap / recent-open-btn kept, so the wiring below holds. */
    try {
      const _tyR = ((!!(r.t2 && r.t2.tournamentId) && !bgIsDeadEvent(r.t2.tournamentId)) || (!!r.code && _tcodes.has(r.code))) ? 't'
        : (((r.lg && r.lg.sid) || (!!r.code && _lcodes.has(r.code))) ? 'l' : '');
      let _htmlR = '';
      if (isLive) {
        const _lblR = (activeLastCode && r.code === activeLastCode) ? 'Resume scoring' : 'Join round';
        _htmlR = bgRoundLiveCardHtml({ course: String(r.course == null ? '' : r.course), courseId: r.courseId || '', type: _tyR, sub: r.scoreLine || '', meName: meName,
          tapCls: 'recent-row-tap', btnHtml: '<button class="bg-btn bg-btn--sm small recent-open-btn" type="button">' + escapeHtml(_lblR) + '</button>' });
      } else {
        const _oth = unfinished ? null : bgRtOthersFromLine(r.scoreLine);
        _htmlR = bgRoundTileHtml({ when: r.createdAt || r.updatedAt, course: String(r.course == null ? '' : r.course), courseId: r.courseId || '', type: _tyR,
          others: _oth, subHtml: liveTag + ((_oth && _oth.length) ? '' : escapeHtml(String(desc || ''))),
          tapCls: 'recent-row-tap', btnHtml: btnLabel === 'View' ? '' : '<button class="bg-btn bg-btn--sm small recent-open-btn" type="button">' + escapeHtml(btnLabel) + '</button>' });
      }
      _bgRtAdopt(row, _htmlR);
    } catch (eT) { console.warn('rounds tile', eT); }
""")

    # Rounds tab: my archived rounds
    pstart = "    row.innerHTML =\n      '<div style=\"flex:1;min-width:0;cursor:pointer\" class=\"past-row-tap\">'"
    pend = "'';   // v1143: View + red x removed -- tap the row, delete from the Games sheet\n"
    assert src.count(pstart) == 1 and src.count(pend) == 1, (path, 'past tpl')
    i, j = find_between(src, pstart, pend)
    src = src[:j] + r"""    /* v2123: the same tile as Home. Partners come from the round's score line (me dropped). */
    try {
      const _tyP = ((!!s.t2Id && !bgIsDeadEvent(s.t2Id)) || (!!s.gameCode && _tcodes.has(s.gameCode))) ? 't'
        : ((s.lgSid || (s.gameCode && _lcodes.has(s.gameCode))) ? 'l' : '');
      const _sim = bgIsSimRound(s);
      const _oth = (!_sim && _rec && _rec.scoreLine) ? bgRtOthersFromLine(_rec.scoreLine) : null;
      let _subP = '';
      if (_sim) _subP = '<span class="bg-chip bg-chip-sim">SIM GAMES</span>' + escapeHtml(_descLine);
      else {
        if (s.imported || s.manual) _subP += bgStatusChip('imported');
        if (s.gross == null) _subP += escapeHtml(_descLine);
        if (s.hcpOff) _subP += escapeHtml((s.gross == null ? ' · ' : '') + 'Not in HCP');
      }
      _bgRtAdopt(row, bgRoundTileHtml({ when: s.date, course: s.course || 'Past round', courseId: s.courseId || '', type: _tyP,
        gross: (!_sim && s.gross != null) ? s.gross : null, others: _oth, subHtml: _subP, tapCls: 'past-row-tap' }));
    } catch (eT) { console.warn('past tile', eT); }
""" + src[j:]

    # Stats tab, a FRIEND's rounds (my own Stats list is loadRounds above)
    fa = "    // v2041: tap the row -> that round's summary (card for a hand-entered round).\n    try {\n      row.style.cursor = 'pointer'; row.setAttribute('role', 'button'); row.tabIndex = 0;\n      row.insertAdjacentHTML('beforeend', BG_PAST_ROUND_CHEV);"
    assert src.count(fa) == 1, (path, 'friend rows')
    src = src.replace(fa, r"""    /* v2123 (Tyler, 12/1: "the stats tab that shows rounds and tournaments ... will need the same
       update"): a friend's rounds as the same tiles. No home / away icon here -- that marker is about
       MY home course, not theirs. Their own name is dropped from the partners line. */
    let _rtF = false;
    try {
      const _tyF = (s.t2Id && !bgIsDeadEvent(s.t2Id)) ? 't' : (s.lgSid ? 'l' : '');
      const _simF = bgIsSimRound(s);
      const _othF = (!_simF && rec && rec.scoreLine) ? bgRtOthersFromLine(rec.scoreLine, player && player.name) : null;
      let _subF = '';
      if (_simF) _subF = '<span class="bg-chip bg-chip-sim">SIM GAMES</span>' + escapeHtml(bgSimRecLine(s));
      else {
        if (s.imported || s.manual) _subF += bgStatusChip('imported');
        if (s.gross == null) _subF += escapeHtml((rec && rec.scoreLine) ? rec.scoreLine : '');
        if (s.hcpOff) _subF += escapeHtml((s.gross == null ? ' · ' : '') + 'Not in HCP');
      }
      _rtF = _bgRtAdopt(row, bgRoundTileHtml({ when: s.date, course: s.course || 'Round', type: _tyF, noHa: true, noRole: true,
        gross: (!_simF && s.gross != null) ? s.gross : null, others: _othF, subHtml: _subF }));
    } catch (eT) { console.warn('friend tile', eT); }
""" + fa.replace("row.insertAdjacentHTML('beforeend', BG_PAST_ROUND_CHEV);", "if (!_rtF) row.insertAdjacentHTML('beforeend', BG_PAST_ROUND_CHEV);   // v2123: a tile needs no chevron"))

    # version
    assert src.count('<!--BGVER=' + OLD_VER + '-->') == 1 and src.count("const BG_BUILD = '" + OLD_VER + "';") == 1, (path, 'ver')
    src = src.replace('<!--BGVER=' + OLD_VER + '-->', '<!--BGVER=' + NEW_VER + '-->').replace("const BG_BUILD = '" + OLD_VER + "';", "const BG_BUILD = '" + NEW_VER + "';")
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
