#!/usr/bin/env python3
# v2152 (Tyler 12/02): "That stats page uses all kinds of different colors. We need to make them all consistent with
# bright modern colors that match the rest of the app" -> one Stats palette (Tyler chose "Bright 4-colour"):
#   green = good, app blue = steady / par, coral = bad, violet -> pink for every trend line.
# Plus "update this as well with the new look and feel" -> the Handicap tools screen as tile rows.
import sys, re

def _rx(old):
    out = []
    for ch in old:
        if ord(ch) < 128: out.append(re.escape(ch)); continue
        b = ch.encode('utf-16-be'); units = [int.from_bytes(b[i:i + 2], 'big') for i in range(0, len(b), 2)]
        esc = ''.join(r'\\u' + ''.join('[%s%s]' % (c.lower(), c.upper()) if c.isalpha() else c for c in '%04x' % u) for u in units)
        out.append('(?:' + re.escape(ch) + '|' + esc + ')')
    return re.compile(''.join(out))

CSS_ANCHOR = "  /* v2149: Stats > Score Differential Chart (colour tokens for the SVG) + Handicap Rounds tiles */\n"
CSS = r'''  /* v2152 (Tyler 12/02): ONE Stats palette. green = good, app blue = steady / par, coral = bad, violet -> pink = trend lines. */
  :root{--st-g1:#22c55e;--st-g2:#059669;--st-gt:#15803d;--st-gtint:#dcfce7;--st-b1:#3b82f6;--st-b2:#185fa5;--st-bt:#1d5fb0;--st-btint:#e0ecfb;--st-r1:#fb7185;--st-r2:#e11d48;--st-rt:#e11d48;--st-rtint:#ffe4e6;--st-rtint2:#fecdd3;--st-v1:#7c3aed;--st-v2:#ec4899}
  :root[data-theme="dark"]{--st-g1:#4ade80;--st-g2:#16a34a;--st-gt:#4ade80;--st-gtint:#173a24;--st-b1:#60a5fa;--st-b2:#3f8fd6;--st-bt:#93c5fd;--st-btint:#1c2f48;--st-r1:#fda4af;--st-r2:#ff5c8a;--st-rt:#fb7185;--st-rtint:#3d1a22;--st-rtint2:#5a1f2c;--st-v1:#a78bfa;--st-v2:#f472b6}
  .bg-st-good{color:var(--st-gt) !important}
  .bg-st-bad{color:var(--st-rt) !important}
  .bg-acc-row{display:flex;align-items:center;gap:10px;margin-top:8px;padding:8px 12px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 2px rgba(15,27,45,.06)}
  .bg-acc-lbl{flex:0 0 92px;font-size:13px;font-weight:700;color:var(--bg-text)}
  .bg-acc-row svg{flex:1 1 auto;min-width:0;height:34px}
  .bg-acc-v{flex:0 0 auto;text-align:right;display:flex;flex-direction:column;align-items:flex-end;line-height:1.1}
  .bg-acc-v b{font-size:17px;font-weight:800;color:var(--bg-text);font-variant-numeric:tabular-nums}
  .bg-acc-v small{font-size:11px;font-weight:700}
  .bg-su-track{position:relative;height:10px;border-radius:999px;background:linear-gradient(90deg,var(--st-rtint),var(--st-btint),var(--st-gtint))}
  .bg-su-you{position:absolute;top:50%;transform:translate(-50%,-50%);width:18px;height:18px;border-radius:50%;background:linear-gradient(180deg,var(--st-b1),var(--st-b2));border:3px solid var(--bg-surface);box-shadow:0 1px 4px rgba(0,0,0,.3)}
  .bg-su-next{margin-top:14px;background:var(--bg-surface);border:1px solid var(--bg-border);border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:12px 13px}
  .bg-su-next .t{font-weight:800;font-size:14px;margin-bottom:4px;color:var(--bg-text)}
  .bg-su-next .s{font-size:13px;line-height:1.5;margin-top:8px;color:var(--st-gt);font-weight:600}
  #stats-hcp-tools-screen .bg-btn.bg-t2x-row.bg-lgx-r{margin:0 0 8px !important}
  #stats-hcp-tools-screen .bg-lgx-rt small{white-space:normal}
'''

TOOLS_OLD = r'''        <div id="stats-top-actions" style="margin:0 0 16px;display:grid;grid-template-columns:1fr 1fr;gap:8px">'''
SVG = lambda body: '<svg class="bg-t2x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'
CHEV = '<svg class="bg-t2x-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
def row(id_, ico, label, sub, title):
    return ('          <button class="bg-btn bg-btn--full full bg-t2x-row bg-lgx-r" id="' + id_ + '" title="' + title + '">' + SVG(ico) +
            '<span class="bg-lgx-rt"><span>' + label + '</span><small>' + sub + '</small></span>' + CHEV + '</button>\n')

EDITS = [
 (CSS_ANCHOR, CSS + CSS_ANCHOR, 'css'),
 # existing tiles re-pointed at the palette
 ("  .bg-dc{--dc-g1:#34d399;--dc-g2:#059669;--dc-o1:#c7d2fe;--dc-o2:#a5b4fc;--dc-l1:#7c3aed;--dc-l2:#ec4899;--dc-gt:#047857;--dc-ot:#6366f1}\n  :root[data-theme=\"dark\"] .bg-dc{--dc-g1:#4ade80;--dc-g2:#16a34a;--dc-o1:#3b4a8a;--dc-o2:#4f5fb0;--dc-l1:#a78bfa;--dc-l2:#f472b6;--dc-gt:#86efac;--dc-ot:#a5b4fc}",
  "  .bg-dc{--dc-g1:var(--st-g1);--dc-g2:var(--st-g2);--dc-o1:#bfdbfe;--dc-o2:#93c5fd;--dc-l1:var(--st-v1);--dc-l2:var(--st-v2);--dc-gt:var(--st-gt);--dc-ot:var(--st-bt)}\n  :root[data-theme=\"dark\"] .bg-dc{--dc-o1:#1e3a5f;--dc-o2:#2b5a8f}   /* v2152: steady rounds in app blue */", 'dc tokens'),
 ("  .bg-mix{--mx-e:#0b6a2e;--mx-b:var(--score-good);--mx-p:var(--bg-brand);--mx-o:var(--score-bad);--mx-d:#8f1d1d}\n  :root[data-theme=\"dark\"] .bg-mix{--mx-e:#86efac;--mx-d:#b91c1c}",
  "  .bg-mix{--mx-e:var(--st-g2);--mx-b:var(--st-g1);--mx-p:var(--st-b1);--mx-o:var(--st-r1);--mx-d:var(--st-r2)}   /* v2152 */", 'mix tokens'),
 ("  .bg-hbh-c.is-g,.bg-hbh-key i.is-g{background:#dcf3e3}\n  .bg-hbh-c.is-g b{color:#166534}\n  .bg-hbh-c.is-y,.bg-hbh-key i.is-y{background:#fdf0cf}\n  .bg-hbh-c.is-y b{color:#8a5a00}\n  .bg-hbh-c.is-r,.bg-hbh-key i.is-r{background:#fbdcdc}\n  .bg-hbh-c.is-r b{color:#b42318}",
  "  .bg-hbh-c,.bg-hbh-key i{background:var(--st-btint)}   /* v2152: around par = app blue tint */\n  .bg-hbh-c b{color:var(--st-bt)}\n  .bg-hbh-c.is-g,.bg-hbh-key i.is-g{background:var(--st-gtint)}\n  .bg-hbh-c.is-g b{color:var(--st-gt)}\n  .bg-hbh-c.is-y,.bg-hbh-key i.is-y{background:var(--st-rtint)}\n  .bg-hbh-c.is-y b{color:var(--st-rt)}\n  .bg-hbh-c.is-r,.bg-hbh-key i.is-r{background:var(--st-rtint2)}\n  .bg-hbh-c.is-r b{color:var(--st-rt)}", 'hbh light'),
 ("  :root[data-theme=\"dark\"] .bg-hbh-c.is-g,:root[data-theme=\"dark\"] .bg-hbh-key i.is-g{background:#173a24}\n  :root[data-theme=\"dark\"] .bg-hbh-c.is-g b{color:#86efac}\n  :root[data-theme=\"dark\"] .bg-hbh-c.is-y,:root[data-theme=\"dark\"] .bg-hbh-key i.is-y{background:#3d3214}\n  :root[data-theme=\"dark\"] .bg-hbh-c.is-y b{color:#fcd34d}\n  :root[data-theme=\"dark\"] .bg-hbh-c.is-r,:root[data-theme=\"dark\"] .bg-hbh-key i.is-r{background:#3f1a1a}\n  :root[data-theme=\"dark\"] .bg-hbh-c.is-r b{color:#fca5a5}\n", "", 'hbh dark'),
 ("  .bg-hbh-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:var(--bg-surface-sunk)}",
  "  .bg-hbh-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}", 'hbh key'),
 ("  .bg-hbh-st em.up{color:var(--score-bad)}\n  .bg-hbh-st em.dn{color:var(--score-good)}", "  .bg-hbh-st em.up{color:var(--st-rt)}\n  .bg-hbh-st em.dn{color:var(--st-gt)}", 'hbh em'),
 ("  .bg-hr-row.is-c{border:1.5px solid #86c79b;background:#f1faf4}\n  .bg-hr-row.is-c .bg-rt-date{background:#cdeedb;color:#166534}\n  .bg-hr-row.is-c .bg-t2x-big b{color:#15803d}",
  "  .bg-hr-row.is-c{border:1.5px solid #86efac;background:#f0fdf4}\n  .bg-hr-row.is-c .bg-rt-date{background:var(--st-gtint);color:var(--st-gt)}\n  .bg-hr-row.is-c .bg-t2x-big b{color:var(--st-gt)}", 'hr'),
 ("  .bg-hr-chip.c{background:#dcf3e3;color:#166534}\n  .bg-hr-chip.off{background:#fde4e2;color:#b42318}\n  :root[data-theme=\"dark\"] .bg-hr-chip.c{background:#173a24;color:#86efac}\n  :root[data-theme=\"dark\"] .bg-hr-chip.off{background:#3f1a1a;color:#fca5a5}",
  "  .bg-hr-chip.c{background:var(--st-gtint);color:var(--st-gt)}\n  .bg-hr-chip.off{background:var(--st-rtint);color:var(--st-rt)}", 'hr chips'),
 # Handicap history chart
 ('fill="none" stroke="var(--chart-line)" stroke-width="2.25" stroke-linecap="', 'fill="none" stroke="url(#bghhL)" stroke-width="3" stroke-linecap="', 'hh line'),
 ('fill="var(--surface)" stroke="var(--chart-line)" stroke-width="1.4"/>`', 'style="fill:var(--bg-surface);stroke:var(--st-v1)" stroke-width="1.6"/>`', 'hh hollow'),
 (': `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--chart-line)"/>`;', ': `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:var(--st-v1)"/>`;', 'hh dot'),
 ('r="${r + 2.5}" fill="none" stroke="var(--money-pos)" stroke-width="1.6"/>`', 'r="${r + 2.5}" fill="none" style="stroke:var(--st-g1)" stroke-width="2"/>`', 'hh low ring'),
 ('font-size="9.5" font-weight="700" fill="var(--money-pos)">${fmtHcp(low)}</text>`', 'font-size="9.5" font-weight="800" style="fill:var(--st-gt)">${fmtHcp(low)}</text>`', 'hh low txt'),
 ('dominant-baseline="middle" font-size="10.5" font-weight="700" fill="var(--chart-line)">${fmtHcp(now)}</text>`', 'dominant-baseline="middle" font-size="10.5" font-weight="800" style="fill:var(--st-v2)">${fmtHcp(now)}</text>`', 'hh now'),
 ("  const dCls = delta < 0 ? 'var(--money-pos)' : delta > 0 ? 'var(--money-neg)' : 'var(--text-muted)';", "  const dCls = delta < 0 ? 'var(--st-gt)' : delta > 0 ? 'var(--st-rt)' : 'var(--text-muted)';   // v2152", 'hh delta'),
 ('''    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin-bottom:6px">
      <div><div class="small-text" style="color:var(--text-muted)">First index</div><div style="font-weight:700;font-size:18px">${fmtHcp(first)}</div></div>
      <div><div class="small-text" style="color:var(--text-muted)">Lowest</div><div style="font-weight:700;font-size:18px;color:var(--money-pos)">${fmtHcp(low)}</div></div>
      <div><div class="small-text" style="color:var(--text-muted)">Current</div><div style="font-weight:700;font-size:18px">${fmtHcp(now)} <span style="font-size:12px;color:${dCls}">${dTxt}</span></div></div>
    </div>
    <svg id="hcphist-svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;touch-action:pan-y">''',
  '''    <div class="bg-hbh-sum" style="margin:0 0 10px">
      <div class="bg-hbh-st"><b>${fmtHcp(first)}</b><small>First index</small></div>
      <div class="bg-hbh-st"><b class="bg-st-good">${fmtHcp(low)}</b><small>Lowest</small></div>
      <div class="bg-hbh-st"><b>${fmtHcp(now)}</b><small>Current</small><em style="color:${dCls}">${dTxt}</em></div>
    </div>
    <svg id="hcphist-svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;touch-action:pan-y">
      <defs><linearGradient id="bghhL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--st-v1)"/><stop offset="1" style="stop-color:var(--st-v2)"/></linearGradient></defs>''', 'hh tiles'),
 ("color:${ch1 < 0 ? 'var(--money-pos)' : 'var(--money-neg)'}", "color:${ch1 < 0 ? 'var(--st-gt)' : 'var(--st-rt)'}", 'hh detail'),
 ('<summary style="font-weight:700;cursor:pointer;margin:0">📈 Handicap history</summary>', '<summary style="font-weight:700;cursor:pointer;margin:0">Handicap history</summary>', 'hh title'),
 # Accuracy trends
 ("""    const arrowColor = Math.abs(last - first) < 0.5 ? 'var(--text-muted)' : (improving ? 'var(--accent)' : 'var(--danger)');
    return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0">'
      + '<div style="width:104px;font-size:12px;font-weight:600">' + fmt.label + '</div>'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:120px;height:34px"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
      + '<div style="flex:1;text-align:right;font-size:13px;font-weight:700">' + fmt.val(last) + ' <span style="color:' + arrowColor + ';font-size:12px">' + arrow + '</span></div>'
      + '</div>';""",
  """    /* v2152: a tile per stat, the line in the Stats violet, the arrow green (better) / coral (worse) */
    const arrowColor = Math.abs(last - first) < 0.5 ? 'var(--text-muted)' : (improving ? 'var(--st-gt)' : 'var(--st-rt)');
    const word = Math.abs(last - first) < 0.5 ? 'Steady' : (improving ? 'Better' : 'Worse');
    return '<div class="bg-acc-row">'
      + '<div class="bg-acc-lbl">' + fmt.label + '</div>'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><linearGradient id="bgacL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--st-v1)"/><stop offset="1" style="stop-color:var(--st-v2)"/></linearGradient></defs><path d="' + d + '" fill="none" stroke="url(#bgacL)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"></path></svg>'
      + '<div class="bg-acc-v"><b>' + fmt.val(last) + '</b><small style="color:' + arrowColor + '">' + arrow + ' ' + word + '</small></div>'
      + '</div>';""", 'acc spark'),
 ("{ label: '⛳ Fairways',", "{ label: 'Fairways',", 'acc fw'),
 ("{ label: '🟢 Greens (GIR)',", "{ label: 'Greens (GIR)',", 'acc gir'),
 ("{ label: '🏌️ Putts/Round',", "{ label: 'Putts / round',", 'acc putts'),
 ("{ label: '🏖️ Sand Saves',", "{ label: 'Sand saves',", 'acc sand'),
 ("""      + '<h3 style="margin-top:0;margin-bottom:2px">🎯 Accuracy Trends</h3>'
      + '<div class="small-text" style="color:var(--text-muted);margin-bottom:6px">Last 10 tracked rounds per stat. ▲/▼ shows whether it\\'s heading the right way.</div>'""",
  """      + '<h3 style="margin-top:0;margin-bottom:2px">Accuracy Trends</h3>'
      + '<div class="small-text" style="color:var(--text-muted);margin-bottom:2px">Last 10 tracked rounds per stat, and whether it\\'s heading the right way.</div>'""", 'acc head'),
 # How you stack up
 ("""        + '<div data-bench="' + m.key + '" style="position:relative;height:10px;border-radius:6px;background:linear-gradient(90deg,var(--border),var(--border),var(--border))">'""",
  """        + '<div data-bench="' + m.key + '" class="bg-su-track">'   /* v2152: coral -> blue -> green track */""", 'su track'),
 ("""top:-4px;width:2px;height:18px;background:var(--neutral)"></div>'""", """top:-4px;width:2px;height:18px;background:var(--bg-text-muted);border-radius:1px"></div>'""", 'su am'),
 ("""top:-4px;width:2px;height:18px;background:var(--money-pos)"></div>'""", """top:-4px;width:3px;height:18px;background:var(--st-v1);border-radius:2px"></div>'""", 'su pro'),
 ("""        + '<div style="position:absolute;left:' + youP.toFixed(0) + '%;top:50%;transform:translate(-50%,-50%);width:16px;height:16px;border-radius:50%;background:var(--accent);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>'""",
  """        + '<div class="bg-su-you" style="left:' + youP.toFixed(0) + '%"></div>'""", 'su you'),
 ("""transform:translateX(-50%);color:var(--money-pos)">Pro</span>'""", """transform:translateX(-50%);color:var(--st-v1);font-weight:700">Pro</span>'""", 'su pro lbl'),
 ("""      + '<h3 style="margin-top:0;margin-bottom:2px">🏆 How You Stack Up</h3>'""", """      + '<h3 style="margin-top:0;margin-bottom:2px">How You Stack Up</h3>'""", 'su title'),
 ("""style="margin:0 0 4px">👥 Show friends</button>'""", """style="margin:0 0 4px">Show friends</button>'""", 'su friends'),
 ("""      + '<div style="margin-top:14px;background:var(--surface-2);border-radius:10px;padding:12px 13px">'
      + '<div style="font-weight:700;font-size:13px;margin-bottom:4px">🔧 Work on this next: ' + BENCH[weakest.key].label + '</div>'
      + '<div style="font-size:12px;line-height:1.5">' + TIPS[weakest.key] + '</div>'
      + (strongest && strongest.key !== weakest.key ? '<div style="font-size:12px;line-height:1.5;margin-top:8px;color:var(--accent)">💪 Keep leaning on ' + STRONG[strongest.key] + ' — that\\'s your strength.</div>' : '')""",
  """      + '<div class="bg-su-next">'   /* v2152: a tile, no emoji */
      + '<div class="t">Work on this next: ' + BENCH[weakest.key].label + '</div>'
      + '<div style="font-size:13px;line-height:1.5;color:var(--bg-text)">' + TIPS[weakest.key] + '</div>'
      + (strongest && strongest.key !== weakest.key ? '<div class="s">Keep leaning on ' + STRONG[strongest.key] + ' — that\\'s your strength.</div>' : '')""", 'su next'),
 ("  btn.textContent = on ? '👥 Hide friends' : '👥 Show friends';", "  btn.textContent = on ? 'Hide friends' : 'Show friends';   // v2152: no emoji", 'su toggle'),
 # Stats top buttons + tools screen
 ('''      <button id="btn-switch-kit" class="bg-btn bg-btn--primary bg-btn--full full" style="margin:0 0 10px;display:flex;align-items:center;justify-content:center;position:relative">
        <span>⛳ Enter a Past Round</span>''',
  '''      <button id="btn-switch-kit" class="bg-btn bg-btn--primary bg-btn--full full" style="margin:0 0 10px;display:flex;align-items:center;justify-content:center;position:relative">
        <span>Enter a Past Round</span>''', 'past round'),
 ('''      <button id="btn-hcp-tools" class="bg-btn bg-btn--full full" style="margin:0 0 16px;display:flex;align-items:center;justify-content:space-between">
        <span>🛠 Handicap tools</span><span style="color:var(--text-muted)">›</span>
      </button>''',
  '''      <button id="btn-hcp-tools" class="bg-btn bg-btn--full full bg-t2x-row bg-lgx-r" style="margin:0 0 16px !important">''' + SVG('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>') +
  '''<span class="bg-lgx-rt"><span>Handicap tools</span><small>Share, recalculate, restore</small></span>''' + CHEV + '''</button>''', 'tools btn'),
 (TOOLS_OLD, '        <!-- v2152 (Tyler 12/02): the tools as tile rows (icon, name, what it does, chevron). Same ids. -->\n        <div id="stats-top-actions" style="margin:0 0 16px">', 'tools grid'),
 ('''          <button class="bg-btn" id="btn-share-hcp" style="white-space:normal;line-height:1.2;min-height:48px" title="Share this player's handicap & recent rounds">📤 Share handicap</button>\n''',
  row('btn-share-hcp', '<path d="M10 14L21 3M21 3l-6.5 18a.55.55 0 0 1-1 0L10 14l-7-3.5a.55.55 0 0 1 0-1L21 3"/>', 'Share handicap', 'Send your index and recent rounds', "Share this player's handicap &amp; recent rounds"), 'share'),
 ('''          <button class="bg-btn" id="btn-recalc-hcp" style="white-space:normal;line-height:1.2;min-height:48px" title="Re-derive each saved round's differential from the course's CURRENT rating/slope (fixes your index after a course's rating was corrected)">♻️ Recalculate handicap</button>\n''',
  row('btn-recalc-hcp', '<path d="M20 11a8 8 0 0 0-14.9-3.9M4 4v4h4M4 13a8 8 0 0 0 14.9 3.9M20 20v-4h-4"/>', 'Recalculate handicap', "Rebuild it from each course's current rating", "Re-derive each saved round's differential from the course's CURRENT rating/slope"), 'recalc'),
 ('''          <button class="bg-btn" id="btn-restore-rounds" style="white-space:normal;line-height:1.2;min-height:48px" title="Recover rounds — and your profile — from your private cloud backup if any went missing">↩️ Restore rounds</button>\n''',
  row('btn-restore-rounds', '<path d="M12 8v4l2 2"/><path d="M3.05 11a9 9 0 1 1 .5 4M3 20v-5h5"/>', 'Restore rounds', 'Recover rounds from your cloud backup', 'Recover rounds and your profile from your private cloud backup if any went missing'), 'restore'),
 ('''          <button class="bg-btn" id="btn-recompute-fw" style="white-space:normal;line-height:1.2;min-height:48px" title="Rebuild your Fairway % under the current rule — only holes you marked hit/miss count. Fixes old rounds where unmarked fairways were wrongly counted as misses.">⛳ Recompute fairways</button>\n''',
  row('btn-recompute-fw', '<path d="M6 21V4"/><path d="M6 4h11l-3 4 3 4H6"/>', 'Recompute fairways', 'Count only holes you marked hit or miss', 'Rebuild your Fairway % under the current rule'), 'fw'),
 ('''          <button class="bg-btn" id="btn-resync-stats" style="white-space:normal;line-height:1.2;min-height:48px" title="Re-read every finished round in your Rounds list and rebuild your stats from it. Use when a round shows in Rounds but is missing from your stats box or Game history.">🔄 Resync my stats</button>\n''',
  row('btn-resync-stats', '<path d="M7 18a4.6 4.4 0 0 1 0-9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"/><path d="M12 13v9M9 19l3 3 3-3"/>', 'Resync my stats', 'Rebuild stats from your finished rounds', 'Re-read every finished round in your Rounds list and rebuild your stats from it'), 'resync'),
 ('<h3 style="margin-top:0;margin-bottom:8px">⚖️ Compare to a friend</h3>', '<h3 style="margin-top:0;margin-bottom:8px">Compare to a friend</h3>', 'compare'),
 ("      else if (delta < 0) trendHtml = _trend2('var(--money-pos)', '▼ Decreasing (' + Math.abs(delta).toFixed(1) + ' better)', '▼ Decreasing');\n      else trendHtml = _trend2('var(--danger)', '▲ Increasing (' + delta.toFixed(1) + ' worse)', '▲ Increasing').replace('<span style=', '<span class=\"bg-dk-red\" style=');   // v1794: orange from the first paint in dark mode",
  "      else if (delta < 0) trendHtml = _trend2('var(--st-gt)', '▼ Decreasing (' + Math.abs(delta).toFixed(1) + ' better)', '▼ Decreasing');   // v2152: the Stats palette (green / coral)\n      else trendHtml = _trend2('var(--st-rt)', '▲ Increasing (' + delta.toFixed(1) + ' worse)', '▲ Increasing');", 'kpi trend'),
]

def patch(path):
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        ms = list(_rx(old).finditer(src))
        assert len(ms) == 1 or (name == 'compare' and len(ms) == 2), (path, name, len(ms))
        for m in reversed(ms): src = src[:m.start()] + new + src[m.end():]
    src = src.replace('<!--BGVER=v2026.11.2151-->', '<!--BGVER=v2026.11.2152-->').replace("const BG_BUILD = 'v2026.11.2151';", "const BG_BUILD = 'v2026.11.2152';")
    open(path, 'w', encoding='utf-8').write(src); print('patched', path)

for p in sys.argv[1:]: patch(p)
