import sys, re
def patch(path):
    s = open(path, encoding='utf-8').read()
    E = []
    # 1) markup: bag + ball buttons -> gone; envelope outline; me bubble after it
    a = s.index('        <button class="bg-btn" type="button" id="bg-bag-btn"')
    b = s.index('        <button class="bg-btn" type="button" id="bg-inbox-btn"')
    assert s.count('id="bg-bag-btn"') == 1 and a < b
    s = s[:a] + '        <!-- v2165 (Tyler, option C): the bag and the ball are gone from here; My clubs and My shots open from the player bubble after the envelope -->\n' + s[b:]
    old = """          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="2.3" y="5.1" width="19.4" height="13.8" rx="2.8" fill="#3f8fd6"/>
            <path d="M2.9 17.9 L9.6 12.4 M21.1 17.9 L14.4 12.4" fill="none" stroke="#7cb7ea" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M2.3 7.9 A2.8 2.8 0 0 1 5.1 5.1 H18.9 A2.8 2.8 0 0 1 21.7 7.9 L12 14.5 Z" fill="#1b5fa8"/>
          </svg>
          <span id="bg-inbox-count"></span>
        </button>"""
    new = """          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="bg-hdr-line"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
          <span id="bg-inbox-count"></span>
        </button>
        <button class="bg-btn" type="button" id="bg-me-btn" aria-label="My clubs, My shots and Profile" aria-haspopup="menu" aria-expanded="false" title="My game"><span id="bg-me-av" class="bg-me-av" aria-hidden="true">?</span></button>"""
    E.append((old, new, 'mail'))
    # 2) sprite icons for the menu
    old = """  <symbol id="bn2-flag" viewBox="0 0 24 24">"""
    new = """  <symbol id="bn2-bag" viewBox="0 0 24 24"><rect x="7" y="9" width="10" height="12" rx="2.5"/><path d="M7 13h10"/><path d="M9 9V3.5M12 9V2.5M15 9V4"/><path d="M8 3.5h2M14 4h2"/><path d="M17 11l1.5 1v5L17 18"/></symbol>
  <symbol id="bn2-ball" viewBox="0 0 24 24"><circle cx="12" cy="10" r="6.5"/><circle cx="10" cy="8.5" r=".6"/><circle cx="13.5" cy="8" r=".6"/><circle cx="12" cy="11" r=".6"/><circle cx="14.5" cy="11.5" r=".6"/><path d="M10 16.5l.8 4.5h2.4l.8-4.5"/></symbol>
  <symbol id="bn2-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></symbol>
""" + old
    E.append((old, new, 'sprite'))
    # 3) CSS
    old = """  #bg-inbox-btn.has-mail { color: var(--accent); }"""
    new = old + """
  /* v2165 (Tyler, option C): outline envelope like the tab bar, then MY player bubble. The bubble opens a
     small menu: My clubs, My shots, Profile (the bag and the ball used to be two buttons of their own). */
  #bg-inbox-btn { color: var(--bg-text-muted); }
  #bg-inbox-btn svg.bg-hdr-line { width: 25px; height: 25px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  #bg-me-btn { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; min-width: 44px; padding: 0;
    border: none; background: transparent; border-radius: 50%; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #bg-me-btn .bg-me-av { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; overflow: hidden;
    background: var(--accent); color: #fff; font-size: 13px; font-weight: 700; letter-spacing: .2px; box-shadow: 0 0 0 2px var(--bg-surface, var(--surface)), 0 0 0 3px var(--border); }
  #bg-me-btn .bg-me-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
  #bg-me-btn[aria-expanded="true"] .bg-me-av { box-shadow: 0 0 0 2px var(--bg-surface, var(--surface)), 0 0 0 4px var(--bg-brand); }
  .bg-me-menu { position: fixed; z-index: 100070; min-width: 172px; padding: 6px; border-radius: 14px; background: var(--bg-surface, var(--surface));
    border: 1px solid var(--border); box-shadow: 0 10px 28px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.10); }
  .bg-me-menu button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 0 12px; border: none; background: none;
    border-radius: 10px; font: inherit; font-size: 15px; font-weight: 500; color: var(--text); cursor: pointer; text-align: left; }
  .bg-me-menu button:active, .bg-me-menu button:hover { background: var(--surface-2); }
  .bg-me-menu svg { width: 21px; height: 21px; flex: 0 0 auto; fill: none; stroke: var(--bg-text-muted); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  .bg-me-scrim { position: fixed; inset: 0; z-index: 100069; background: transparent; }"""
    E.append((old, new, 'css'))
    # 4) JS: wiring + paint + menu
    old = """      bgPaintInboxBadge();
    } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _wireInbox);"""
    new = """      const meBtn = document.getElementById('bg-me-btn');   // v2165
      if (meBtn && !meBtn._bgWired) { meBtn._bgWired = true; meBtn.onclick = function (e) { try { e.stopPropagation(); bgToggleMeMenu(); } catch (er) {} }; }
      try { bgPaintMeBtn(); } catch (e) {}
      bgPaintInboxBadge();
    } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _wireInbox);"""
    E.append((old, new, 'wire'))
    old = """function bgPaintInboxBadge() {"""
    new = """/* v2165 (Tyler, option C): the Home header's player bubble -- my photo or initials, same circle as every
   player bubble in the app -- and the small menu it opens. My shots keeps the route the ball used (v1481). */
function bgOpenMyShots() {
  try {
    switchTab('profile');
    setTimeout(function () {
      try { const d = document.getElementById('shots-details'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } } catch (e) {}
    }, 60);
  } catch (e) {}
}
async function bgPaintMeBtn() {
  try {
    const el = document.getElementById('bg-me-av'); if (!el) return;
    let nm = ''; try { nm = (await getMeName()) || ''; } catch (e) {}
    if (!nm) return;
    const p = { name: nm };
    const html = (typeof bgAvCircleHtml === 'function') ? bgAvCircleHtml(p, 'bg-me-av-in', 'bg-me-av-photo', (typeof _bgAvatarColor === 'function' ? _bgAvatarColor(p) : 'var(--accent)'), false) : '';
    const m = /<span[^>]*?(?:style="background:([^"]*)")?[^>]*>([\\s\\S]*)<\\/span>$/.exec(html || '');
    if (/<img /.test(html)) { const im = /<img [^>]*>/.exec(html); el.innerHTML = im ? im[0] : ''; el.style.background = 'var(--surface-2)'; }
    else { const ini = (typeof displayInitials === 'function' ? displayInitials(p) : '') || nm.slice(0, 1).toUpperCase(); el.textContent = ini; const col = m && m[1]; if (col) el.style.background = col; }
    const btn = document.getElementById('bg-me-btn'); if (btn) btn.setAttribute('aria-label', nm + ': My clubs, My shots and Profile');
  } catch (e) {}
}
function bgCloseMeMenu() {
  try { document.querySelectorAll('.bg-me-menu, .bg-me-scrim').forEach(x => x.remove()); } catch (e) {}
  try { const b = document.getElementById('bg-me-btn'); if (b) b.setAttribute('aria-expanded', 'false'); } catch (e) {}
  try { document.removeEventListener('keydown', _bgMeMenuKey, true); } catch (e) {}
}
function _bgMeMenuKey(e) { try { if (e.key === 'Escape') { bgCloseMeMenu(); const b = document.getElementById('bg-me-btn'); if (b) b.focus(); } } catch (er) {} }
function bgToggleMeMenu() {
  const btn = document.getElementById('bg-me-btn'); if (!btn) return;
  if (document.querySelector('.bg-me-menu')) { bgCloseMeMenu(); return; }
  const sc = document.createElement('div'); sc.className = 'bg-me-scrim'; sc.onclick = bgCloseMeMenu;
  const m = document.createElement('div'); m.className = 'bg-me-menu'; m.setAttribute('role', 'menu');
  const it = (act, ic, lbl) => '<button type="button" role="menuitem" data-act="' + act + '"><svg aria-hidden="true"><use href="#bn2-' + ic + '"/></svg>' + lbl + '</button>';
  m.innerHTML = it('clubs', 'bag', 'My clubs') + it('shots', 'ball', 'My shots') + it('profile', 'user', 'Profile');
  document.body.appendChild(sc); document.body.appendChild(m);
  try {
    const r = btn.getBoundingClientRect(); const w = m.offsetWidth || 172;
    m.style.top = Math.round(r.bottom + 6) + 'px';
    m.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w))) + 'px';
  } catch (e) {}
  btn.setAttribute('aria-expanded', 'true');
  document.addEventListener('keydown', _bgMeMenuKey, true);
  m.querySelectorAll('button').forEach(b => b.onclick = () => {
    const a = b.dataset.act; bgCloseMeMenu();
    try { if (a === 'clubs') switchTab('clubs'); else if (a === 'shots') bgOpenMyShots(); else switchTab('profile'); } catch (e) {}
  });
  try { const f = m.querySelector('button'); if (f) f.focus(); } catch (e) {}
}
try { window.bgToggleMeMenu = bgToggleMeMenu; window.bgPaintMeBtn = bgPaintMeBtn; } catch (e) {}
function bgPaintInboxBadge() {"""
    E.append((old, new, 'js'))
    for o, n, nm in E:
        c = s.count(o); assert c == 1, (path, nm, c); s = s.replace(o, n)
    s = s.replace('<!--BGVER=v2026.11.2164-->', '<!--BGVER=v2026.11.2165-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2164';", "const BG_BUILD = 'v2026.11.2165';", 1)
    assert 'BGVER=v2026.11.2165' in s and "BG_BUILD = 'v2026.11.2165'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
