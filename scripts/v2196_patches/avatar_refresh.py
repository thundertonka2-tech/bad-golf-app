import sys
OLD_REFRESH = """async function bgRefreshAvatarMap() {
  if (_bgAvatarLoading) return; _bgAvatarLoading = true;
  const m = {};
  const put = (nm, av) => { try { const k = normalizeNameSegment(String(nm || '').trim()); if (k && av && !m[k]) m[k] = av; } catch (e) {} };
  try { const r = await getPlayerRoster(); (r || []).forEach(p => { if (p && p.avatar) put(p.name || ((p.firstName || '') + ' ' + (p.lastName || '')), p.avatar); }); } catch (e) {}
  try { (window._rosterAllProfiles || []).forEach(pr => { if (!pr || !pr.avatar) return; try { put(friendFullName(pr), pr.avatar); } catch (e) {} put(pr.my_player, pr.avatar); put(pr.display_name, pr.avatar); }); } catch (e) {}
  const had = _bgAvatarByName ? Object.keys(_bgAvatarByName).length : -1;
  _bgAvatarByName = m; _bgAvatarLoading = false;
  if (Object.keys(m).length !== had) _bgRepaintPickers();
}"""
NEW_REFRESH = """/* v2196 (Tyler 12/3: "I don't see the avatars on any of the rounds tile on the home screen and elsewhere"):
   the by-name photo map was built once per launch and only the setup pickers were repainted when it filled in,
   so Home / Rounds tiles drawn before it loaded kept initials, and a picture changed in the cloud never showed
   until the app was killed. Now: the account pictures (profiles) are read too and win over roster copies, the map
   is rebuilt after every fresh roster read and when the app comes back to the front, and any change repaints the
   tiles on screen. */
let _bgAvatarSig = '', _bgAvatarRefreshT = null, _bgAvatarTileT = null;
function _bgAvatarSigOf(m) { try { return Object.keys(m).sort().map(k => k + ':' + _bgAvKey(m[k])).join(','); } catch (e) { return String(Math.random()); } }
function bgScheduleAvatarRefresh(ms) { try { clearTimeout(_bgAvatarRefreshT); _bgAvatarRefreshT = setTimeout(function () { bgRefreshAvatarMap(); }, ms == null ? 400 : ms); } catch (e) {} }
function _bgRepaintAvatarTiles() {
  try {
    clearTimeout(_bgAvatarTileT);
    _bgAvatarTileT = setTimeout(function () {
      try {
        const tab = (typeof bgCurrentTabName === 'function') ? bgCurrentTabName() : '';
        if (tab === 'home' && typeof renderHome === 'function') renderHome();
        else if (tab === 'rounds' && typeof loadRounds === 'function') loadRounds();
      } catch (e) {}
    }, 250);
  } catch (e) {}
}
async function bgRefreshAvatarMap() {
  if (_bgAvatarLoading) return; _bgAvatarLoading = true;
  try {
    const m = {};
    const put = (nm, av) => { try { const k = normalizeNameSegment(String(nm || '').trim()); if (k && av && !m[k] && _bgSafeAvatarUrl(av)) m[k] = av; } catch (e) {} };
    try {
      if (typeof fetchProfiles === 'function' && typeof _authUser !== 'undefined' && _authUser) {
        const pf = await fetchProfiles();
        if (Array.isArray(pf) && pf.length) { window._rosterAllProfiles = pf; window._rosterAllProfilesAt = Date.now(); }
      }
    } catch (e) {}
    try { (window._rosterAllProfiles || []).forEach(pr => { if (!pr || !pr.avatar) return; try { put(friendFullName(pr), pr.avatar); } catch (e) {} put(pr.my_player, pr.avatar); put(pr.display_name, pr.avatar); }); } catch (e) {}
    try { const r = await getPlayerRoster(); (r || []).forEach(p => { if (p && p.avatar) put(p.name || ((p.firstName || '') + ' ' + (p.lastName || '')), p.avatar); }); } catch (e) {}
    const sig = _bgAvatarSigOf(m);
    const first = !_bgAvatarSig;
    if (!Object.keys(m).length && _bgAvatarByName && Object.keys(_bgAvatarByName).length) return;   // a failed read never wipes the photos already on screen
    _bgAvatarByName = m;
    if (sig !== _bgAvatarSig) {
      const prev = _bgAvatarSig; _bgAvatarSig = sig;
      _bgRepaintPickers();
      if (!first || prev !== sig) _bgRepaintAvatarTiles();
    }
  } catch (e) {}
  finally { _bgAvatarLoading = false; }
}
try {
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    try { if (typeof invalidatePlayerRosterCache === 'function') invalidatePlayerRosterCache(); } catch (e) {}
    try { if (typeof _profilesCacheAt !== 'undefined') _profilesCacheAt = 0; } catch (e) {}
    bgScheduleAvatarRefresh(1500);
  });
  setTimeout(function () { bgScheduleAvatarRefresh(0); }, 4000);
} catch (e) {}"""
OLD_ROSTER = """    _rosterInFlight = _getPlayerRosterUncached();
    const r = await _rosterInFlight;
    _rosterCacheVal = r; _rosterCacheAt = Date.now();
    return r;"""
NEW_ROSTER = """    _rosterInFlight = _getPlayerRosterUncached();
    const r = await _rosterInFlight;
    _rosterCacheVal = r; _rosterCacheAt = Date.now();
    try { if (typeof bgScheduleAvatarRefresh === 'function') bgScheduleAvatarRefresh(600); } catch (e) {}   // v2196: fresh roster -> fresh photos
    return r;"""
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in [(OLD_REFRESH, NEW_REFRESH), (OLD_ROSTER, NEW_ROSTER), ("BGVER=v2026.11.2195", "BGVER=v2026.11.2196"), ("const BG_BUILD = 'v2026.11.2195';", "const BG_BUILD = 'v2026.11.2196';")]:
        assert t.count(a) == 1, (f, a[:60]); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
# (applied separately) silver rank chip: .bg-ul-rk--2 light + dark get a metallic gradient + ring
