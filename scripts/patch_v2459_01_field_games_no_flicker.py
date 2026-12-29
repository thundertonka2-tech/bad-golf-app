#!/usr/bin/env python3
"""v2459: every game tab covers the whole field on a whole-field card, the leaderboard has one row of tabs, and entering a score no longer flickers. See v2459_field_games.js and v2459_no_flicker.js. Safe to run twice."""
import os
D = os.path.dirname(os.path.abspath(__file__)); A = open(os.path.join(D, 'v2459_field_games.js'), encoding='utf-8').read(); B = open(os.path.join(D, 'v2459_no_flicker.js'), encoding='utf-8').read(); C = open(os.path.join(D, 'v2459_tv_roll.js'), encoding='utf-8').read()
RT = "        state.game = _adopt;\n        try { if (_srvInc) _bgGameRowAt[code] = _srvInc; } catch (e) {}   // v1802 (M8)\n        // Cache"
PL = "    state.game = _adopt;\n    try { if (_srvInc) _bgGameRowAt[code] = _srvInc; } catch (e) {}   // v1802 (M8)\n    try { localStorage"
R = [
 ("function bgGcPane(g, X, field) { return (field && bgGcFieldPane(g, X)) || bgGcHtml(g, X); }\n", A),
 # one player only
 ("function bgGcHtml(g, X, o) {\n  const V = _bgGcView(g, X), E = escapeHtml, T = bgT; if (!V.rows.length) return '';", "function bgGcHtml(g, X, o) {\n  const V = _bgGcView(g, X), E = escapeHtml, T = bgT; if (o && o.only) { V.rows = V.rows.filter(r => r.id === o.only); V.teams = null; V.note = ''; } if (!V.rows.length) return '';"),
 ("+ '<div class=\"bg-gc-sum\" data-noi18n>'; { const t = best(V.rows); h += V.rows.map(", "+ '<div class=\"bg-gc-sum\" data-noi18n>'; if (!(o && o.only)) { const t = best(V.rows); h += V.rows.map("),
 # tabs
 ("function bgGcWrap(g, scores, field) {   // field = the event's rounds when the card is the whole field; scores", "function bgGcWrap(g, scores, field, extra) {   // field = the event's rounds when the card is the whole field, extra = more tabs [{ key, label, html }]; scores"),
 ("const L = bgGcList(g); if (!L.length) return scores; const s = bgGcSel(g, L), X", "if (extra) _bgGc.extra[code0] = extra; const L = bgGcTabs(g, field, extra); if (!L.length) return scores; const s = bgGcSel(g, L), X"),
 ("pane = bgGcPane(g, X, !!field); } catch (e) { console.warn('game card', e); } }\n    const tb", "pane = bgGcPane(g, X, field); } catch (e) { console.warn('game card', e); } }\n    const tb"),
 ("_bgGc = { sel: {}, reg: {}, raw: {}, open: {} };", "_bgGc = { sel: {}, reg: {}, raw: {}, open: {}, extra: {} };"),
 ("pane = X ? bgGcHtml(g, X) : ''; if (X && document.querySelector('.bg-gc[data-gc-f]')) paneF = bgGcPane(g, X, true); }", "pane = X ? bgGcHtml(g, X) : ''; const F = [...document.querySelectorAll('.bg-gc[data-gc-f]')].some(w => w.dataset.gcCode === code) && _bgGc.raw[code]; if (F) { const Y = bgGcTabs(g, F, _bgGc.extra[code]).find(x => x.key === key); paneF = Y ? bgGcPane(g, Y, F) : ''; } }"),
 ("document.querySelectorAll('.bg-gc').forEach(w => { if (w.dataset.gcCode !== code) return; w.querySelectorAll('.bg-gc-tab').forEach(b => { const on = b.dataset.gc === (pane ? key : '');", "document.querySelectorAll('.bg-gc').forEach(w => { if (w.dataset.gcCode !== code) return; const pn = w.dataset.gcF ? paneF : pane; w.querySelectorAll('.bg-gc-tab').forEach(b => { const on = b.dataset.gc === (pn ? key : '');"),
 ("a.hidden = !!pane; c.hidden = !pane; c.innerHTML = w.dataset.gcF ? (paneF || pane) : pane; });", "a.hidden = !!pn; c.hidden = !pn; c.innerHTML = pn; });"),
 # the leaderboard: Matches and cross-group Quota join the same row
 (": bgGcWrap(g, bgScStandHtml(g, M), M._field ? raw : null)) || '';   // v2453: the game tabs are the card's own now; v2457: whole field\n    }\n",
  ": bgGcWrap(g, bgScStandHtml(g, M), M._field ? raw : null, M._field ? _ex : null)) || '';   // v2453: the game tabs are the card's own now; v2457: whole field\n    }\n    if (_ew && _ew.firstElementChild) { const one = !!(_ex && _ex.length && M && M._field && /data-gc-f/.test(h)); _ew.firstElementChild.style.display = one ? 'none' : 'flex'; if (one) { _ew.querySelectorAll('.evt-sc-pane').forEach(p => { p.hidden = p.dataset.pane !== 'strokes'; }); _ew.querySelectorAll('.evt-sc-tab').forEach(b => { const on = b.dataset.mode === 'strokes'; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); } }   // v2459\n"),
 ("    const teamOnly = !!(g.games && (g.games.scramble || g.games.ryderCup));\n    let M = null;\n    if (!teamOnly) { M = raw ? bgRbFieldModel",
  "    const teamOnly = !!(g.games && (g.games.scramble || g.games.ryderCup));\n    const _ew = sc.closest('.evt-sc-wrap'), _ex = _ew ? [...sc.closest('.evt-sc-wrap').querySelectorAll('.evt-sc-pane')].filter(p => p.dataset.pane !== 'strokes').map(p => { const n = p.querySelectorAll('.evt-mc').length; return { key: 'x:' + p.dataset.pane, label: TT(p.dataset.pane === 'quota' ? 'Cross quota' : 'Matches') + (n ? ' (' + n + ')' : ''), html: p.innerHTML }; }) : null;   // v2459\n    let M = null;\n    if (!teamOnly) { M = raw ? bgRbFieldModel"),
 (".bg-tqpr .bg-fst-big { margin-left: auto; }", ".bg-tqpr .bg-fst-big { margin-left: auto; } .bg-gc-sum:empty { display: none; } html .score-grid button, html[data-btnsys=\"on\"] .score-grid .bg-btn { transition: none !important; }   /* v2459: the number went blank while the colour faded */"),
 # Tyler 12/29: "remove this button from the tournament leaderboard, it is not needed here" (it stays on Tourney settings)
 ("    // v1905: a playing commissioner lives on this screen during the round - put the late in/out here too.\n    try { if (t2CanManage(t) && (_t2InOutGames(t, 1).length || (t.num_days || 1) > 1)) html += '<div style=\"margin:10px 0 2px\"><button class=\"bg-btn bg-btn--full full evlb-inout\">\\u{1F64B} Who\\u2019s in the side games</button></div>'; } catch (e) {}\n", ""),
 ("    body.querySelectorAll('.evlb-inout').forEach(b => b.onclick = () => openT2SideGamesInOut(t, 0, () => { _evlbClose(true); openEventLeaderboard(t); }));   // v1905\n", ""),
 # Tyler 12/29: "TV Board is a hot mess right now with bad alignments": the two nines were taller than the row
 (" + S + '.bgtv-big .bgtv-card{font-size:.86em}'", " + S + '.bgtv-big .bgtv-card{font-size:.86em}' + S + '.bgtv-big .bgtv-nine{margin-top:0;line-height:1}' + S + '.bgtv-big .bgtv-nine+.bgtv-nine{margin-top:.2em}' + S + '.bgtv-big .bgtv-nine .h small{line-height:1.2}' + S + '.bgtv-big .bgtv-nine .h b{display:flex;margin:0 auto;width:1.55em;height:1.55em}' + S + '.bgtv-big .f{line-height:1.1}'"),
 ("Math.min((H - 4) / n0 / 4.7, W / 47.5, 40) : 0;\n    if (fb > fs * 1.12) {", "Math.min((H - 4) / n0 / 5.1, W / 47.5, 40) : 0;   // v2459: 5.1 = both nines with their hole numbers, and a little air\n    if (fb > fs) {"),
 # the TV board rolls through a big field
 ("    document.body.appendChild(el);\n    _bgTv = { opts: opts,", "    document.body.appendChild(el);\n    try { new MutationObserver(bgPicKeep).observe(el, { childList: true, subtree: true }); } catch (e) {}   // v2459: the 30-second update keeps the pictures\n    _bgTv = { opts: opts,"),
 ("function _bgTvWide(S, M, multi, groups) {", C + "function _bgTvWide(S, M, multi, groups) {"),
 ("  drawMain(S.page || 0);\n", "  let rolls = false; try { rolls = _bgTvRoll(S, main, parts.filter(P => P.rows.length), multi, tight, H, W); } catch (e) { console.warn('tv roll', e); } if (rolls) pages.length = 0; else drawMain(S.page || 0);   // v2459\n"),
 (" + S + '.bgtv-big .f{line-height:1.1}'", " + S + '.bgtv-big .f{line-height:1.1}' + S + '.bgtv-main:has(.bgtv-win){display:flex;flex-direction:column}' + S + '.bgtv-pin{flex:0 0 auto;border-bottom:2px solid #2a4a70}' + S + '.bgtv-win{flex:1 1 0;min-height:0;overflow:hidden}' + S + '.bgtv-roll{will-change:transform}' + S + '.bgtv-fl .c,' + S + '.bgtv-fl .c small{visibility:hidden}' + S + '.bgtv-fl .nm{color:#f2b600;font-size:1em}'"),
 # flicker
 ("function bgWhenNotTouching(fn, key) {", B + "function bgWhenNotTouching(fn, key) {"),
 (RT, "        const _was = bgRoundSig(state.game);   // v2459\n" + RT), (PL, "    const _was = bgRoundSig(state.game);   // v2459\n" + PL),
 ("        bgWhenNotTouching(function () { if (onScore) renderScoreEntry(); else if (onBoard) renderBoard(); }, 'rt-paint');\n", "        if (_was && _was === bgRoundSig(state.game)) return;   // v2459: my own save coming back, nothing on the round changed\n        bgWhenNotTouching(function () { if (onScore) renderScoreEntry(); else if (onBoard) renderBoard(); }, 'rt-paint');\n"),
 ("    bgWhenNotTouching(function () {   // v1603\n      if (onScore", "    if (_was && _was === bgRoundSig(state.game)) return;   // v2459\n    bgWhenNotTouching(function () {   // v1603\n      if (onScore"),
 ("<!--BGVER=v2026.11.2458-->", "<!--BGVER=v2026.11.2459-->"), ("const BG_BUILD = 'v2026.11.2458';", "const BG_BUILD = 'v2026.11.2459';")]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8').read()
    if 'function bgGcTabs(' in s: print('already applied:', f); continue
    for x in R:
        if not x: continue
        o, n = x; assert s.count(o) == 1, (f, o[:110], s.count(o)); s = s.replace(o, n)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
