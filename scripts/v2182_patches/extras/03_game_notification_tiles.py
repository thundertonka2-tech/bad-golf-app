#!/usr/bin/env python3
"""v2182 Tyler 12/03 (extras #3): in-game notifications get the tile look, and they go FIRST.
   Before: a tournament feed event (birdie/eagle/ace, closest to the pin, first place, long putt, long drive) reached
   the phone two ways -- the realtime receiver drew a small blue banner (bgTourneyNotify, 14px, 3 s) and the 20 s feed
   poll drew the plain grey toast -- so the same alert could show twice, and either could sit on top of a birdie
   celebration / "you get a stroke" / sip pop-up.
   Now:
   - ONE card for both receivers (shared de-dupe by message id): rounded tile like the game tiles (surface colour,
     border, shadow; light + dark), the player's picture bubble (bgAvCircleHtml -- photo or initials, the helper the
     tiles use) with the game icon badge, a small kicker ("Birdie", "Closest to the pin", "First place" ...) and the
     line in 18px bold. role=status / aria-live, a 44px Dismiss button, tap the card or anywhere else to clear it,
     6.5 s on its own. The card sits under the Score screen's hole bar and lets taps through (only its Dismiss takes them),
     so scoring is never blocked; one card at a time, in order.
   - PRIORITY: while a notification is up (or waiting) the pop-up queue (celebrations, strokes, sips, fun pop-ups)
     holds; a pop-up already on screen when a notification lands is taken down and re-queued at the front, so it
     shows again, whole, right after the notification. Never two at once.
   - Your own birdie is not announced back to you on either path (your celebration already said it). The feed poll
     now respects the same per-alert switches as the realtime path (Settings > Tournament alerts).
   - New feed posts carry `who` (the player's full name) so the right picture is drawn; older posts are matched by
     the first name in the line, and only when that name is unambiguous.
Usage: python3 03_game_notification_tiles.py <repo root>"""
import sys, os
root = sys.argv[1]

OLD_NOTIFY_START = "// Transient banner — clears on the next screen touch OR after 3s, whichever is\n"
OLD_NOTIFY_END = """    const t = setTimeout(kill, 3000);
    const onTouch = () => { clearTimeout(t); kill(); };
    document.addEventListener('touchstart', onTouch, true);
    document.addEventListener('mousedown', onTouch, true);
  } catch (e) {}
}
"""

NEW_NOTIFY = r"""// v2182 Tyler 12/03: in-game notifications are a TILE now (was a small blue banner): bigger, the player's bubble and
// the game icon, light/dark aware, dismissible, one at a time, and they go before any pop-up (celebrations, strokes,
// sips). Both receivers (realtime t2NotifSubscribe + the 20 s feed poll) come through here, de-duped by message id.
var _bgGn = { q: [], cur: null, seen: new Set(), timer: null, unbind: null };
function bgGnActive() { try { return !!(_bgGn.cur || _bgGn.q.length); } catch (e) { return false; } }
function _bgGnNorm(s) { try { return normalizeNameSegment(String(s || '')); } catch (e) { return String(s || '').toLowerCase().trim(); } }
function _bgGnText(body) { return String(body || '').replace(/^[^\p{L}\p{N}#]+/u, '').trim(); }
function _bgGnLeadEmoji(body) { const m = String(body || '').match(/^\s*([^\p{L}\p{N}\s#]+)/u); return m ? m[1].trim() : ''; }
// Who the line is about: msg.who (full name, v2182 posts) or the line's first word when only one player has that first name.
function _bgGnPlayer(msg, body) {
  try {
    const cands = [];
    try { ((state && state.game && state.game.players) || []).forEach(p => { if (p && p.name) cands.push(p); }); } catch (e) {}
    try { const c = window._t2CrossGps; ((c && c.rows) || []).forEach(r => { const d = r && r.data ? r.data : r; ((d && d.players) || []).forEach(p => { if (p && p.name) cands.push(p); }); }); } catch (e) {}
    if (msg && msg.who) { const k = _bgGnNorm(msg.who); return cands.find(p => _bgGnNorm(p.name) === k) || { name: String(msg.who) }; }
    const m = _bgGnText(body).match(/^([A-Za-zÀ-ɏ][A-Za-zÀ-ɏ'.-]*)/);
    if (!m) return null;
    const f = _bgGnNorm(m[1]);
    const hits = cands.filter(p => _bgGnNorm(p.firstName || String(p.name).split(/\s+/)[0]) === f);
    const names = Array.from(new Set(hits.map(p => _bgGnNorm(p.name))));
    return names.length === 1 ? hits[0] : null;
  } catch (e) { return null; }
}
function _bgGnKind(msg, body) {
  const ev = (msg && msg.event) || '', t = String(body || '');
  const gi = k => { try { return bgGameIcon(k) || ''; } catch (e) { return ''; } };
  if (ev === 'ctp') return { kick: 'Closest to the pin', icon: gi('ctp') || '\u{1F4CC}' };
  if (ev === 'longputt') return { kick: 'Long putt', icon: gi('longPutt') || '\u{1F4D0}' };
  if (ev === 'longdrive') return { kick: 'Long drive', icon: gi('longDrive') || '\u{1F4A5}' };
  if (ev === 'lead') return { kick: /takes over|takes the/i.test(t) ? 'New leader' : 'Leader', icon: /\bQuota\b/.test(t) ? gi('quota') : (/\bStableford\b/.test(t) ? gi('stableford') : (gi('stroke') || '\u{1F3C6}')) };
  if (ev === 'birdie' || /BIRDIE|EAGLE|ALBATROSS|HOLE-IN-ONE/.test(t)) {
    const k = /HOLE-IN-ONE/.test(t) ? 'Hole-in-one' : (/ALBATROSS/.test(t) ? 'Albatross' : (/EAGLE/.test(t) ? 'Eagle' : 'Birdie'));
    return { kick: k, icon: _bgGnLeadEmoji(t) || gi('birdiePool') || '\u{1F426}' };
  }
  return { kick: 'Tournament', icon: _bgGnLeadEmoji(t) || '⛳' };
}
function bgGnCardHtml(body, msg) {
  const E = s => escapeHtml(String(s == null ? '' : s));
  const k = _bgGnKind(msg, body), p = _bgGnPlayer(msg, body);
  let av = '';
  if (p) {
    let col = null; try { col = (state.game && (bgScStandColors(state.game) || {})[p.id]) || null; } catch (e) { col = null; }
    av = '<span class="bg-gn-avw">' + bgAvCircleHtml(p, 'bg-ss-av bg-gn-av', 'bg-ss-av-photo', col, true) + '<span class="bg-gn-badge" aria-hidden="true" data-keep-icon data-noi18n>' + E(k.icon) + '</span></span>';
  } else {
    av = '<span class="bg-gn-avw"><span class="bg-gt-ic bg-gn-solo" aria-hidden="true" data-keep-icon data-noi18n>' + E(k.icon) + '</span></span>';
  }
  return av + '<span class="bg-gn-txt"><span class="bg-gn-kick">' + E(k.kick) + '</span><span class="bg-gn-msg" data-noi18n>' + E(_bgGnText(body) || body) + '</span></span>'
    + '<button type="button" class="bg-gn-x" aria-label="Dismiss notification">✕</button>';
}
function _bgGnHost() {
  let host = document.getElementById('bg-t2notif-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'bg-t2notif-host';
    host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }
  return host;
}
function _bgGnNext() {
  try {
    if (_bgGn.cur) return;
    const it = _bgGn.q.shift();
    if (!it) { try { if (typeof _bgPopupResume === 'function') _bgPopupResume(); } catch (e) {} return; }   // queued pop-ups go now
    const host = _bgGnHost();
    const el = document.createElement('div');
    el.className = 'bg-gn-card';
    el.innerHTML = bgGnCardHtml(it.body, it.msg);
    host.appendChild(el);
    _bgGn.cur = el;
    requestAnimationFrame(() => { try { el.classList.add('is-in'); } catch (e) {} });
    const shownAt = Date.now();
    let gone = false;
    const kill = () => {
      if (gone) return; gone = true;
      try { clearTimeout(_bgGn.timer); } catch (e) {}
      try { if (_bgGn.unbind) _bgGn.unbind(); } catch (e) {} _bgGn.unbind = null;
      try { el.classList.remove('is-in'); } catch (e) {}
      setTimeout(() => { try { el.remove(); } catch (e) {} if (_bgGn.cur === el) _bgGn.cur = null; _bgGnNext(); }, 200);
    };
    // a touch anywhere else clears it (it never blocks scoring); the first 700 ms are protected so the tap that was
    // already landing when it appeared does not throw it away unread
    const onTouch = ev => { try { if (el.contains(ev.target)) return; if (Date.now() - shownAt < 700) return; kill(); } catch (e) {} };
    document.addEventListener('touchstart', onTouch, true);
    document.addEventListener('mousedown', onTouch, true);
    _bgGn.unbind = () => { document.removeEventListener('touchstart', onTouch, true); document.removeEventListener('mousedown', onTouch, true); };
    el.addEventListener('click', ev => { try { ev.stopPropagation(); } catch (e) {} kill(); });
    _bgGn.timer = setTimeout(kill, 6500);
  } catch (e) { _bgGn.cur = null; }
}
function bgTourneyNotify(body, msg) {
  try {
    if (!body) return;
    const id = (msg && msg.id) ? String(msg.id) : ('b:' + String(body) + '|' + ((msg && msg.ts) || ''));
    if (_bgGn.seen.has(id)) return;
    _bgGn.seen.add(id);
    if (_bgGn.seen.size > 600) _bgGn.seen = new Set(Array.from(_bgGn.seen).slice(-300));
    _bgGn.q.push({ body: String(body), msg: msg || null });
    // a pop-up already on screen steps aside and comes back right after this
    try { if (typeof _bgPopupPreempt === 'function') _bgPopupPreempt(); } catch (e) {}
    _bgGnNext();
  } catch (e) {}
}
try { window.bgTourneyNotify = bgTourneyNotify; window.bgGnActive = bgGnActive; window.bgGnCardHtml = bgGnCardHtml; } catch (e) {}
// v2182: your own birdie line is not announced back to you (the celebration already did). msg.who when present, else
// the line's first name -- the rule the feed poll has used since v1103, now on both receivers.
async function _bgGnIsMine(m) {
  try {
    if (!m || (m.event && m.event !== 'birdie')) return false;
    let me = ''; try { me = _bgGnNorm((await getMeName()) || ''); } catch (e) { me = ''; }
    if (!me) return false;
    if (m.who) return _bgGnNorm(m.who) === me;
    const first = me.split(/\s+/)[0];
    return !!(first && first.length > 2 && _bgGnNorm(String(m.body)).indexOf(first) >= 0);
  } catch (e) { return false; }
}
"""

CSS_ANCHOR = "  .bg-gt-ic { flex: 0 0 auto; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; background: rgba(127,140,155,.16); }\n"
CSS_NEW = CSS_ANCHOR + """  /* v2182 Tyler 12/03: in-game notification tile (bgTourneyNotify). It sits just under the Score screen's hole bar (the
     prev/next arrows stay clear) and lets every tap through except its own Dismiss button. */
  #bg-t2notif-host { position: fixed; left: 0; right: 0; top: calc(env(safe-area-inset-top, 0px) + 90px); z-index: 100090; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; padding: 0 10px; }
  .bg-gn-card { pointer-events: none; width: 100%; max-width: 520px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 12px 6px 12px 12px; background: var(--bg-surface); color: var(--text); border: 1px solid var(--bg-border); border-left: 5px solid var(--bg-brand); border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,.28); opacity: 0; transform: translateY(-8px); transition: opacity .18s, transform .18s; }
  .bg-gn-card.is-in { opacity: 1; transform: translateY(0); }
  .bg-gn-avw { position: relative; flex: 0 0 auto; width: 54px; height: 54px; }
  .bg-gn-card .bg-gn-av { width: 54px; height: 54px; font-size: 19px; }
  .bg-gn-card .bg-gn-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .bg-gn-badge { position: absolute; right: -6px; bottom: -6px; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; background: var(--bg-surface); box-shadow: 0 0 0 2px var(--bg-surface), 0 1px 4px rgba(0,0,0,.25); }
  .bg-gn-card .bg-gn-solo { width: 54px; height: 54px; font-size: 28px; }
  .bg-gn-txt { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .bg-gn-kick { font-size: 12.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--bg-brand); }
  .bg-gn-msg { font-size: 18px; font-weight: 800; line-height: 1.28; overflow-wrap: anywhere; }
  .bg-gn-card .bg-gn-x { pointer-events: auto; cursor: pointer; flex: 0 0 auto; width: 44px; height: 44px; min-height: 44px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--bg-text-muted); font-size: 18px; font-weight: 700; line-height: 1; box-shadow: none; }
  @media (max-width: 359px) { .bg-gn-msg { font-size: 16.5px; } .bg-gn-avw, .bg-gn-card .bg-gn-av, .bg-gn-card .bg-gn-solo { width: 48px; height: 48px; } }
"""

POPUP_OLD = """let _popupQueue = [];
let _popupRunning = false;
function _queuePopup(renderFn){
  if (typeof popupsEnabled === 'function' && !popupsEnabled()) return; // #13
  _popupQueue.push(renderFn);
  if (!_popupRunning) _runNextPopup();
}
function _runNextPopup(){
  const fn = _popupQueue.shift();
  if (!fn) { _popupRunning = false; return; }
  _popupRunning = true;
  let advanced = false;
  const done = () => { if (advanced) return; advanced = true; setTimeout(_runNextPopup, 180); };
  try { fn(done); } catch (e) { console.warn('popup render failed:', e); done(); }
}
"""
POPUP_NEW = """let _popupQueue = [];
let _popupRunning = false;
let _popupCur = null, _popupGen = 0;   // v2182 Tyler 12/03: the pop-up on screen, so a game notification can go first
function _queuePopup(renderFn){
  if (typeof popupsEnabled === 'function' && !popupsEnabled()) return; // #13
  _popupQueue.push(renderFn);
  if (!_popupRunning) _runNextPopup();
}
function _runNextPopup(){
  // v2182 Tyler 12/03: a game notification on screen (or waiting) takes precedence -- the pop-ups wait for it.
  try { if (typeof bgGnActive === 'function' && bgGnActive()) { _popupRunning = false; _popupCur = null; return; } } catch (e) {}
  const fn = _popupQueue.shift();
  if (!fn) { _popupRunning = false; _popupCur = null; return; }
  _popupRunning = true;
  const gen = ++_popupGen; _popupCur = fn;
  let advanced = false;
  const done = () => { if (advanced || gen !== _popupGen) return; advanced = true; _popupCur = null; setTimeout(_runNextPopup, 180); };
  try { fn(done); } catch (e) { console.warn('popup render failed:', e); done(); }
}
// v2182: a game notification arrived while a pop-up is up -- take the pop-up down (its overlay element goes, so its own
// timer and taps act on a detached node) and put it back at the FRONT of the queue; it shows again, whole, afterwards.
function _bgPopupPreempt() {
  try {
    if (!_popupRunning || !_popupCur) return false;
    const fn = _popupCur;
    _popupGen++; _popupCur = null; _popupRunning = false;
    ['score-celebrate-overlay', 'fun-popup-overlay'].forEach(id => { try { const el = document.getElementById(id); if (el) el.remove(); } catch (e) {} });
    _popupQueue.unshift(fn);
    return true;
  } catch (e) { return false; }
}
function _bgPopupResume() { try { if (!_popupRunning && _popupQueue.length) _runNextPopup(); } catch (e) {} }
"""

EDITS = [
 (POPUP_OLD, POPUP_NEW),
 (CSS_ANCHOR, CSS_NEW),
 # realtime receiver: pass the message, skip my own birdie
 ("            if (m.kind !== 'system' || !m.event) return;\n            if (bgGetT2Notif(prefFor(m.event))) bgTourneyNotify(m.body || '');\n",
  "            if (m.kind !== 'system' || !m.event) return;\n"
  "            // v2182 Tyler 12/03: the tile card gets the whole message (player + game icon); my own birdie is not echoed back\n"
  "            if (bgGetT2Notif(prefFor(m.event))) _bgGnIsMine(m).then(mine => { if (!mine) bgTourneyNotify(m.body || '', m); }).catch(() => { bgTourneyNotify(m.body || '', m); });\n"),
 # feed poll receiver
 ("      try { showToast(String(m.body)); } catch (e) {}\n    });\n  } catch (e) {}\n  finally { _t2SysBusy[tid] = false; }",
  "      // v2182 Tyler 12/03: the same tile card as the realtime path (shared de-dupe, same per-alert switches)\n"
  "      try { const _pf = (m.event === 'lead' || m.event === 'longputt' || m.event === 'longdrive') ? m.event : 'birdie'; if (typeof bgGetT2Notif !== 'function' || bgGetT2Notif(_pf)) bgTourneyNotify(String(m.body), m); } catch (e) {}\n"
  "    });\n  } catch (e) {}\n  finally { _t2SysBusy[tid] = false; }"),
 # feed poll: my-own-birdie check also honours msg.who
 ("        if (mine && (!m.event || m.event === 'birdie')) {   // v2049: a CTP / first-place alert about me still shows (no celebration pops for those)\n",
  "        if (mine && (!m.event || m.event === 'birdie') && m.who) { if (normalizeNameSegment(String(m.who)) === mine) return; }   // v2182: exact when the post names the player\n"
  "        else if (mine && (!m.event || m.event === 'birdie')) {   // v2049: a CTP / first-place alert about me still shows (no celebration pops for those)\n"),
 # posters carry who (full name)
 ("      if (typeof t2ChatPost === 'function') t2ChatPost(g.t2.tournamentId, { id: 'bird:' + key, code: g.code || '', kind: 'system', event: 'birdie', body: body });   // v1968: + code",
  "      if (typeof t2ChatPost === 'function') t2ChatPost(g.t2.tournamentId, { id: 'bird:' + key, code: g.code || '', kind: 'system', event: 'birdie', body: body, who: String(p.name || '') });   // v1968: + code · v2182: + who (the notification's picture)"),
 ("    return { id: 'ctp:' + (g.code || '') + '|' + hole + '|' + p.id, code: g.code || '', kind: 'system', event: 'ctp',\n",
  "    return { id: 'ctp:' + (g.code || '') + '|' + hole + '|' + p.id, code: g.code || '', kind: 'system', event: 'ctp', who: String(p.name || ''),   // v2182: + who\n"),
 ("          if (typeof t2ChatPost === 'function') t2ChatPost(g.t2.tournamentId, { id: 'lp:' + _lpKey, code: g.code || '', kind: 'system', event: 'longputt', body: _lpBody });",
  "          if (typeof t2ChatPost === 'function') t2ChatPost(g.t2.tournamentId, { id: 'lp:' + _lpKey, code: g.code || '', kind: 'system', event: 'longputt', body: _lpBody, who: String((_lpP && _lpP.name) || '') });   // v2182: + who"),
 ("        if (typeof t2ChatPost === 'function') t2ChatPost(tid, { id: 'ld:' + (g.code || '') + '|' + h + '|' + (meP && meP.id), code: g.code || '', kind: 'system', event: 'longdrive', body: ",
  "        if (typeof t2ChatPost === 'function') t2ChatPost(tid, { id: 'ld:' + (g.code || '') + '|' + h + '|' + (meP && meP.id), code: g.code || '', kind: 'system', event: 'longdrive', who: String((meP && meP.name) || ''), body: "),
 # lead: carry the full name through bgT2LeadFrom -> bgT2LeadAlertFrom
 ("      (M.rows || []).forEach(r => { if (r.holesTotal > 0) list.push({ key: nmk(r.name), first: String(r.name).split(/\\s+/)[0], val: -r.toPar, thru: r.holesTotal, show: _bgTvToPar(r.toPar) }); });",
  "      (M.rows || []).forEach(r => { if (r.holesTotal > 0) list.push({ key: nmk(r.name), name: String(r.name || ''), first: String(r.name).split(/\\s+/)[0], val: -r.toPar, thru: r.holesTotal, show: _bgTvToPar(r.toPar) }); });   // v2182: + name"),
 ("          list.push({ key: nmk(p.name), first: _bgFirstNm(p), val: val, thru: thru, show: (shown > 0 ? '+' : (shown < 0 ? '−' : '')) + Math.abs(shown) });",
  "          list.push({ key: nmk(p.name), name: String(p.name || ''), first: _bgFirstNm(p), val: val, thru: thru, show: (shown > 0 ? '+' : (shown < 0 ? '−' : '')) + Math.abs(shown) });   // v2182: + name"),
 ("    return { game: game, key: L.key, first: L.first, val: L.val, thru: L.thru, txt: L.show + ' thru ' + L.thru };",
  "    return { game: game, key: L.key, name: L.name || '', first: L.first, val: L.val, thru: L.thru, txt: L.show + ' thru ' + L.thru };   // v2182: + name"),
 ("    return { id: 'lead:' + day + ':' + prior.length + ':' + L.key, kind: 'system', event: 'lead', day: day, leader: L.key,\n",
  "    return { id: 'lead:' + day + ':' + prior.length + ':' + L.key, kind: 'system', event: 'lead', day: day, leader: L.key, who: String(L.name || ''),   // v2182: + who\n"),
]

for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    a = src.find(OLD_NOTIFY_START); assert a >= 0 and src.count(OLD_NOTIFY_START) == 1, (f, 'notify start')
    b = src.find(OLD_NOTIFY_END, a); assert b >= 0 and src.count(OLD_NOTIFY_END) == 1, (f, 'notify end')
    assert 'function bgTourneyNotify(body)' in src[a:b]
    src = src[:a] + NEW_NOTIFY + src[b + len(OLD_NOTIFY_END):]
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
