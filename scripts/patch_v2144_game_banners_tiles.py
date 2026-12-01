#!/usr/bin/env python3
"""v2144 (Tyler 12/01): "Fix the captains/wolf panes as well to be the same and any other game where it
has its own panel like this." Every score-screen game panel (.turn-banner: Wolf / Captain, Huckle,
Vegas rotation, Dynamic Vegas, team games, status panels) now uses the Banker look from v2143: a white
rounded tile, plain bold heading, chip buttons, the picked choice filled blue, no emoji. Wolf gets the
captain's tile (circle, name, Captain tag, what he chose) and a 2x2 choice grid; the partner picker
shows a circle on each player. Same data-* buttons and handlers."""
import sys

EDITS = []
def E(old, new, name): EDITS.append((old, new, name))

# ---------- CSS: every .turn-banner ----------
E("""  .turn-banner {
    background: var(--info-light);
    border: 1px solid var(--info);
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 12px;
    font-size: 13px;
  }
  .turn-banner strong { color: var(--info); }""",
"""  .turn-banner {
    background: var(--bg-surface);
    border: 1px solid var(--bg-border);
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 12px;
    font-size: 13.5px;
    box-shadow: 0 1px 3px rgba(0,0,0,.08);
  }
  .turn-banner strong { color: var(--bg-text); font-weight: 700; }   /* v2144: the Banker tile look on every game panel */
  .turn-banner > div:first-child { font-size: 15px; }
  .turn-banner .small-text { color: var(--bg-text-muted); }""",
"banner css")
E("""  .turn-banner .controls button {
    padding: 5px 10px;
    font-size: 12px;
  }
  /* Selected Wolf choice gets a green highlight + checkmark (Tyler). */
  .turn-banner .controls button.wolf-sel {
    background: var(--bg-success);
    color: var(--bg-text-inverse);
    border-color: var(--bg-success);
    font-weight: 700;
  }""",
"""  .turn-banner .controls button {
    padding: 5px 10px;
    font-size: 12px;
  }
  html .turn-banner .controls .bg-btn, html[data-btnsys="on"] .turn-banner .controls .bg-btn { min-height: 44px; height: auto; padding: 8px 10px !important; border-radius: 10px !important; font-size: 13.5px !important; font-weight: 700 !important; }
  /* Selected Wolf choice: filled blue (v2144; was green + a checkmark). */
  .turn-banner .controls button.wolf-sel, html[data-btnsys="on"] .turn-banner .controls .bg-btn.wolf-sel {
    background: var(--bg-brand) !important;
    color: var(--bg-text-inverse) !important;
    border-color: var(--bg-brand) !important;
    font-weight: 700;
  }
  .turn-banner.bg-wolf-pend { border: 1.5px solid #e0a84a; background: var(--bg-surface); }
  .bg-wolf-hd { display: flex; align-items: center; gap: 10px; }
  .bg-wolf-hd > .bg-ss-av { width: 40px; height: 40px; font-size: 14px; flex: 0 0 auto; }
  .bg-wolf-hm { flex: 1 1 auto; min-width: 0; }
  .bg-wolf-hm strong { font-size: 16px; }
  .bg-wolf-tag { display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: var(--bg-brand-tint); color: var(--bg-brand); margin-left: 6px; vertical-align: 2px; }
  .bg-wolf-st { font-size: 13px; color: var(--bg-text-muted); margin-top: 2px; }
  .bg-wolf-st.is-pick { color: var(--bg-text); font-weight: 600; }
  .turn-banner > .bg-wolf-warn { font-size: 13px; font-weight: 700; color: #b26b00; margin-bottom: 8px; }
  :root[data-theme="dark"] .bg-wolf-warn { color: #f0b860; }
  .turn-banner .controls.bg-wolf-ctl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
  .turn-banner .controls.bg-wolf-ctl > .bg-btn { width: 100%; margin: 0; }
  .turn-banner .controls.bg-wolf-ctl > [data-wolf-action="clear"] { grid-column: auto; }""",
"wolf css")
E("""  .wolf-pick-grid button {
    font-size: 13px;
    padding: 8px;
  }
  .wolf-pick-grid button.sel {
    background: var(--bg-success);
    color: var(--bg-text-inverse);
    border-color: var(--bg-success);
    font-weight: 700;
  }""",
"""  .wolf-pick-grid button {
    font-size: 13px;
    padding: 8px;
  }
  .wolf-pick-grid button.sel {
    background: var(--bg-brand);
    color: var(--bg-text-inverse);
    border-color: var(--bg-brand);
    font-weight: 700;
  }
  html .wolf-pick-grid > button, html[data-btnsys="on"] .wolf-pick-grid > button { display: flex; align-items: center; justify-content: flex-start; gap: 8px; min-height: 52px; padding: 8px 10px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 700 !important; text-align: left; }
  .wolf-pick-grid > button > .bg-ss-av { width: 32px; height: 32px; font-size: 12px; flex: 0 0 auto; }""",
"pick grid css")

# ---------- Wolf / Captain markup ----------
E("""    const div = document.createElement('div');
    div.className = 'turn-banner';
    if (pickMissing) {
      // Override the default banner styling with a warning look.
      div.style.background = 'rgba(232,144,32,0.12)';
      div.style.borderColor = 'var(--warn, var(--gold))';
      div.style.borderWidth = '2px';
    }
    let body = '';
    if (pickMissing) {
      body += `<div style="color:var(--warn, var(--gold));font-weight:700;margin-bottom:4px">⚠️ Captain pick needed</div>`;
    }
    body += `<div><strong>Captain:</strong> ${escapeHtml(displayFirst(captain))}</div>`;
    if (hd.choice === 'lone') {
      body += `<div class="small-text">Going Lone Wolf (2x)</div>`;
    } else if (hd.choice === 'blind') {
      body += `<div class="small-text">Blind Lone Wolf (3x) — called before tee</div>`;
    } else if (hd.choice === 'partner' && hd.partnerId) {
      const p = g.players.find(x => x.id === hd.partnerId);
      body += `<div class="small-text">Partner: ${p ? escapeHtml(displayFirst(p)) : '—'}</div>`;
    } else if (pickMissing) {
      body += `<div class="small-text" style="color:var(--warn, var(--gold))">Scores entered but no choice made. Pick before advancing.</div>`;
    } else {
      body += `<div class="small-text">No pick yet</div>`;
    }
    body += `<div class="controls">
      <button data-wolf-action="pick" class="bg-btn ${hd.choice === 'partner' ? 'wolf-sel' : ''}">${hd.choice === 'partner' ? '✅ ' : ''}Pick partner</button>
      <button data-wolf-action="lone" class="bg-btn ${hd.choice === 'lone' ? 'wolf-sel' : ''}">${hd.choice === 'lone' ? '✅ ' : ''}Lone Wolf (2x)</button>
      <button data-wolf-action="blind" class="bg-btn ${hd.choice === 'blind' ? 'wolf-sel' : ''}">${hd.choice === 'blind' ? '✅ ' : ''}Blind (3x)</button>
      ${hd.choice ? '<button class="bg-btn bg-btn--danger" data-wolf-action="clear">Clear</button>' : ''}
    </div>`;""",
"""    const div = document.createElement('div');
    div.className = 'turn-banner bg-wolf' + (pickMissing ? ' bg-wolf-pend' : '');   // v2144: the Banker tile look
    let body = '';
    if (pickMissing) body += `<div class="bg-wolf-warn">Captain pick needed \\u2014 scores are in, pick before the next hole</div>`;
    let _wSt = 'No pick yet', _wOn = false;
    if (hd.choice === 'lone') { _wSt = 'Going Lone Wolf \\u00b7 2x'; _wOn = true; }
    else if (hd.choice === 'blind') { _wSt = 'Blind Lone Wolf \\u00b7 3x \\u00b7 called before the tee'; _wOn = true; }
    else if (hd.choice === 'partner' && hd.partnerId) { const p = g.players.find(x => x.id === hd.partnerId); _wSt = 'Partner: ' + (p ? displayFirst(p) : '\\u2014'); _wOn = true; }
    let _wAv = ''; try { _wAv = bgAvCircleHtml(captain, 'bg-ss-av', 'bg-ss-av-photo'); } catch (e) { _wAv = ''; }
    body += `<div class="bg-wolf-hd">${_wAv}<div class="bg-wolf-hm"><strong>${escapeHtml(displayFirst(captain))}</strong><span class="bg-wolf-tag">Captain</span>`
      + `<div class="bg-wolf-st${_wOn ? ' is-pick' : ''}">${escapeHtml(_wSt)}</div></div></div>`;
    body += `<div class="controls bg-wolf-ctl">
      <button data-wolf-action="pick" class="bg-btn ${hd.choice === 'partner' ? 'wolf-sel' : ''}" aria-pressed="${hd.choice === 'partner'}">Pick partner</button>
      <button data-wolf-action="lone" class="bg-btn ${hd.choice === 'lone' ? 'wolf-sel' : ''}" aria-pressed="${hd.choice === 'lone'}">Lone Wolf 2x</button>
      <button data-wolf-action="blind" class="bg-btn ${hd.choice === 'blind' ? 'wolf-sel' : ''}" aria-pressed="${hd.choice === 'blind'}">Blind 3x</button>
      ${hd.choice ? '<button class="bg-btn bg-btn--danger" data-wolf-action="clear">Clear</button>' : ''}
    </div>`;""",
"wolf markup")

# partner picker: circle + name, no checkmark
E("""    if (_isSel) btn.className = 'sel';
    btn.textContent = (_isSel ? '✅ ' : '') + displayFirst(p);""",
"""    if (_isSel) btn.className = 'sel';
    try { btn.innerHTML = bgAvCircleHtml(p, 'bg-ss-av', 'bg-ss-av-photo') + '<span>' + escapeHtml(displayFirst(p)) + '</span>'; } catch (e) { btn.textContent = displayFirst(p); }   // v2144: circle + name, no checkmark""",
"pick btn")

# Huckle: no emoji
E("""            <strong>📣 Huckle available</strong>""", """            <strong>Huckle available</strong>""", "huckle title")
E("""style="box-shadow:0 0 0 3px rgba(59,130,246,.35)">📣 Call Huckle</button>""", """style="box-shadow:0 0 0 3px rgba(59,130,246,.35)">Call Huckle</button>""", "huckle btn")

# ---------- emoji off every game panel (headings like 6️⃣ Splix, 🎯 Bingo, 🏹 Team Quota, 🏆 Ryder, 🥊 Match) ----------
E("""  const banners = $('game-banners');
  banners.innerHTML = '';""",
"""  const banners = $('game-banners');
  banners.innerHTML = '';
  try { bgBannerTidyHook(banners); } catch (e) {}   // v2144""",
"tidy hook")
E("""function bgElevensBanners(g, h, banners) {""",
r"""/* v2144 (Tyler 12/01): game panels carry no emoji (the tile look). One pass after each paint strips a
   leading emoji (and a keycap like 6️⃣) from the text inside every .turn-banner. */
function bgBannerTidy(root) {
  try {
    const RX = /(\d️?⃣|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{2194}-\u{21AA}\u{231A}-\u{23FF}])️?\s*/gu;
    root.querySelectorAll('.turn-banner').forEach(b => {
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) { const t = n.nodeValue; if (t && RX.test(t)) { RX.lastIndex = 0; n.nodeValue = t.replace(RX, ''); } RX.lastIndex = 0; }
    });
  } catch (e) {}
}
function bgBannerTidyHook(banners) {
  if (!banners || banners._bgTidyObs) return;
  try {
    let t = null;
    const mo = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = null; mo.disconnect(); bgBannerTidy(banners); mo.observe(banners, { childList: true, subtree: true, characterData: true }); }, 0); });
    mo.observe(banners, { childList: true, subtree: true, characterData: true });
    banners._bgTidyObs = mo;
  } catch (e) {}
}
function bgElevensBanners(g, h, banners) {""",
"tidy fn")

E("<!--BGVER=v2026.11.2143-->", "<!--BGVER=v2026.11.2144-->", "bgver")
E("const BG_BUILD = 'v2026.11.2143';", "const BG_BUILD = 'v2026.11.2144';", "build")

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        c = s.count(o)
        assert c == 1, f"{p}: {name}: {c}"
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
