import sys
def patch(path):
    s = open(path, encoding='utf-8').read()
    edits = []
    old1 = """              sortAt: _at(_day.play_date, _tee), action: 'View'
            }];"""
    new1 = """              sortAt: _at(_day.play_date, _tee), action: 'View',
              /* v2163 (Tyler: Home and Rounds "should look the same, the one on the rounds tab is much better"):
                 what the Rounds-tab tile needs - event name as the title, my group's players, tee time big. */
              t2Tile: { name: (ev.name || 'Tournament') + (_multi ? ' \\u00B7 Day ' + _day.day_number : ''), tee: _tee,
                grp: _myG ? _myG.group_number : 0, nGroups: _gs.length,
                who: _myG ? (_mems[_gs.indexOf(_myG)] || []).map(m => { const p = _pl5.find(x => x && x.id === m.tournament_player_id); return p ? String(p.display_name || '') : ''; }).filter(Boolean).join(', ') : '' }
            }];"""
    edits.append((old1, new1, 'row'))
    old2 = """        const _done = r.kind === 'completed';
        let _when = null;"""
    new2 = """        if (r.kind === 'evSched' && r.t2Tile) {   // v2163: same tile as the Rounds tab's scheduled list
          const _x = r.t2Tile;
          const _tt = (function (tm) { try { const f = (typeof fmtClock12 === 'function') ? fmtClock12(tm) : String(tm || ''); const m = String(f).match(/^(\\d{1,2}:\\d{2})\\s*([AP]M)$/i); return m ? { big: m[1], lbl: m[2].toUpperCase() } : (f ? { big: f, lbl: 'Tee time' } : null); } catch (e) { return null; } })(_x.tee);
          const _whoS = _x.who ? ((typeof shortNameList === 'function') ? shortNameList(_x.who) : _x.who) : '';
          const _ppl = String(_whoS || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));
          const _sub2 = bgStatusChip('scheduled') + escapeHtml((r.course ? r.course + ' \\u00B7 ' : '') + (_x.grp ? 'Group ' + _x.grp : (_x.nGroups ? (_x.nGroups + ' group' + (_x.nGroups === 1 ? '' : 's')) : 'groups not set yet')));
          return bgRoundTileHtml({ when: (typeof r.sortAt === 'number' && isFinite(r.sortAt)) ? r.sortAt : null, course: _x.name, courseId: r.courseId || '', type: 't',
            others: _ppl, subHtml: _sub2, gross: _tt ? _tt.big : null, bigLabel: _tt ? _tt.lbl : '', bigCls: 'sm',
            cls: 'home-invite-row', attrs: ' data-i="' + i + '" data-st="' + _st + '"', tapCls: 'home-row-tap', tapAttrs: ' data-i="' + i + '"',
            btnHtml: '', extrasHtml: extras });
        }
        const _done = r.kind === 'completed';
        let _when = null;"""
    edits.append((old2, new2, 'tile'))
    for old, new, name in edits:
        c = s.count(old); assert c == 1, (path, name, c); s = s.replace(old, new)
    s = s.replace('<!--BGVER=v2026.11.2162-->', '<!--BGVER=v2026.11.2163-->', 1)
    s = s.replace("const BG_BUILD = 'v2026.11.2162';", "const BG_BUILD = 'v2026.11.2163';", 1)
    assert 'BGVER=v2026.11.2163' in s and "BG_BUILD = 'v2026.11.2163'" in s
    open(path, 'w', encoding='utf-8').write(s); print('ok', path)
for p in sys.argv[1:]: patch(p)
