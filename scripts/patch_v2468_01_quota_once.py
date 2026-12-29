#!/usr/bin/env python3
"""v2468 (Tyler 12/29, "yes, I will take your recommendation"): the leaderboard of a multi-day tourney showed each day's Quota twice, as "Quota pools by day" and again in the Tournament summary.
The first is gone; the summary has the same winners, units and standings. A tap on the GPS Quota bubble goes to the day in play there. A one-day tourney is unchanged. Safe to run twice."""
import re
R = [
 ("    try { html += _t2QuotaDaysHtml(_fieldQuota, _rawRounds, t, evPlayers) || _t2FieldQuotaHtml(_fieldQuota) || ''; } catch (e) {}", "    try { if (!((Number(t.num_days) || 1) > 1)) html += _t2FieldQuotaHtml(_fieldQuota) || ''; } catch (e) {}   // v2468: on a multi-day tourney the Tournament summary has it, day by day"),
 ("document.getElementById('ev-team-quota') || document.getElementById('ev-field-quota');", "document.getElementById('ev-team-quota') || document.getElementById('ev-field-quota') || (L => L.find(e => e.querySelector('.bg-pot-top .bg-pot-st')) || L.pop())([...document.querySelectorAll('.modal-overlay.show .bg-pot-tile[data-pool=\"quota\"]')]);"),
 ("  return _bgPotHeadHtml(r, r.live) + '<div class=\"bg-pot-win\">' + A.map(row)", "  return _bgPotHeadHtml(r, r.live).replace('<div class=\"bg-pot-tile\"', '<div class=\"bg-pot-tile\" data-pool=\"' + (/^Quota/.test(String(r.pot)) ? 'quota' : 'stableford') + '\"') + '<div class=\"bg-pot-win\">' + A.map(row)"),
 ("tile.match(/^<div class=\"bg-pot-tile\"><div class=\"bg-pot-top\">", "tile.match(/^<div class=\"bg-pot-tile\"[^>]*><div class=\"bg-pot-top\">"),
 ("a = h.indexOf('<div class=\"bg-pot-tile\">');", "a = h.indexOf('<div class=\"bg-pot-tile\"');"),
 ("<!--BGVER=v2026.11.2467-->", "<!--BGVER=v2026.11.2468-->"), ("const BG_BUILD = 'v2026.11.2467';", "const BG_BUILD = 'v2026.11.2468';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function _t2QuotaDaysHtml(' not in s: print('already applied:', f); continue
    for o, n in R: assert s.count(o) == 1, (f, o[:100], s.count(o)); s = s.replace(o, n)
    a = s.index("/* v2335 (Tyler 12/21: \"is this single day quota pools or the event quota pool?"); b = s.index("function _t2FieldQuotaHtml(", a); assert b - a < 9000; s = s[:a] + s[b:]
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
