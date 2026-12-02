#!/usr/bin/env python3
# v2149 (Tyler 12/02): Stats > Score Differential Chart "more modern and more colorful", and
# Stats > Handicap Rounds "with the new tiles and modern look".
import sys, re

def _rx(old):
    out = []
    for ch in old:
        if ord(ch) < 128: out.append(re.escape(ch)); continue
        b = ch.encode('utf-16-be'); units = [int.from_bytes(b[i:i + 2], 'big') for i in range(0, len(b), 2)]
        esc = ''.join(r'\\u' + ''.join('[%s%s]' % (c.lower(), c.upper()) if c.isalpha() else c for c in '%04x' % u) for u in units)
        out.append('(?:' + re.escape(ch) + '|' + esc + ')')
    return re.compile(''.join(out))

CSS_ANCHOR = "  /* v2147: Stats > Scoring Mix */\n"
CSS = r'''  /* v2149: Stats > Score Differential Chart (colour tokens for the SVG) + Handicap Rounds tiles */
  .bg-dc{--dc-g1:#34d399;--dc-g2:#059669;--dc-o1:#c7d2fe;--dc-o2:#a5b4fc;--dc-l1:#7c3aed;--dc-l2:#ec4899;--dc-gt:#047857;--dc-ot:#6366f1}
  :root[data-theme="dark"] .bg-dc{--dc-g1:#4ade80;--dc-g2:#16a34a;--dc-o1:#3b4a8a;--dc-o2:#4f5fb0;--dc-l1:#a78bfa;--dc-l2:#f472b6;--dc-gt:#86efac;--dc-ot:#a5b4fc}
  .bg-dc svg{overflow:visible}
  .bg-dc-key{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:12px;font-weight:600;color:var(--bg-text-muted)}
  .bg-dc-key span{display:inline-flex;align-items:center;gap:6px}
  .bg-dc-key i{display:inline-block;width:12px;height:12px;border-radius:4px}
  .bg-dc-key i.g{background:linear-gradient(180deg,var(--dc-g1),var(--dc-g2))}
  .bg-dc-key i.o{background:linear-gradient(180deg,var(--dc-o1),var(--dc-o2))}
  .bg-dc-key i.l{height:4px;width:16px;border-radius:2px;background:linear-gradient(90deg,var(--dc-l1),var(--dc-l2))}
  .bg-dc-key i.c{height:0;width:16px;border-top:3px dashed #e0892b;border-radius:0}
  .bg-dc-kpis{margin:0 0 10px}
  .bg-hr-row{display:flex;align-items:center;gap:12px;padding:10px 12px;margin-top:8px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bg-hr-row.is-c{border:1.5px solid #86c79b;background:#f1faf4}
  .bg-hr-row.is-c .bg-rt-date{background:#cdeedb;color:#166534}
  .bg-hr-row.is-c .bg-t2x-big b{color:#15803d}
  :root[data-theme="dark"] .bg-hr-row.is-c{border-color:#2f7a4c;background:#12301f}
  :root[data-theme="dark"] .bg-hr-row.is-c .bg-rt-date{background:#1b4a2f;color:#86efac}
  :root[data-theme="dark"] .bg-hr-row.is-c .bg-t2x-big b{color:#86efac}
  .bg-hr-mid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
  .bg-hr-cn{font-size:15px;font-weight:700;color:var(--bg-text);line-height:1.25;overflow-wrap:normal;word-break:normal}
  .bg-hr-sub{font-size:13px;color:var(--bg-text-muted);display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
  .bg-hr-sub b{color:var(--bg-text);font-weight:700}
  .bg-hr-chip{font-size:11px;font-weight:700;border-radius:999px;padding:1px 8px;white-space:nowrap}
  .bg-hr-chip.c{background:#dcf3e3;color:#166534}
  .bg-hr-chip.off{background:#fde4e2;color:#b42318}
  :root[data-theme="dark"] .bg-hr-chip.c{background:#173a24;color:#86efac}
  :root[data-theme="dark"] .bg-hr-chip.off{background:#3f1a1a;color:#fca5a5}
  .bg-hr-help{font-size:13px;color:var(--bg-text-muted);margin:8px 0 0;line-height:1.45}
  .bg-hr-note{margin-top:10px;background:var(--bg-surface-sunk);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.45;color:var(--bg-text)}
'''

EDITS = [
 ("  for (let v = gridStart; v <= yMax; v += yStep) {\n    const y = yOf(v).toFixed(1);", "  for (let v = gridStart; v <= yMax; v += yStep) {\n    if (v < yMin) continue;   // v2149: a -10 line below the floor drew over the key\n    const y = yOf(v).toFixed(1);", 'grid floor'),
 (CSS_ANCHOR, CSS + CSS_ANCHOR, 'css'),
 # ---------------- Handicap Rounds rows ----------------
 (r"""      rows += '<div style="display:flex;align-items:center;gap:10px;padding:7px 10px;margin:4px 0;border-radius:10px;' + (counting ? 'background:var(--bgx-surf-95-a);border-left:3px solid var(--chart-bar);' : 'background:var(--surface-2);border-left:3px solid transparent;') + '">'
        + '<div style="flex:1;min-width:0">'
        + '<div style="font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(dt) + (_courseNm ? ' · ' + esc(_courseNm) : '') + '</div>'
        + '<div style="font-size:11.5px;color:var(--text-muted);margin-top:1px">' + _scoreLine + _rollTag + '</div>'
        + '</div>'
        + '<div style="flex:0 0 auto;text-align:right;font-size:15px;' + (counting ? 'font-weight:800;color:var(--chart-bar)' : 'font-weight:600;color:var(--text-muted)') + '">' + (counting ? '✓ ' : '') + s.differential.toFixed(1) + '</div>'
        + '</div>';""",
  r"""      /* v2149 (Tyler 12/02: "update this with the new tiles and modern look"): each round is a tile -- date block,
         course on whole words, Gross / Net, a Counts / Rolls off next chip, the differential big on the right.
         A counting round is the green tile, the same green as its bar on the chart. */
      let _dBox = '';
      try { const _d = s.date ? new Date(s.date) : null; if (_d && !isNaN(_d)) _dBox = '<span class="bg-rt-date" aria-hidden="true"><span class="bg-rt-mon">' + esc(_d.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()) + '</span><span class="bg-rt-day">' + _d.getDate() + '</span></span>'; } catch (e) {}
      const _sl = (s.gross != null) ? '<span>Gross <b>' + s.gross + '</b>' + (net != null ? ' · Net <b>' + net + '</b>' : '') + '</span>' : '';
      rows += '<div class="bg-hr-row' + (counting ? ' is-c' : '') + '">' + _dBox
        + '<span class="bg-hr-mid"><span class="bg-hr-cn">' + esc(_courseNm || s.course || 'Round') + '</span>'
        + '<span class="bg-hr-sub">' + _sl + (counting ? '<span class="bg-hr-chip c">Counts</span>' : '') + (rollsOff ? '<span class="bg-hr-chip off">Rolls off next</span>' : '') + '</span></span>'
        + '<span class="bg-t2x-big"><b>' + s.differential.toFixed(1) + '</b><small>Diff</small></span>'
        + '</div>';""", 'hr rows'),
 (r"""      '<details class="card">'
      + '<summary style="margin:0;font-weight:700;cursor:pointer">🎯 Handicap Rounds</summary>'
      + '<div class="small-text" style="color:var(--text-muted);margin:8px 0 10px">Your last ' + n + ' rounds. The <span style="color:var(--chart-bar);font-weight:700">highlighted ✓</span> rounds are your lowest ' + useCount + ' differentials — the only ones counting toward your index right now.</div>'
      + rows
      + '<div class="small-text" style="margin-top:10px;background:var(--surface-2);border-radius:8px;padding:9px 11px;line-height:1.5">' + offNote + '</div>'
      + '</details>'""",
  r"""      '<details class="card bg-hr">'
      + '<summary style="margin:0;font-weight:700;cursor:pointer">Handicap Rounds</summary>'
      + (function () {   /* v2149: three summary tiles, then one line of help */
          let _ix = null; try { _ix = _idxForNet; } catch (e) {}
          const _low = Math.min.apply(null, recent.map(x => x.differential));
          return '<div class="bg-hbh-sum">'
            + '<div class="bg-hbh-st"><b>' + (_ix != null ? esc(String(typeof fmtHcp === 'function' ? fmtHcp(_ix) : _ix)) : '–') + '</b><small>Index</small></div>'
            + '<div class="bg-hbh-st"><b>' + useCount + '<span style="font-size:13px;font-weight:600;color:var(--bg-text-muted)"> of ' + n + '</span></b><small>Counting</small></div>'
            + '<div class="bg-hbh-st"><b>' + _low.toFixed(1) + '</b><small>Best diff</small></div>'
            + '</div>';
        })()
      + '<div class="bg-hr-help">Your last ' + n + ' rounds. The green tiles are your lowest ' + useCount + ' differentials — the only ones counting toward your index right now.</div>'
      + rows
      + '<div class="bg-hr-note">' + offNote + '</div>'
      + '</details>'""", 'hr card'),
 # ---------------- Differential chart ----------------
 (r"""  const W = 380, H = 180;
  const padL = 30, padR = 32, padT = 18, padB = 42;""",
  r"""  const W = 380, H = 164;
  const padL = 30, padR = 36, padT = 18, padB = 26;   // v2149: the legend is HTML chips under the chart now""", 'dims'),
 (r"""    yGridLines += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="${isZero ? 0.3 : 0.07}" stroke-width="1"/>`;""",
  r"""    yGridLines += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="${isZero ? 0.25 : 0.1}" stroke-width="1"${isZero ? '' : ' stroke-dasharray="3 4"'}/>`;   // v2149: dashed grid""", 'grid'),
 (r"""    const fill = isCounting ? 'var(--chart-bar)' : 'var(--chart-bar-muted)';
    const opacity = isCounting ? '0.95' : '0.85';
    barsHTML += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" fill="${fill}" fill-opacity="${opacity}" rx="2"/>`;""",
  r"""    /* v2149 (Tyler 12/02: "more modern and more colorful"): counting rounds are green gradient bars, the
       rest a soft indigo gradient, rounded. */
    const fill = isCounting ? 'url(#bgdcG)' : 'url(#bgdcO)';
    barsHTML += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" fill="${fill}" rx="${Math.min(5, barW / 2).toFixed(1)}"/>`;""", 'bars'),
 (r"""      barsHTML += `<text x="${gx}" y="${gy}" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity="0.75">${r.gross}</text>`;""",
  r"""      barsHTML += `<text x="${gx}" y="${gy}" text-anchor="middle" font-size="9.5" font-weight="800" style="fill:${isCounting ? 'var(--dc-gt)' : 'var(--dc-ot)'}">${r.gross}</text>`;""", 'gross lbl'),
 (r"""    trendPts = `<polyline points="${trendCoords.join(' ')}" fill="none" stroke="var(--chart-line)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`;""",
  r"""    /* v2149: a soft shaded area under a purple-to-pink handicap line */
    const _f = trendCoords[0].split(','), _l = trendCoords[trendCoords.length - 1].split(','), _bot = (padT + chartH).toFixed(1);
    trendPts = `<polygon points="${_f[0]},${_bot} ${trendCoords.join(' ')} ${_l[0]},${_bot}" fill="url(#bgdcA)"/>`
      + `<polyline points="${trendCoords.join(' ')}" fill="none" stroke="url(#bgdcL)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;""", 'line'),
 (r"""    trendPts += `<circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="var(--chart-line)" stroke="var(--surface)" stroke-width="1.5"/>`;""",
  r"""    trendPts += `<circle cx="${last[0]}" cy="${last[1]}" r="5" style="fill:var(--bg-surface);stroke:var(--dc-l2)" stroke-width="3"/>`;   // v2149""", 'dot'),
 (r"""    hcpLabel = `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" dominant-baseline="middle" text-anchor="${fits ? 'start' : 'end'}" font-size="10" font-weight="700" fill="var(--chart-line)">${txt}</text>`;""",
  r"""    /* v2149: the current index as a pill */
    const _pw = approxW + 10, _px = fits ? rx : (parseFloat(last[0]) - 6 - _pw);
    hcpLabel = `<rect x="${_px.toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="${_pw}" height="18" rx="9" style="fill:var(--dc-l1)"/>`
      + `<text x="${(_px + _pw / 2).toFixed(1)}" y="${(ly + 0.5).toFixed(1)}" dominant-baseline="middle" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${txt}</text>`;""", 'label'),
 (r"""  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
      ${yGridLines}""",
  r"""  /* v2149: gradients + an HTML key under the chart (wraps on a narrow phone, unlike SVG text) */
  const defs = `<defs>
      <linearGradient id="bgdcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--dc-g1)"/><stop offset="1" style="stop-color:var(--dc-g2)"/></linearGradient>
      <linearGradient id="bgdcO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--dc-o1)"/><stop offset="1" style="stop-color:var(--dc-o2)"/></linearGradient>
      <linearGradient id="bgdcL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--dc-l1)"/><stop offset="1" style="stop-color:var(--dc-l2)"/></linearGradient>
      <linearGradient id="bgdcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--dc-l1);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--dc-l2);stop-opacity:0"/></linearGradient>
    </defs>`;
  const keyHtml = '<div class="bg-dc-key"><span><i class="g"></i>Counting rounds</span><span><i class="o"></i>Other rounds</span><span><i class="l"></i>' + (compareName ? 'You' : 'Handicap') + '</span>'
    + (compareName ? '<span><i class="c"></i>' + escapeHtml(String(compareName).split(/\s+/)[0]) + '</span>' : '') + '</div>';
  try { container.classList.add('bg-dc'); } catch (e) {}
  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
      ${defs}
      ${yGridLines}""", 'svg head'),
 (r"""      ${xLabels}
      ${legend}
    </svg>
  `;""",
  r"""      ${xLabels}
    </svg>
  ` + keyHtml;""", 'svg tail'),
]

def patch(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        ms = list(_rx(old).finditer(src))
        assert len(ms) == 1, (path, name, len(ms))
        src = src[:ms[0].start()] + new + src[ms[0].end():]
    src = src.replace('<!--BGVER=v2026.11.2148-->', '<!--BGVER=v2026.11.2149-->').replace("const BG_BUILD = 'v2026.11.2148';", "const BG_BUILD = 'v2026.11.2149';")
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for p in sys.argv[1:]: patch(p)
