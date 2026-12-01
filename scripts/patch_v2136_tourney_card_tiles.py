#!/usr/bin/env python3
"""v2136 (Tyler 12/01): "can we give this a new look and feel as well?" -- the open tournament card on
the Tournaments tab. Tyler picked mockup A (tile stack), tee time big on each group (hole once playing,
score when finished), avatar circles plus names, and day tiles on multi-day events.
Every class / data-* the card's wiring reads is kept (t2-row, t2-row-details/lb/msgs/edit/del,
t2-row-invite, t2wl-*, t2-grp-fold + data-fk, t2-row-startday, t2-row-start, t2-collapse-row)."""
import sys

EDITS = []
def E(old, new, name): EDITS.append((old, new, name))

# ---------------- CSS ----------------
E("""  .bg-t2t .bg-rt-date{background:#cdeedb;color:#166534}""",
"""  .bg-t2t .bg-rt-date{background:#cdeedb;color:#166534}
  /* v2136 (Tyler 12/01): the open tournament card as a stack of tiles (mockup A) */
  .bg-t2x.card{padding:12px !important}
  html .bg-btn.t2-row.bg-t2x-hd,html[data-btnsys="on"] .bg-btn.t2-row.bg-t2x-hd{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;justify-content:flex-start;padding:12px !important;height:auto !important;min-height:66px;white-space:normal;background:var(--bg-surface) !important;color:var(--bg-text) !important;border:1.5px solid #86c79b !important;border-radius:14px !important;box-shadow:0 1px 3px rgba(0,0,0,.08) !important}
  :root[data-theme="dark"] .bg-btn.t2-row.bg-t2x-hd{border-color:#2f6b45 !important}
  .bg-t2x .bg-rt-date{background:#cdeedb;color:#166534;flex:0 0 auto}
  :root[data-theme="dark"] .bg-t2x .bg-rt-date{background:#1b4a2f;color:#86efac}
  .bg-t2x-hm,.bg-t2x-gm{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
  .bg-t2x-nm{font-size:15px;font-weight:700;line-height:1.25;color:var(--bg-text);overflow-wrap:normal;word-break:normal;display:flex;align-items:center;gap:6px}
  .bg-t2x-nm .bg-t2t-thumb{flex:0 0 auto}
  .bg-t2x-when{font-size:13px;font-weight:400;color:var(--bg-text-muted);line-height:1.3}
  .bg-t2x-meta{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px;font-weight:400;color:var(--bg-text-muted)}
  .bg-t2x-big{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;line-height:1;margin-left:auto}
  .bg-t2x-big b{font-size:24px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums;white-space:nowrap}
  .bg-t2x-big b.sm{font-size:16px}
  .bg-t2x-big b.live{color:var(--accent)}
  .bg-t2x-big small{font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:3px}
  .bg-t2x .bg-evseg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;background:none;padding:0;margin-top:10px}
  .bg-t2x .bg-evseg button{background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;border-radius:12px !important;padding:8px 2px !important;font-size:11.5px;font-weight:600;color:var(--bg-text-muted);gap:4px;min-height:56px}
  .bg-t2x .bg-evseg button .ei{display:flex;line-height:1;color:var(--bg-text)}
  .bg-t2x .bg-evseg button.bg-btn--seg-danger,.bg-t2x .bg-evseg button.bg-btn--seg-danger .ei{color:var(--bg-danger-text, var(--danger))}
  .bg-t2x-ico{width:20px;height:20px;flex:0 0 auto}
  html .bg-btn.t2-row-invite.bg-t2x-row,html[data-btnsys="on"] .bg-btn.t2-row-invite.bg-t2x-row{display:flex;align-items:center;gap:10px;justify-content:flex-start;text-align:left;width:100%;box-sizing:border-box;margin-top:8px;padding:0 12px !important;min-height:52px;height:auto !important;border-radius:14px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;color:var(--bg-text) !important;font-size:15px !important;font-weight:700 !important;box-shadow:0 1px 3px rgba(0,0,0,.08) !important}
  .bg-t2x-row .bg-t2x-chev{margin-left:auto;width:18px;height:18px;color:var(--bg-text-muted)}
  .t2wl.bg-t2x-wl{display:flex;align-items:center;gap:10px;padding:10px 12px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  .bg-t2x-wl .bg-t2x-wm{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
  .bg-t2x-wl .t2wl-btns{display:flex;gap:6px;margin:0;flex:0 0 auto}
  .t2wl.bg-t2x-wl .bg-btn.t2wl-b{min-height:36px;padding:0 12px !important;font-size:13px;border-radius:10px}
  .bg-t2x-lbl{font-size:12px;font-weight:700;color:var(--bg-text-muted);margin:14px 2px 0}
  details.t2-grp-fold.bg-t2x-g,details.t2-grp-fold.bg-t2x-d{margin-top:8px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);font-size:13px}
  details.t2-grp-fold.bg-t2x-g.is-mine{border:1.5px solid #5b9be0}
  details.bg-t2x-d details.bg-t2x-g{box-shadow:none}
  details.t2-grp-fold > summary.bg-t2x-gs,details.t2-grp-fold > summary.bg-t2x-ds{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer;list-style:none}
  .bg-t2x-gt{font-size:15px;font-weight:700;color:var(--bg-text);display:flex;align-items:center;flex-wrap:wrap;gap:6px}
  .bg-t2x-gt .bg-pill{font-size:11px}
  .bg-t2x-gav{display:flex;padding-left:2px}
  .bg-t2x-gav .bg-ss-av{width:26px;height:26px;font-size:10px;margin-left:-4px;box-shadow:0 0 0 2px var(--bg-surface)}
  .bg-t2x-gav .bg-ss-av:first-child{margin-left:0}
  .bg-t2x-gn{display:block;font-size:13px;color:var(--bg-text-muted);line-height:1.35;overflow-wrap:normal;word-break:normal}
  .bg-t2x-g .t2-grp-caret,.bg-t2x-d .t2-grp-caret{flex:0 0 auto;opacity:.6}
  .bg-t2x-db{padding:0 10px 10px}""",
"css")

# ---------------- helpers ----------------
E("""function t2GrpPlayersHtml(info) {""",
r"""/* v2136 (Tyler 12/01): helpers for the open tournament card's tiles. Line icons, no emoji. */
const BG_T2X_ICO = {
  details: '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M9 13h6M9 17h6"/>',
  board: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M5 9a2 2 0 0 1 0-4h2M19 9a2 2 0 0 0 0-4h-2"/>',
  chat: '<path d="M8 9h8M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12z"/>',
  edit: '<path d="M4 20h4L18.5 9.5a2.8 2.8 0 0 0-4-4L4 16v4"/><path d="M13.5 6.5l4 4"/>',
  del: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>',
  send: '<path d="M10 14L21 3M21 3l-6.5 18a.55.55 0 0 1-1 0L10 14l-7-3.5a.55.55 0 0 1 0-1L21 3"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18"/>',
  chev: '<path d="M9 6l6 6-6 6"/>'
};
function bgT2xIco(k, cls) { return '<svg class="' + (cls || 'bg-t2x-ico') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (BG_T2X_ICO[k] || '') + '</svg>'; }
function bgT2xDate(ymd) {
  try {
    const s = String(ymd || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
    const p = s.split('-').map(Number); const dt = new Date(p[0], p[1] - 1, p[2]);
    return '<span class="bg-rt-date" aria-hidden="true"><span class="bg-rt-mon">' + t2esc(dt.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()) + '</span><span class="bg-rt-day">' + dt.getDate() + '</span></span>';
  } catch (e) { return ''; }
}
function bgT2xClock(s) {
  const f = String(s || '').replace(/^\u23F1\s*/, '').trim(); if (!f) return null;
  const m = f.match(/^(\d{1,2}:\d{2})\s*([AP]M)$/i);
  return m ? { big: m[1], lbl: m[2].toUpperCase() } : { big: f, lbl: 'Tee time', cls: 'sm' };
}
function bgT2xBig(o) { return o ? '<span class="bg-t2x-big"><b' + (o.cls ? ' class="' + o.cls + '"' : '') + '>' + t2esc(String(o.big)) + '</b>' + (o.lbl ? '<small>' + t2esc(o.lbl) + '</small>' : '') + '</span>' : ''; }
/* Tyler (12/01): tee time big; once the group is playing, the hole it is on; when it is done, my gross
   (my own group) or Final. */
function bgT2xGrpBig(info) {
  try {
    const c = info && info.card; const rows = (c && c.any && Array.isArray(c.rows)) ? c.rows : [];
    if (info && info.finished) {
      let me = ''; try { me = normalizeNameSegment(String(localStorage.getItem(KEY_ME) || '')); } catch (e) {}
      const r = me ? rows.find(x => x && normalizeNameSegment(String(x.name || '')) === me) : null;
      return (r && r.gross != null) ? { big: r.gross, lbl: 'Gross' } : { big: 'Final', cls: 'sm' };
    }
    if (info && info.started) {
      const thru = rows.reduce((a, r) => Math.max(a, Number(r && r.thru) || 0), 0); const nH = Number(c && c.nH) || 18;
      if (!thru) return { big: 'Live', cls: 'sm live' };
      return thru >= nH ? { big: 'Done', cls: 'sm' } : { big: thru + 1, lbl: 'Hole', cls: 'live' };
    }
    if (info && info.teeTime) return bgT2xClock(info.teeTime);
  } catch (e) {}
  return null;
}
function bgT2xAvs(names) {
  try {
    const list = (names || []).filter(Boolean); if (!list.length) return '';
    return '<span class="bg-t2x-gav">' + list.slice(0, 6).map(n => bgAvCircleHtml({ name: String(n) }, 'bg-ss-av', 'bg-ss-av-photo')).join('') + '</span>';
  } catch (e) { return ''; }
}
function t2GrpPlayersHtml(info) {""",
"helpers")

# ---------------- group fold ----------------
E("""      return '<details class="t2-grp-fold" data-fk="' + t2esc(_fk) + '"' + (_open ? ' open' : '') + ' style="margin-top:6px;background:var(--surface-2);border-radius:8px;font-size:13px">' +
      '<summary style="padding:7px 9px;cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px"><span style="flex:1;min-width:0">' +
        '📍 <strong>Group ' + info.groupNumber + '</strong>' + ((info.day > 1 && !inDay) ? ' · Day ' + info.day : '') +
        (t2GrpTeeLabel(info) ? ' · ' + t2esc(t2GrpTeeLabel(info)) : '') +   // v2048: the set tee time, else when the card was opened
        ' · <span style="color:' + (info.finished ? 'var(--money-pos)' : (info.started ? 'var(--accent)' : 'var(--text-muted)')) + '">' + (info.finished ? 'finished' : (info.started ? 'live' : 'scheduled')) + '</span>' +
        (info.memberNames && info.memberNames.length ? '<span class="small-text t2-grp-names" style="display:block;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + t2esc(_fnames(info.memberNames)) + '</span>' : '') +
      '</span><span class="t2-grp-caret" style="flex:0 0 auto;opacity:.6">\\u25BE</span></summary>' +""",
"""      /* v2136 (Tyler 12/01): a group is a tile -- circles and full names, tee time big on the right
         (the hole it is on while playing, the gross / Final once done). Your own group is ringed. */
      const _hasCard = !!(info.card && info.card.any);
      const _gPill = info.finished ? '<span class="bg-pill bg-pill-final">Finished</span>' : (info.started ? '<span class="bg-pill bg-pill-live"><span class="dot"></span>Live</span>' : '');
      return '<details class="t2-grp-fold bg-t2x-g' + (info.isMine ? ' is-mine' : '') + '" data-fk="' + t2esc(_fk) + '"' + (_open ? ' open' : '') + '>' +
      '<summary class="bg-t2x-gs"><span class="bg-t2x-gm">' +
        '<span class="bg-t2x-gt">Group ' + info.groupNumber + (info.isMine ? ' \\u00b7 Your group' : '') + ((info.day > 1 && !inDay) ? ' \\u00b7 Day ' + info.day : '') + _gPill + '</span>' +
        bgT2xAvs(info.memberNames) +
        (info.memberNames && info.memberNames.length ? '<span class="bg-t2x-gn' + (_hasCard ? ' t2-grp-names' : '') + '">' + t2esc(info.memberNames.join(' \\u00b7 ')) + '</span>' : '') +
      '</span>' + bgT2xBig(bgT2xGrpBig(info)) + '<span class="t2-grp-caret">\\u25BE</span></summary>' +""",
"group summary")
E("""        t2GrpPlayersHtml(info) +   // v2048: each player with his gross""",
"""        (_hasCard ? t2GrpPlayersHtml(info) : '') +   // v2048: each player with his gross · v2136: the names are on the tile""",
"group body players")

# ---------------- day fold ----------------
E("""date: _fmtD(drow.play_date) }; });""",
"""date: _fmtD(drow.play_date), ymd: String(drow.play_date || '').slice(0, 10) }; });""",
"day ymd")
E("""          return '<details class="t2-grp-fold t2-day-fold" data-fk="' + t2esc(fk) + '"' + (open ? ' open' : '') + ' style="margin-top:8px;border:1px solid var(--border);border-radius:10px;font-size:13px">' +
            '<summary style="padding:8px 9px;cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px"><span style="flex:1;min-width:0">' +
              '📅 <strong>Day ' + d + '</strong>' + (st.date ? ' · ' + t2esc(st.date) : '') + ' · <span style="color:' + color + ';font-weight:600">' + label + '</span>' +
              ' <span class="small-text" style="color:var(--text-muted)">· ' + st.n + ' group' + (st.n === 1 ? '' : 's') + '</span>' +
            '</span><span class="t2-grp-caret" style="flex:0 0 auto;opacity:.6">\\u25BE</span></summary>' +
            '<div style="padding:0 6px 6px">' +""",
"""          /* v2136 (Tyler 12/01): each day is a tile -- its date, status and groups, the first tee time big. */
          const _dPill = '<span class="bg-pill ' + (st.fin ? 'bg-pill-final' : (st.started ? 'bg-pill-live' : 'bg-pill-sched')) + '">' + (st.started && !st.fin ? '<span class="dot"></span>' : '') + label + '</span>';
          let _dTee = null; try { const _mm = x => { const v = (typeof t2ParseClock === 'function') ? t2ParseClock(x) : null; return (v == null || isNaN(v)) ? 99999 : v; }; const _ts = st.gs.map(i => i && i.teeTime).filter(Boolean).sort((a, b) => _mm(a) - _mm(b)); if (_ts.length && !st.started) _dTee = bgT2xClock(_ts[0]); } catch (e) { _dTee = null; }
          return '<details class="t2-grp-fold t2-day-fold bg-t2x-d" data-fk="' + t2esc(fk) + '"' + (open ? ' open' : '') + '>' +
            '<summary class="bg-t2x-ds">' + bgT2xDate(st.ymd) + '<span class="bg-t2x-gm">' +
              '<span class="bg-t2x-gt">Day ' + d + '</span>' +
              '<span class="bg-t2x-meta">' + _dPill + '<span>' + (st.date ? t2esc(st.date) + ' \\u00b7 ' : '') + st.n + ' group' + (st.n === 1 ? '' : 's') + '</span></span>' +
            '</span>' + bgT2xBig(_dTee) + '<span class="t2-grp-caret">\\u25BE</span></summary>' +
            '<div class="bg-t2x-db">' +""",
"day summary")

# ---------------- header ----------------
E("""    let _whenLine = '';
    try {
      const _wd = (_daysFor(t) || []);""",
"""    let _whenLine = '', _hdTee = '', _hdYmd = '';   // v2136: the tile's date block and big tee time
    try {
      const _wd = (_daysFor(t) || []);""",
"hd vars")
E("""        _tTxt = _tt.length === 1 ? _tt[0] : (_tt[0] + ' \\u2013 ' + _tt[_tt.length - 1]);""",
"""        _tTxt = _tt.length === 1 ? _tt[0] : (_tt[0] + ' \\u2013 ' + _tt[_tt.length - 1]);
        _hdTee = _tt[0] || '';
        try { const _pr = _wd.find(x => x && Number(x.day_number) === Number(_pick)); if (_pr && _pr.play_date) _hdYmd = String(_pr.play_date).slice(0, 10); } catch (e) {}""",
"hd tee")
E("""      _whenLine = (_dTxt ? '\\uD83D\\uDCC5 ' + t2esc(_dTxt) : '') + ((_dTxt && _tTxt) ? ' \\u00B7 ' : '') + (_tTxt ? '\\u23F1 ' + t2esc(_tTxt) : '');""",
"""      _whenLine = (_dTxt ? '\\uD83D\\uDCC5 ' + t2esc(_dTxt) : '') + ((_dTxt && _tTxt) ? ' \\u00B7 ' : '') + (_tTxt ? '\\u23F1 ' + t2esc(_tTxt) : '');
      if (!_hdYmd && _dates.length) _hdYmd = _dates[0];
      _whenLine = (_dTxt ? t2esc(_dTxt) : '') + ((_dTxt && _tTxt) ? ' \\u00B7 ' : '') + (_tTxt ? t2esc(_tTxt) : '');   // v2136: no emoji on the tile""",
"hd when")
E("""    return '<div class="card" style="margin-bottom:8px;padding:12px 14px">' +
      '<button class="bg-btn bg-btn--full full t2-row" data-id="' + t.id + '" style="text-align:left;display:flex;align-items:flex-start;gap:10px;width:100%">' +
        '<span style="display:inline-block;flex:0 0 auto;width:36px;height:36px;border-radius:9px;background:var(--text) center/cover no-repeat;background-image:url(\\'' + _thumbSrc + '\\')"></span>' +
        '<span style="flex:1;min-width:0">' +
          '<span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:600;font-size:15px;line-height:1.25;white-space:normal;overflow-wrap:anywhere">' + t2esc(t.name) + '</span>' +
          (_whenLine ? '<span style="display:block;font-size:12.5px;color:var(--text);margin-top:2px;white-space:normal;line-height:1.3">' + _whenLine + '</span>' : '') +
          '<span style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:4px;font-size:12px;color:var(--text-muted)">' + _pill + '<span>' + t.num_days + ' day' + (t.num_days == 1 ? '' : 's') + '</span></span>' +
        '</span>' +
      '</button>' +""",
"""    /* v2136 (Tyler 12/01, mockup A): the event is a green tile -- date block, name, when, status, first tee big. */
    const _hdD = bgT2xDate(_hdYmd) || ('<span class="bg-t2t-thumb" style="background-image:url(\\'' + _thumbSrc + '\\');width:42px;height:42px;border-radius:9px"></span>');
    const _nGrp = infoArr.length;
    return '<div class="card bg-t2x" style="margin-bottom:8px">' +
      '<button class="bg-btn bg-btn--full full t2-row bg-t2x-hd" data-id="' + t.id + '">' + _hdD +
        '<span class="bg-t2x-hm">' +
          '<span class="bg-t2x-nm">' + ((img && _hdYmd) ? '<span class="bg-t2t-thumb" style="background-image:url(\\'' + img + '\\')"></span>' : '') + t2esc(t.name) + '</span>' +
          (_whenLine ? '<span class="bg-t2x-when">' + _whenLine + '</span>' : '') +
          '<span class="bg-t2x-meta">' + _pill + '<span>' + t.num_days + ' day' + (t.num_days == 1 ? '' : 's') + (_nGrp > 1 ? ' \\u00b7 ' + _nGrp + ' groups' : '') + '</span></span>' +
        '</span>' + ((_hdTee && _stl !== 'live' && !/complete|completed|final|done/.test(_stl)) ? bgT2xBig(bgT2xClock(_hdTee)) : '') +
      '</button>' +""",
"header")

# ---------------- icon strip ----------------
for k, emo, lab in [('details', '📋', 'Details'), ('lb', '🏆', 'Board'), ('msgs', '💬', 'Chat'), ('edit', '✏️', 'Edit')]:
    ico = {'details': 'details', 'lb': 'board', 'msgs': 'chat', 'edit': 'edit'}[k]
    E(f"""t2-row-{k}" data-id="' + t.id + '"><span class="ei">{emo}</span>{lab}</button>""",
      f"""t2-row-{k}" data-id="' + t.id + '"><span class="ei">' + bgT2xIco('{ico}') + '</span>{lab}</button>""", 'strip ' + k)
E("""data-name="' + t2esc(t.name) + '"><span class="ei">🗑️</span>Delete</button>' : '') +""",
"""data-name="' + t2esc(t.name) + '"><span class="ei">' + bgT2xIco('del') + '</span>Delete</button>' : '') +""", 'strip del')

# ---------------- invite + event page + groups label ----------------
E("""        ? '<button class="bg-btn bg-btn--full full t2-row-invite" data-id="' + t.id + '" style="margin-top:8px">\\uD83D\\uDCE8 Invite all players</button>'
        : '') +
      bgT2WebLinkStrip(t) +   // v1867 (Tyler): the event's web link right on the card
      groupLine +""",
"""        ? '<button class="bg-btn bg-btn--full full t2-row-invite bg-t2x-row" data-id="' + t.id + '">' + bgT2xIco('send') + '<span>Invite all players</span>' + bgT2xIco('chev', 'bg-t2x-chev') + '</button>'   // v2136: a tile row
        : '') +
      bgT2WebLinkStrip(t, true) +   // v1867 (Tyler): the event's web link right on the card · v2136: tile row
      (groupLine ? '<div class="bg-t2x-lbl">' + (_dayFoldsOn ? 'Days' : 'Groups') + '</div>' : '') +
      groupLine +""",
"invite web groups")

# ---------------- web link strip tile option ----------------
E("""function bgT2WebLinkStrip(t) {
  try {""",
"""function bgT2WebLinkStrip(t, tile) {
  try {""", "wl sig")
E("""    return '<div class="t2wl" data-tid="' + t2esc(String(t.id)) + '">' + head
      + '<div class="t2wl-btns"><button type="button" class="bg-btn t2wl-b t2wl-open" data-url="' + t2esc(url) + '">Open</button>'""",
"""    if (tile) {   // v2136: the open tournament card's tile row -- globe, title, Open / Share on the right
      return '<div class="t2wl bg-t2x-wl" data-tid="' + t2esc(String(t.id)) + '">' + bgT2xIco('web')
        + '<span class="bg-t2x-wm"><span class="t2wl-t">Event page</span><span class="t2wl-s">No app needed</span></span>'
        + '<div class="t2wl-btns"><button type="button" class="bg-btn t2wl-b t2wl-open" data-url="' + t2esc(url) + '">Open</button>'
        + '<button type="button" class="bg-btn bg-btn--primary primary t2wl-b t2wl-share" data-url="' + t2esc(url) + '" data-nm="' + t2esc(t.name || '') + '">Share</button></div></div>';
    }
    return '<div class="t2wl" data-tid="' + t2esc(String(t.id)) + '">' + head
      + '<div class="t2wl-btns"><button type="button" class="bg-btn t2wl-b t2wl-open" data-url="' + t2esc(url) + '">Open</button>'""",
"wl tile")
E("""    const tmp = document.createElement('div'); tmp.innerHTML = bgT2WebLinkStrip(t);""",
"""    const tmp = document.createElement('div'); tmp.innerHTML = bgT2WebLinkStrip(t, !!box.closest('.bg-t2x'));   // v2136""",
"wl remake")

E("<!--BGVER=v2026.11.2135-->", "<!--BGVER=v2026.11.2136-->", "bgver")
E("const BG_BUILD = 'v2026.11.2135';", "const BG_BUILD = 'v2026.11.2136';", "build")

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        c = s.count(o)
        assert c == 1, f"{p}: {name}: {c}"
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
