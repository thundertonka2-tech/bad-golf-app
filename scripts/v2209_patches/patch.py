import sys
P = []
def add(old, new, name): P.append((old, new, name))

add("""const BG_BUILD = 'v2026.11.2208';""", """const BG_BUILD = 'v2026.11.2209';""", 'build')
add("""<!--BGVER=v2026.11.2208-->""", """<!--BGVER=v2026.11.2209-->""", 'bgver')

# 1 avatar picker: round photos, not squashed ovals inside a button box
add("""  .bg-av-cell:active{ border-color:var(--accent); transform:scale(.95); }""",
"""  .bg-av-cell:active{ border-color:var(--accent); transform:scale(.95); }
  /* v2209 (Tyler 12/3: "the avatars look bad on the phone when selecting them"): the shared button look
     (padding, square corners, tinted fill) squeezed each picture into an oval. Plain round photos now. */
  html .bg-av-grid .bg-btn.bg-av-cell, html[data-btnsys="on"] .bg-av-grid .bg-btn.bg-av-cell { display:block; width:100%; height:auto !important; min-height:0 !important; aspect-ratio:1/1; padding:0 !important; border:2px solid var(--bg-border, var(--border)) !important; border-radius:50% !important; background:#fff !important; box-shadow:0 1px 3px rgba(0,0,0,.10) !important; overflow:hidden; }
  html .bg-av-grid .bg-btn.bg-av-cell img { width:100% !important; height:100% !important; max-width:none; object-fit:cover; border-radius:50%; display:block; }
  html .bg-av-grid .bg-btn.bg-av-cell:active { border-color:var(--accent) !important; }
  .bg-av-grid{ gap:12px; }
  /* v2209: the Handicap % switch -- "Custom" ran off the edge on a phone */
  html .bg-sseg-pct .bg-btn.bg-sseg-b, html[data-btnsys="on"] .bg-sseg-pct .bg-btn.bg-sseg-b { padding:0 2px !important; font-size:12.5px !important; letter-spacing:-0.01em; overflow:hidden; text-overflow:ellipsis; }
  html .bg-sseg-pct .bg-btn.bg-sseg-b[data-v="custom"], html[data-btnsys="on"] .bg-sseg-pct .bg-btn.bg-sseg-b[data-v="custom"] { flex:1.45 1 0; }
  @media (max-width: 390px){ html .bg-sseg-pct .bg-btn.bg-sseg-b, html[data-btnsys="on"] .bg-sseg-pct .bg-btn.bg-sseg-b { font-size:11.5px !important; } }
  /* v2209: extra Quota bets pick players with the same photo bubbles as every other game */
  .bg-qx-card .pp-label{ font-size:12px; color:var(--bg-text-muted); margin-bottom:6px; }
  .bg-qx-card .pp-chips{ display:flex; flex-wrap:wrap; gap:14px 12px; }""", 'css')

# 4 quota extras: same participant bubbles + Select all
add("""      + '<div class="bg-qx-ps" role="group" aria-label="Players in this bet">' + players.map(p => '<button type="button" class="bg-btn bg-btn--sm bg-qx-p' + (sel.has(p.name) ? ' on' : '') + '" data-i="' + i + '" data-n="' + escapeHtml(p.name) + '" aria-pressed="' + (sel.has(p.name) ? 'true' : 'false') + '">' + escapeHtml(displayFirst(p, players)) + '</button>').join('') + '</div>'""",
"""      + (function () {   /* v2209 (Tyler 12/3): the same photo bubbles + Select all as the Quota participants picker */
          const allOn = players.length > 0 && players.every(p => sel.has(p.name));
          let chips = '';
          try { chips = players.map(p => bgPickerChipHtml(p.name, sel.has(p.name), 'data-i="' + i + '" data-n="' + escapeHtml(p.name) + '" aria-pressed="' + (sel.has(p.name) ? 'true' : 'false') + '"', 'bg-qx-p')).join(''); }
          catch (e) { chips = players.map(p => '<button type="button" class="bg-btn bg-btn--sm bg-qx-p participant-chip' + (sel.has(p.name) ? ' active' : '') + '" data-i="' + i + '" data-n="' + escapeHtml(p.name) + '">' + escapeHtml(displayFirst(p, players)) + '</button>').join(''); }
          return '<div class="bg-qx-ps" role="group" aria-label="Players in this bet"><div class="pp-label">Players (' + sel.size + ' selected) <button type="button" class="bg-btn bg-btn--primary pp-selectall bg-qx-all" data-i="' + i + '">' + (allOn ? 'Clear all' : 'Select all') + '</button></div><div class="pp-chips">' + chips + '</div></div>';
        })()""", 'qx chips')
add("""        if (t.classList.contains('bg-qx-p')) { const n = t.dataset.n;""",
"""        if (t.classList.contains('bg-qx-all')) { const _pl = ((typeof getCurrentSetupPlayers === 'function') ? getCurrentSetupPlayers() : []).map(p => p.name); const _all = _pl.length > 0 && _pl.every(n => (x.names || []).indexOf(n) >= 0); x.names = _all ? [] : _pl.slice(); renderQuotaExtras(); return; }   // v2209
        if (t.classList.contains('bg-qx-p')) { const n = t.dataset.n;""", 'qx all')

# 4b: the main Quota participants picker sits above "Add another Quota bet", not below the help
add("""      picker.className = 'participant-picker';
      optsDiv.appendChild(picker);
    }""",
"""      picker.className = 'participant-picker';
      optsDiv.appendChild(picker);
    }
    try { if (spec.key === 'quota') { const _qw = document.getElementById('quota-extra-wrap'); if (_qw && _qw.parentNode === optsDiv && picker.nextSibling !== _qw) optsDiv.insertBefore(picker, _qw); } } catch (e) {}   // v2209: main bet's players first, then the extra bets""", 'quota picker order')

# 3 Rounds tab scheduled tile: full names so the photos resolve
add("""      let _who = '';
      try {
        if (isOpenRound) _who = orWho;
        else if (Array.isArray(t.playersList) && t.playersList.length) _who = t.playersList.filter(p => p && p.status !== 'declined' && p.status !== 'removed').map(p => String(p.name || ((p.first || '') + ' ' + (p.last || ''))).trim()).filter(Boolean).join(', ');
        else _who = String(t.players || '');
        _who = (typeof shortNameList === 'function') ? shortNameList(_who) : _who;""",
"""      let _who = '', _whoFull = '';
      try {
        if (isOpenRound) _who = orWho;
        else if (Array.isArray(t.playersList) && t.playersList.length) _who = t.playersList.filter(p => p && p.status !== 'declined' && p.status !== 'removed').map(p => String(p.name || ((p.first || '') + ' ' + (p.last || ''))).trim()).filter(Boolean).join(', ');
        else _who = String(t.players || '');
        _whoFull = _who;   // v2209: the photos need full names ("Tyler O" finds nobody)
        _who = (typeof shortNameList === 'function') ? shortNameList(_who) : _who;""", 'rounds who full')
add("""        const _ppl = String(_who || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x }));
        const _sub = _chip + (!t.date ? ' ' + _when : '')""",
"""        let _ppl = []; try { _ppl = (!isOpenRound && _whoFull && typeof bgRtPeopleFromList === 'function') ? bgRtPeopleFromList(_whoFull) : String(_who || '').split(',').map(x => x.trim()).filter(Boolean).map(x => ({ name: x })); } catch (e) { _ppl = []; }   // v2209
        const _sub = _chip + (!t.date ? ' ' + _when : '')""", 'rounds ppl')

# 2 Home scheduled tile: same tile as the Rounds tab (photos, names, tee time big)
add("""          kind: 'scheduled', tourney: t, courseId: _cid, invited: _homeInvitedIds.has(String(t.id)),   // v1770""",
"""          kind: 'scheduled', tourney: t, courseId: _cid, invited: _homeInvitedIds.has(String(t.id)),   // v1770
          schedWho: (function () { try { if (Array.isArray(t.playersList) && t.playersList.length) return t.playersList.filter(p => p && p.status !== 'declined' && p.status !== 'removed').map(p => String(p.name || ((p.first || '') + ' ' + (p.last || ''))).trim()).filter(Boolean).join(', '); return String(t.players || ''); } catch (e) { return ''; } })(),   // v2209: full names for the photos
          schedTime: t.time || '', schedNoDate: !t.date,""", 'home sched fields')
add("""        const _done = r.kind === 'completed';
        let _when = null;""",
"""        if (r.kind === 'scheduled' && r.tourney) {   // v2209 (Tyler 12/3): same tile as the Rounds tab's scheduled list -- photos, names, tee time big
          const _t = r.tourney;
          const _tt = (function (tm) { try { if (!tm) return null; const f = (typeof fmtClock12 === 'function') ? fmtClock12(tm) : String(tm || ''); const m = String(f).match(/^(\\d{1,2}:\\d{2})\\s*([AP]M)$/i); return m ? { big: m[1], lbl: m[2].toUpperCase() } : (f ? { big: f, lbl: 'Tee time' } : null); } catch (e) { return null; } })(r.schedTime);
          const _ppl = bgRtPeopleFromList(r.schedWho || '');
          const _sub3 = chipForRow(r) + (r.schedNoDate ? escapeHtml('No date') : '') + (r.invited ? escapeHtml(' \\u00B7 tap to answer') : '');
          return bgRoundTileHtml({ when: _t.date || null, course: _t.name || r.course, courseId: r.courseId || '', type: _type, sched: true,
            others: _ppl, subHtml: _sub3, gross: _tt ? _tt.big : null, bigLabel: _tt ? _tt.lbl : '', bigCls: 'sm',
            cls: 'home-invite-row', attrs: ' data-i="' + i + '" data-st="' + _st + '"', tapCls: 'home-row-tap', tapAttrs: ' data-i="' + i + '"',
            btnHtml: '', extrasHtml: extras });
        }
        const _done = r.kind === 'completed';
        let _when = null;""", 'home sched tile')

for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name in P:
        c = s.count(old)
        assert c == 1, (f, name, c)
        s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s)
    print('patched', f)
