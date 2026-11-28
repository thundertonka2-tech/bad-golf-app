#!/usr/bin/env python3
# v2026.11.2097 -- Tyler, 11/28 midday:
# (1) "on the pop up screen for 11 that says keep or toss. Can you show the players current score there as well?"
#     -> picked sample C: a strip of boxes per player -- this hole, 11's total, kept, round thru N. The 11's total and
#     the kept count follow the Keep/Toss button that is lit, so you see the result before moving on.
# (3) Match play is two players only on the Cross bets screen (he got ten pair matches by accident).
# (2) Cross bets screens: "the order should be the game, the players, then the amount and other details."
import io
OLD_V, NEW_V = 'v2026.11.2096', 'v2026.11.2097'

def patch(path):
    src = io.open(path, encoding='utf-8', newline='').read()
    assert src.count(OLD_V) == 4, (path, 'version', src.count(OLD_V))   # the freeze-log edit repeats the BG_BUILD line's own text, not a 5th copy
    def rep(name, old, new):
        nonlocal src
        c = src.count(old); assert c == 1, (path, name, c)
        src = src.replace(old, new)
    def cut(name, a, b):   # remove [a .. b) and return it
        nonlocal src
        assert src.count(a) == 1 and src.count(b) == 1, (path, name, src.count(a), src.count(b))
        i, j = src.index(a), src.index(b); assert i < j, (path, name)
        seg = src[i:j]; src = src[:i] + src[j:]; return seg

    # ---- (1) 11's sheet ----
    rep('rows-rnd', "out.push({ id: G.key + '|' + s.key, game: G.key,",
        "let rnd = null;   // v2097: the round so far (one player only -- a team side has no single round score)\n"
        "        try { if (!G.team && s.players[0]) { const sc = g.scores[s.players[0].id] || []; let sum = 0, cnt = 0, pr = 0; for (let i = 0; i < sc.length; i++) { const x = Number(sc[i]); if (sc[i] != null && sc[i] !== '' && x > 0) { sum += x; cnt++; pr += Number(parFor(g, s.players[0].id, i)) || 0; } } if (cnt) rnd = { sum: sum, n: cnt, tp: sum - pr }; } } catch (e) { rnd = null; }\n"
        "        out.push({ base: c.total - (r.st === 'keep' ? r.v : 0), keptBase: c.kept - (r.st === 'keep' ? 1 : 0), rnd: rnd, id: G.key + '|' + s.key, game: G.key,")
    a = "      html += '<div class=\"bg-el-sh-row\"><div class=\"bg-el-sh-who\"><strong>'"
    b = "'<div class=\"bg-el-sh-ctl\">' + ctl + '</div></div>';"
    assert src.count(a) == 1 and src.count(b) == 1, (path, 'row', src.count(a), src.count(b))
    i, j = src.index(a), src.index(b) + len(b); assert 0 < j - i < 900, (path, 'row span', j - i)
    new_row = (
        "      // v2097 (sample C): a strip of boxes under each player. Total and kept follow the button that is lit.\n"
        "      const _k = cur === 'k', _tot = (Number(r.base) || 0) + (_k ? r.v : 0), _kept = (Number(r.keptBase) || 0) + (_k ? 1 : 0);\n"
        "      const _st = (cls, big, lbl) => '<div class=\"bg-el-sh-st ' + cls + '\"><b data-noi18n>' + big + '</b><span>' + lbl + '</span></div>';\n"
        "      html += '<div class=\"bg-el-sh-row bg-el-sh-row2\"><div class=\"bg-el-sh-top\"><div class=\"bg-el-sh-who\"><strong>' + escapeHtml(r.name) + '</strong><div class=\"small-text\">' + escapeHtml(r.detail) + '</div></div>'\n"
        "        + '<div class=\"bg-el-sh-ctl\">' + ctl + '</div></div>'\n"
        "        + '<div class=\"bg-el-sh-stats\">' + _st('bg-el-sh-st-hole', '<span class=\"bg-el-sh-val\">' + bgElevensToPar(r.v) + '</span>', 'this hole')\n"
        "        + _st('bg-el-sh-st-tot', bgElevensToPar(_tot), '11’s total') + _st('bg-el-sh-st-kept', _kept + '/' + r.need, 'kept')\n"
        "        + (r.rnd ? _st('bg-el-sh-st-rnd', r.rnd.sum + ' <small>' + bgElevensToPar(r.rnd.tp) + '</small>', '<span>round thru</span> <span data-noi18n>' + r.rnd.n + '</span>') : '') + '</div></div>';")
    src = src[:i] + new_row + src[j:]
    rep('css', "  .bg-el-sh-foot .bg-btn { flex: 1; min-height: 48px; }",
        "  .bg-el-sh-foot .bg-btn { flex: 1; min-height: 48px; }\n"
        "  /* v2097: score strip under each player on the keep-or-toss sheet */\n"
        "  .bg-el-sh-row.bg-el-sh-row2 { display: block; }\n"
        "  .bg-el-sh-top { display: flex; align-items: center; gap: 8px; }\n"
        "  .bg-el-sh-stats { display: flex; gap: 6px; margin-top: 7px; }\n"
        "  .bg-el-sh-st { flex: 1 1 0; min-width: 0; background: rgba(127,140,155,.14); border-radius: 9px; padding: 5px 2px 4px; text-align: center; }\n"
        "  .bg-el-sh-st b { display: block; font-size: 15px; line-height: 1.2; white-space: nowrap; }\n"
        "  .bg-el-sh-st b .bg-el-sh-val { margin-left: 0; }\n"
        "  .bg-el-sh-st b small { font-size: 11px; font-weight: 600; opacity: .7; }\n"
        "  .bg-el-sh-st > span { display: block; font-size: 10.5px; line-height: 1.2; opacity: .72; }\n"
        "  .bg-el-sh-st-tot b { color: var(--accent); }\n"
        "  #bg-el-sheet .modal.bg-el-sh { max-height: 92vh; overflow-y: auto; -webkit-overflow-scrolling: touch; }")

    # ---- (2) Cross bets: game, players, amount, the rest ----
    # event screen
    rep('t2-players-out', "'<div class=\"bg-xb-sec\">Add cross bets</div>' + listHtml +\n", "'<div class=\"bg-xb-sec\">Add cross bets</div>' +\n")
    val = cut('t2-val', "      '<label class=\"help-text\" for=\"t2xb-val\"", "      '</div>' +\n      '<div id=\"t2xb-count\"")
    rep('t2-order', "      '<div id=\"t2xb-mode-wrap\" style=\"display:none\">",
        "      '<div class=\"help-text bg-xb-step-lbl\" style=\"' + lab + '\">Players</div>' + listHtml +   // v2097: game, players, amount, then the rest\n" + val +
        "      '<div id=\"t2xb-mode-wrap\" style=\"display:none\">")
    # in-round screen
    a = "      '<div class=\"bg-xb-grp\">This group</div><div class=\"bg-xb-pls\">' + mine.map("
    b = "      '<label class=\"help-text\" for=\"xb-kind\""
    pls = cut('xb-players', a, b)
    val2 = cut('xb-val', "      '<label class=\"help-text\" for=\"xb-val\"", "      '</div><div id=\"xb-count\"")
    rep('xb-order', "      '<div id=\"xb-net-wrap\">", pls + val2 + "      '<div id=\"xb-net-wrap\">")

    # ---- (3) Tyler 12:16: ticked several players, hit Match play, got ten two-man matches. Match play is a
    # two-player game: with three or more ticked it is not offered, and it never fans out into pairs. ----
    rep('build-match2', "  if (names.length < 2) return 'Pick at least two players';\n  const P = bgXbetPairs(names, () => null);",
        "  if (names.length < 2) return 'Pick at least two players';\n"
        "  if (kind === 'match' && new Set(names.map(n => _t2SKey(n))).size > 2) return 'Match play is for two players — untick someone or pick another game';   // v2097\n"
        "  const P = bgXbetPairs(names, () => null);")
    rep('sync-match-off', "      q('t2xb-mode-wrap').style.display = (k === 'nassau' && nPick >= 3) ? '' : 'none';",
        "      try { const mo = q('t2xb-kind').querySelector('option[value=\"match\"]'); if (mo) { mo.disabled = nPick > 2 && k !== 'match'; mo.textContent = (nPick > 2) ? 'Match play — two players only' : 'Match play — holes up and down'; } } catch (e) {}   // v2097\n"
        "      q('t2xb-mode-wrap').style.display = (k === 'nassau' && nPick >= 3) ? '' : 'none';")
    rep('face-click', "if (!b || sel.value === b.dataset.v) return; sel.value = b.dataset.v;",
        "if (!b || sel.value === b.dataset.v) return; if (b.classList.contains('off')) { try { showToast('Match play is for two players'); } catch (e2) {} return; } sel.value = b.dataset.v;")
    rep('face-sig', "const sig = opts.map(o => o.value + '=' + o.textContent).join('|');", "const sig = opts.map(o => o.value + '=' + o.textContent + (o.disabled ? '!' : '')).join('|');")
    rep('face-off', "return '<button type=\"button\" class=\"bg-btn bg-xb-opt\" data-v=\"' + escapeHtml(o.value) + '\">", "return '<button type=\"button\" class=\"bg-btn bg-xb-opt' + (o.disabled ? ' off' : '') + '\"' + (o.disabled ? ' aria-disabled=\"true\"' : '') + ' data-v=\"' + escapeHtml(o.value) + '\">")
    rep('css-off', "  .bg-el-sh-st-tot b { color: var(--accent); }", "  .bg-el-sh-st-tot b { color: var(--accent); }\n  html .modal.bg-xb .bg-xb-opt.off { opacity: .42; }")

    # ---- (4) Tyler 12:17: "when I click the button to remove this bet it is taking forever" -- the row waited for
    # the server round trip. It now leaves the list at once; if the server says no it comes back with the reason. ----
    rep('rm-optimistic', "      if (!go) return;\n      let ok = false, why = '';\n      try {\n        const r = await supa.rpc('bg_t2_crossbets_remove'",
        "      if (!go) return;\n"
        "      mirror({ [id]: Object.assign({}, b, { off: true, offAt: Date.now() }) }); q('t2xb-list').innerHTML = renderList(); wireRemove(); showToast('Cross bet removed');   // v2097: off the list at once\n"
        "      let ok = false, why = '';\n      try {\n        const r = await supa.rpc('bg_t2_crossbets_remove'")
    rep('rm-restore', "      if (!ok) { showToast(why === 'round_finished'", "      if (!ok) { mirror({ [id]: Object.assign({}, b, { off: false }) }); q('t2xb-list').innerHTML = renderList(); wireRemove(); showToast(why === 'round_finished'")
    rep('rm-tail', "      mirror({ [id]: Object.assign({}, b, { off: true, offAt: Date.now() }) });\n      q('t2xb-list').innerHTML = renderList(); wireRemove(); showToast('Cross bet removed');\n", "")
    rep('rm-msg', "'Could not remove it — try again'); return; }\n      mirror", "'Could not remove it — it is back on the list, try again'); return; }\n      mirror") if False else None

    # ---- (5) Tyler 12:25/12:28: "why are there two scroll bars on the right ... a lot of dead space on the bottom",
    # "we also need a done button at the bottom". The hidden native controls are absolutely placed; with no positioned
    # parent they hung off the modal itself and gave IT a second scroll range. One scroller now: the list.
    rep('css-one-scroll', "  html .modal.bg-xb .bg-xb-opt.off { opacity: .42; }",
        "  html .modal.bg-xb .bg-xb-opt.off { opacity: .42; }\n"
        "  html .modal.bg-xb { overflow: hidden; }\n"
        "  .modal.bg-xb .bg-xb-scroll { position: relative; }")
    rep('done-btn', "id=\"t2xb-close\">Cancel</button>", "id=\"t2xb-close\">Done</button>")
    # ---- (6) freeze log: Tyler saw taps on this screen land 30-60 s late on his desktop. Reproduced in his Chrome as
    # 2-5 s stalls that no app function accounts for. Any frame over 1 s now leaves a line in localStorage
    # ('bg_freeze_log', last 40) naming the script the browser blames, so the next stall can be read back. ----
    rep('freeze-log', "const BG_BUILD = '" + OLD_V + "';",
        "const BG_BUILD = '" + OLD_V + "';\n"
        "try { if (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes && PerformanceObserver.supportedEntryTypes.indexOf('long-animation-frame') >= 0) new PerformanceObserver(function (l) { try { l.getEntries().forEach(function (e) { if (!(e.duration >= 1000)) return; var log = []; try { log = JSON.parse(localStorage.getItem('bg_freeze_log') || '[]'); } catch (x) { log = []; } if (!Array.isArray(log)) log = []; var md = ''; try { var m = document.querySelector('.modal-overlay.show'); md = m ? (m.id || 'modal') : ''; } catch (x) {} log.push({ at: new Date().toISOString(), v: BG_BUILD, ms: Math.round(e.duration), blocked: Math.round(e.blockingDuration || 0), renderAt: Math.round((e.renderStart || e.startTime) - e.startTime), modal: md, s: (e.scripts || []).slice(0, 4).map(function (s) { return [s.invoker, s.sourceFunctionName, s.sourceCharPosition, Math.round(s.duration), Math.round(s.forcedStyleAndLayoutDuration || 0)].join('|'); }) }); localStorage.setItem('bg_freeze_log', JSON.stringify(log.slice(-40))); }); } catch (x) {} }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) {}   // v2097 freeze log")

    # ---- (7) Tyler 12:42: "just have it say GPS with the arrow in front and Scorecard with the arrow in front.
    # Remove the words next hole." (the sheet's two buttons only; the score screen's own keep their wording) ----
    rep('sheet-btns', "id=\"bg-el-sh-gps\">Next hole \\u2192 GPS</button><button type=\"button\" class=\"bg-btn bg-btn--primary\" id=\"bg-el-sh-score\">Next hole \\u2192 Scorecard</button>",
        "id=\"bg-el-sh-gps\" aria-label=\"Next hole, GPS\" data-noi18n>\\u2192 GPS</button><button type=\"button\" class=\"bg-btn bg-btn--primary\" id=\"bg-el-sh-score\" aria-label=\"Next hole, Scorecard\">\\u2192 Scorecard</button>")

    src = src.replace(OLD_V, NEW_V)
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    print('patched', path)

for p in ('golf-app.html', 'www/index.html'):
    patch(p)
