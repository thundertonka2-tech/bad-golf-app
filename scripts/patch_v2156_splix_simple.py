#!/usr/bin/env python3
# v2156 (Tyler 12/02): "There are only three players in this game, why does it say there are 5? ... I don't understand
# what it means by 2pts - even. Also why does it show my name twice?" -- Splix 6's on the Games board:
#  * "5/player" read as "5 players": now "5 entry each · pot 15 · winner takes all" (per-point: "2 per point").
#  * the all-in-one "Tyler: 5 pts · Bingo: 5 pts · Big: 2 pts" line became a second "Tyler" row on the tiles -- gone;
#    one line per player.
#  * "→ even" mid-round meant "no units have changed hands yet": a pot game now shows points while it is being
#    played ("leading" on the top score) and the units once it is settled; per-point shows the running units.
import sys
OLD_START = "    const totalPtsStr = sorted3.map(p => `${escapeHtml(displayFull(p))}: ${splixSixes.points[p.id] || 0} pts`).join(' · ');"
OLD_END = """      div.innerHTML += `<div class="sub" style="color:var(--text-muted);font-style:italic">No entry set — units only</div>`;
    }
    gr.appendChild(div);"""
NEW = """    /* v2156 (Tyler 12/02): plain words, one line per player -- see scripts/patch_v2156_splix_simple.py */
    const isPerPoint = cfg.mode === 'perpoint';
    const buyin = cfg.buyin != null ? cfg.buyin : 0;
    const payoutLabel = cfg.payout === '8020' ? '80/20 split' : 'winner takes all';
    const sp6StakeStr = isPerPoint
      ? ` · ${cfg.value || 0} per point`
      : (buyin > 0 ? ` · ${buyin} entry each · pot ${bgWhole(buyin * parts.length)} · ${payoutLabel}` : '');
    const sp6Holes = splixSixes.holePoints ? splixSixes.holePoints.filter(hp => hp !== null).length : 0;
    const sp6Done = sp6Holes >= 18;
    const sp6Progress = sp6Done ? 'Final' : sp6Holes > 0 ? `${sp6Holes} of 18 holes played` : 'Not started';
    div.innerHTML = `<div class="head"><span class="lbl">${bgGameIconPrefix('splixSixes')}Splix 6's</span><span class="val">${sp6StakeStr}</span></div>`;
    div.innerHTML += `<div class="sub" style="color:var(--text-muted)">${sp6Progress}</div>`;
    const _top = sorted3.length ? (splixSixes.points[sorted3[0].id] || 0) : 0;
    const _lead = sorted3.filter(p => (splixSixes.points[p.id] || 0) === _top).length === 1;
    sorted3.forEach((p, i) => {
      const pts = splixSixes.points[p.id] || 0;
      let tail = '';
      if (isPerPoint || (buyin > 0 && sp6Done)) {
        const m = splixSixes.money[p.id] || 0;
        tail = m > 0 ? ` · +${bgWhole(m)} units` : (m < 0 ? ` · −${bgWhole(Math.abs(m))} units` : ' · no units');
      } else if (i === 0 && _lead && sp6Holes > 0) tail = ' · leading';
      div.innerHTML += `<div class="sub">${escapeHtml(displayFull(p))}: ${pts} pts${tail}</div>`;
    });
    if (!isPerPoint && !(buyin > 0)) div.innerHTML += `<div class="sub" style="color:var(--text-muted);font-style:italic">No entry set — points only</div>`;
    gr.appendChild(div);"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    a = s.index(OLD_START); assert s.count(OLD_START) == 1
    b = s.index(OLD_END, a); assert b > a
    s = s[:a] + NEW + s[b + len(OLD_END):]
    s = s.replace('<!--BGVER=v2026.11.2155-->', '<!--BGVER=v2026.11.2156-->').replace("const BG_BUILD = 'v2026.11.2155';", "const BG_BUILD = 'v2026.11.2156';")
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
