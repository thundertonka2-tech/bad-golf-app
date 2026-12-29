/* v2465 (Tyler 12/29, "Do you want team names on the TV board too?" yes): when each group is a team, the side window has the teams: place, logo (or the players' bubbles), team name, who is on it, score */
function _bgTvTeamCols(T, raw) {
  const out = [];
  try {
    if (!t2NoSides(T)) return out; const S = bgTeamStandingsOf(T, raw), nd = Number(T.num_days) || 1; if (!S || !S.days || !S.days.length) return out; const sg = v => v > 0 ? '+' + v : v < 0 ? '\u2212' + (-v) : '0', last = Math.max.apply(null, S.days.map(Number));
    S.days.forEach(d => { const ds = S.byDay[d], L = ds.teams || []; if (L.length < 2) return; let ic = ''; try { const k = bgGameIconKeyOf('', ds.fmt); ic = bgGameIconHas(k) ? bgGameIconImg(k, 24) : ''; } catch (e) {}
      const live = L.some(tm => tm.thru != null && !(tm.T && tm.T.fin)), full = Number(d) === last;
      out.push({ day: nd > 1 ? Number(d) : 0, key: 'team', html: '<div class="bgtv-col bgtv-ptcol bgtv-tm"><div class="bgtv-coltitle">' + ic + '<span>' + t2esc(bgT(ds.fmt)) + '</span>' + (live ? ' <span class="live">live</span>' : '') + '</div><div class="d"><span>Team standings</span></div><div class="bgtv-list">'
        + L.slice(0, full ? 12 : 5).map((tm, i) => { const pl = (tm.pl && tm.pl.length) ? tm.pl : String(tm.name || '').split(', ').filter(Boolean).map(x => ({ name: x })), nm = tm.own || (tm.group ? bgT('Group') + ' ' + tm.group : tm.name), who = pl.map(p => String(displayFull(p) || '').split(/\s+/)[0]).filter(Boolean).join(', '), qt = tm.T && tm.T.qt;
          const sub = [qt ? qt.pts + ' ' + bgT('of') + ' ' + qt.quota : '', live && tm.thru != null ? (tm.T && tm.T.fin ? 'F' : bgT('thru') + ' ' + tm.thru) : ''].filter(Boolean).join(' \u00b7 ');
          return '<div class="ln" data-noi18n><span class="x">' + t2esc(String(tm.place || i + 1)) + '</span>' + (tm.logo ? '<span class="bgtv-tl">' + tm.logo + '</span>' : '<span class="bgtv-tb">' + pl.slice(0, 4).map(p => _bgTvAv(displayFull(p))).join('') + '</span>') + '<span class="nm">' + t2esc(nm) + '<small>' + t2esc(who) + '</small>' + (sub ? '<small>' + t2esc(sub) + '</small>' : '') + '</span><span class="m ' + (ds.points ? (tm.total > 0 ? 'qup' : tm.total < 0 ? 'qdn' : '') : '') + '">' + (ds.points ? sg(tm.total) : tm.total) + '</span></div>'; }).join('') + '</div></div>' }); });
  } catch (e) { console.warn('tv teams', e); }
  return out;
}
