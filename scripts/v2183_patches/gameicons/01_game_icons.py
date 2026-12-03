#!/usr/bin/env python3
# v2183 game icons: Tyler's illustrated game icons (assets/game-icons/<key>.webp) used everywhere a game icon
# is drawn in HTML. Edits BOTH golf-app.html and www/index.html; every edit asserts count == 1; no version bump.
# Usage: python3 01_game_icons.py <repo-root>
# The asset copy (76 webp files into assets/game-icons/ and www/assets/game-icons/) is 01b_copy_game_icons.sh.
import sys, os, re

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
FILES = ['golf-app.html', 'www/index.html']

KEYS = ('skins nassau quota wolf banker match potofgold splixSixes stableford stroke sixes comboScore hammer highLow '
        'ryderCup scramble shamble teamLowball teamMatch teamQuota umbrella vegas dvegas animals arnie barkie birdiePool '
        'chipIn gir hotPotato marks p3greenie polie rolo sandy snake elevens teamElevens niners bingoBangoBongo ctp '
        'puttsPool girPool longDrive longPutt lowNetPool junk hcpBasis hcpPct noPar3 hcpBasics hcpStored hcpWeather '
        'hcpMath hcpTees hcpTemp t2What t2Setup t2GamesVsGroup t2FieldPools t2GroupBets t2CrossBets t2Invite t2PlayDay '
        't2Delete lgWhat lgJoin lgWeeks lgScoring lgSideGames lgFees lgRunning gtkParticipants gtkLeaves gtkDelete '
        'gtkEndEarly').split()
assert len(KEYS) == 76, len(KEYS)

C = '// v2183 game icons:'

CSS_ANCHOR = '  .bg-gt-ic { flex: 0 0 auto; width: 40px; height: 40px;'
CSS = '''  /* v2183 game icons: Tyler's illustrated game icons (assets/game-icons/<key>.webp). Fixed width/height attributes on
     every <img> (no layout jump); each sits inside the existing icon circle and fills it. The art carries its own navy
     outline, so it reads on light and dark without a per-theme variant. */
  img.bg-gicon { display: inline-block; object-fit: contain; vertical-align: middle; flex: 0 0 auto; -webkit-user-drag: none; user-select: none; pointer-events: none; }
  .bg-gicon-w { display: inline; white-space: nowrap; }
  .bg-gicon-w > .bg-gicon-tx { display: none !important; }
  img.bg-gicon.bg-gicon-inl { width: 1.35em; height: 1.35em; vertical-align: -0.3em; margin-right: 0.15em; }
  .bg-gt-ic img.bg-gicon { width: 34px; height: 34px; }
  .bg-gt-ic:has(img.bg-gicon) { background: rgba(127,140,155,.10); }
  .bg-info-tile .ic img.bg-gicon { width: 42px; height: 42px; }
  .game-toggle .gt-ic img.bg-gicon { width: 38px; height: 38px; }
  .junk-item .ji-ic img.bg-gicon { width: 26px; height: 26px; }
  .ep-ic img.bg-gicon { width: 34px; height: 34px; }
  .bg-gn-badge img.bg-gicon { width: 25px; height: 25px; }
  .bg-gn-card .bg-gn-solo img.bg-gicon { width: 48px; height: 48px; }
  @media (max-width: 359px) { .bg-gn-card .bg-gn-solo img.bg-gicon { width: 42px; height: 42px; } }
  .gps-mm .mm-lbl.mm-ic img.bg-gicon { width: 20px; height: 20px; vertical-align: -5px; }
  #gps-right-stack .lbl .bic img.bg-gicon { width: 20px; height: 20px; vertical-align: -5px; }
  .bg-et-ghd img.bg-gicon { width: 22px; height: 22px; vertical-align: -5px; margin-right: 2px; }
  .bg-xb-ot b img.bg-gicon { width: 22px; height: 22px; vertical-align: -5px; margin-right: 4px; }
  .game-result .head .lbl img.bg-gicon { width: 20px; height: 20px; vertical-align: -4px; margin-right: 2px; }
  .bg-pot-tile .bg-pot-ic { flex: 0 0 auto; display: flex; align-items: center; }
  .bg-pot-tile .bg-pot-ic img.bg-gicon { width: 30px; height: 30px; }
  #bgtv .bgtv-pool .t img.bg-gicon { width: 1.4em; height: 1.4em; vertical-align: -0.35em; margin-right: 0.3em; }
'''

JS_ANCHOR = 'try { window.BG_GAME_ICON = BG_GAME_ICON; window.bgGameIcon = bgGameIcon; window.bgGameIconPrefix = bgGameIconPrefix; } catch(e){}'
JS = '''
''' + C + ''' ONE source of truth for the illustrated icons. bgGameIcon() / bgGameIconPrefix() keep returning the emoji
// for every TEXT output (texted standings, share text, the shared picture canvas, toasts, aria -- decision Q37); HTML
// builders call bgGameIconImg / bgGameIconHtml / bgGameIconTagged instead. A key with no file, or an image that fails
// to load, falls back to the old emoji (onerror swap) so nothing ever shows an empty circle.
const BG_GICON_KEYS = '__KEYS__'.split(' ');
const BG_GICON_SET = {}; BG_GICON_KEYS.forEach(function (k) { BG_GICON_SET[k] = 1; });
const BG_GICON_DIR = 'assets/game-icons/';   // relative: GitHub Pages /app/ (deploy copies assets/), the root golf-app.html, and the iOS bundle (www/assets)
// emoji for keys that are not g.games keys (junk types, Info topics) -- only ever used as the fallback
const BG_GICON_FB = { barkie: '\\u{1F333}', gir: '\\u{1F7E2}', polie: '\\u{1F4CF}', rolo: '\\u{1F36B}', sandy: '\\u{1F3D6}\\uFE0F', snake: '\\u{1F40D}' };
function bgGameIconHas(key) { return !!(key && BG_GICON_SET[key] === 1); }
function bgGameIconFb(key) { try { return bgGameIcon(key) || BG_GICON_FB[key] || (/^(hcp|t2|lg|gtk|noPar3)/.test(key || '') ? '\\u{1F4D8}' : ''); } catch (e) { return ''; } }
// <img> for a key (px = the box it fills). fb = the emoji to show if it can't load (default: the key's own emoji).
function bgGameIconImg(key, px, fb, cls) {
  try {
    const f = (fb != null && fb !== '') ? String(fb) : bgGameIconFb(key);
    if (!bgGameIconHas(key)) return escapeHtml(f);
    const n = Math.max(12, Math.round(Number(px) || 24));
    return '<img class="bg-gicon' + (cls ? ' ' + cls : '') + '" src="' + BG_GICON_DIR + key + '.webp" alt="" aria-hidden="true" width="' + n + '" height="' + n
      + '" loading="lazy" decoding="async" draggable="false" data-gk="' + key + '" data-fb="' + escapeHtml(f) + '" onerror="bgGameIconErr(this)">';
  } catch (e) { return ''; }
}
// The same image, plus the emoji in a hidden span: textContent is unchanged, so every reader of the old text (the game
// tiles' model, the GPS chip -> tile matcher, the tests) keeps working; only the eye sees the picture.
function bgGameIconTagged(key, px, fb, cls) {
  try {
    const f = (fb != null && fb !== '') ? String(fb) : bgGameIconFb(key);
    if (!bgGameIconHas(key)) return escapeHtml(f);
    return '<span class="bg-gicon-w" data-gk="' + key + '" data-keep-icon>' + bgGameIconImg(key, px, f, cls) + '<span class="bg-gicon-tx" hidden>' + escapeHtml(f) + '</span></span>';
  } catch (e) { return escapeHtml(fb || ''); }
}
// onerror: put the emoji back (kept by the button-emoji tidy -- data-keep-icon)
function bgGameIconErr(img) {
  try { if (!img || !img.parentNode) return; const s = document.createElement('span'); s.className = 'bg-gicon-fb'; s.setAttribute('data-keep-icon', ''); s.setAttribute('aria-hidden', 'true'); s.textContent = img.getAttribute('data-fb') || ''; img.parentNode.replaceChild(s, img); } catch (e) {}
}
// Game NAME -> key (longest first; whole words). Names win over emoji: 🎯 is both Quota and the board's CTP head, ⛳ is
// Skins and Par 3 Greenie, 🏆 is Stroke, Ryder Cup and "tournament".
const _BG_GICON_NAMES = [
  ['closest to the pin', 'ctp'], ['closest to pin', 'ctp'], ['ctp', 'ctp'], ['par 3 greenie', 'p3greenie'], ['greenie', 'p3greenie'],
  ['tournament skins', 'skins'], ['skins', 'skins'], ['nassau', 'nassau'], ['stroke play', 'stroke'], ['stroke prize pool', 'stroke'], ['stroke', 'stroke'],
  ['banker', 'banker'], ['dynamic vegas', 'dvegas'], ['vegas', 'vegas'], ["splix 6's", 'splixSixes'], ['split sixes', 'splixSixes'], ['splix', 'splixSixes'],
  ["6's", 'sixes'], ['sixes', 'sixes'], ['round robin', 'sixes'], ['bingo bango bongo', 'bingoBangoBongo'], ['stableford', 'stableford'],
  ['wolf', 'wolf'], ['captain', 'wolf'], ['hammer', 'hammer'], ['team match', 'teamMatch'], ['match play', 'match'], ['match', 'match'],
  ['team low ball', 'teamLowball'], ['team lowball', 'teamLowball'], ['best ball', 'teamLowball'], ['low ball', 'teamLowball'],
  ['shamble', 'shamble'], ['combo score', 'comboScore'], ['ryder cup', 'ryderCup'], ['scramble', 'scramble'], ['team quota', 'teamQuota'],
  ['quota', 'quota'], ['niners', 'niners'], ['high & low', 'highLow'], ['high and low', 'highLow'], ['high low', 'highLow'], ['animals', 'animals'], ['marks', 'marks'],
  ['hot potato', 'hotPotato'], ['umbrella', 'umbrella'], ['pot of gold', 'potofgold'], ['low net', 'lowNetPool'], ["team 11's", 'teamElevens'],
  ["11's", 'elevens'], ['elevens', 'elevens'], ['gir pool', 'girPool'], ['girs pool', 'girPool'], ['most girs', 'girPool'], ['most gir', 'girPool'], ['gir', 'gir'],
  ['fewest putts', 'puttsPool'], ['putts pool', 'puttsPool'], ['birdie bump', 'birdiePool'], ['birdie pool', 'birdiePool'],
  ['long putt', 'longPutt'], ['long drive', 'longDrive'], ['junk', 'junk'], ['snake', 'snake'], ['sandy', 'sandy'], ['barkie', 'barkie'],
  ['polie', 'polie'], ['rolo', 'rolo'], ['arnie', 'arnie'], ['chip in', 'chipIn']
].sort(function (a, b) { return b[0].length - a[0].length; });
function _bgGiconNorm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\\u2018\\u2019]/g, "'").replace(/\\([^)]*\\)/g, ' ').replace(/[^a-z0-9&' ]+/g, ' ').replace(/\\s+/g, ' ').trim(); }
function bgGameIconKeyByName(name) {
  try {
    let n = String(name == null ? '' : name); const ci = n.indexOf(':'); if (ci > 0) n = n.slice(0, ci);   // "Match: Kevin vs Tyler"
    n = _bgGiconNorm(n); if (!n) return '';
    for (let i = 0; i < _BG_GICON_NAMES.length; i++) { const p = _BG_GICON_NAMES[i][0]; if (n === p || n.indexOf(p + ' ') === 0) return _BG_GICON_NAMES[i][1]; }
  } catch (e) {}
  return '';
}
// Emoji -> key. strict (default) leaves out the two generic glyphs (⛳ golf / 🏆 trophy) that mean more than one thing;
// chip=true is the GPS chips' own rule (first BG_GAME_ICON key whose emoji leads the label -- same as bgGtChipMatcher).
let _BG_GICON_REV = null;
function _bgGiconRev() {
  if (_BG_GICON_REV) return _BG_GICON_REV;
  const r = {}; const add = (e, k) => { const x = String(e || '').replace(/\\uFE0F/g, ''); if (x && !r[x]) r[x] = k; };
  try { Object.keys(BG_GAME_ICON).forEach(k => { const e = BG_GAME_ICON[k]; if (e !== '\\u26F3' && e !== '\\u{1F3C6}') add(e, k); }); } catch (e) {}
  [['\\u{1F40D}', 'snake'], ['\\u{1F333}', 'barkie'], ['\\u{1F3D6}', 'sandy'], ['\\u{1F36B}', 'rolo'], ['\\u{1F3A9}', 'arnie'], ['\\u{1F19A}', 'match'], ['\\u{1F3C5}', 'lowNetPool'], ['\\u{1F4AA}', 'longDrive'], ['\\u{1F4CF}', 'longPutt']].forEach(a => add(a[0], a[1]));
  return (_BG_GICON_REV = r);
}
function bgGameIconKeyOf(icon, name) {
  try {
    if (bgGameIconHas(icon)) return icon;
    const nk = bgGameIconKeyByName(name); if (nk) return nk;
    const e = String(icon == null ? '' : icon).trim().replace(/\\uFE0F/g, ''); if (!e) return '';
    return _bgGiconRev()[e] || '';
  } catch (e) { return ''; }
}
// HTML for an icon given as a key or an emoji (+ optional game name to disambiguate): the image, else the escaped emoji.
function bgGameIconHtml(iconOrKey, px, name, tagged) {
  const k = bgGameIconKeyOf(iconOrKey, name);
  const fb = bgGameIconHas(iconOrKey) ? '' : String(iconOrKey == null ? '' : iconOrKey);
  if (!k) return escapeHtml(fb);
  return tagged ? bgGameIconTagged(k, px, fb) : bgGameIconImg(k, px, fb);
}
// A TEXT label that leads with a game emoji ("🚩 F9", "⛳ 🏆"): the leading emoji becomes the image, the rest stays text.
function _bgGiconLead(s) {
  try {
    const ks = Object.keys(BG_GAME_ICON);
    for (let i = 0; i < ks.length; i++) { const e = BG_GAME_ICON[ks[i]]; if (!e) continue;
      if (s.indexOf(e) === 0) return { k: ks[i], n: e.length };
      const e2 = e.replace(/\\uFE0F/g, ''); if (e2 !== e && s.indexOf(e2) === 0 && s.charAt(e2.length) !== '\\uFE0F') return { k: ks[i], n: e2.length }; }
  } catch (e) {}
  return null;
}
function bgGameIconLeadHtml(label, px, key) {
  const s = String(label == null ? '' : label);
  try {
    const hit = _bgGiconLead(s);
    const k = bgGameIconHas(key) ? key : (hit ? hit.k : '');
    if (!bgGameIconHas(k) || !hit) return escapeHtml(s);
    return bgGameIconTagged(k, px, s.slice(0, hit.n)) + escapeHtml(s.slice(hit.n));
  } catch (e) { return escapeHtml(s); }
}
// The Board's "Standard" view heads (.game-result > .head > .lbl, written by renderBoard with a leading emoji): swap the
// emoji for the image, keeping the emoji as hidden text so the tile model reads exactly what it read before.
function bgGameIconHeads(root) {
  try {
    if (!root) return;
    const RX = /^(\\s*)(\\d\\uFE0F?\\u20E3|[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B50}\\u{2B06}\\u{2194}-\\u{21AA}\\u{231A}-\\u{23FF}]\\uFE0F?)/u;
    root.querySelectorAll('.game-result > .head > .lbl').forEach(lbl => {
      if (lbl.querySelector('.bg-gicon-w, img.bg-gicon')) return;
      const w = document.createTreeWalker(lbl, NodeFilter.SHOW_TEXT); let n = w.nextNode();
      while (n && !/\\S/.test(n.nodeValue)) n = w.nextNode();
      if (!n || n.parentNode !== lbl) return;
      const m = RX.exec(n.nodeValue); if (!m) return;
      const rest = n.nodeValue.slice(m[0].length);
      let nm = ''; try { nm = (rest + ' ' + Array.from(lbl.childNodes).filter(x => x !== n && !(x.classList && x.classList.contains('bg-grp-tag'))).map(x => x.textContent).join(' ')).trim(); } catch (e) { nm = rest; }
      const k = bgGameIconKeyOf(m[2], nm); if (!bgGameIconHas(k)) return;
      const t = document.createElement('template'); t.innerHTML = bgGameIconTagged(k, 20, m[2]);
      n.nodeValue = rest; lbl.insertBefore(t.content.firstChild, n);
      if (m[1]) lbl.insertBefore(document.createTextNode(m[1]), lbl.firstChild);
    });
  } catch (e) {}
}
// Info tab: the non-game tiles (junk that is not a g.games key, handicap / tournament / league / good-to-know topics)
const BG_INFO_TOPIC_KEY = {
  'gir': 'gir', 'barkie': 'barkie', 'polie': 'polie', 'rolo': 'rolo', 'sandy': 'sandy', 'snake': 'snake', 'chip in': 'chipIn', 'arnie': 'arnie', 'junk': 'junk',
  'handicap basis': 'hcpBasis', 'handicap percentage': 'hcpPct', 'no strokes on par 3s': 'noPar3',
  'the basics': 'hcpBasics', 'what gets stored': 'hcpStored', 'weather adjustment': 'hcpWeather', 'the handicap math': 'hcpMath', 'tee selection per player': 'hcpTees', 'the temp badge': 'hcpTemp',
  'what a tournament is': 't2What', 'setting one up': 't2Setup', 'tournament games vs group games': 't2GamesVsGroup', 'field pools': 't2FieldPools', 'group bets': 't2GroupBets',
  'cross bets': 't2CrossBets', 'inviting the field': 't2Invite', 'playing a day': 't2PlayDay', 'deleting one': 't2Delete',
  'what a league is': 'lgWhat', 'joining one': 'lgJoin', 'weeks and missing one': 'lgWeeks', 'scoring and handicaps': 'lgScoring', 'side games in a league': 'lgSideGames',
  'league fees and prize pools': 'lgFees', 'running one': 'lgRunning',
  'per game participants': 'gtkParticipants', 'a player leaves mid round': 'gtkLeaves', 'deleting a round tournament or league': 'gtkDelete', 'ending a round early': 'gtkEndEarly'
};
function bgInfoIconKey(label) {
  try {
    const lk = String(label || '').replace(/\\([^)]*\\)/g, ' ').replace(/\\bPRO\\b/gi, ' ').replace(/\\s+/g, ' ').trim().toLowerCase().replace(/[\\u2018\\u2019]/g, "'");
    const a = (typeof BG_INFO_LABEL_KEY !== 'undefined') ? BG_INFO_LABEL_KEY[lk] : '';
    if (a && bgGameIconHas(a)) return a;
    const n = _bgGiconNorm(lk);
    return BG_INFO_TOPIC_KEY[n] || a || '';
  } catch (e) { return ''; }
}
// In-game notification card: which icon (the kind, then the line's own leading emoji)
function _bgGnIconKey(msg, body) {
  try {
    const ev = (msg && msg.event) || '', t = String(body || '');
    if (ev === 'ctp') return 'ctp';
    if (ev === 'longputt') return 'longPutt';
    if (ev === 'longdrive') return 'longDrive';
    if (ev === 'lead') return /\\bQuota\\b/.test(t) ? 'quota' : (/\\bStableford\\b/.test(t) ? 'stableford' : 'stroke');
    const le = (typeof _bgGnLeadEmoji === 'function') ? _bgGnLeadEmoji(t) : '';
    const k = le ? bgGameIconKeyOf(le, '') : '';
    if (k) return k;
    if (ev === 'birdie' || /BIRDIE|EAGLE|ALBATROSS|HOLE-IN-ONE/.test(t)) return 'birdiePool';
  } catch (e) {}
  return '';
}
try { window.bgGameIconImg = bgGameIconImg; window.bgGameIconHtml = bgGameIconHtml; window.bgGameIconTagged = bgGameIconTagged; window.bgGameIconKeyOf = bgGameIconKeyOf; window.bgGameIconErr = bgGameIconErr; window.BG_GICON_KEYS = BG_GICON_KEYS; } catch (e) {}
'''.replace('__KEYS__', ' '.join(KEYS))

# Setup game pickers (also Configure Day, a group's games, league side games: the same form). checkbox id -> key
SETUP = {
    'tpot-skins-on': 'skins', 'game-skins': 'skins', 'game-nassau': 'nassau', 'game-stroke': 'stroke', 'game-banker': 'banker',
    'game-vegas': 'vegas', 'game-dvegas': 'dvegas', 'game-sixes': 'sixes', 'game-splix-sixes': 'splixSixes', 'game-niners': 'niners',
    'game-stableford': 'stableford', 'game-bbb': 'bingoBangoBongo', 'game-wolf': 'wolf', 'game-hammer': 'hammer', 'game-match': 'match',
    'game-team-match': 'teamMatch', 'game-team-lowball': 'teamLowball', 'game-shamble': 'shamble', 'game-combo-score': 'comboScore',
    'game-high-low': 'highLow', 'game-quota': 'quota', 'game-team-quota': 'teamQuota', 'game-ryder-cup': 'ryderCup', 'game-scramble': 'scramble',
    'game-umbrella': 'umbrella', 'game-potofgold': 'potofgold', 'game-elevens': 'elevens', 'game-team-elevens': 'teamElevens',
    'game-lownet': 'lowNetPool', 'game-girpool': 'girPool', 'game-puttspool': 'puttsPool', 'game-ctp': 'ctp', 'game-p3greenie': 'p3greenie',
    'game-longputt': 'longPutt', 'tpot-lownet-on': 'lowNetPool', 'tpot-girs-on': 'girPool', 'tpot-putts-on': 'puttsPool',
    'tpot-longputt-on': 'longPutt', 'game-longdrive': 'longDrive', 'game-junk': 'junk', 'game-snake': 'snake', 'game-birdiePool': 'birdiePool',
    'game-animals': 'animals', 'game-marks': 'marks', 'game-hot-potato': 'hotPotato',
}


def static_img(key, emoji, px):
    # static markup (parsed before the script): the onerror guard works even if the helper is not defined yet
    return ('<img class="bg-gicon" src="assets/game-icons/%s.webp" alt="" aria-hidden="true" width="%d" height="%d" loading="lazy" '
            'decoding="async" draggable="false" data-gk="%s" data-fb="%s" onerror="window.bgGameIconErr ? bgGameIconErr(this) : (this.outerHTML = this.dataset.fb)">'
            % (key, px, px, key, emoji))


def edits():
    E = []
    E.append((CSS_ANCHOR, CSS + CSS_ANCHOR))
    E.append((JS_ANCHOR, JS_ANCHOR + JS))
    # Tidy: Info tiles keep their icon (the regression: the tidy stripped the tile's leading emoji)
    E.append(("const _BG_BTN_KEEP = '.bg-gt-ic, ",
              "const _BG_BTN_KEEP = '.bg-info-tile, .bg-gicon-w, .bg-gicon-fb, .bg-gt-ic, "))   # v2183 game icons: Info tiles + icon wrappers exempt
    # GPS right-stack bubbles
    E.append(("    ic.textContent = bgGameIcon(key) || (title || key);",
              "    if (typeof bgGameIconHas === 'function' && bgGameIconHas(key)) ic.innerHTML = bgGameIconTagged(key, 20); else ic.textContent = bgGameIcon(key) || (title || key);   " + C + " the illustrated icon"))
    # Info tab tiles
    E.append(("        tile.innerHTML = '<span class=\"ic\">' + (_canon || parts.icon || '📘') + '</span>",
              "        const _gk = (typeof bgInfoIconKey === 'function') ? bgInfoIconKey(tileLabel) : '';   " + C + " every tile (games, junk and the topic tiles) gets its illustrated icon\n"
              "        tile.setAttribute('data-keep-icon', '');   " + C + " never stripped by the button-emoji tidy (the v2161/v2180/v2182 regression: blank circles)\n"
              "        tile.innerHTML = '<span class=\"ic\">' + ((_gk && bgGameIconHas(_gk)) ? bgGameIconImg(_gk, 42, _canon || parts.icon || '📘') : (_canon || parts.icon || '📘')) + '</span>"))
    # GPS chips (left stack)
    E.append(("'<span class=\"mm-lbl mm-ic\">' + esc(s.label) + '</span>'",
              "'<span class=\"mm-lbl mm-ic\">' + ((typeof bgGameIconLeadHtml === 'function') ? bgGameIconLeadHtml(s.label, 20, s.ik) : esc(s.label)) + '</span>'   /* v2183 game icons */"))
    # Notification card
    E.append(("  const k = _bgGnKind(msg, body), p = _bgGnPlayer(msg, body);",
              "  const k = _bgGnKind(msg, body), p = _bgGnPlayer(msg, body);\n"
              "  const _gk = (typeof _bgGnIconKey === 'function') ? _bgGnIconKey(msg, body) : '';   " + C + " the badge is the game's illustrated icon\n"
              "  const _gi = px => (_gk && typeof bgGameIconHas === 'function' && bgGameIconHas(_gk)) ? bgGameIconTagged(_gk, px, k.icon) : E(k.icon);"))
    E.append(("<span class=\"bg-gn-badge\" aria-hidden=\"true\" data-keep-icon data-noi18n>' + E(k.icon) + '</span>",
              "<span class=\"bg-gn-badge\" aria-hidden=\"true\" data-keep-icon data-noi18n>' + _gi(25) + '</span>"))
    E.append(("<span class=\"bg-gt-ic bg-gn-solo\" aria-hidden=\"true\" data-keep-icon data-noi18n>' + E(k.icon) + '</span>",
              "<span class=\"bg-gt-ic bg-gn-solo\" aria-hidden=\"true\" data-keep-icon data-noi18n>' + _gi(48) + '</span>"))
    # Game tiles (Score / Board / pools / Round complete / Games sheet / GPS card / Event Leaderboard)
    E.append(("'<span class=\"bg-gt-ic\" aria-hidden=\"true\" data-noi18n>' + E(T.icon || '⛳') + '</span>'",
              "'<span class=\"bg-gt-ic\" aria-hidden=\"true\" data-noi18n>' + ((typeof bgGameIconHtml === 'function') ? bgGameIconHtml(T.ikey || T.icon || '⛳', 34, T.name, true) : E(T.icon || '⛳')) + '</span>'   /* v2183 game icons */"))
    E.append(("        const T = { key: key, ci: ci, icon: icon, name: name, terms: terms, grp: grp, pill:",
              "        let _gk = ''; try { const _ge = lblEl.querySelector('[data-gk]'); _gk = _ge ? _ge.getAttribute('data-gk') : ''; } catch (e) {}   " + C + " the head's own key\n"
              "        const T = { ikey: _gk, key: key, ci: ci, icon: icon, name: name, terms: terms, grp: grp, pill:"))
    E.append(("    const std = bgGtMode() === 'standard';",
              "    const std = bgGtMode() === 'standard';\n"
              "    try { if (typeof bgGameIconHeads === 'function') bgGameIconHeads(document.getElementById('game-results-list')); } catch (e) {}   " + C + " Standard view heads"))
    # Per-game breakdown (Round complete + the bets breakdown screen)
    E.append(("(_ggIc ? '<span aria-hidden=\"true\" data-noi18n>' + escapeHtml(_ggIc) + '</span> ' : '')",
              "(_ggIc ? '<span aria-hidden=\"true\" data-noi18n>' + bgGameIconHtml(String(bg.key).replace(/^grp:/, ''), 22, bg.label, true) + '</span> ' : '')   /* v2183 game icons */"))
    E.append(("(ic ? '<span aria-hidden=\"true\" data-noi18n>' + escapeHtml(ic) + '</span> ' : '')",
              "(ic ? '<span aria-hidden=\"true\" data-noi18n>' + bgGameIconHtml(String(bg.key).replace(/^grp:/, ''), 22, bg.label, true) + '</span> ' : '')   /* v2183 game icons */"))
    # Event page: "Group games" list
    E.append(("' · ' + ic + esc(lbl(it.k))",
              "' · ' + (ic ? bgGameIconTagged(it.k === 'nassauGroup' ? 'nassau' : it.k, 20, ic.trim(), 'bg-gicon-inl') + ' ' : '') + esc(lbl(it.k))   /* v2183 game icons */"))
    # Cross-bet kind picker
    E.append(("(isKind && ICON[o.value] ? ICON[o.value] + ' ' : '')",
              "(isKind && ICON[o.value] ? ((typeof bgGameIconHas === 'function' && bgGameIconHas(o.value)) ? bgGameIconImg(o.value, 22, ICON[o.value]) : ICON[o.value] + ' ') : '')   /* v2183 game icons */"))
    # Event prize pools menu + configs
    E.append(("'<span class=\"ep-ic\">' + ic + '</span>",
              "'<span class=\"ep-ic\">' + ((typeof bgGameIconImg === 'function' && ({ skins: 1, sp: 1, nassau: 1, scramble: 1, bestball: 1 })[k]) ? bgGameIconImg(({ skins: 'skins', sp: 'lowNetPool', nassau: 'nassau', scramble: 'scramble', bestball: 'teamLowball' })[k], 34, ic) : ic) + '</span>"))
    E.append(("<span class=\"ep-ic\">' + p.ic + '</span>",
              "<span class=\"ep-ic\">' + ((typeof bgGameIconImg === 'function') ? bgGameIconImg(({ lownet: 'lowNetPool', girs: 'girPool', putts: 'puttsPool', longputt: 'longPutt' })[p.id] || '', 34, p.ic) : p.ic) + '</span>"))
    E.append(("<span class=\"ep-ic\">🏆</span><span style=\"flex:1;font-weight:700\">Run Tournament",
              "<span class=\"ep-ic\">' + bgGameIconImg('skins', 34, '🏆') + '</span><span style=\"flex:1;font-weight:700\">Run Tournament"))
    E.append(("<span class=\"ep-ic\">\\u26F3</span>' +",
              "<span class=\"ep-ic\">' + bgGameIconImg('scramble', 34, '\\u26F3') + '</span>' +"))
    E.append(("<span class=\"ep-ic\">🏌️</span>' +",
              "<span class=\"ep-ic\">' + bgGameIconImg('teamLowball', 34, '🏌️') + '</span>' +"))
    # Setup: junk grid + the score screen's junk entry
    E.append(("<span class=\"ji-ic\">${JI_ICONS[j.id] || '🎯'}</span>",
              "<span class=\"ji-ic\">${bgGameIconImg(({ gir: 'gir', sandy: 'sandy', barkie: 'barkie', polie: 'polie', snake: 'snake', arnie: 'arnie', chipin: 'chipIn', rolo: 'rolo' })[j.id] || '', 26, JI_ICONS[j.id] || '🎯')}</span>"))
    E.append(("<span>${jdef.name} (${_jcfg[jt]}",
              "<span>${bgGameIconImg(({ gir: 'gir', sandy: 'sandy', barkie: 'barkie', polie: 'polie', snake: 'snake', arnie: 'arnie', chipin: 'chipIn', rolo: 'rolo' })[jt] || '', 20, '', 'bg-gicon-inl')}${jdef.name} (${_jcfg[jt]}"))
    # TV board pool cards
    E.append(("<div class=\"t\" data-noi18n>' + t2esc(G.base) + (r.note ?",
              "<div class=\"t\" data-noi18n>' + ((typeof bgGameIconKeyOf === 'function' && bgGameIconHas(bgGameIconKeyOf('', G.base))) ? bgGameIconImg(bgGameIconKeyOf('', G.base), 24) : '') + t2esc(G.base) + (r.note ?"))
    E.append(("'<div class=\"bgtv-pool bgtv-pool-list\"><div class=\"t\" data-noi18n>' + t2esc(G.base) + '</div>'",
              "'<div class=\"bgtv-pool bgtv-pool-list\"><div class=\"t\" data-noi18n>' + ((typeof bgGameIconKeyOf === 'function' && bgGameIconHas(bgGameIconKeyOf('', G.base))) ? bgGameIconImg(bgGameIconKeyOf('', G.base), 24) : '') + t2esc(G.base) + '</div>'"))
    # Tournament Summary / Event pool tiles
    E.append(("+ '<span class=\"bg-pot-nm\">' + escapeHtml(_pnm) + '</span>'",
              "+ ((typeof bgGameIconKeyOf === 'function' && bgGameIconHas(bgGameIconKeyOf('', r.pot))) ? '<span class=\"bg-pot-ic\" aria-hidden=\"true\">' + bgGameIconImg(bgGameIconKeyOf('', r.pot), 30) + '</span>' : '')   /* v2183 game icons */\n          + '<span class=\"bg-pot-nm\">' + escapeHtml(_pnm) + '</span>'"))
    # Tournament "Who's in" (per-game participants) card head
    E.append(("'<div style=\"font-weight:800;font-size:15px;flex:1\">' + g.label + '</div>'",
              "'<div style=\"font-weight:800;font-size:15px;flex:1\">' + (({ birdiePool: 1, p3greenie: 1, ctp: 1, tourneyLongPutt: 1, longPutt: 1, 'side:lowNet': 1, 'side:girs': 1, 'side:putts': 1 })[g.id] && typeof bgGameIconImg === 'function' ? bgGameIconImg(({ birdiePool: 'birdiePool', p3greenie: 'p3greenie', ctp: 'ctp', tourneyLongPutt: 'longPutt', longPutt: 'longPutt', 'side:lowNet': 'lowNetPool', 'side:girs': 'girPool', 'side:putts': 'puttsPool' })[g.id], 22, '', 'bg-gicon-inl') + String(g.label).replace(/^\\S+\\s+/, '') : g.label) + '</div>'   /* v2183 game icons */"))
    return E


def setup_edits(src):
    E = []
    for cid, key in SETUP.items():
        m = re.findall(r'<input type="checkbox" id="%s"><span class="gt-ic" aria-hidden="true">([^<]+)</span>' % re.escape(cid), src)
        assert len(m) == 1, (cid, len(m))
        old = '<input type="checkbox" id="%s"><span class="gt-ic" aria-hidden="true">%s</span>' % (cid, m[0])
        new = '<input type="checkbox" id="%s"><span class="gt-ic" aria-hidden="true" data-keep-icon>%s</span>' % (cid, static_img(key, m[0], 38))
        E.append((old, new))
    return E


for f in FILES:
    p = os.path.join(ROOT, f)
    src = open(p, encoding='utf-8').read()
    assert 'v2183 game icons' not in src, f + ': already patched'
    for old, new in edits() + setup_edits(src):
        n = src.count(old)
        assert n == 1, (f, n, old[:90])
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
