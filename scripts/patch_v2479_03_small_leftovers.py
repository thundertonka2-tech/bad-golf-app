#!/usr/bin/env python3
"""v2479, part 3: the small things last night's test found and left. (a) Tee times sheet lists players as bubbles with names that tell two Chrises apart, and the group's team name.
(b) Units list on the event page: tied players share a place (T1). (c) Group games on the event page say which day in a multi-day tourney. (d) a day's game has one name on the event
page, the scorecard and the itinerary, 11's included. (e) TV board: Team Quota is not shown a second time while nobody has won it yet. (f) Change home course, closed quickly, goes
back to Profile. Safe to run twice."""
R = [
 ("""      const names = mem.map(p => (p.display_name || '?').split(/\\s+/)[0]).join(', ');
""", """      const _all = players.map(p => ({ name: p.display_name || '?' })), names = '<div class="bggg-ppl" style="margin-top:6px;border:0;padding:0">' + mem.map(p => { const me = _all[players.indexOf(p)] || { name: p.display_name || '?' }; let av = '', nm = me.name; try { av = bgAvCircleHtml(me, 'bg-ss-av bgtx-av', 'bg-ss-av-photo'); nm = displayFirst(me, _all) || nm; } catch (e) {} return '<span class="bggg-p">' + av + '<span data-noi18n>' + escapeHtml(nm) + '</span></span>'; }).join('') + '</div>';   // v2479
"""),
 ("""        rows.forEach((r, i) => {
          const n = (typeof _uw[r.id] === 'number') ? _uw[r.id] : (Number(r.net) || 0);
          h += '<button type="button" class="evp-urow" data-uk="' + esc(String(r.id)) + '" aria-expanded="' + (!!open[r.id]) + '"><span class="p">' + (i + 1) + '</span>""", """        const _un = r => (typeof _uw[r.id] === 'number') ? _uw[r.id] : (Number(r.net) || 0);
        rows.forEach((r, i) => {
          const n = _un(r), _pl = 1 + rows.findIndex(z => _un(z) === n), _tie = rows.filter(z => _un(z) === n).length > 1;   // v2479: a tie is a tie here too
          h += '<button type="button" class="evp-urow" data-uk="' + esc(String(r.id)) + '" aria-expanded="' + (!!open[r.id]) + '"><span class="p">' + (_tie ? 'T' : '') + _pl + '</span>"""),
 ("""    const multiDay = new Set(items.map(i => i.day)).size > 1;
    let h = _bgEvpGgTilesHtml(""", """    const multiDay = (Number(D.num_days) || 1) > 1 || new Set(items.map(i => i.day)).size > 1;   // v2479: also when only one of the days has them
    let h = _bgEvpGgTilesHtml("""),
 ("""  for (const k of [['quota', 'Quota'], ['stableford', 'Stableford']]) if (G[k[0]]) return k[1]; return st.type === 'group' ? '' : was;
""", """  for (const k of [['stableford', 'Stableford'], ['quota', 'Quota'], ['elevens', "11's"], ['teamElevens', "Team 11's"]]) if (G[k[0]]) return k[1]; return st.type === 'group' ? '' : was;   // v2479: the scorecard's order
"""),
 ("""    const F = bgRoundFmt({ games: pick(S.dayGames) || {}, t2: {} }); return F ? F.l : '';
""", """    const G = pick(S.dayGames) || {}, F = bgRoundFmt({ games: G, t2: {} }); return F ? F.l : G.elevens ? "11's" : G.teamElevens ? "Team 11's" : '';   // v2479
"""),
 ("""      out.push({ day: nd > 1 ? Number(d) : 0, key: 'team', html:""", """      out.push({ day: nd > 1 ? Number(d) : 0, key: 'team', fmt: String(ds.fmt || ''), html:"""),
 ("""cards = _bgTvPoolsHtml(_T, data.rounds || [], pts.filter(c => c.key !== 'team').map(c => c.key === 'quota' ? 'Quota' : 'Stableford'));
""", """cards = _bgTvPoolsHtml(_T, data.rounds || [], pts.filter(c => c.key !== 'team').map(c => c.key === 'quota' ? 'Quota' : 'Stableford'), pts.filter(c => c.key === 'team' && c.fmt).map(c => c.day + '|' + c.fmt));
"""),
 ("function _bgTvPoolsHtml(T, raw, skip) {", "function _bgTvPoolsHtml(T, raw, skip, teamDays) {"),
 ("""  } catch (e) { console.warn('tv pools', e); }
  return out;
""", """  } catch (e) { console.warn('tv pools', e); }
  return out.filter(G => !((teamDays || []).some(x => { const i = x.indexOf('|'), d = Number(x.slice(0, i)), f = x.slice(i + 1).toLowerCase(); return d === Number(G.day) && f && String(G.base || '').toLowerCase().indexOf(f) === 0; }) && G.one && (G.one.none || !G.one.winner || G.one.winner === '\\u2014')));   // v2479: the teams' own standings card already shows it
"""),
 ("""      const _cm = document.getElementById('t2-course-modal');
      if (!(_cm && _cm.classList.contains('show'))) {
""", """      const _cm = document.getElementById('t2-course-modal');
      if (!(_cm && _cm.classList.contains('show')) && !_left) {   // v2479: he closed it himself, that is not a failed open
"""),
 ("""      await openHomeCoursePicker({ onDone: _refresh, onCancel: _refresh });
      // v1116""", """      let _left = false;
      await openHomeCoursePicker({ onDone: () => { _left = true; _refresh(); }, onCancel: w => { if (w === 'closed') _left = true; _refresh(); } });
      // v1116"""),
 ("""      onCancel: opts.onCancel || null
    });
    // v1102: if the modal is not actually showing""", """      onCancel: () => { _shut = true; if (typeof opts.onCancel === 'function') opts.onCancel('closed'); }
    });
    if (_shut) return;   // v2479: opened, and closed by him before we got here
    // v1102: if the modal is not actually showing"""),
 ("""    var cur = getMyHomeCourse();
    await t2OpenCoursePicker({""", """    var cur = getMyHomeCourse(), _shut = false;
    await t2OpenCoursePicker({"""),
 ("""font-size:14px">Group ' + g.group_number + '</div><div style="font-size:12px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + t2esc(names || '\u2014') + '</div></div>""", """font-size:14px"' + (bgGroupTeamName(t, g.id) ? ' data-noi18n>' + escapeHtml(bgGroupTeamName(t, g.id)) : '>Group ' + g.group_number) + '</div>' + names + '</div>"""),
]
for f in ['golf-app.html', 'www/index.html']:
    s = open(f, encoding='utf-8', newline='').read()
    if 'v2479: a tie is a tie here too' in s: print('already applied:', f); continue
    for a, b in R: assert s.count(a) == 1, (f, a[:110], s.count(a)); s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s); print('patched', f)
