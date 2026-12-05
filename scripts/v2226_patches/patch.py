import sys
E=[
("""function bgRoundDetailsHtml(t) {
  t = t || {};""",
"""/* v2226 (Tyler 12/4, option A): each player's tee and the handicap he plays off, one small line under
   the name - "(dot) White - 8". The handicap is the course handicap for that tee (the same computeCourseHcp
   round start uses), with the round's allowance % if it has one. No tee -> just "HCP 8". Plays gross -> "Gross". */
function _bgRdTeeHcp(t, name) {
  try {
    const sc = (t && t.savedConfig) || {};
    const nk = normalizeNameSegment(String(name || ''));
    const nmOf = p => normalizeNameSegment(String((p && (p.name || ((p.firstName || p.first || '') + ' ' + (p.lastName || p.last || '')))) || '').trim());
    const sp = (Array.isArray(sc.players) ? sc.players : []).find(p => p && typeof p === 'object' && nmOf(p) === nk) || null;
    const pl = (Array.isArray(t.playersList) ? t.playersList : []).find(p => p && nmOf(p) === nk) || null;
    const tee = String((sp && (sp.teeLabel || sp.tee)) || (pl && (pl.tee || pl.teeLabel)) || '').trim();
    if ((sp && sp.playsGross === true) || (pl && pl.playsGross === true)) return { tee: tee, hcp: 'Gross' };
    let raw = (sp && sp.hcp != null && sp.hcp !== '') ? sp.hcp : ((pl && pl.hcp != null && pl.hcp !== '') ? pl.hcp : null);
    if (raw == null) return tee ? { tee: tee, hcp: '' } : null;
    const idx = (typeof parseHcpInput === 'function') ? parseHcpInput(String(raw)) : Number(raw);
    if (idx == null || isNaN(idx)) return tee ? { tee: tee, hcp: '' } : null;
    let ch = null;
    try {
      const tees = Array.isArray(sc.tees) ? sc.tees : [];
      const teeObj = tee ? (tees.find(x => x && x.label === tee) || null) : null;
      const pars = Array.isArray(sc.pars) ? sc.pars : [];
      let parTot = pars.reduce((a, b) => a + (Number(b) || 0), 0) || null;
      if (teeObj && Array.isArray(teeObj.pars) && teeObj.pars.length === pars.length) parTot = teeObj.pars.reduce((a, b) => a + (Number(b) || 0), 0);
      if (teeObj && parTot) ch = computeCourseHcp(idx, teeObj, parTot, bgSetupGender(name));
    } catch (e) { ch = null; }
    if (ch == null || isNaN(ch)) ch = bgHcpRound(idx);
    try { const pct = sc.hcpRules && sc.hcpRules.pct; if (pct != null && pct !== '' && Number(pct) !== 100) ch = bgHcpPct(ch, pct); } catch (e) {}
    return { tee: tee, hcp: ch < 0 ? '+' + Math.abs(ch) : String(ch) };
  } catch (e) { return null; }
}
function bgRoundDetailsHtml(t) {
  t = t || {};"""),
("""    return '<span class="bg-rd-p">' + av + '<span class="bg-rd-pn">' + escapeHtml(sh) + '</span></span>';""",
"""    let th = '';
    try {
      const x = _bgRdTeeHcp(t, n);
      if (x && (x.tee || x.hcp)) {
        const dot = x.tee ? '<span class="bg-rd-tdot" style="background:' + bgTeeColor(x.tee) + '"></span>' : '';
        const txt = x.tee ? (x.tee + (x.hcp ? ' \\u00B7 ' + x.hcp : '')) : ('HCP ' + x.hcp);
        th = '<span class="bg-rd-pth">' + dot + escapeHtml(txt) + '</span>';
      }
    } catch (e) { th = ''; }
    return '<span class="bg-rd-p">' + av + '<span class="bg-rd-pn">' + escapeHtml(sh) + '</span>' + th + '</span>';"""),
("""  .bg-rd-pn{ font-size:12.5px; text-align:center; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:62px; }""",
"""  .bg-rd-pn{ font-size:12.5px; text-align:center; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:62px; }
  .bg-rd-pth{ display:flex; align-items:center; justify-content:center; gap:4px; font-size:11px; line-height:1.2; color:var(--text-muted); white-space:nowrap; max-width:86px; overflow:hidden; text-overflow:ellipsis; }
  .bg-rd-tdot{ flex:none; width:8px; height:8px; border-radius:50%; box-shadow:0 0 0 1px rgba(127,127,127,.45); }"""),
("BGVER=v2026.11.2225","BGVER=v2026.11.2226"),
("BG_BUILD = 'v2026.11.2225'","BG_BUILD = 'v2026.11.2226'"),
]
for f in sys.argv[1:]:
    s=open(f).read()
    for a,b in E:
        c=s.count(a); assert c==1,(f,a[:60],c); s=s.replace(a,b)
    open(f,'w').write(s)
print('ok')
# second pass (applied separately): .bg-rd-ppl gap 10px, .bg-rd-p width 72px, name / tee-line max-width 72px
# third pass (applied separately): long tee names shortened (Blue/White -> B/W), tee line display:block + inline dot
