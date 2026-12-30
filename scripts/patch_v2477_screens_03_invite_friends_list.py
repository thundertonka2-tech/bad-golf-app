#!/usr/bin/env python3
"""v2477 screens 03. "Invite friends to this round": plain text buttons reading "Al F." and "Al F." for two different friends, no pictures, in a box that used half the phone,
and once tapped the name was replaced by "Invited" so nobody could see who had been invited. Now the same rows as the other player lists: bubble, full name, Invite / Invited on the right.
Who is on the list and what a tap sends do not change. Safe to run twice."""
R = [
 ("<div id=\"invite-friends-list\" style=\"max-height:320px;overflow-y:auto\"></div>", "<div id=\"invite-friends-list\" style=\"max-height:max(260px,calc(100vh - 250px));overflow-y:auto\"></div>"),
 ("""  el.innerHTML = _friendsCache.map(p =>
    '<button class="bg-btn bg-btn--full full inv-row" data-id="' + escAttr(p.id) + '" style="text-align:left;margin-bottom:6px">' + escapeHtml(friendDisplayName(p)) + '</button>'
  ).join('');""",
  """  // v2477: bubble + full name like every other player list (two friends called Al F. could not be told apart)
  const _nm = p => { let s = ''; try { s = friendFullName(p); } catch (e) {} return s || friendDisplayName(p); };
  el.innerHTML = _friendsCache.slice().sort((a, b) => _nm(a).localeCompare(_nm(b))).map(p => { const nm = _nm(p); let av = ''; try { av = bgAvCircleHtml({ name: nm, avatar: p.avatar }, 'bg-ss-av bg-fr-av', 'bg-ss-av-photo'); } catch (e) {}
    return '<button type="button" class="bg-btn bg-btn--full full inv-row" data-id="' + escAttr(p.id) + '" style="display:flex;align-items:center;gap:10px;text-align:left;margin-bottom:6px">' + av + '<span data-noi18n style="flex:1;min-width:0;overflow-wrap:anywhere">' + escapeHtml(nm) + '</span><span class="inv-st" style="flex:0 1 auto;font-size:13px;font-weight:700;text-align:right">Invite</span></button>'; }).join('');"""),
 ("    b.textContent = '✓ Invited — tap to resend';\n    b.disabled = false;", "    const _st = b.querySelector('.inv-st'); if (_st) _st.textContent = '✓ Invited — tap to resend';\n    b.disabled = false;"),
]
for f in ('golf-app.html', 'www/index.html'):
    s = open(f, encoding='utf-8').read()
    if all(b in s for a, b in R): print('already applied', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
