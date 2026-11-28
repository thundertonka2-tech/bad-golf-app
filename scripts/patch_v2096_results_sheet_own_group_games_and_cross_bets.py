#!/usr/bin/env python3
# v2026.11.2096 -- Tyler, 11/28 11:47am, the round's results sheet after Kerbo Saturday (screenshot):
# "Why doesn't this list the group games we had with Larry, me, Steve and Gregory? Also can we show the cross bets
# here as well so they can see what they lost or won. I see Nassau from Kevin's group but nothing for my group and
# nothing for the cross bets listed here."
# The event half of the sheet listed the event's prize pools and "Other groups' games" -- the card's OWN group was
# left out on purpose ("already listed at the top of the sheet") and cross bets had no who-won-what row at all.
# Now, in this order: Tournament Summary, Cross bets, this group's games, other groups' games -- all in the same
# one-row-per-game table.
import sys, io
OLD_V, NEW_V = 'v2026.11.2095', 'v2026.11.2096'
FN = r'''// v2096 (Tyler, 11/28: "can we show the cross bets here as well so they can see what they lost or won"): one row per
// cross bet for the who-won-what table, off the SAME payout object that feeds the totals (so it cannot disagree).
function bgPotRowsForCross(pay) {
  const out = [];
  try {
    const cg = ((pay && pay.byGame) || []).find(x => x && x.key === 'Cross-group games');
    if (!cg || !Array.isArray(cg.items)) return out;
    const full = {};
    try {
      const c = pay.cross || {};
      (c.matches || []).concat(c.nassaus || []).forEach(m => { if (!m) return; if (m.aKey) full[m.aKey] = m.aName || m.aFirst; if (m.bKey) full[m.bKey] = m.bName || m.bFirst; });
      (c.nassauGroups || []).forEach(gr => (gr && gr.players || []).forEach(p => { if (p && p.key) full[p.key] = p.name || p.first; }));
    } catch (e) {}
    const num = v => { const a = Math.abs(v); const s = (Math.round(a * 100) / 100).toString(); return (v > 0.005 ? '+' : (v < -0.005 ? '−' : '')) + s; };
    cg.items.forEach(it => {
      if (!it || !Array.isArray(it.people) || !it.people.length) return;
      const m = it.money || {}, marks = it.marks || {}, notes = it.notes || {};
      const ppl = it.people.map(p => ({ key: p.key, first: p.first || p.key, name: full[p.key] || p.first || p.key, amt: Number(m[p.key]) || 0, mark: marks[p.key] || '', note: notes[p.key] || '' }));
      const top = Math.max.apply(null, ppl.map(p => p.amt));
      let winners = (top > 0.005) ? ppl.filter(p => Math.abs(p.amt - top) < 0.005) : ppl.filter(p => p.mark === 'W');
      const anyResult = ppl.some(p => p.mark || p.note);
      const square = !winners.length && anyResult && ppl.every(p => Math.abs(p.amt) < 0.005);
      out.push({
        pot: String(it.label || it.kind || 'Cross bet'),
        winner: winners.length ? winners.map(p => p.name).join(' & ') : (square ? 'All square' : ''),
        wins: top > 0.005 ? top : 0,
        note: (top <= 0.005 && winners.length) ? 'no units on this one' : '',
        detail: ppl.map(p => p.first + ' ' + num(p.amt) + (p.note ? ' (' + p.note + ')' : '')).join(' · ')
      });
    });
  } catch (e) {}
  return out;
}
'''
def patch(path):
    src = io.open(path, encoding='utf-8').read()
    if NEW_V in src: print(path, 'already patched'); return
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))
    n = [0]
    def rep(name, old, new, cnt=1):
        nonlocal src
        c = src.count(old); assert c == cnt, (path, name, c)
        src = src.replace(old, new); n[0] += c
    rep('fn', "function bgPotRowsForEvent(t, raw) {\n", FN + "function bgPotRowsForEvent(t, raw) {\n")
    rep('decl', "  let _evLines = [], _evProv = '', _evPotHtml = '', _otherPotHtml = '', _evStdHtml = '';   // v1113",
        "  let _evLines = [], _evProv = '', _evPotHtml = '', _otherPotHtml = '', _evStdHtml = '';   // v1113\n  let _ownPotHtml = '', _xbPotHtml = '';   // v2096: this group's own games and the cross bets, in the same table")
    rep('build', "      try { _evPotHtml = _bgPotTableHtml(bgPotRowsForEvent(t, _raw), 'Tournament Summary') || ''; } catch (e) {}\n",
        "      try { _evPotHtml = _bgPotTableHtml(bgPotRowsForEvent(t, _raw), 'Tournament Summary') || ''; } catch (e) {}\n"
        "      /* v2096 (Tyler, 11/28: \"Why doesn't this list the group games we had with Larry, me, Steve and Gregory? ... nothing\n"
        "         for the cross bets listed here\"). v1110 left this card's own group out of the list below as \"already at the top of\n"
        "         the sheet\" -- it is not there in this form, so its 11's and greenies had no who-won-what row, and cross bets\n"
        "         never had one. Both now sit beside the event's pools, built from the same engines as the totals. */\n"
        "      try { _xbPotHtml = _bgPotTableHtml(bgPotRowsForCross(_pay), 'Cross bets \\u2014 who won what (already in the total)') || ''; } catch (e) {}\n"
        "      try {\n"
        "        const _ownRows = (bgPotRowsForRound(g) || []).map(pr => { if (pr && pr.pot) pr.pot = String(pr.pot).replace(/\\s*\\(your group\\)\\s*$/i, ''); return pr; });\n"
        "        const _gn = (g.t2 && g.t2.group) || null;\n"
        "        _ownPotHtml = _bgPotTableHtml(_ownRows, (_gn ? ('Group ' + _gn + '\\u2019s games') : 'This group\\u2019s games') + ' \\u2014 who won what (already in the total)') || '';\n"
        "      } catch (e) {}\n")
    rep('render', "    if (_evPotHtml) evHtml += '<div style=\"margin-bottom:10px\">' + _evPotHtml + '</div>';\n    if (_otherPotHtml) evHtml += '<div style=\"margin-bottom:10px\">' + _otherPotHtml + '</div>';\n",
        "    if (_evPotHtml) evHtml += '<div style=\"margin-bottom:10px\">' + _evPotHtml + '</div>';\n"
        "    if (_xbPotHtml) evHtml += '<div id=\"rb-pot-cross\" style=\"margin-bottom:10px\">' + _xbPotHtml + '</div>';   // v2096\n"
        "    if (_ownPotHtml) evHtml += '<div id=\"rb-pot-own\" style=\"margin-bottom:10px\">' + _ownPotHtml + '</div>';   // v2096\n"
        "    if (_otherPotHtml) evHtml += '<div id=\"rb-pot-others\" style=\"margin-bottom:10px\">' + _otherPotHtml + '</div>';\n")
    rep('others label', "              pr.pot = pr.pot + ' — Group ' + ((_rg.t2 && _rg.t2.group) || '?');\n",
        "              pr.pot = String(pr.pot).replace(/\\s*\\(your group\\)\\s*$/i, '') + ' — Group ' + ((_rg.t2 && _rg.t2.group) || '?');   // v2096: it read \"(your group) — Group 1\" on another group's card\n")
    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print(path, 'patched', n[0], 'edits')
for f in (sys.argv[1:] or ['golf-app.html', 'www/index.html']): patch(f)
