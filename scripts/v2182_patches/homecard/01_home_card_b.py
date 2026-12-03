#!/usr/bin/env python3
# v2182 Tyler 12/03 home card B: the Home stats card restyle Tyler picked (option B).
#   Header: the player's photo bubble (44px circle, bgAvCircleHtml -- photo, else initials) on the left; beside it a small
#   muted "Handicap index", the index big (34px, --accent = #185FA5 / dark #3F8FD6) with the trend as a pill right after it
#   (worse "▲ 0.5" danger tint -- orange in dark, better "▼ 0.3" green, no change "→ Stable" neutral; same direction /
#   amount as before), and the basis line ("avg of lowest 8 of 20") muted under it.
#   Top right (Tyler 12/03 follow-up): [envelope] [Bad Golf logo] on one line, vertically centred -- the logo is the bundled
#   BadGolfIcon.jpg #bg-brand-mark that was already in the card (hidden from 375px up), 28px rounded square -- and the
#   Me bubble under the logo. Same ids, same
#   handlers, the unread badge untouched.
#   Stats: 2 rows of 4 compact tiles (17px numbers): Rounds, Avg, Best, Best diff / Units, Putts, GIR, FW.
#   Every tap is the SAME call as before (openStatRounds / openBestRound / openBetHistory / openEditProfile /
#   pickMyProfilePhoto / openAvatarZoom) -- only the look changes. The builder is shared, so Stats and the Friends
#   player cards get the same card (they have always matched Home -- v1141 / v1807).
#   The loading skeleton takes the same shape so the card does not jump when it paints.
# Edits BOTH golf-app.html and www/index.html. No BGVER/BG_BUILD bump.   Usage: python3 01_home_card_b.py <repo_root>
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'

CSS_ANCHOR = """  @media (min-width: 375px) and (max-width: 459px) {
    #home-hcp-card .bgl-full { display: none; }
    #home-hcp-card .bgl-mini { display: inline; }
  }
"""
CSS_ADD = CSS_ANCHOR + """  /* v2182 Tyler 12/03 home card B: photo bubble + "Handicap index" + big blue index + trend pill + basis, then 2 rows of
     4 compact tiles. Classes, not inline styles, so Home, Stats and the Friends cards share one look. */
  .bg-hk-head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; min-height: 44px; }
  .bg-hk-ph { position: relative; width: 44px; height: 44px; flex: 0 0 44px; border-radius: 50%; -webkit-tap-highlight-color: transparent; }
  .bg-hk-ph[onclick] { cursor: pointer; }
  .bg-hk-ph .bg-hk-av { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; overflow: hidden;
    color: #fff; font-size: 16px; font-weight: 700; letter-spacing: .2px; box-shadow: 0 2px 8px rgba(0,0,0,.18); }
  .bg-hk-ph .bg-hk-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .bg-hk-cam { position: absolute; right: -3px; bottom: -3px; width: 18px; height: 18px; border-radius: 50%; background: var(--bg-surface, var(--surface));
    display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,.3); }
  .bg-hk-cam svg { width: 10px; height: 10px; fill: none; stroke: var(--accent); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
  .bg-hk-txt { min-width: 0; flex: 1 1 auto; }
  .bg-hk-name { font-weight: 700; font-size: 15px; margin-bottom: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bg-hk-lbl { font-size: 11.5px; font-weight: 600; color: var(--text-muted); line-height: 1.2; }
  .bg-hk-row { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 7px; }
  .bg-hk-idx { font-size: 34px; font-weight: 800; line-height: 1.05; letter-spacing: -.5px; color: var(--accent); }
  .bg-hk-tr { display: inline-block; font-size: 11px; font-weight: 700; line-height: 1; padding: 4px 7px; border-radius: 99px; white-space: nowrap; }
  .bg-hk-tr--up { background: var(--danger-light); color: var(--danger-text); }
  .bg-hk-tr--down { background: var(--money-pos-light); color: var(--money-pos); }
  .bg-hk-tr--flat { background: var(--surface-2); color: var(--text-muted); }
  .bg-hk-txt .bg-hk-basis { font-size: 11px; color: var(--text-muted); line-height: 1.25; margin-top: 2px; }
  .bg-hk-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .bg-hk-grid + .bg-hk-grid { margin-top: 6px; }
  .bg-hk-t { min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
    background: var(--surface-2); border-radius: 10px; padding: 8px 3px; }
  .bg-hk-t[onclick] { cursor: pointer; }
  .bg-hk-t .bg-hk-v { font-size: 17px; font-weight: 700; line-height: 1.2; white-space: nowrap; }
  .bg-hk-t .bg-hk-l { color: var(--text-muted); font-size: 10px; margin-top: 1px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* Top right of the HOME card only (Tyler 12/03): [envelope] [BG logo] on one line, vertically centred with each other,
     the Me bubble under the logo -- one absolutely-positioned cluster at every width (it was its own row under 375px and
     beside the photo above it). `html` in front outranks both older #home-card-actions rules, the static one and the
     375px one. The header text keeps 84px clear of it (cluster 88px + 8px inset - the card's 18px padding + 6px air) and
     is at least as tall as the cluster (6px + 88px - the 18px padding) so the tiles never slide under the Me bubble. */
  html #home-hcp-card > #home-card-actions { position: absolute; top: 6px; right: 8px; margin: 0; display: grid;
    grid-template-columns: 44px 44px; grid-template-rows: 44px 44px; justify-items: center; align-items: center; }
  html #home-hcp-card #bg-inbox-btn { grid-column: 1; grid-row: 1; }
  html #home-hcp-card #bg-brand-mark { display: block; grid-column: 2; grid-row: 1; width: 28px; height: 28px; border-radius: 8px; margin: 0; }
  html #home-hcp-card #bg-me-btn { grid-column: 2; grid-row: 2; }
  html #home-hcp-card > #home-my-hcp > .bg-hk-head { padding-right: 84px; min-height: 76px; }
"""

TREND_OLD = """  let trendHtml = '';
  if (calc.index != null && history.length >= 6) {"""
TREND_NEW = """  let trendHtml = '';
  let _hkDelta = null;   // v2182 Tyler 12/03 home card B: the same delta, drawn as a pill beside the index
  if (calc.index != null && history.length >= 6) {"""
DELTA_OLD = """      const delta = calc.index - older.index;
"""
DELTA_NEW = """      const delta = calc.index - older.index;
      _hkDelta = delta;   // v2182 Tyler 12/03 home card B
"""

START = "  // Tiles are flex columns so the value + label stay vertically centered and\n"
END = "\n}\n\n// Game history popup"
BODY = r"""  // v2182 Tyler 12/03 home card B: compact tiles, 4 to a row. Same structure as before (value div + label div inside the
  // tile, the tap on the tile itself) so every reader of the card and every onclick is unchanged.
  const tile = (v, lbl, color, click, ttl) =>
    '<div class="bg-hk-t"' + (click ? ' onclick="' + click + '"' : '') + (ttl ? ' title="' + ttl + '"' : '') + '>' +
    '<div class="bg-hk-v"' + (color ? ' style="color:' + color + '"' : '') + '>' + v + '</div>' +
    '<div class="small-text bg-hk-l">' + lbl + '</div></div>';
  // No established index yet? Show their manually-entered TEMP handicap (from
  // round setup or the sign-up prompt) instead of a bare "—", badged TEMP.
  const _isTemp = isHcpTemp(player);
  const idxTxt = (calc.index != null) ? fmtHcp(calc.index) : (_isTemp ? fmtHcp(player.hcp) : 'N/A');   // v1011
  // The player's OWN picture (isMe) opens the full profile editor; everyone else's
  // photo opens the zoom viewer. With no photo, "me" taps through to add one.
  // v2182 Tyler 12/03 home card B: the bubble is the app's player bubble (bgAvCircleHtml: photo, else initials on the
  // player's colour) at 44px; the tap rules above are unchanged and still keyed on player.avatar.
  const bubbleClick = isMe ? 'openEditProfile()' : 'openAvatarZoom(this.dataset.av)';
  const _avSafe = _bgSafeAvatarUrl(player.avatar);   // v1898: never the raw string inside a style attribute
  let _hkAv = '';
  try { _hkAv = bgAvCircleHtml(_avSafe ? player : Object.assign({}, player, { avatar: null }), 'bg-hk-av', 'bg-hk-av-photo', null, false); } catch (e) { _hkAv = ''; }
  if (!_hkAv) _hkAv = '<span class="bg-hk-av" style="background:var(--accent)">' + escapeHtml(String(player.name || '?').slice(0, 1).toUpperCase()) + '</span>';
  const _cam = '<span class="bg-hk-cam"><svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></span>';
  const bubble = _avSafe
    ? '<div class="bg-hk-ph" data-av="' + _avSafe + '" onclick="' + bubbleClick + '"' + (isMe ? ' title="Tap to edit your profile"' : '') + '>' + _hkAv + '</div>'
    : '<div class="bg-hk-ph"' + (isMe ? ' onclick="pickMyProfilePhoto()" title="Tap to add your profile photo"' : '') + '>' + _hkAv + (isMe ? _cam : '') + '</div>';
  // Trend pill: a LOWER index is better, so ▲ (index went up) is worse and ▼ is better -- same rule and the same
  // 0.3 "Stable" band as the words it replaces; the full sentence rides along as the pill's title.
  let pill = '';
  if (_hkDelta != null) {
    if (Math.abs(_hkDelta) < 0.3) pill = '<span class="bg-hk-tr bg-hk-tr--flat" title="Stable">→ Stable</span>';
    else if (_hkDelta < 0) pill = '<span class="bg-hk-tr bg-hk-tr--down" title="Decreasing (' + Math.abs(_hkDelta).toFixed(1) + ' better)">▼ ' + Math.abs(_hkDelta).toFixed(1) + '</span>';
    else pill = '<span class="bg-hk-tr bg-hk-tr--up" title="Increasing (' + _hkDelta.toFixed(1) + ' worse)">▲ ' + _hkDelta.toFixed(1) + '</span>';
  }
  const _rounds = history.filter(h => !(typeof bgIsSimRound === 'function' && bgIsSimRound(h))).length;
  return '<div class="bg-hk-head">' +
      bubble +
      '<div class="bg-hk-txt">' +
        ((opts && opts.name) ? '<div class="bg-hk-name">' + escapeHtml(String(opts.name)) + '</div>' : '') +   /* v2043 */
        '<div class="bg-hk-lbl">Handicap index</div>' +
        '<div class="bg-hk-row"><span class="bg-hk-idx">' + idxTxt + '</span>' + hcpTempBadgeHtml(_isTemp) + pill + '</div>' +
        '<div class="small-text bg-hk-basis">' + escapeHtml(calc.basis || '') + '</div>' +
      '</div></div>' +
    // v1011: the putts / GIR / fairway tiles always show -- N/A reads as "not yet", a missing tile reads as "gone".
    '<div class="bg-hk-grid">' +
      tile(_rounds, 'Rounds', '', statOnclick(player.name, 'score'), 'View your rounds') +
      tile(avgGross, 'Avg', '', statOnclick(player.name, 'score')) +
      tile(bestGross, 'Best', '', bestRoundOnclick(player.name, 'gross')) +
      tile(bestDiff, 'Best diff', '', bestRoundOnclick(player.name, 'diff')) +
    '</div>' +
    '<div class="bg-hk-grid">' +
      tile(moneyTxt, 'Units', moneyColor, validMoney.length ? "openBetHistory('" + _betKey + "')" : '') +   // v2182 Tyler 12/03 home card B: "Lifetime units" -> "Units"
      tile(totPHoles > 0 ? (totPutts / totPHoles * 18).toFixed(1) : 'N/A', 'Putts', '', totPHoles > 0 ? statOnclick(player.name, 'putts') : '') +
      tile(totGHoles > 0 ? Math.round(totGirs / totGHoles * 100) + '%' : 'N/A', 'GIR', '', totGHoles > 0 ? statOnclick(player.name, 'gir') : '') +
      tile(totFHoles > 0 ? Math.round(totFw / totFHoles * 100) + '%' : 'N/A', 'FW', '', totFHoles > 0 ? statOnclick(player.name, 'fairway') : '') +
    '</div>';"""

SKEL_OLD = """function _bgHomeKpiSkeleton() {
  const t = '<div class="bg-skel" style="height:54px"></div>';"""
SKEL_NEW = """function _bgHomeKpiSkeleton() {
  // v2182 Tyler 12/03 home card B: the skeleton takes the B shape (44px bubble, 2 rows of 4 tiles) so nothing jumps.
  try {
    const t4 = '<div class="bg-skel" style="height:46px;border-radius:10px"></div>';
    return '<div class="bg-hk-head">' +
        '<div class="bg-skel" style="width:44px;height:44px;border-radius:50%;flex-shrink:0"></div>' +
        '<div style="flex:1;min-width:0">' +
          '<div class="bg-skel" style="height:11px;width:50%;margin-bottom:6px"></div>' +
          '<div class="bg-skel" style="height:28px;width:45%;margin-bottom:6px"></div>' +
          '<div class="bg-skel" style="height:10px;width:70%"></div>' +
        '</div></div>' +
      '<div class="bg-hk-grid">' + t4 + t4 + t4 + t4 + '</div>' +
      '<div class="bg-hk-grid">' + t4 + t4 + t4 + t4 + '</div>';
  } catch (e) {}
  const t = '<div class="bg-skel" style="height:54px"></div>';"""

for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(ROOT, f); src = open(p, encoding='utf-8').read()
    for old in (CSS_ANCHOR, TREND_OLD, DELTA_OLD, START, SKEL_OLD):
        assert src.count(old) == 1, (f, old[:60], src.count(old))
    assert 'bg-hk-head' not in src, (f, 'already patched')
    src = src.replace(CSS_ANCHOR, CSS_ADD).replace(TREND_OLD, TREND_NEW).replace(DELTA_OLD, DELTA_NEW).replace(SKEL_OLD, SKEL_NEW)
    i = src.index(START); j = src.index(END, i)
    region = src[i:j]
    assert region.count("'Lifetime units'") == 1 and region.count('Putts / Round') == 1 and src.count(region) == 1, (f, 'tile region')
    src = src[:i] + BODY + src[j:]
    open(p, 'w', encoding='utf-8').write(src); print(f, 'ok')
