#!/usr/bin/env python3
"""v2133 part 1 (Tyler, 12/1: "we need to make this [Scheduled Rounds] a tile as well and we need to make
these same updates to the tournament leaderboard and the Game History screen").

  * Scheduled Rounds (Rounds tab): the scheduled-round / tee-time rows (renderTourneyCard 'row') and the
    upcoming tournament-day rows (_bgSchedT2RowEl) become round tiles: date block, home / away icon,
    name, SCHEDULED chip (+ course / group / "tap to answer"), player circles + names, the tee time as the
    big number ("7:00" over "AM"). Tournament days are green with the TOURNEY tag. Taps unchanged.
  * Game History: each round is a round tile -- date block, course, gross on the detail line, the round's
    units big on the right in green / red ("Units"), "Pending" for an event still in play; tournament
    green / league red. Tap still opens the round. Lifetime total line on the 20px scale.
  * bgRoundTileHtml: optional bigCls ('pos' / 'neg' / 'sm') on the big number.

Run:  python3 scripts/patch_v2133_sched_history_tiles.py golf-app.html www/index.html
"""
import sys

CSS = r"""
  /* v2133: big-number colours / size on the round tile; Game History footer */
  .bg-rt-gn.pos{color:var(--money-pos, #15803d)}
  .bg-rt-gn.neg{color:var(--danger, #b91c1c)}
  .bg-rt-gn.sm{font-size:24px}
  .bg-bh-tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;padding-top:10px;border-top:2px solid var(--bg-border);flex:0 0 auto}
  .bg-bh-tot > span:first-child{font-size:15px;font-weight:700}
  .bg-bh-tot > span + span{font-size:24px;font-weight:800}"""

def tee_split():
    return ("(function (tm) { try { const f = (typeof fmtClock12 === 'function') ? fmtClock12(tm) : String(tm || ''); const m = String(f).match(/^(\\d{1,2}:\\d{2})\\s*([AP]M)$/i); "
            "return m ? { big: m[1], lbl: m[2].toUpperCase() } : (f ? { big: f, lbl: 'Tee time' } : null); } catch (e) { return null; } })")

SCHED_OLD = "(_who ? ' \\u00B7 ' + escapeHtml(_who) : '') + (_teeRole === 'pending' ? ' \\u00B7 tap to answer' : '') + '</div>';\n    } catch (e) {}"
SCHED_NEW = ("(_who ? ' \\u00B7 ' + escapeHtml(_who) : '') + (_teeRole === 'pending' ? ' \\u00B7 tap to answer' : '') + '</div>';\n"
  "      /* v2133 (Tyler, 12/1): the scheduled round as a round tile -- tee time big on the right. */\n"
  "      try {\n"
  "        const _tt = " + tee_split() + "(t.time);\n"
  "        const _ppl = String(_who || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));\n"
  "        const _sub = _chip + (!t.date ? ' ' + _when : '') + (_teeRole === 'pending' ? ' \\u00B7 tap to answer' : '');\n"
  "        _bgRtAdopt(card, bgRoundTileHtml({ when: t.date || null, course: t.name || t.course || 'Tee time', courseId: _cidR, type: (String(t.type || '') === 'league' ? 'l' : ''),\n"
  "          others: _ppl, subHtml: _sub, gross: _tt ? _tt.big : null, bigLabel: _tt ? _tt.lbl : '', bigCls: 'sm', cls: 'tourney-row', noRole: true }));\n"
  "        card.setAttribute('role', 'button'); card.tabIndex = 0;\n"
  "      } catch (eT) { console.warn('sched tile', eT); }\n"
  "    } catch (e) {}")

T2_OLD = "escapeHtml(dl + (r.tee ? ' \\u00B7 ' + r.tee : '')) + (r.course ? ' \\u00B7 ' + escapeHtml(r.course) : '') + ' \\u00B7 ' + escapeHtml(tail) + '</div>';"
T2_NEW = (T2_OLD + "\n"
  "  /* v2133: an upcoming tournament day as a green round tile, my tee time big on the right. */\n"
  "  try {\n"
  "    const _tt = " + tee_split() + "(r.tee);\n"
  "    const _ppl = String(who || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));\n"
  "    const _sub = bgStatusChip('scheduled') + escapeHtml((r.course ? r.course + ' \\u00B7 ' : '') + (r.grp ? 'Group ' + r.grp : (r.nGroups ? (r.nGroups + ' group' + (r.nGroups === 1 ? '' : 's') + ' \\u00B7 ' + r.nPlayers + ' players') : 'groups not set yet')));\n"
  "    _bgRtAdopt(card, bgRoundTileHtml({ when: r.date, course: r.name + (r.day ? ' \\u00B7 Day ' + r.day : ''), courseId: r.courseId || '', type: 't',\n"
  "      others: _ppl, subHtml: _sub, gross: _tt ? _tt.big : null, bigLabel: _tt ? _tt.lbl : '', bigCls: 'sm', cls: 'tourney-row', noRole: true }));\n"
  "    card.setAttribute('role', 'button'); card.tabIndex = 0;\n"
  "    card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } };\n"
  "  } catch (eT) { console.warn('sched t2 tile', eT); }")

BH_ROWS = r"""  /* v2133 (Tyler, 12/1): Game History rounds as round tiles -- the round's units big on the right. */
  const rows = data.rounds.map((r, _ri) => {
    const _tap = bgPastRoundHasSheet(r.gameCode);
    let _ty = '';
    try { _ty = (r.t2Id && !(typeof bgIsDeadEvent === 'function' && bgIsDeadEvent(r.t2Id))) ? 't' : (r.lgSid ? 'l' : ''); } catch (e) {}
    const _w = r.pending ? null : bgHistoryRowWhole(r, data.name);
    return bgRoundTileHtml({ when: r.date, course: r.course || 'Round', courseId: r.courseId || '', type: _ty,
      subHtml: (r.gross != null ? 'Gross ' + escapeHtml(String(r.gross)) : '') + (r.pending ? (r.gross != null ? ' · ' : '') + 'Waiting for the other groups' : ''),
      gross: r.pending ? 'Pending' : fmtRow(r), bigLabel: r.pending ? '' : 'Units', bigCls: r.pending ? 'sm' : (_w > 0 ? 'pos' : (_w < 0 ? 'neg' : '')),
      tapCls: _tap ? 'bh-row' : '', tapAttrs: _tap ? ' data-i="' + _ri + '"' : '', noRole: !_tap });
  }).join('');
  const _bhRowsOld = data.rounds.map((r, _ri) => {
    const col = r.money >= 0"""

def patch(path):
    src = open(path, encoding='utf-8').read()
    edits = [
        ('.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }', '.rounds-grp:first-child .rounds-grp-title{ margin-top:2px; }' + CSS, 'css'),
        ("'<span class=\"bg-rt-gr\"><span class=\"bg-rt-gn\">' + escapeHtml(String(o.gross))",
         "'<span class=\"bg-rt-gr\"><span class=\"bg-rt-gn' + (o.bigCls ? ' ' + o.bigCls : '') + '\">' + escapeHtml(String(o.gross))", 'bigCls'),
        (SCHED_OLD, SCHED_NEW, 'sched row'),
        (T2_OLD, T2_NEW, 't2 row'),
        ("  const rows = data.rounds.map((r, _ri) => {\n    const col = r.money >= 0", BH_ROWS, 'history rows'),
        ("    '<div style=\"display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:2px solid var(--border);font-weight:800;flex:0 0 auto\">' +\n    '<span>Lifetime total</span><span style=\"color:' + totCol + '\">' + fmtMoney(data.total) + '</span></div>' +",
         "    '<div class=\"bg-bh-tot\"><span>Lifetime total</span><span style=\"color:' + totCol + '\">' + fmtMoney(data.total) + '</span></div>' +   /* v2133 */", 'history total'),
    ]
    for old, new, name in edits:
        n = src.count(old)
        assert n == 1, (path, name, n)
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

for p in sys.argv[1:]:
    patch(p)
