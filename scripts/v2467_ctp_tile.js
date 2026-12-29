/* v2467 (Tyler 12/29): "If we have multiple CTPS in one round combine them into one clean tile." A round's Closest to the pin holes (and Par 3 Greenie holes) were a tile each; now one tile,
   a row per hole: the hole, who won it, how close, the units. Rows of another day, flight or kind keep their own tile. */
function bgPotCtpMerge(list) {
  const by = {}, out = [];
  (list || []).forEach(r => { const m = /^(Closest to the pin|Par 3 Greenie), #(\d+)(.*)$/.exec(String((r && r.pot) || '')); if (!m) { out.push(r); return; } const k = m[1] + '|' + m[3] + '|' + (r.sub || ''); if (by[k]) { by[k].ctp.push({ h: Number(m[2]), r: r }); return; }
    by[k] = { pot: m[1] + m[3].replace(/\s*[\u2014\u2013-]\s*whole field\s*$/i, ''), sub: r.sub || '', ctp: [{ h: Number(m[2]), r: r }] }; out.push(by[k]); });
  return out.map(x => { if (!x || !x.ctp) return x; x.ctp.sort((a, b) => a.h - b.h); x.winner = x.ctp.filter(z => z.r.winner).map(z => '#' + z.h + ' ' + z.r.winner).join(', '); return x; });
}
/* "make the Title Day One Skins then make the hole number and number of skins more modern looking to match the app. I don't like the small text, do your best to limit it or remove it." A tile's title
   says the day, the game and the course ("same thing here instead of the small text make the title Day 1 - Quota @ xxx - we don't need the whole field"); the line under it, "whole field" and the "+N net" line under the units are gone. Skins: a row per winner, a badge per hole, his skins, his units. Quota and Stableford: a row per paid place, the rest of the field a tap away. */
function bgPotTitle(r) {   // [day, name, course]
  let nm = String((r && r.pot) || '').replace(/\s*[\u2014\u2013-]\s*whole field(?=$| \u00b7 )/i, ''), day = ''; const m = /^(Day \d+)(?: \u00b7 (.+))?$/.exec(String((r && r.sub) || '')), e = / \u2014 (Day \d+)$/.exec(nm); if (e) { day = e[1]; nm = nm.slice(0, e.index); } else if (m) day = m[1]; return [day, nm, (m && m[2]) || ''];
}
function _bgPotTitleHtml(r) { const x = bgPotTitle(r); return (x[0] ? '<span class="bg-pot-dy"><span>' + escapeHtml(x[0]) + '</span> - </span>' : '') + '<span>' + escapeHtml(x[1]) + '</span>' + (x[2] ? '<span class="bg-pot-dy" data-noi18n> @ ' + escapeHtml(x[2]) + '</span>' : ''); }
function _bgPotHeadHtml(r, live) { const k = bgGameIconKeyOf('', r.pot); return '<div class="bg-pot-tile"><div class="bg-pot-top">' + (bgGameIconHas(k) ? '<span class="bg-pot-ic" aria-hidden="true">' + bgGameIconImg(k, 30) + '</span>' : '') + '<span class="bg-pot-nm">' + _bgPotTitleHtml(r) + '</span>' + (live ? '<span class="bg-pot-st">In play</span>' : '') + '</div>'; }
function _bgPotAvs(names, max) { return names.slice(0, max || 3).map(n => { try { return bgAvCircleHtml({ id: 'n:' + n, name: n }, 'bg-ss-av bg-gt-av', 'bg-ss-av-photo'); } catch (e) { return ''; } }).join(''); }
function _bgPotAmt(v) { v = Number(v) || 0; return Math.abs(v) > 0.005 ? '<span class="money bg-pot-amt ' + (v > 0 ? 'pos' : 'neg') + '">' + (v > 0 ? '' : '\u2212') + _bgPotMoneyFmt(v) + '</span>' : ''; }
function bgPotCtpHtml(x) {
  const E = escapeHtml, live = x.ctp.some(z => z.r.note === 'still live');
  return _bgPotHeadHtml(x, live) + '<div class="bg-pot-win">' + x.ctp.map(z => { const r = z.r, who = String(r.winner || '').split(/\s+&\s+|,\s+/).filter(Boolean), det = [String(r.detail || '').replace(/\s*\u270D\uFE0E?/g, '').split('\n').filter(Boolean).join(' \u00b7 '), r.note && r.note !== 'still live' && !/^counts toward|Scored on holes/.test(r.note) ? bgT(r.note) : ''].filter(Boolean);
    return '<div class="bg-pot-w bg-pot-cw"><span class="bg-pot-hole" data-noi18n>#' + z.h + '</span>' + _bgPotAvs(who) + '<span class="bg-pot-wn' + (who.length ? '" data-noi18n>' + E(who.join(' & ')) : ' none">no winner') + (det.length ? '<span class="bg-pot-far" data-noi18n>' + E(det.join(' \u00b7 ')) + '</span>' : '') + '</span>' + _bgPotAmt(Number(r.gross) > 0.005 ? r.gross : r.wins) + '</div>'; }).join('') + '</div></div>';
}
function bgPotSkinsRows(d, full) {   // the winners of a field skins game: name, skins, holes, units
  const H = {}; (d.holeResults || []).forEach(h => { const n = h && (h.winnerName || full[h.winnerFirst] || h.winnerFirst); if (n) (H[normalizeNameSegment(String(n))] = H[normalizeNameSegment(String(n))] || []).push({ h: h.hole, n: Math.max(1, Number(h.skins || h.value || 1) || 1) }); });
  return (d.rows || []).filter(x => x && x.skins > 0).map(x => { const nm = x.name || full[x.first] || x.first; return { name: nm, n: x.skins, holes: (H[normalizeNameSegment(String(nm))] || []).map(z => z.h), amt: Number(x.payout) || 0 }; }).sort((a, b) => b.n - a.n);
}
function bgPotSkinsHtml(r) {
  const E = escapeHtml, live = r.note === 'still live';
  return _bgPotHeadHtml(r, live) + '<div class="bg-pot-win">' + r.sk.map(x => '<div class="bg-pot-w bg-pot-cw">' + _bgPotAvs([x.name]) + '<span class="bg-pot-wn"><span data-noi18n>' + E(x.name) + '</span>' + (x.holes.length ? '<span class="bg-pot-hs" data-noi18n>' + x.holes.map(h => '<span class="bg-pot-hole">#' + E(String(h)) + '</span>').join('') + '</span>' : '') + '</span><span class="bg-pot-skn">' + (x.n === 1 ? '1 skin' : E(_sTf('{0} skins', [x.n]))) + '</span>' + (live ? '' : _bgPotAmt(x.amt)) + '</div>').join('') + '</div></div>';
}
function bgPotPoolRows(d, kind) {   // a field Quota / Stableford day: every player in order, the paid ones with their units
  const q = kind === 'quota', v = x => Number(q ? x.result : x.points), L = (d.rows || []).filter(x => x && isFinite(v(x))).slice().sort((a, b) => v(b) - v(a)), paid = {}, done = d.complete !== false && Array.isArray(d.places); if (done) d.places.forEach(p => (p.names || []).forEach(n => { paid[normalizeNameSegment(String(n))] = p; }));
  return L.map(x => { const p = paid[normalizeNameSegment(String(x.name))], r = 1 + L.filter(z => v(z) > v(x)).length, sg = v(x); return { name: x.name, pos: p ? (p.names.length > 1 ? 'T' : '') + p.place : (L.filter(z => v(z) === v(x)).length > 1 ? 'T' : '') + r, top: p ? true : !done && r === 1, amt: p ? Number(p.each) || 0 : 0, tags: q ? [_sTf('{0} pts', [x.points]), _sTf('{0} vs quota', [sg === 0 ? 'E' : (sg > 0 ? '+' : '\u2212') + Math.abs(sg)])] : [_sTf('{0} pts', [x.points])] }; });
}
function bgPotPoolHtml(r) {
  const E = escapeHtml, row = x => '<div class="bg-pot-w bg-pot-cw"><span class="bg-pot-hole" data-noi18n>' + E(x.pos) + '</span>' + _bgPotAvs([x.name]) + '<span class="bg-pot-wn"><span data-noi18n>' + E(x.name) + '</span><span class="bg-pot-hs" data-noi18n>' + x.tags.map(z => '<span class="bg-pot-hole">' + E(z) + '</span>').join('') + '</span></span>' + _bgPotAmt(x.amt) + '</div>';
  const A = r.pq.filter(x => x.top), B = r.pq.filter(x => !x.top), day = bgPotTitle(r)[0], note = String(r.note || ''), nd = /^(Day \d+) \u00b7 /.exec(note), say = note && note !== 'still live' && !(nd && day && nd[1] !== day) ? note.replace(/^Day \d+ \u00b7 /, '') : '';   // a note about another day is not this one's
  return _bgPotHeadHtml(r, r.live) + '<div class="bg-pot-win">' + A.map(row).join('') + '</div>' + (B.length || say ? '<details class="bg-pot-more bg-pot-all"><summary>Full standings</summary>' + B.map(row).join('') + (say ? '<div class="bg-pot-det">' + E(bgT(say)) + '</div>' : '') + '</details>' : '') + '</div>';
}
