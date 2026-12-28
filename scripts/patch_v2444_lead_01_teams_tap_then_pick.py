#!/usr/bin/env python3
# v2444 (Tyler 12/28): "when I click I can't tell where the person is going". The team builder under a tourney day's team game no longer
# cycles a tapped player to the next team: tap a player (he is highlighted), then tap "Move here" on the team he goes to.
FILES = ['golf-app.html', 'www/index.html']
EDITS = [
 ("""    const box = (key, label) => {
      const ps = P.filter(p => keyOf(p) === key);
      return '<div style="margin:6px 0"><div class="small-text" style="font-weight:700;margin-bottom:3px">' + esc(label) + ' <span style="color:var(--text-muted);font-weight:400">(' + ps.length + ')</span></div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:6px">'
        + (ps.length ? ps.map(p => '<span role="button" tabindex="0" class="bg-4t-chip" data-pid="' + esc(p.id) + '" style="display:inline-flex;align-items:center;gap:6px;max-width:100%;box-sizing:border-box;padding:4px 11px 4px 4px;border-radius:999px;border:1px solid var(--accent);color:var(--text);background:var(--surface-2);font-size:14px;cursor:pointer">' + t2Av(p)""",
  """    /* v2444: tap a player, then tap the team he goes to (it used to jump him to the next team, and nobody could tell where he went) */
    const _pk = P.find(p => p.id === state._t2FourPick) || null, _pkKey = _pk ? keyOf(_pk) : null; if (!_pk) state._t2FourPick = null;
    const box = (key, label) => {
      const ps = P.filter(p => keyOf(p) === key), _here = _pk && _pkKey !== key;
      return '<div class="bg-4t-box" data-k="' + esc(key) + '" style="margin:6px 0;padding:6px;border-radius:10px;border:1px solid ' + (_here ? 'var(--accent)' : 'transparent') + '"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:' + (_pk ? 44 : 0) + 'px;margin-bottom:3px"><div class="small-text" style="font-weight:700">' + esc(label) + ' <span style="color:var(--text-muted);font-weight:400">(' + ps.length + ')</span></div>'
        + (_here ? '<span role="button" tabindex="0" class="bg-4t-here" data-k="' + esc(key) + '" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:4px 18px;border-radius:999px;border:0;color:#fff;background:var(--accent);font-size:14px;font-weight:700;cursor:pointer;flex:0 0 auto">Move here</span>' : '') + '</div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
        + (ps.length ? ps.map(p => '<span role="button" tabindex="0" class="bg-4t-chip' + (_pk && _pk.id === p.id ? ' is-on' : '') + '" aria-pressed="' + (_pk && _pk.id === p.id ? 'true' : 'false') + '" data-pid="' + esc(p.id) + '" style="display:inline-flex;align-items:center;gap:6px;max-width:100%;min-height:44px;box-sizing:border-box;padding:4px 11px 4px 4px;border-radius:999px;border:1px solid var(--accent);background:var(--surface-2);color:var(--text);font-size:14px;cursor:pointer' + (_pk && _pk.id === p.id ? ';border-width:3px;font-weight:700' : '') + (_pk && _pk.id !== p.id ? ';opacity:.55' : '') + '">' + t2Av(p)""", 'box'),
 ("""                     : '<span class="small-text" style="color:var(--text-muted)">\\u2014</span>')
        + '</div></div>';
    };
    let h = '<div style="border:1px dashed var(--border);border-radius:10px;padding:9px;margin-top:6px">'
      + '<div style="font-weight:700;margin-bottom:2px">Teams</div>'
      + '<div class="small-text" style="color:var(--text-muted);margin-bottom:4px">Tap a player to change teams</div>';""",
  """                     : '<span class="small-text" style="color:var(--text-muted)">\\u2014</span>')
        + '</div></div>';
    };
    let h = '<div style="border:1px dashed var(--border);border-radius:10px;padding:9px;margin-top:6px">'
      + '<div style="font-weight:700;margin-bottom:2px">Teams</div>'
      + (_pk ? '<div class="small-text bg-4t-hint" style="color:var(--text);font-weight:700;margin-bottom:4px"><span>Moving</span> <span data-noi18n>' + esc(_pk.display_name || 'Player') + '</span> \\u2014 <span>tap the team to move to</span></div>'
             : '<div class="small-text bg-4t-hint" style="color:var(--text-muted);margin-bottom:4px">Tap a player, then tap the team to move to</div>');""", 'hint'),
 ("""    if (P.some(p => keyOf(p) === '')) h += box('', 'Not on a team');""",
  """    if (P.some(p => keyOf(p) === '') || (_pk && !S.isTeam && S.cycle.indexOf('') >= 0)) h += box('', 'Not on a team');""", 'offteam'),
 ("""      const go = () => {
        const pid = c.dataset.pid; const cur = A[pid] && S.keys.indexOf(A[pid]) >= 0 ? A[pid] : '';
        const seq = S.cycle; const i = seq.indexOf(cur);
        A[pid] = seq[(i + 1) % seq.length] || seq[0];
        if (!S.isTeam && A[pid] === '') delete A[pid];
        state._t2FourDirty = true;
        bgT2FourPaint();
      };
      c.onclick = go;""",
  """      const go = () => { const pid = c.dataset.pid; state._t2FourPick = state._t2FourPick === pid ? null : pid; bgT2FourPaint(); };   // v2444: first tap picks him (again = let go)
      c.onclick = go;""", 'pick'),
 ("""  } catch (e) { console.warn('four-man builder', e); }""",
  """    el.querySelectorAll('.bg-4t-here').forEach(b => {   // v2444: second tap, on the team he goes to
      const mv = () => { const pid = state._t2FourPick, k = b.dataset.k || ''; if (!pid) return; if (k === '') { if (S.isTeam) return; delete A[pid]; } else if (S.keys.indexOf(k) >= 0) A[pid] = k; else return; state._t2FourPick = null; state._t2FourDirty = true; bgT2FourPaint(); };
      b.onclick = mv; b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mv(); } };
    });
  } catch (e) { console.warn('four-man builder', e); }""", 'here'),
 ("""  state._t2FourTeams = {}; L.forEach((p, i) => { const r = Math.floor(i / n), c = i % n; state._t2FourTeams[p.id] = String((byHcp && r % 2 ? n - 1 - c : c) + 1); }); state._t2FourDirty = true; bgT2FourPaint();""",
  """  state._t2FourTeams = {}; L.forEach((p, i) => { const r = Math.floor(i / n), c = i % n; state._t2FourTeams[p.id] = String((byHcp && r % 2 ? n - 1 - c : c) + 1); }); state._t2FourDirty = true; state._t2FourPick = null; bgT2FourPaint();""", 'deal'),
]
for f in FILES:
    src = open(f, encoding='utf-8', newline='').read()
    if "class=\"bg-4t-here\"" in src: print(f, 'already applied'); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8', newline='').write(src)
    print(f, 'patched')
