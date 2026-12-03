import sys, os
def apply(edits, name):
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    for rel in ('golf-app.html', 'www/index.html'):
        p = os.path.join(root, rel)
        src = open(p, encoding='utf-8').read()
        for old, new in edits:
            assert src.count(old) == 1, '%s: %s expected exactly 1 match, got %d for: %s' % (name, rel, src.count(old), old[:140])
            src = src.replace(old, new)
        open(p, 'w', encoding='utf-8').write(src)
    print('OK ' + name)
# v2182 Tyler decision Q10: Tournament Summary pool tiles -- the big number is the GROSS the winner collected (the pot,
# or his share of it) with "+N net" under it; Skins' big number is the top winner's total skins won (was the value of
# ONE skin). Rows carry the new figures as r.gross / r.net; r.wins (what the TV board and the image read) is unchanged.
apply([
("            d.skinValue || 0, live(d)));\n",
 "            d.skinValue || 0, live(d)));\n"
 "          // v2182 Tyler decision Q10: big number = the top winner's total skins won (gross), \"+N net\" under it\n"
 "          try { const _q10 = (d.rows || []).slice().sort((a, b) => (Number(b.payout) || 0) - (Number(a.payout) || 0))[0]; if (_q10 && (Number(_q10.payout) || 0) > 0.005) { const _r = out[out.length - 1]; _r.gross = Number(_q10.payout) || 0; _r.net = Number(_q10.net) || 0; } } catch (e) {}\n"),
("d.complete === false ? 0 : (d.pot || 0), _n));   // v1160 / v1321\n",
 "d.complete === false ? 0 : (d.pot || 0), _n));   // v1160 / v1321\n"
 "          try { if (d.complete !== false && (d.pot || 0) > 0.005) { const _r = out[out.length - 1]; const _w = (d.rows || []).reduce((m, x) => Math.max(m, Number(x.net) || 0), -Infinity); _r.gross = d.pot; if (isFinite(_w)) _r.net = _w; } } catch (e) {}   // v2182 Tyler decision Q10: gross, net under it\n"),
("h.dist || '', h.pot || 0, live(d))); return; }   // v1160",
 "h.dist || '', h.pot || 0, live(d))); try { if ((h.pot || 0) > 0.005 && (Number(h.value) || 0) > 0) { const _r = out[out.length - 1]; _r.gross = h.pot; _r.net = h.pot - Number(h.value); } } catch (e) {} /* v2182 Tyler decision Q10 */ return; }   // v1160"),
("(pr.winners.length > 1 ? ('tie, split ' + pr.winners.length + ' ways') : '')));",
 "(pr.winners.length > 1 ? ('tie, split ' + pr.winners.length + ' ways') : '')));\n"
 "        try { const _gq = pr.pot / Math.max(1, pr.winners.length); if (_gq > 0.005 && d.complete !== false) { const _r = out[out.length - 1]; _r.gross = _gq; _r.net = _gq - (Number(pr.value) || 0); } } catch (e) {}   // v2182 Tyler decision Q10"),
("p.paying ? each : 0, p.paying ? (p.cardoff ? bgCardOffNote(p.cardoff) : '') : 'not settled yet'));",
 "p.paying ? each : 0, p.paying ? (p.cardoff ? bgCardOffNote(p.cardoff) : '') : 'not settled yet'));\n"
 "          try { if (p.paying && each > 0.005) { const _r = out[out.length - 1]; _r.gross = each; _r.net = each - (Number(p.value) || 0); } } catch (e) {}   // v2182 Tyler decision Q10"),
("            d.complete === false ? ('leading — ' + (d.finished || 0) + ' of ' + (d.rounds || 0) + ' groups finished') : ''));\n",
 "            d.complete === false ? ('leading — ' + (d.finished || 0) + ' of ' + (d.rounds || 0) + ' groups finished') : ''));\n"
 "          // v2182 Tyler decision Q10: the winner's gross (1st place share) big, his net under it\n"
 "          try { if (d.complete !== false && best > 0.005) { const _r = out[out.length - 1]; const _p1 = Array.isArray(d.places) ? d.places[0] : null; _r.gross = (_p1 && Number(_p1.each) > 0) ? Number(_p1.each) : best + (Number(d.buyin) || 0); _r.net = best; } } catch (e) {}\n"),
("          + '<span class=\"money bg-pot-amt ' + (r.wins > 0.005 ? 'pos' : (r.wins < -0.005 ? 'neg' : 'zero')) + '\">'\n"
 "            + (r.wins > 0.005 ? _bgPotMoneyFmt(r.wins) : (r.wins < -0.005 ? ('−' + _bgPotMoneyFmt(r.wins)) : '—')) + '</span>'",
 "          + (Number(r.gross) > 0.005   // v2182 Tyler decision Q10: the gross is the big number, \"+N net\" under it\n"
 "            ? '<span class=\"bg-pot-amtw\"><span class=\"money bg-pot-amt pos\">' + _bgPotMoneyFmt(r.gross) + '</span>' + ((r.net != null && Math.abs(Number(r.net) - Number(r.gross)) > 0.005) ? '<small class=\"bg-pot-net\" data-noi18n>' + (Number(r.net) >= 0 ? '+' : '\\u2212') + _bgPotMoneyFmt(r.net) + ' net</small>' : '') + '</span>'\n"
 "            : ('<span class=\"money bg-pot-amt ' + (r.wins > 0.005 ? 'pos' : (r.wins < -0.005 ? 'neg' : 'zero')) + '\">'\n"
 "            + (r.wins > 0.005 ? _bgPotMoneyFmt(r.wins) : (r.wins < -0.005 ? ('−' + _bgPotMoneyFmt(r.wins)) : '—')) + '</span>'))"),
("  .bg-pot-tile .bg-pot-amt { flex: 0 0 auto;",
 "  .bg-pot-tile .bg-pot-amtw { flex: 0 0 auto; display: flex; flex-direction: column; align-items: flex-end; line-height: 1.05; }   /* v2182 Tyler decision Q10 */\n"
 "  .bg-pot-tile .bg-pot-net { font-size: 12px; font-weight: 700; color: var(--bg-text-muted); white-space: nowrap; margin-top: 2px; font-variant-numeric: tabular-nums; }\n"
 "  .bg-pot-tile .bg-pot-amt { flex: 0 0 auto;"),
], '01_q10_summary_gross_net')
