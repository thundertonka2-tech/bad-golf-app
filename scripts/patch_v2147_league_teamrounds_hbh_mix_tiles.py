#!/usr/bin/env python3
# v2147 (Tyler 12/02): four clean-ups in the tile look.
#   1. League card (More > Leagues) as a red tile stack, like the tournament card (v2136). Tighter spacing,
#      no emoji, line icons, the week as a tile, Standings / Photos / Update players as tile rows.
#   2. Team games (scramble, best ball, any team-ball round) on the round tiles: my team's score big,
#      teammates as circles, the game and the other teams under the course.
#   3. Stats > Hole-by-Hole in tiles: summary tiles + a 9-across grid of heat-coloured hole tiles.
#   4. Stats > Scoring Mix: rounded segmented bar in the app's colours, a tile per result, par-or-better big.
# Usage: python3 scripts/patch_v2147_league_teamrounds_hbh_mix_tiles.py golf-app.html www/index.html
import sys

CSS = r'''  .bg-t2x-db{padding:0 10px 10px}
  /* v2147 (Tyler 12/02): the league card as a red tile stack (same shape as the tournament's v2136 card) */
  html .bg-btn.lg-row.bg-t2x-hd,html[data-btnsys="on"] .bg-btn.lg-row.bg-t2x-hd{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;justify-content:flex-start;padding:12px !important;margin:0 !important;height:auto !important;min-height:66px;white-space:normal;background:var(--bg-surface) !important;color:var(--bg-text) !important;border:1.5px solid #f2a8a8 !important;border-radius:14px !important;box-shadow:0 1px 3px rgba(0,0,0,.08) !important}
  :root[data-theme="dark"] .bg-btn.lg-row.bg-t2x-hd{border-color:#8a3434 !important}
  .bg-lgx .bg-rt-date,.bg-lgx-c .bg-rt-date{background:#fbd6d6;color:#b91c1c;flex:0 0 auto}
  :root[data-theme="dark"] .bg-lgx .bg-rt-date,:root[data-theme="dark"] .bg-lgx-c .bg-rt-date{background:#5a2122;color:#fca5a5}
  .bg-lgx-logo{flex:0 0 auto;display:inline-flex}
  .bg-lgx-when .bg-pill{display:inline-flex;margin-right:6px;vertical-align:1px;font-size:11px}
  .bg-lgx .bg-t2x-nm > span:last-child{min-width:0}
  .bg-lgx-shut{flex:0 0 auto;align-self:flex-start;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;margin:-4px -4px 0 0;border-radius:9px;color:var(--bg-text-muted)}
  .bg-lgx-shut svg{width:18px;height:18px;transform:rotate(-90deg)}
  html .bg-btn.bg-t2x-row.bg-lgx-r,html[data-btnsys="on"] .bg-btn.bg-t2x-row.bg-lgx-r{display:flex;align-items:center;gap:10px;justify-content:flex-start;text-align:left;width:100%;box-sizing:border-box;margin:8px 0 0 !important;padding:8px 12px !important;min-height:52px;height:auto !important;white-space:normal;line-height:1.25;border-radius:14px !important;border:1px solid var(--bg-border) !important;background:var(--bg-surface) !important;color:var(--bg-text) !important;font-size:15px !important;font-weight:700 !important;box-shadow:0 1px 3px rgba(0,0,0,.08) !important}
  .bg-lgx-r .bg-lgx-rt{display:flex;flex-direction:column;gap:2px;min-width:0}
  .bg-lgx-r .bg-lgx-rt small{font-size:12px;font-weight:400;color:var(--bg-text-muted)}
  .bg-lgx-wk{margin-top:8px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:10px 12px;font-size:13px}
  .bg-lgx-wkh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .bg-lgx-wkh .bg-t2x-gt{font-size:15px}
  .bg-lgx-wkd{font-size:13px;color:var(--bg-text-muted)}
  .bg-lgx-wkh .bg-pill{margin-left:auto;font-size:11px}
  .bg-lgx-pots{margin-top:6px;font-size:12px;color:var(--bg-text-muted)}
  .bg-lgx .lg-row-collapse{margin-top:10px !important}
  html .bg-btn.lg-collapsed-row.bg-t2t,html[data-btnsys="on"] .bg-btn.lg-collapsed-row.bg-t2t{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;justify-content:flex-start;background:var(--bg-surface) !important;border:1px solid var(--bg-border) !important;border-radius:16px !important;padding:10px 12px !important;margin:0 0 10px !important;box-shadow:0 1px 2px rgba(15,27,45,.06) !important;color:var(--bg-text) !important;min-height:0;height:auto !important;white-space:normal}
  .bg-lgx-c .t2-crow-ttl .bg-lgx-logo{margin-right:6px;vertical-align:-4px}
  /* v2147: Stats > Scoring Mix */
  .bg-mix{--mx-e:#0b6a2e;--mx-b:var(--score-good);--mx-p:var(--bg-brand);--mx-o:var(--score-bad);--mx-d:#8f1d1d}
  :root[data-theme="dark"] .bg-mix{--mx-e:#86efac;--mx-d:#b91c1c}
  .bg-mix-hd,.bg-hbh-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
  .bg-mix-sub,.bg-hbh-sub{font-size:13px;color:var(--bg-text-muted);margin-top:2px;line-height:1.35}
  .bg-mix-bar{display:flex;gap:3px;height:12px;margin:12px 0}
  .bg-mix-bar span{border-radius:999px;min-width:6px}
  .bg-mix-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
  .bg-mix-t{position:relative;overflow:hidden;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:12px;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 1px 2px rgba(15,27,45,.06);min-width:0}
  .bg-mix-t::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--c)}
  .bg-mix-t small{font-size:11px;font-weight:600;color:var(--bg-text-muted);white-space:nowrap}
  .bg-mix-t b{font-size:20px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums;line-height:1.15}
  .bg-mix-t em{font-style:normal;font-size:12px;font-weight:700;color:var(--c)}
  /* v2147: Stats > Hole-by-Hole */
  .bg-hbh select#hbh-course{display:block;width:100%;box-sizing:border-box;margin:10px 0 0;min-height:44px;border-radius:12px;border:1px solid var(--bg-border);background-color:var(--bg-surface);color:var(--bg-text);padding:0 12px;font-size:15px;font-weight:600;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bg-hbh-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
  .bg-hbh-st{background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:12px;padding:8px 4px;text-align:center;box-shadow:0 1px 2px rgba(15,27,45,.06);min-width:0}
  .bg-hbh-st b{display:block;font-size:20px;font-weight:800;color:var(--bg-text);line-height:1.15;font-variant-numeric:tabular-nums}
  .bg-hbh-st small{display:block;font-size:11px;font-weight:600;color:var(--bg-text-muted);margin-top:2px}
  .bg-hbh-st em{display:block;font-style:normal;font-size:12px;font-weight:700;color:var(--bg-text-muted)}
  .bg-hbh-st em.up{color:var(--score-bad)}
  .bg-hbh-st em.dn{color:var(--score-good)}
  .bg-hbh-nine{margin-top:12px}
  .bg-hbh-nh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:var(--bg-text-muted);margin:0 2px 6px}
  .bg-hbh-nh b{color:var(--bg-text);font-weight:800}
  .bg-hbh-g{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px}
  .bg-hbh-c{border-radius:10px;background:var(--bg-surface-sunk);padding:5px 0 4px;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0}
  .bg-hbh-c .n{font-size:10px;font-weight:700;color:var(--bg-text-muted)}
  .bg-hbh-c b{font-size:13px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums;line-height:1.25}
  .bg-hbh-c .p{font-size:9.5px;color:var(--bg-text-muted);white-space:nowrap;line-height:1.2}
  .bg-hbh-c.is-g,.bg-hbh-key i.is-g{background:#dcf3e3}
  .bg-hbh-c.is-g b{color:#166534}
  .bg-hbh-c.is-y,.bg-hbh-key i.is-y{background:#fdf0cf}
  .bg-hbh-c.is-y b{color:#8a5a00}
  .bg-hbh-c.is-r,.bg-hbh-key i.is-r{background:#fbdcdc}
  .bg-hbh-c.is-r b{color:#b42318}
  :root[data-theme="dark"] .bg-hbh-c.is-g,:root[data-theme="dark"] .bg-hbh-key i.is-g{background:#173a24}
  :root[data-theme="dark"] .bg-hbh-c.is-g b{color:#86efac}
  :root[data-theme="dark"] .bg-hbh-c.is-y,:root[data-theme="dark"] .bg-hbh-key i.is-y{background:#3d3214}
  :root[data-theme="dark"] .bg-hbh-c.is-y b{color:#fcd34d}
  :root[data-theme="dark"] .bg-hbh-c.is-r,:root[data-theme="dark"] .bg-hbh-key i.is-r{background:#3f1a1a}
  :root[data-theme="dark"] .bg-hbh-c.is-r b{color:#fca5a5}
  .bg-hbh-key{display:flex;gap:6px 12px;flex-wrap:wrap;font-size:11px;color:var(--bg-text-muted);margin-top:10px}
  .bg-hbh-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:var(--bg-surface-sunk)}
  @media (max-width: 374px){ .bg-mix-grid{gap:4px} .bg-mix-t b{font-size:17px} .bg-mix-t small{font-size:10px} .bg-hbh-g{gap:3px} .bg-hbh-c b{font-size:12px} .bg-hbh-c .p{font-size:9px} .bg-hbh-st b{font-size:18px} }
'''

ICONS_OLD = r"""  chev: '<path d="M9 6l6 6-6 6"/>'
};"""
ICONS_NEW = r"""  chev: '<path d="M9 6l6 6-6 6"/>',
  /* v2147: league card rows */
  gear: '<path d="M10.3 4.3c.4-1.8 2.9-1.8 3.4 0a1.7 1.7 0 0 0 2.6 1.1c1.5-.9 3.3.8 2.4 2.4a1.7 1.7 0 0 0 1 2.6c1.8.4 1.8 2.9 0 3.4a1.7 1.7 0 0 0-1 2.6c.9 1.5-.8 3.3-2.4 2.4a1.7 1.7 0 0 0-2.6 1c-.4 1.8-2.9 1.8-3.4 0a1.7 1.7 0 0 0-2.6-1c-1.5.9-3.3-.8-2.4-2.4a1.7 1.7 0 0 0-1-2.6c-1.8-.4-1.8-2.9 0-3.4a1.7 1.7 0 0 0 1-2.6c-.9-1.5.8-3.3 2.4-2.4a1.7 1.7 0 0 0 2.6-1.1z"/><circle cx="12" cy="12" r="3"/>',
  swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M5 6v.01M5 12v.01M5 18v.01"/>',
  camera: '<path d="M5 7h1a2 2 0 0 0 2-2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2"/><circle cx="12" cy="13" r="3"/>'
};"""

LGX_HELPER = r"""/* v2147 (Tyler 12/02: "clean this up and give it the new look and feel ... the spacing is all messed up making
   this way bigger than it needs to be"): the league card header as a red tile, the same shape as the tournament's
   green one (v2136) -- date block (the season's start), name on whole words, the season line, status, and the
   fold caret. Same .lg-row / .lg-row-shut classes, so the existing handlers still fire. */
function bgLgxHead(s, lg, nm, bits, pillCls, pillTxt) {
  let _d = '';
  try { _d = (typeof bgT2xDate === 'function') ? bgT2xDate(s && s.start_date) : ''; } catch (e) { _d = ''; }
  const _when = [String((s && s.name) || '')].concat((bits || []).filter(function (b) { return !(_d && /^starts /.test(String(b))); }))
    .filter(Boolean).join(' · ');
  return '<button class="bg-btn bg-btn--full full lg-row bg-t2x-hd" data-id="' + lgEsc(s.id) + '">' +
    (_d || ('<span class="bg-lgx-logo">' + leagueLogoHtml(lg, nm, s.league_id, 42) + '</span>')) +
    '<span class="bg-t2x-hm">' +
      '<span class="bg-t2x-nm">' + (_d ? '<span class="bg-lgx-logo">' + leagueLogoHtml(lg, nm, s.league_id, 22) + '</span>' : '') + '<span>' + lgEsc(nm) + '</span></span>' +
      /* the status pill leads the season line, so the header is one line shorter */
      '<span class="bg-t2x-when bg-lgx-when"><span class="bg-pill ' + pillCls + '">' + lgEsc(pillTxt || '') + '</span>' + lgEsc(_when) + '</span>' +
    '</span>' +
    /* a span, not a button -- a button inside a button is invalid and Safari drops it (v1492) */
    '<span class="lg-row-shut bg-lgx-shut" role="button" tabindex="0" aria-label="Collapse this league" title="Collapse">' + bgT2xIco('chev') + '</span>' +
  '</button>';
}
function bgLgxRow(cls, attrs, ico, label, sub) {
  return '<button class="bg-btn bg-btn--full full ' + cls + ' bg-t2x-row bg-lgx-r"' + attrs + '>' + bgT2xIco(ico) +
    '<span class="bg-lgx-rt"><span>' + label + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' +
    bgT2xIco('chev', 'bg-t2x-chev') + '</button>';
}
function leagueLogoHtml(logo, name, id, sizePx) {"""

# ---- collapsed league row -> tile ----
COLL_START = r"""        h += '<div class="card" style="margin-bottom:8px;padding:10px 14px">' +
          '<button class="bg-btn bg-btn--full full lg-collapsed-row"""
COLL_END = r"""          '</button></div>';
        return;"""
COLL_NEW = r"""        /* v2147: a shut / finished league is a tile row, like a finished tournament (v2130) -- red date block. */
        let _cd = ''; try { _cd = bgT2xDate(s.start_date); } catch (e) { _cd = ''; }
        h += '<button class="bg-btn bg-btn--full full lg-collapsed-row bg-t2t bg-lgx-c" data-id="' + lgEsc(s.id) + '">' +
            (_cd || ('<span class="bg-lgx-logo">' + leagueLogoHtml(lg, nm, s.league_id, 42) + '</span>')) +
            '<span class="t2-crow-txt">' +
              '<span class="t2-crow-ttl">' + (_cd ? '<span class="bg-lgx-logo">' + leagueLogoHtml(lg, nm, s.league_id, 20) + '</span>' : '') + '<span>' + lgEsc(nm) + '</span></span>' +
              '<span class="t2-crow-sub">' +
                /* v1492: a shut card is not necessarily a finished one, so the pill says what the season is */
                '<span class="bg-pill ' + (_done ? 'bg-pill-final' : (String(s.status || '').toLowerCase() === 'active' ? 'bg-pill-live' : 'bg-pill-sched')) + '">' +
                  lgEsc(_done ? 'complete' : (s.status || '')) + '</span>' +   /* v1644: the word Tyler asked for */
                '<span class="t2-crow-meta">' + lgEsc(s.name || '') + ' · tap to open</span>' +
              '</span>' +
            '</span>' +
            '<span class="t2-crow-caret">▾</span>' +
          '</button>';
        return;"""

# ---- finished (done) card ----
DONE_START = r"""
        h += '<div class="card" style="margin-bottom:8px;padding:12px 14px">' +
          '<button class="bg-btn bg-btn--full full lg-row" """
DONE_END = r"""📸 Photos</button>' +   /* v1854 */"""
DONE_NEW = r"""
        /* v2147: header tile + Standings / Photos tile rows. */
        h += '<div class="card bg-t2x bg-lgx" style="margin-bottom:8px">' +
          bgLgxHead(s, lg, nm, bits, 'bg-pill-final', 'complete') +
          bgLgxRow('lg-row-total', ' data-id="' + lgEsc(s.id) + '"', 'list', 'League Standings', 'Final table') +
          bgLgxRow('lg-row-photos', ' data-id="' + lgEsc(s.id) + '" data-com="' + (_commishOf[s.id] ? '1' : '') + '" data-wk="" data-name="' + lgEsc(nm) + '"', 'camera', 'Photos', '') +   /* v1854 */"""

# ---- open card ----
OPEN_START = r"""      h += '<div class="card" style="margin-bottom:8px;padding:12px 14px">' +
        '<button class="bg-btn bg-btn--full full lg-row" """
OPEN_END = r"""▴ Collapse</button>' +   /* v1599 */"""
OPEN_NEW = r"""      /* v2147 (Tyler 12/02): the open league card as a tile stack -- red header tile, line-icon strip, the
         week as a tile, Update players / Standings / Photos as tile rows. The full-width Edit settings button is
         gone: the Edit tile in the strip opens the same screen (lgOpenSettings), as on the tournament card (v1871). */
      h += '<div class="card bg-t2x bg-lgx" style="margin-bottom:8px">' +
        bgLgxHead(s, lg, nm, bits, _pillCls, s.status) +
        /* v1447 / v1659: Details, Board, Chat, Edit -- and Delete for the CREATOR only (v1282). */
        '<div class="bg-evseg">' +
          '<button class="bg-btn bg-btn--seg lg-row-details" data-id="' + lgEsc(s.id) + '"><span class="ei">' + bgT2xIco('details') + '</span>Details</button>' +
          '<button class="bg-btn bg-btn--seg lg-row-board" data-id="' + lgEsc(s.id) + '"><span class="ei">' + bgT2xIco('board') + '</span>Board</button>' +
          '<button class="bg-btn bg-btn--seg lg-row-chat" data-id="' + lgEsc(s.id) + '" data-com="' + (_amc ? '1' : '') + '"><span class="ei">' + bgT2xIco('chat') + '</span>Chat</button>' +
          '<button class="bg-btn bg-btn--seg lg-row-pen" data-id="' + lgEsc(s.id) + '"><span class="ei">' + bgT2xIco('edit') + '</span>Edit</button>' +
          ((s.created_by && _authUser && s.created_by === _authUser.id)
            ? '<button class="bg-btn bg-btn--seg bg-btn--seg-danger lg-row-trash" data-id="' + lgEsc(s.id) + '"><span class="ei">' + bgT2xIco('del') + '</span>Delete</button>'
            : '') +
        '</div>' +
        /* v1447: the chat opens IN PLACE, between the strip and the week. */
        '<div class="lgchat-host" id="lgchat-host-' + lgEsc(s.id) + '" style="display:none"></div>' +
        _playersBtn +   /* v1639 */
        _weekHtml +
        bgLgxRow('lg-row-total', ' data-id="' + lgEsc(s.id) + '"', 'list', 'League Standings', '') +
        bgLgxRow('lg-row-photos', ' data-id="' + lgEsc(s.id) + '" data-com="' + (_amc ? '1' : '') + '" data-wk="' + ((_cw && _cw.week_number) ? Number(_cw.week_number) : '') + '" data-name="' + lgEsc(nm) + '"', 'camera', 'Photos', '') +   /* v1854 */
        '<button class="bg-btn bg-btn--full bg-btn--sm small lg-row-collapse" data-id="' + lgEsc(s.id) + '" style="width:100%;margin-top:8px">▴ Collapse</button>' +   /* v1599 */"""

EDITS = [
  (r"""  .bg-t2x-db{padding:0 10px 10px}
""", CSS, 'css'),
  (ICONS_OLD, ICONS_NEW, 'icons'),
  ('function leagueLogoHtml(logo, name, id, sizePx) {', LGX_HELPER, 'lgx helpers'),
  # week tile
  (r"""        _weekHtml = '<div style="margin-top:6px;padding:7px 9px;background:var(--surface-2);border-radius:8px;font-size:13px">' +
          '📍 <strong>Week ' + _cw.week_number + '</strong>' +
          (_cw.date ? ' · ⏱ ' + lgEsc(lgWeekWhen(_cw)) : '') +
          ' · <span style="color:' + _sCol + '">' + _sTxt + '</span>' +""",
   r"""        /* v2147: this week as a tile -- Week N, when, a status pill; no emoji. */
        _weekHtml = '<div class="bg-lgx-wk">' +
          '<div class="bg-lgx-wkh"><span class="bg-t2x-gt">Week ' + _cw.week_number + '</span>' +
          (_cw.date ? '<span class="bg-lgx-wkd">' + lgEsc(lgWeekWhen(_cw)) + '</span>' : '') +
          '<span class="bg-pill ' + (_fin ? 'bg-pill-final' : (_live ? 'bg-pill-live' : 'bg-pill-sched')) + '">' + _sTxt + '</span></div>' +""", 'week head'),
  (r"""'<div class="small-text" style="margin-top:4px;color:var(--text-muted)">🎲 ' + lgEsc(_pots) + '</div>'""",
   r"""'<div class="bg-lgx-pots">Pots: ' + lgEsc(_pots) + '</div>'""", 'pots'),
  (r"""style="margin-top:6px">📝 Pick the round that counts</button>'""", r"""style="margin-top:6px">Pick the round that counts</button>'""", 'pick'),
  (r"""(_fin ? '🏆 Week Results' : 'Join now')""", r"""(_fin ? 'Week Results' : 'Join now')""", 'week results'),
  (r"""style="margin-top:8px">🛺 Configure carts</button>'""", r"""style="margin-top:8px">Configure carts</button>'""", 'carts'),
  (r"""        _playersBtn = (_amc && !_fin)
          ? '<button class="bg-btn bg-btn--full full lg-row-players" data-id="' + lgEsc(s.id) + '" data-wid="' + lgEsc(_cw.id) + '" style="margin-top:8px">🔁 Update players</button>' +
            '<div class="small-text" style="color:var(--text-muted);margin-top:2px">Sit somebody out for this week and put a sub in.</div>'
          : '';""",
   r"""        _playersBtn = (_amc && !_fin)
          ? bgLgxRow('lg-row-players', ' data-id="' + lgEsc(s.id) + '" data-wid="' + lgEsc(_cw.id) + '"', 'swap', 'Update players', 'Sit someone out this week, add a sub')   /* v2147: a tile row */
          : '';""", 'players'),
  (r"""        _weekHtml = '<div style="margin-top:6px;padding:7px 9px;background:var(--surface-2);border-radius:8px;font-size:13px">' +
          '<span class="help-text" style="margin:0">""",
   r"""        _weekHtml = '<div class="bg-lgx-wk">' +
          '<span class="help-text" style="margin:0">""", 'no-schedule'),
  (r"""lgDelete(\'' + lgJs(s.id) + '\')">🗑️</button></div>'""", r"""lgDelete(\'' + lgJs(s.id) + '\')">' + bgT2xIco('del') + '</button></div>'""", 'done trash'),
  # fixtures and group cards: no emoji, names on whole words
  (r"""min-width:0;font-size:13px;font-weight:600;line-height:1.35;word-break:break-word">⚔️ ' +""", r"""min-width:0;font-size:13px;font-weight:600;line-height:1.35;overflow-wrap:normal;word-break:normal">' +""", 'fixture'),
  (r"""· ⏱ ' + lgEsc(_fm.tee)""", r"""· ' + lgEsc(_fm.tee)""", 'fixture tee'),
  (r"""line-height:1.35;word-break:break-word">👥 Group """, r"""line-height:1.35;overflow-wrap:normal;word-break:normal">Group """, 'group'),
  (r"""· ⏱ ' + lgEsc(grp.tee)""", r"""· ' + lgEsc(grp.tee)""", 'group tee'),
  # ---- 2. team rounds ----
  (r"""function bgRtOthersFromLine(line, skip) {
  const p = bgRtParseScoreLine(line); if (!p) return null;""",
   r"""function bgRtOthersFromLine(line, skip) {
  const p = bgRtParseScoreLine(line); if (!p) return null;
  if (p.some(x => /[,&\/+]|\sand\s/i.test(String(x.name)))) return null;   // v2147: a TEAM line -- bgRoundTileHtml reads it as teams""", 'others guard'),
  (r"""function bgRoundTileHtml(o) {
  o = o || {};""",
   r"""/* v2147 (Tyler 12/02: "We need support all games with these tiles"). A team-ball round's line is TEAMS:
   "4 Man Scramble · Tyler, Frank, Chris, Kevin 58", "2 Man Scramble · Tyler & Tar 66 · Steve & Gregory 64",
   "Best Ball · Doughboys 71 · Gold Diggers 69". -> { game, teams:[{label, names[], score}], mine } or null
   (a plain "Steve 73 · Gregory 83" line, a tee time, "In progress"). */
function bgRtTeamFromLine(line) {
  try {
    const segs = String(line || '').split(' · ').map(x => x.trim()).filter(Boolean);
    if (!segs.length || segs.length > 10) return null;
    let game = ''; const teams = [];
    for (let i = 0; i < segs.length; i++) {
      const m = segs[i].match(/^(.+?)\s+(-?\d{1,3})$/);
      if (!m) { if (i === 0) { game = segs[i]; continue; } return null; }
      teams.push({ label: m[1], score: m[2], names: m[1].split(/\s*(?:,|&|\/|\+|\band\b)\s*/i).map(x => x.trim()).filter(Boolean) });
    }
    if (!teams.length) return null;
    const teamy = teams.some(t => t.names.length > 1) || /scramble|best ?ball|shamble|alternate|alt shot|chapman|foursome|greensome|pinehurst|team|\bman\b/i.test(game);
    if (!teamy) return null;
    let mine = teams.find(t => t.names.some(n => _bgRtIsMe(n))) || null;
    if (!mine && teams.length === 1) mine = teams[0];
    return { game: game, teams: teams, mine: mine };
  } catch (e) { return null; }
}
/* A tile's sub html -> its chips (kept as html), its plain text, and a trailing "· Not in HCP". */
function bgRtSplitSub(h) {
  let s = String(h || ''), chips = '', tail = '';
  s = s.replace(/<span[^>]*class="[^"]*bg-chip[^"]*"[^>]*>[\s\S]*?<\/span>/g, m => { chips += m; return ''; });
  let text = s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').trim();
  const m = text.match(/\s*·\s*(Not in HCP)$/);
  if (m) { tail = ' · ' + m[1]; text = text.slice(0, m.index).trim(); }
  return { chips: chips, text: text, tail: tail };
}
function bgRoundTileHtml(o) {
  o = o || {};""", 'team helpers'),
  (r"""  const others = Array.isArray(o.others) ? o.others : [];
  let avs = '';""",
   r"""  let others = Array.isArray(o.others) ? o.others : [];
  /* v2147: a team round -- my team's score big ("Team"), my teammates as the circles, the game + the other
     teams under the course. Only when the caller had no number and no players for the tile. */
  let _team = null, _subHtml = o.subHtml;
  if ((o.gross == null || o.gross === '') && !others.length && o.subHtml) {
    try {
      const sp = bgRtSplitSub(o.subHtml);
      _team = bgRtTeamFromLine(sp.text);
      if (_team) {
        const mt = _team.mine;
        const mates = mt ? mt.names.filter(n => !_bgRtIsMe(n)) : [];
        const firsts = mates.map(n => String(n).trim().split(/\s+/)[0]);
        others = mates.map((n, i) => ({ name: (firsts.filter(f => f === firsts[i]).length > 1) ? n : firsts[i], full: n }));
        const rest = _team.teams.filter(t => t !== mt).map(t => t.label + ' ' + t.score);
        const line = [_team.game || 'Team game'].concat(mt ? rest.map((x, i) => (i ? '' : 'vs ') + x) : rest).filter(Boolean).join(' · ');
        _subHtml = sp.chips + escapeHtml(line) + escapeHtml(sp.tail);
      }
    } catch (e) { _team = null; _subHtml = o.subHtml; others = Array.isArray(o.others) ? o.others : []; }
  }
  const _tmBig = !!(_team && _team.mine);
  const _g = _tmBig ? _team.mine.score : o.gross;
  const _gl = _tmBig ? 'Team' : (o.bigLabel || 'Gross');
  let avs = '';""", 'team logic'),
  (r"""  const hasGross = (o.gross != null && o.gross !== '');
  const right = hasGross ? '<span class="bg-rt-gr"><span class="bg-rt-gn' + (o.bigCls ? ' ' + o.bigCls : '') + '">' + escapeHtml(String(o.gross)) + '</span><span class="bg-rt-gl">' + escapeHtml(o.bigLabel || 'Gross') + '</span></span>' : '';
  const aria = escapeHtml((o.course || 'Round') + (dateTxt ? ', ' + dateTxt.split(' ').slice(0, 3).join(' ') : '') + (hasGross ? ', ' + String(o.bigLabel || 'gross').toLowerCase() + ' ' + o.gross : '')""",
   r"""  const hasGross = (_g != null && _g !== '');
  const right = hasGross ? '<span class="bg-rt-gr"><span class="bg-rt-gn' + (o.bigCls ? ' ' + o.bigCls : '') + '">' + escapeHtml(String(_g)) + '</span><span class="bg-rt-gl">' + escapeHtml(_gl) + '</span></span>' : '';
  const aria = escapeHtml((o.course || 'Round') + (dateTxt ? ', ' + dateTxt.split(' ').slice(0, 3).join(' ') : '') + (hasGross ? ', ' + String(_gl).toLowerCase() + ' ' + _g : '')""", 'team big'),
  (r"""        + (o.subHtml ? '<span class="bg-rt-sub">' + o.subHtml + '</span>' : '')
        + ((tag || avs || names) ?""",
   r"""        + (_subHtml ? '<span class="bg-rt-sub">' + _subHtml + '</span>' : '')
        + ((tag || avs || names) ?""", 'team sub'),
  (r"""  const parsed = bgRtParseScoreLine(o.sub);""",
   r"""  const _tmL = bgRtTeamFromLine(o.sub);   // v2147: a live team round -- my team's score big
  const parsed = _tmL ? null : bgRtParseScoreLine(o.sub);""", 'live team'),
  (r"""+ (mine ? '<span class="bg-rl-big"><span class="bg-rl-bn">' + escapeHtml(mine.gross) + '</span><span class="bg-rl-bl">Gross so far</span></span>' : '') + '</span>'""",
   r"""+ (mine ? '<span class="bg-rl-big"><span class="bg-rl-bn">' + escapeHtml(mine.gross) + '</span><span class="bg-rl-bl">Gross so far</span></span>'
          : ((_tmL && _tmL.mine) ? '<span class="bg-rl-big"><span class="bg-rl-bn">' + escapeHtml(_tmL.mine.score) + '</span><span class="bg-rl-bl">Team so far</span></span>' : '')) + '</span>'""", 'live team big'),
  # ---- 3. Hole-by-Hole ----
  (r"""  el.innerHTML = '<div class="card">'
    + '<h3 style="margin-top:0;margin-bottom:6px">⛳ Hole-by-Hole</h3>'
    + (courseIds.length > 1
        ? '<select id="hbh-course" style="width:100%;margin-bottom:10px">' + opts + '</select>'
        : '<div class="small-text" style="color:var(--text-muted);margin-bottom:8px">' + escapeHtml(courseName(_hbhCourse)) + ' · ' + byCourse[_hbhCourse].length + ' round' + (byCourse[_hbhCourse].length === 1 ? '' : 's') + '</div>')
    + '<div id="hbh-body"></div></div>';""",
   r"""  /* v2147 (Tyler 12/02: "This just needs updated to the new look and feel"): tiles -- course line under the
     title, the picker as a tile, summary tiles, then a heat-coloured tile per hole. */
  const _subTxt = (cid) => courseName(cid) + ' · ' + byCourse[cid].length + ' round' + (byCourse[cid].length === 1 ? '' : 's');
  el.innerHTML = '<div class="card bg-hbh">'
    + '<div class="bg-hbh-hd"><div><h3 style="margin:0">Hole-by-Hole</h3><div class="bg-hbh-sub" id="hbh-sub">' + escapeHtml(_subTxt(_hbhCourse)) + '</div></div></div>'
    + (courseIds.length > 1 ? '<select id="hbh-course" aria-label="Course">' + opts + '</select>' : '')
    + '<div id="hbh-body"></div></div>';""", 'hbh head'),
  (r"""    if (sc) sc.onchange = () => { _hbhCourse = sc.value; _fill(); };""",
   r"""    if (sc) sc.onchange = () => { _hbhCourse = sc.value; try { const _s = $('hbh-sub'); if (_s) _s.textContent = _subTxt(_hbhCourse); } catch (e) {} _fill(); };""", 'hbh change'),
]

HBH_START = r"""  const cellColor = (i) => {"""
HBH_END = r"""  return seg(0, 9, 'OUT') + seg(9, 18, 'IN') + note;"""
HBH_NEW = r"""  /* v2147: heat as the tile's colour -- green under par, yellow a little over, red playing tough. */
  const heat = (i) => {
    if (avg[i] == null || !pars || pars[i] == null) return '';
    const d = avg[i] - pars[i];
    if (d <= -0.2) return ' is-g';
    if (d >= 0.8) return ' is-r';
    if (d >= 0.3) return ' is-y';
    return '';
  };
  const seg = (from, to, lbl) => {
    let any = false; for (let i = from; i < to; i++) if (cnt[i] > 0) any = true;
    if (!any) return '';
    const cols = []; for (let i = from; i < to; i++) cols.push(i);
    const parSum = cols.reduce((a, i) => a + (pars && pars[i] != null ? pars[i] : 0), 0);
    const avgSum = cols.reduce((a, i) => a + (avg[i] != null ? avg[i] : 0), 0);
    const bestSum = cols.reduce((a, i) => a + (best[i] != null ? best[i] : 0), 0);
    const cells = cols.map(i => '<div class="bg-hbh-c' + heat(i) + '" title="Hole ' + (i + 1) + '"><span class="n">' + (i + 1) + '</span>'
      + '<b>' + (avg[i] != null ? avg[i].toFixed(1) : '–') + '</b>'
      + '<span class="p">P' + (pars && pars[i] != null ? pars[i] : '–') + '</span>'
      + '<span class="p">B' + (best[i] != null ? best[i] : '–') + '</span></div>').join('');
    return '<div class="bg-hbh-nine"><div class="bg-hbh-nh"><span>' + lbl + '</span><span>Par <b>' + (parSum || '–') + '</b> · Avg <b>' + (avgSum ? avgSum.toFixed(1) : '–') + '</b> · Best <b>' + (bestSum || '–') + '</b></span></div>'
      + '<div class="bg-hbh-g">' + cells + '</div></div>';
  };
  let tough = -1, toughD = -99, easy = -1, easyD = 99;
  for (let i = 0; i < 18; i++) {
    if (avg[i] != null && pars && pars[i] != null) {
      const d = avg[i] - pars[i];
      if (d > toughD) { toughD = d; tough = i; }
      if (d < easyD) { easyD = d; easy = i; }
    }
  }
  const sgn = (d) => (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(1);
  let totAvg = 0, totPar = 0, anyAvg = false;
  for (let i = 0; i < 18; i++) if (avg[i] != null) { anyAvg = true; totAvg += avg[i]; if (pars && pars[i] != null) totPar += pars[i]; }
  const sumHtml = '<div class="bg-hbh-sum">'
    + '<div class="bg-hbh-st"><b>' + (anyAvg ? totAvg.toFixed(1) : '–') + '</b><small>Avg score</small>' + (totPar ? '<em class="' + (totAvg - totPar > 0 ? 'up' : 'dn') + '">' + sgn(totAvg - totPar) + ' vs par</em>' : '') + '</div>'
    + (tough >= 0
        ? '<div class="bg-hbh-st"><b>#' + (tough + 1) + '</b><small>Toughest</small><em class="' + (toughD > 0 ? 'up' : 'dn') + '">' + sgn(toughD) + '</em></div>'
          + '<div class="bg-hbh-st"><b>#' + (easy + 1) + '</b><small>Your best</small><em class="' + (easyD > 0 ? 'up' : 'dn') + '">' + sgn(easyD) + '</em></div>'
        : '')
    + '</div>';
  const key = '<div class="bg-hbh-key">' + (pars ? '<span><i class="is-g"></i>Under par</span><span><i></i>Around par</span><span><i class="is-y"></i>A little over</span><span><i class="is-r"></i>Tough</span>' : '') + '<span>P par · B your best</span></div>';
  return sumHtml + seg(0, 9, 'Front 9') + seg(9, 18, 'Back 9') + key;"""

MIX_START = r"""    const segs = [
      { k: 'eagle',  lbl: 'Eagle+',  c: '#0b6a2e' },"""
MIX_END = r"""      + bar + legend
      + '</div>'
    );"""
MIX_NEW = r"""    /* v2147 (Tyler 12/02: "updated this to look more modern and use the apps colors and styles"): a rounded
       segmented bar and a tile per result, par-or-better big on the right. Colours are the app's: greens for
       under par, brand blue for par, reds for over (set on .bg-mix, light and dark). */
    const segs = [
      { k: 'eagle',  lbl: 'Eagle+',  c: 'var(--mx-e)' },
      { k: 'birdie', lbl: 'Birdie',  c: 'var(--mx-b)' },
      { k: 'par',    lbl: 'Par',     c: 'var(--mx-p)' },
      { k: 'bogey',  lbl: 'Bogey',   c: 'var(--mx-o)' },
      { k: 'dbl',    lbl: 'Double+', c: 'var(--mx-d)' }
    ];
    const parPlus = agg.eagle + agg.birdie + agg.par;
    const _pp = agg.holes ? Math.round(parPlus / agg.holes * 100) : 0;
    let bar = '<div class="bg-mix-bar" role="img" aria-label="' + _pp + '% par or better">';
    segs.forEach(sg => {
      const pct = agg.holes ? agg[sg.k] / agg.holes * 100 : 0;
      if (pct > 0) bar += '<span title="' + sg.lbl + '" style="flex:' + pct.toFixed(2) + ' 1 0;background:' + sg.c + '"></span>';
    });
    bar += '</div>';
    const tiles = '<div class="bg-mix-grid">' + segs.map(sg => {
      const c = agg[sg.k], pct = agg.holes ? Math.round(c / agg.holes * 100) : 0;
      return '<div class="bg-mix-t" style="--c:' + sg.c + '"><small>' + sg.lbl + '</small><b>' + c + '</b><em>' + pct + '%</em></div>';
    }).join('') + '</div>';
    cards.push(
      '<div class="card bg-mix">'
      + '<div class="bg-mix-hd"><div><h3 style="margin:0">Scoring Mix</h3><div class="bg-mix-sub">' + agg.holes + ' holes played</div></div>'
      + '<span class="bg-t2x-big"><b>' + _pp + '%</b><small>Par or better</small></span></div>'
      + bar + tiles
      + '</div>'
    );"""

BETWEEN = [
  (COLL_START, COLL_END, COLL_NEW, 'collapsed'),
  (DONE_START, DONE_END, DONE_NEW, 'done card'),
  (OPEN_START, OPEN_END, OPEN_NEW, 'open card'),
  (HBH_START, HBH_END, HBH_NEW, 'hbh body'),
  (MIX_START, MIX_END, MIX_NEW, 'mix'),
]

MULTI = [
  (r"""'🏆 Results' : '▶ Join the round'""", r"""'Results' : '▶ Join the round'""", 2, 'results x2'),
]


import re


def _rx(old):
    # Non-ASCII in these strings may appear in the source either literally or as a JS \uXXXX escape.
    out = []
    for ch in old:
        if ord(ch) < 128:
            out.append(re.escape(ch)); continue
        b = ch.encode('utf-16-be')
        units = [int.from_bytes(b[i:i + 2], 'big') for i in range(0, len(b), 2)]
        esc = ''.join(r'\\u' + ''.join('[%s%s]' % (c.lower(), c.upper()) if c.isalpha() else c for c in '%04x' % u) for u in units)
        out.append('(?:' + re.escape(ch) + '|' + esc + ')')
    return re.compile(''.join(out))


def patch(path):
    src = open(path, encoding='utf-8').read()
    for st, en, new, name in BETWEEN:
        ms = list(_rx(st).finditer(src))
        assert len(ms) == 1, (path, name, 'start', len(ms))
        a = ms[0].start()
        me = _rx(en).search(src, ms[0].end())
        assert me, (path, name, 'end not found')
        src = src[:a] + new + src[me.end():]
    for old, new, name in EDITS:
        ms = list(_rx(old).finditer(src))
        assert len(ms) == 1, (path, name, len(ms))
        src = src[:ms[0].start()] + new + src[ms[0].end():]
    for old, new, n, name in MULTI:
        ms = list(_rx(old).finditer(src))
        assert len(ms) == n, (path, name, len(ms))
        for m in reversed(ms):
            src = src[:m.start()] + new + src[m.end():]
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)


for p in sys.argv[1:]:
    patch(p)
