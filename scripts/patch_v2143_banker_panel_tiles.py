#!/usr/bin/env python3
"""v2143 (Tyler 12/01): "can you update this as well?" -- the Banker panel on the score screen
(each player's value + Press, the banker's Banker press / Blind press). Now in the tile look: a tile per
player with the picture circle, name, status, a labelled Value box and a Press chip that fills when on;
the banker's own tile (ringed) with his two moves; the rules line folds into "How Banker works".
Same inputs, classes and data-action buttons, so every handler is untouched."""
import sys

EDITS = []
def E(old, new, name): EDITS.append((old, new, name))

E("""        const header = document.createElement('div');
        header.className = 'small-text';
        header.style.cssText = 'margin-bottom:6px;color:var(--text-muted)';
        header.textContent = 'Each player picks their value. A player press doubles his own value. The banker gets ONE move per hole — press back (doubles every game) or the blind press (triples every game), not both.';""",
"""        const header = document.createElement('details');   // v2143: the rules fold away
        header.className = 'small-text bg-bk-help';
        header.innerHTML = '<summary>How Banker works</summary><div>Each player picks their value. A player press doubles his own value. The banker gets ONE move per hole \\u2014 press back (doubles every game) or the blind press (triples every game), not both.</div>';""",
"header")

E("""          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:6px;padding:8px 0;border-top:1px solid var(--border);flex-wrap:nowrap';
          row.innerHTML = `
            <div style="flex:1;min-width:90px;font-size:13px">
              <strong>${displayFirst(p)}</strong>
              <div class="small-text banker-pbet-status" data-pid="${p.id}" style="font-size:11px">${statusText}</div>
            </div>
            <span class="small-text">u</span>""",
"""          const row = document.createElement('div');
          row.className = 'bg-bk-row' + (pressed ? ' is-pressed' : '');   // v2143: a tile per player
          let _bkAv = ''; try { _bkAv = bgAvCircleHtml(p, 'bg-ss-av', 'bg-ss-av-photo'); } catch (e) { _bkAv = ''; }
          row.innerHTML = `
            ${_bkAv}
            <div class="bg-bk-main">
              <strong>${displayFirst(p)}</strong>
              <div class="small-text banker-pbet-status" data-pid="${p.id}">${statusText}</div>
            </div>
            <span class="small-text bg-bk-vl">Value</span>""",
"player row")
E("""            <button class="bg-btn bg-btn--sm small press-btn${pressed ? ' active' : ''}" data-action="toggle-press" data-pid="${p.id}">
              ${pressed ? '✓ Press' : 'Press'}
            </button>""",
"""            <button class="bg-btn bg-btn--sm small press-btn${pressed ? ' active' : ''}" data-action="toggle-press" data-pid="${p.id}" aria-pressed="${pressed ? 'true' : 'false'}">
              ${pressed ? 'Pressed' : 'Press'}
            </button>""",
"press label")

E("""        const bankerRow = document.createElement('div');
        bankerRow.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 0 4px;border-top:1px solid var(--border);margin-top:4px;flex-wrap:wrap';""",
"""        const bankerRow = document.createElement('div');
        bankerRow.className = 'bg-bk-row bg-bk-banker';   // v2143: the banker's own tile""",
"banker row")
E("""          <div style="flex:1;font-size:13px;min-width:120px">
            <strong>${escapeHtml(banker.name)}</strong> (banker)
            <div class="small-text" style="font-size:11px">${statusLine}</div>
          </div>""",
"""          ${(() => { try { return bgAvCircleHtml(banker, 'bg-ss-av', 'bg-ss-av-photo'); } catch (e) { return ''; } })()}
          <div class="bg-bk-main">
            <strong>${escapeHtml(banker.name)}</strong> <span class="bg-bk-tag">Banker</span>
            <div class="small-text">${statusLine}</div>
          </div>
          <div class="bg-bk-acts">""",
"banker main")
E("""            : (bankerRepresses > 0 ? '' : `<button class="bg-btn bg-btn--sm small press-btn" data-action="banker-blind" style="border-color:var(--danger)">🎯 Blind press ×3</button>`)}
        `;""",
"""            : (bankerRepresses > 0 ? '' : `<button class="bg-btn bg-btn--sm small press-btn" data-action="banker-blind" style="border-color:var(--danger)">Blind press ×3</button>`)}
          </div>
        `;""",
"banker acts close")

E("""  .press-btn            { min-height: 44px; }""",
"""  .press-btn            { min-height: 44px; }
  /* v2143 (Tyler 12/01): Banker panel in the tile look */
  #banker-player-bets { display: flex; flex-direction: column; gap: 8px; container-type: inline-size; }
  #banker-player-bets .bg-bk-help { color: var(--bg-text-muted); font-size: 12px; }
  #banker-player-bets .bg-bk-help > summary { cursor: pointer; font-weight: 600; font-size: 13px; }
  #banker-player-bets .bg-bk-help > div { margin-top: 4px; line-height: 1.4; }
  #banker-player-bets .bg-bk-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--bg-border); border-radius: 14px; background: var(--bg-surface); box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  #banker-player-bets .bg-bk-row.is-pressed { border: 1.5px solid #e0a84a; }
  #banker-player-bets .bg-bk-row > .bg-ss-av { width: 36px; height: 36px; font-size: 13px; flex: 0 0 auto; }
  #banker-player-bets .bg-bk-main { flex: 1 1 auto; min-width: 0; }
  #banker-player-bets .bg-bk-main strong { font-size: 15px; font-weight: 700; color: var(--bg-text); overflow-wrap: normal; word-break: normal; }
  #banker-player-bets .bg-bk-main .small-text { font-size: 12.5px; color: var(--bg-text-muted); margin-top: 1px; }
  #banker-player-bets .bg-bk-vl { font-size: 11px; font-weight: 600; color: var(--bg-text-muted); }
  #banker-player-bets .banker-pbet-input { width: 58px !important; height: 44px; text-align: center; font-size: 18px; font-weight: 800; border-radius: 10px; padding: 0 4px; flex: 0 0 auto; }
  html #banker-player-bets .bg-btn.press-btn, html[data-btnsys="on"] #banker-player-bets .bg-btn.press-btn { min-height: 44px; height: 44px; padding: 0 12px !important; border-radius: 10px !important; font-size: 13px !important; font-weight: 700 !important; flex: 0 0 auto; white-space: nowrap; }
  html #banker-player-bets .bg-btn.press-btn.active, html[data-btnsys="on"] #banker-player-bets .bg-btn.press-btn.active { background: #e0a84a !important; border-color: #e0a84a !important; color: #3a2400 !important; }
  #banker-player-bets .bg-bk-banker { border: 1.5px solid #5b9be0; flex-wrap: wrap; }
  #banker-player-bets .bg-bk-banker > .bg-bk-main { flex: 1 1 0; }
  #banker-player-bets .bg-bk-tag { display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: var(--bg-brand-tint); color: var(--bg-brand); vertical-align: 2px; }
  #banker-player-bets .bg-bk-acts { display: flex; gap: 8px; flex: 1 1 100%; }
  #banker-player-bets .bg-bk-acts > .bg-btn { flex: 1 1 0; min-width: 0; }
  @container (max-width: 300px) { #banker-player-bets .bg-bk-vl { display: none; } #banker-player-bets .bg-bk-row { gap: 8px; padding: 10px; } }""",
"css")

E("<!--BGVER=v2026.11.2142-->", "<!--BGVER=v2026.11.2143-->", "bgver")
E("const BG_BUILD = 'v2026.11.2142';", "const BG_BUILD = 'v2026.11.2143';", "build")

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        c = s.count(o)
        assert c == 1, f"{p}: {name}: {c}"
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
