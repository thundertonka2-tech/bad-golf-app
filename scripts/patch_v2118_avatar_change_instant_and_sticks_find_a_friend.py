#!/usr/bin/env python3
# v2118 (Tyler 11/30 09:51): "I tried changing my photo and my avatar but nothing happens once i select them"
#        (Tyler 11/30 09:52): "Change this title from Friend request to Find a Friend"
#
# Photo / avatar. bgApplyMyAvatar awaited the whole cloud roster read-merge-write and then the profile write BEFORE it
# touched the screen: the picker sat open with no confirmation for as long as that took, and a slow or failed save meant
# no feedback at all. Three more things kept the old picture on screen afterwards:
#   - the by-name photo map (_bgAvatarByName) was built once per session and never rebuilt after a change;
#   - a round's players carry a copy of the photo from when the round was made, and tiles prefer that copy;
#   - any save from a roster snapshot taken before the change (this device or another one) wrote the old photo back,
#     and the boot-time heal only filled in a MISSING photo, never corrected a different one.
# Now: the tap paints straight away (profile preview, Home, crew, tiles, picker closes, toast), the save runs behind it,
# and the choice is pinned on this device (bg_my_av_pin) so every roster read carries it. The account's profile row is
# the photo of record: on launch a pending change is pushed first, then a photo changed on another device is adopted.
import sys
OLD_V, NEW_V = 'v2026.11.2117', 'v2026.11.2118'

OLD_SAVE = """async function saveMyAvatarToCloud(dataUrl) {
  try { if (!supaReady) await initSupabase(); if (supa && supaOnline && _authUser && _authUser.id) { await supa.from('profiles').update({ avatar: dataUrl }).eq('id', _authUser.id); try { _bgSocialCacheBust(); } catch (e2) {} } } catch (e) {}
}
"""
NEW_SAVE = """async function saveMyAvatarToCloud(dataUrl) {
  // v2118: reports whether the account row took it; an unsent change is remembered and pushed on the next launch.
  let ok = false;
  try { if (!supaReady) await initSupabase(); if (supa && supaOnline && _authUser && _authUser.id) { const _r = await supa.from('profiles').update({ avatar: dataUrl }).eq('id', _authUser.id); ok = !(_r && _r.error); try { _bgSocialCacheBust(); } catch (e2) {} } } catch (e) { ok = false; }
  try { const pin = bgMyAvPinGet(); if (pin && pin.av === dataUrl) { pin.pending = !ok; localStorage.setItem('bg_my_av_pin', JSON.stringify(pin)); _bgMyAvMem = undefined; } } catch (e) {}
  return ok;
}
/* v2118: my current picture, pinned on this device the moment I choose it. Every roster read carries it (so no save
   from an older snapshot can put the previous picture back) and every circle drawn for me uses it. */
let _bgMyAvMem;   // undefined = not loaded yet; null = none
function bgMyAvPinGet() {
  try {
    const uid = (typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : '';
    if (_bgMyAvMem !== undefined && (!_bgMyAvMem || _bgMyAvMem.uid === uid)) return _bgMyAvMem;
    let o = null; try { o = JSON.parse(localStorage.getItem('bg_my_av_pin') || 'null'); } catch (e) { o = null; }
    if (!uid) return (o && o.av && !o.uid) ? o : null;   // signed out: do not cache, the account may arrive later
    _bgMyAvMem = (o && o.av && String(o.uid || '') === uid) ? o : null;
    return _bgMyAvMem;
  } catch (e) { return null; }
}
function bgMyAvPinSet(dataUrl, me) {
  try {
    const uid = (typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : '';
    const o = { uid: uid, me: String(me || ''), k: normalizeNameSegment(String(me || '').trim()), av: dataUrl, at: Date.now(), pending: true };
    try { localStorage.setItem('bg_my_av_pin', JSON.stringify(o)); } catch (e) {}
    _bgMyAvMem = uid ? o : undefined;
    return o;
  } catch (e) { return null; }
}
function bgMyAvPinClear() { try { localStorage.removeItem('bg_my_av_pin'); } catch (e) {} _bgMyAvMem = undefined; }
function bgMyAvPinApply(roster) {
  try {
    const pin = bgMyAvPinGet(); if (!pin || !Array.isArray(roster)) return false;
    const p = findMyRosterPlayer(roster, pin.me || null);
    if (p && p.avatar !== pin.av) { p.avatar = pin.av; return true; }
  } catch (e) {}
  return false;
}
function bgMyAvFor(p, nm) {   // the pinned picture when this circle is me
  try {
    const pin = bgMyAvPinGet(); if (!pin || !pin.k) return '';
    if (p && p.uid && pin.uid && String(p.uid) !== pin.uid) return '';
    return normalizeNameSegment(String(nm || '').trim()) === pin.k ? pin.av : '';
  } catch (e) { return ''; }
}
/* v2118: everything on screen that shows my picture, repainted now - nothing here waits on the network. */
function bgMyAvPaintNow(dataUrl, me) {
  const uid = (typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : '';
  try { const av = document.getElementById('edit-profile-avatar'); if (av) { av.style.backgroundImage = "url('" + dataUrl + "')"; av.textContent = ''; } } catch (e) {}
  try { if (!_bgAvatarByName) _bgAvatarByName = {}; const k = normalizeNameSegment(String(me || '').trim()); if (k) _bgAvatarByName[k] = dataUrl; } catch (e) {}
  try { (window._rosterAllProfiles || []).forEach(pr => { if (pr && uid && String(pr.id) === uid) pr.avatar = dataUrl; }); } catch (e) {}
  try { if (typeof _rosterCacheVal !== 'undefined' && Array.isArray(_rosterCacheVal)) { const p = findMyRosterPlayer(_rosterCacheVal, me); if (p) p.avatar = dataUrl; } } catch (e) {}
  try { const lv = JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER) || '[]'); if (Array.isArray(lv)) { const p = findMyRosterPlayer(lv, me); if (p) { p.avatar = dataUrl; localStorage.setItem(KEY_PLAYER_ROSTER, JSON.stringify(lv)); } } } catch (e) {}
  try { const k = normalizeNameSegment(String(me || '').trim()); const g = (typeof state !== 'undefined' && state) ? state.game : null; ((g && g.players) || []).forEach(p => { if (!p) return; const mine = (uid && p.uid && String(p.uid) === uid) || (!p.uid && k && normalizeNameSegment(String(p.name || '').trim()) === k); if (mine) p.avatar = dataUrl; }); } catch (e) {}
  try { renderCrewLeaderboard(); } catch (e) {}
  try { if (typeof renderHome === 'function') renderHome(); } catch (e) {}
  try { if (typeof _bgRepaintPickers === 'function') _bgRepaintPickers(); } catch (e) {}
  try { if (typeof bgGtPaint === 'function') bgGtPaint(true); } catch (e) {}
  try { if (typeof bgScStandPaint === 'function') bgScStandPaint(); } catch (e) {}
}
"""

OLD_HEAL = """    if (!p || p.avatar) return;            // already have it — nothing to heal
    const { data } = await supa.from('profiles').select('avatar').eq('id', _authUser.id).maybeSingle();
    const av = data && data.avatar;
    if (av) { p.avatar = av; try { await savePlayerRoster(roster); } catch (e) {} try { if (typeof renderHome === 'function') renderHome(); } catch (e) {} }
"""
NEW_HEAL = """    if (!p) return;
    // v2118: the account row is the picture of record. A change this device has not delivered yet goes up first;
    // otherwise a picture changed on another device is adopted here (it used to be healed only when MISSING, so an
    // older copy on this device won every later save).
    let pin = bgMyAvPinGet();
    if (pin && pin.pending) { const sent = await saveMyAvatarToCloud(pin.av); if (!sent) return; pin = bgMyAvPinGet(); }
    const { data, error } = await supa.from('profiles').select('avatar').eq('id', _authUser.id).maybeSingle();
    if (error) return;
    const av = data && data.avatar;
    if (pin && av && av !== pin.av) { bgMyAvPinClear(); }   // changed somewhere else since: theirs is newer
    if (av && p.avatar !== av) { p.avatar = av; try { await savePlayerRoster(roster); } catch (e) {} try { bgMyAvPaintNow(av, me); } catch (e) {} }
"""

OLD_APPLY = """async function bgApplyMyAvatar(dataUrl, me, toast) {
  const roster = await getPlayerRoster();
  const p = findMyRosterPlayer(roster, me);
  if (!p) { showToast("Your player isn't in the roster yet"); return false; }
  p.avatar = dataUrl;
  await savePlayerRoster(roster);
  try { await saveMyAvatarToCloud(dataUrl); } catch (e) {}   // durable: also store on my cloud account
  if (toast) showToast(toast);
  try { renderCrewLeaderboard(); } catch (e) {}
  try { if (typeof renderHome === 'function') renderHome(); } catch (e) {}   // update the Home handicap-box photo right away
  try {
    const av = document.getElementById('edit-profile-avatar');
    if (av) { av.style.backgroundImage = "url('" + dataUrl + "')"; av.textContent = ''; }
  } catch (e) {}
  return true;
}
"""
NEW_APPLY = """async function bgApplyMyAvatar(dataUrl, me, toast) {
  // v2118: paint first, save behind. The only thing read before the screen changes is the roster already in memory.
  let known = null;
  try { known = (typeof _rosterCacheVal !== 'undefined' && Array.isArray(_rosterCacheVal)) ? _rosterCacheVal : JSON.parse(localStorage.getItem(KEY_PLAYER_ROSTER) || '[]'); } catch (e) { known = null; }
  if (Array.isArray(known) && known.length && !findMyRosterPlayer(known, me)) {
    let r0 = null; try { r0 = await getPlayerRoster(); } catch (e) { r0 = null; }
    if (!findMyRosterPlayer(r0 || [], me)) { showToast("Your player isn't in the roster yet"); return false; }
  }
  bgMyAvPinSet(dataUrl, me);
  bgMyAvPaintNow(dataUrl, me);
  if (toast) showToast(toast);
  bgMyAvSaveBehind(dataUrl, me);   // not awaited
  return true;
}
let _bgMyAvSaving = null;
function bgMyAvSaveBehind(dataUrl, me) {
  const run = (async () => {
    let rosterOk = false, cloudOk = false, found = true;
    try {
      const roster = await getPlayerRoster();   // carries the pin
      const p = findMyRosterPlayer(roster, me);
      if (!p) found = false;
      else { p.avatar = dataUrl; rosterOk = !!(await savePlayerRoster(roster)); }
    } catch (e) { rosterOk = false; }
    try { cloudOk = await saveMyAvatarToCloud(dataUrl); } catch (e) { cloudOk = false; }
    const pin = bgMyAvPinGet(); if (!pin || pin.av !== dataUrl) return { rosterOk, cloudOk, stale: true };   // a newer pick took over
    try { bgMyAvPaintNow(dataUrl, me); } catch (e) {}
    try {
      const signedIn = (typeof isSignedIn === 'function') && isSignedIn();
      if (!found) showToast("Your player isn't in the roster yet");
      else if (signedIn && !cloudOk) showToast('Saved on this device \\u2014 it will sync when you are back online');
    } catch (e) {}
    return { rosterOk, cloudOk, found };
  })();
  _bgMyAvSaving = run; run.then(() => { if (_bgMyAvSaving === run) _bgMyAvSaving = null; }, () => { if (_bgMyAvSaving === run) _bgMyAvSaving = null; });
  return run;
}
"""

OLD_PICK = """      b.disabled = true;
      const r = await fetch(b.dataset.src, { cache: 'force-cache' }); const blob = await r.blob();
      const dataUrl = await downscaleImageToDataUrl(blob, 96, 0.7);
      const ok = await bgApplyMyAvatar(dataUrl, me, 'Avatar set');
      if (ok) bgCloseAvatarPicker();
"""
NEW_PICK = """      b.disabled = true; b.classList.add('bg-av-picked');   /* v2118: the tap shows straight away */
      let dataUrl = '';
      try { const im = b.querySelector('img'); if (im && im.complete && im.naturalWidth) dataUrl = await downscaleImageToDataUrl(im, 96, 0.7); } catch (e0) { dataUrl = ''; }   /* the picture already on screen - no second download */
      if (!dataUrl) { const r = await fetch(b.dataset.src, { cache: 'force-cache' }); if (!r.ok) throw new Error('avatar ' + r.status); const blob = await r.blob(); dataUrl = await downscaleImageToDataUrl(blob, 96, 0.7); }
      const ok = await bgApplyMyAvatar(dataUrl, me, 'Avatar set');
      if (ok) bgCloseAvatarPicker();
"""

OLD_DEC = """async function _bgDecodeImage(file) {
  if (typeof createImageBitmap === 'function') {"""
NEW_DEC = """async function _bgDecodeImage(file) {
  if (file && file.tagName === 'IMG') return { img: file, w: file.naturalWidth || file.width, h: file.naturalHeight || file.height, done: () => {} };   // v2118: an image already decoded on the page
  if (typeof createImageBitmap === 'function') {"""

OLD_CIRC = """    let av = (p && p.avatar && typeof _bgSafeAvatarUrl === 'function') ? _bgSafeAvatarUrl(p.avatar) : '';
    if (!av && typeof bgAvatarForName === 'function') av = bgAvatarForName(nm) || '';
"""
NEW_CIRC = """    let av = '';
    try { const _mine = (typeof bgMyAvFor === 'function') ? bgMyAvFor(p, nm) : ''; if (_mine && typeof _bgSafeAvatarUrl === 'function') av = _bgSafeAvatarUrl(_mine) || ''; } catch (e) { av = ''; }   // v2118: my current picture, not the copy a round was made with
    if (!av) av = (p && p.avatar && typeof _bgSafeAvatarUrl === 'function') ? _bgSafeAvatarUrl(p.avatar) : '';
    if (!av && typeof bgAvatarForName === 'function') av = bgAvatarForName(nm) || '';
"""

OLD_GET = """    try { roster = await topUpMyRoundsFromBackup(roster); } catch (e) {}   // v283: keep my Rounds count stable across renders
    return roster;
"""
NEW_GET = """    try { roster = await topUpMyRoundsFromBackup(roster); } catch (e) {}   // v283: keep my Rounds count stable across renders
    try { if (typeof bgMyAvPinApply === 'function') bgMyAvPinApply(roster); } catch (e) {}   // v2118: the picture I chose on this device rides every read
    return roster;
"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    def rep(name, old, new, n=1):
        nonlocal src
        c = src.count(old)
        assert c == n, (path, name, c)
        src = src.replace(old, new)
    rep('save', OLD_SAVE, NEW_SAVE)
    rep('heal', OLD_HEAL, NEW_HEAL)
    rep('apply', OLD_APPLY, NEW_APPLY)
    rep('pick', OLD_PICK, NEW_PICK)
    rep('decode', OLD_DEC, NEW_DEC)
    rep('circle', OLD_CIRC, NEW_CIRC)
    rep('getroster', OLD_GET, NEW_GET)
    rep('css', "  .bg-pot-tile .bg-pot-sep { display: none; }\n", "  .bg-pot-tile .bg-pot-sep { display: none; }\n  .bg-av-cell.bg-av-picked { outline: 3px solid var(--bg-brand, var(--accent)); outline-offset: 2px; opacity: .75; }\n")
    # title
    rep('title', '</span>\U0001F465 Friend requests <span id="crew-friends-count"', '</span>\U0001F465 Find a Friend <span id="crew-friends-count"')
    rep('help', "use <strong>Friend requests</strong> at the top of this tab", "use <strong>Find a Friend</strong> at the top of this tab")
    assert src.count(OLD_V) == 4, (path, 'ver', src.count(OLD_V))
    src = src.replace(OLD_V, NEW_V)
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']):
    patch(f)
