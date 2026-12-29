#!/usr/bin/env python3
"""v2473, part 3. Tyler 12/29: "add the overall player record for the tourney on the player tile too", "Player records - this should be player bubbles and tiles not the old look and feel", "make this tiles with borders or buttons". In a two-team tourney every leaderboard tile (tourney page and in-app) says Record W-L-H and points; Player records is a tile per player (tap for his scorecards); Every match and Player records open from bordered tiles. Run after v2473b. Safe to run twice."""
OLD_REC = "    h += '<details class=\"evp-cup-more\"><summary>Player records</summary><div class=\"evp-card\"><div class=\"evp-prow evp-prh\"><span>Player</span><span>W-L-H</span><span>Pts</span></div>'\n      + M.records.map(r => '<div class=\"evp-prow\"><span class=\"' + (r.team === 'A' ? 'evp-ta' : 'evp-tb') + '\" data-noi18n>' + esc(r.name) + '</span><span>' + r.w + '-' + r.l + '-' + r.h + '</span><span>' + _bgEvpPts(r.pts) + '</span></div>').join('') + '</div></details>';\n"
NEW_REC = "    h += '<details class=\"evp-cup-more\">' + _bgEvpMoreSum('ryderCup', 'Player records', M.records.length) + bgEvpRecTilesHtml(M.records, k => k === 'A' ? A : B) + '</details>';\n"
JS = r"""// v2473: a player's record in a two-team tourney, by name: "4-1-1 · 4½ pts" (won, lost, halved)
function bgRecMap(M) { const o = {}; try { ((M && M.records) || []).forEach(r => { o[normalizeNameSegment(String(r.name || ''))] = r; }); } catch (e) {} return o; }
function bgRecLine(R, name) { try { const r = R && R[normalizeNameSegment(String(name || ''))]; return r ? '<div class="small-text bg-rec"><span>' + escapeHtml(bgT('Record')) + '</span> <b data-noi18n aria-label="' + escapeHtml(r.w + ' ' + bgT('won') + ', ' + r.l + ' ' + bgT('lost') + ', ' + r.h + ' ' + bgT('halved')) + '">' + r.w + '-' + r.l + '-' + r.h + '</b> \u00b7 <b data-noi18n>' + _bgEvpPts(r.pts) + '</b> <span>' + escapeHtml(bgT('pts')) + '</span></div>' : ''; } catch (e) { return ''; } }
function _bgEvpMoreSum(k, label, n) { let ic = ''; try { ic = bgGameIconImg(k, 28); } catch (e) {} return '<summary><span class="evp-ms-i" aria-hidden="true">' + ic + '</span><span class="evp-ms-t">' + label + '</span><span class="evp-ms-n" data-noi18n>' + n + '</span><span class="evp-ms-c" aria-hidden="true">\u203a</span></summary>'; }
function bgEvpRecTilesHtml(L, teamNm) {
  return '<div class="bg-fst-list evp-lbt evp-rec">' + L.map((r, i) => {
    const same = z => z.pts === r.pts, pos = L.findIndex(same) + 1, tie = L.filter(same).length > 1; let av = ''; try { av = bgAvCircleHtml({ name: r.name || '' }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) {}
    return '<div class="bg-fs-row bg-fst-row" role="button" tabindex="0" data-pn="' + escapeHtml(r.name) + '" aria-label="' + escapeHtml(r.name) + ' scorecards"><span class="bg-et-pos">' + (tie ? 'T' : '') + pos + '</span>' + av + '<div class="bg-fs-main"><strong data-noi18n>' + escapeHtml(r.name) + '</strong>'
      + '<div class="small-text"><b data-noi18n class="' + (r.team === 'A' ? 'evp-ta' : 'evp-tb') + '">' + escapeHtml(teamNm(r.team)) + '</b></div><div class="small-text">' + r.w + '\u00a0<span>won</span> \u00b7 ' + r.l + '\u00a0<span>lost</span> \u00b7 ' + r.h + '\u00a0<span>halved</span></div></div>'
      + '<span class="bg-fst-big"><span class="bg-fs-amt">' + _bgEvpPts(r.pts) + '</span><small>Pts</small></span></div>'; }).join('') + '</div>';
}
"""
R = [
 (OLD_REC, NEW_REC),
 ("function bgEvpCupHtml(D) {\n", JS + "function bgEvpCupHtml(D) {\n"),
 ("'<details class=\"evp-cup-more evp-cup-tiles\"><summary>Every match</summary>'", "'<details class=\"evp-cup-more evp-cup-tiles\">' + _bgEvpMoreSum('match', 'Every match', M.matches.length)"),
 ("function bgEvpLbTilesHtml(rows, multi) {", "function bgEvpLbTilesHtml(rows, multi, rec) {"),
 ("<div class=\"small-text\">' + bits.join(' \\u00b7 ') + '</div></div>'\n        + '<span class=\"bg-fst-big\"><span class=\"bg-fs-amt' + (r.toPar", "<div class=\"small-text\">' + bits.join(' \\u00b7 ') + '</div>' + bgRecLine(rec, r.name) + '</div>'\n        + '<span class=\"bg-fst-big\"><span class=\"bg-fs-amt' + (r.toPar"),
 ("    fl.forEach(f => {\n      const rows = _bgTvSort(", "    const _rec = bgRecMap(bgEvpCupModel(D));   // v2473\n    fl.forEach(f => {\n      const rows = _bgTvSort("),
 ("bgEvpLbTilesHtml(rows, multi); if (_th)", "bgEvpLbTilesHtml(rows, multi, _rec); if (_th)"),
 ("function _t2FieldStandingsHtml(list, evPlayers, tEv) {", "function _t2FieldStandingsHtml(list, evPlayers, tEv, rec) {"),
 ("escapeHtml(sub.replace(/^ \\u00b7 /, '')) + '</div></div>'\n", "escapeHtml(sub.replace(/^ \\u00b7 /, '')) + '</div>' + bgRecLine(rec, r.name || r.first) + '</div>'\n"),
 ("const _fsH = _t2FieldStandingsHtml(list, evPlayers, t) || '';", "let _rc = null; try { if (t.settings && t.settings.type === 'team') _rc = bgRecMap(bgEvpCupModel({ settings: t.settings, players: evPlayers, rounds: (_rawRounds || []).map(x => (x && x.data) || x) })); } catch (e) {}   // v2473\n      const _fsH = _t2FieldStandingsHtml(list, evPlayers, t, _rc) || '';"),
 ("  #bgevp .evp-cup-more summary{cursor:pointer;font-weight:700;min-height:36px;display:flex;align-items:center}\n",
  "  #bgevp .evp-cup-more>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 14px;border:1px solid var(--bg-border);border-radius:14px;background:var(--bg-surface);color:var(--bg-text);font-size:16px;font-weight:800;-webkit-tap-highlight-color:transparent}\n  #bgevp .evp-cup-more>summary::-webkit-details-marker{display:none}\n  #bgevp .evp-cup-more[open]>summary{border-color:var(--bg-brand);margin-bottom:8px}\n  .evp-ms-i{display:inline-flex;flex:0 0 28px}.evp-ms-t{flex:1 1 auto;min-width:0}.evp-ms-n{font-size:14px;font-weight:700;color:var(--bg-text-muted)}.evp-ms-c{font-size:24px;line-height:1;color:var(--bg-text-muted);transition:transform .15s}.evp-cup-more[open]>summary .evp-ms-c{transform:rotate(90deg)}\n  .bg-fs-row .bg-fs-main .bg-rec b{color:var(--bg-text);font-weight:800}\n"),
 ("  #bgevp .evp-prow{display:grid;grid-template-columns:minmax(0,1fr) 64px 44px;gap:8px;padding:6px 0;border-bottom:1px solid var(--border,#22384f);font-size:13px}\n  #bgevp .evp-prow span:not(:first-child){text-align:right}\n  #bgevp .evp-prow span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}\n  #bgevp .evp-prh{font-size:11.5px;font-weight:800;color:var(--text-muted)}\n", ""),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgEvpRecTilesHtml' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:100], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
