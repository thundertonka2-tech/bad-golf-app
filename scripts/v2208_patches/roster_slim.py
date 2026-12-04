import sys
R = []
# 1. read path: heal pictures from the phone's copy for display, but only a GUEST's heal is worth a save
R.append(("""    roster.forEach(p => { if (p && !p.avatar) { const a = _localAvatars[normalizeNameSegment(p.name || '')]; if (a) { p.avatar = a; avatarHealed = true; } } });""",
"""    roster.forEach(p => { if (p && !p.avatar) { const a = _localAvatars[normalizeNameSegment(p.name || '')]; if (a) { p.avatar = a; if (!p.uid) avatarHealed = true; } } });   // v2208: an account holder's picture lives on his profile -- shown, never re-saved
    try { bgRosterHydrateAvatars(roster); } catch (e) {}   // v2208"""))
# 2. save path: the cloud copy carries no account holder's picture when his profile has one
R.append(("""      let merged = mergeRosters(cloud, roster, opts.removals);
      try { merged = applyTombstonesToRoster(merged, _tomb); } catch (e) {}
      const json = JSON.stringify(merged);""",
"""      let merged = mergeRosters(cloud, roster, opts.removals);
      try { merged = applyTombstonesToRoster(merged, _tomb); } catch (e) {}
      try { merged = bgRosterSlimForSave(merged); } catch (e) {}   // v2208: no copies of profile pictures, other players' newest 20 rounds
      const json = JSON.stringify(merged);"""))
ANCH = "async function _mirrorRosterToLegacy(rows) {"
HELP = r"""/* v2208 (Tyler 12/3: "lets slim that down. Are the avatars a problem"): every player list carried a copy of each
   account holder's picture (already on his profile) and every round of every other player -- Kevin's was 650 KB and
   re-sent in full on each save. A list now stores a picture only for a guest (no account), and keeps each OTHER
   player's newest 20 rounds; the owner's own entry is never trimmed. The server trims history the same way
   (bg_trg_roster_slim). Pictures for account holders are filled back in from the profiles in memory, for display. */
const BG_ROSTER_HIST_KEEP = 20;
function _bgProfAvatarByUid() {
  const m = {};
  try { (Array.isArray(_profilesCache) ? _profilesCache : []).forEach(pr => { if (pr && pr.id && pr.avatar) m[String(pr.id)] = pr.avatar; }); } catch (e) {}
  try { (window._rosterAllProfiles || []).forEach(pr => { if (pr && pr.id && pr.avatar && !m[String(pr.id)]) m[String(pr.id)] = pr.avatar; }); } catch (e) {}
  return m;
}
function bgRosterHydrateAvatars(roster) {
  try { const m = _bgProfAvatarByUid(); (roster || []).forEach(p => { if (p && p.uid && !p.avatar && m[String(p.uid)]) p.avatar = m[String(p.uid)]; }); } catch (e) {}
  return roster;
}
function bgRosterSlimForSave(roster) {
  if (!Array.isArray(roster)) return roster;
  const m = _bgProfAvatarByUid();
  let meUid = ''; try { meUid = (typeof _authUser !== 'undefined' && _authUser && _authUser.id) ? String(_authUser.id) : ''; } catch (e) {}
  let meName = ''; try { meName = normalizeNameSegment(String(localStorage.getItem('golf:me-name') || '')); } catch (e) {}
  return roster.map(p => {
    if (!p || typeof p !== 'object') return p;
    const mine = (meUid && String(p.uid || '') === meUid) || (!p.uid && meName && normalizeNameSegment(String(p.name || '')) === meName);
    if (mine) return p;
    let c = p;
    if (p.uid && p.avatar && m[String(p.uid)]) { c = Object.assign({}, c); delete c.avatar; }
    if (Array.isArray(p.scoreHistory) && p.scoreHistory.length > BG_ROSTER_HIST_KEEP) {
      if (c === p) c = Object.assign({}, c);
      c.scoreHistory = p.scoreHistory.map((s, i) => [s, i]).sort((a, b) => ((Number(b[0] && b[0].date) || 0) - (Number(a[0] && a[0].date) || 0))).slice(0, BG_ROSTER_HIST_KEEP).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    }
    return c;
  });
}
"""
R.append((ANCH, HELP + ANCH))
# 3. when the profiles arrive, fill the pictures into the list already on screen
R.append(("""      if (data) { _profilesCache = out; _profilesCacheAt = Date.now(); }   // cache successes only""",
"""      if (data) { _profilesCache = out; _profilesCacheAt = Date.now(); }   // cache successes only
      try { if (data && typeof _rosterCacheVal !== 'undefined' && Array.isArray(_rosterCacheVal)) bgRosterHydrateAvatars(_rosterCacheVal); } catch (e) {}   // v2208"""))
R.append(("BGVER=v2026.11.2207", "BGVER=v2026.11.2208"))
R.append(("const BG_BUILD = 'v2026.11.2207';", "const BG_BUILD = 'v2026.11.2208';"))
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in R:
        assert t.count(a) == 1, (f, a[:70], t.count(a)); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
