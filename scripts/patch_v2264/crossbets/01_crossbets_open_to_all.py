#!/usr/bin/env python3
# v2263 crossbets SET 1 / patch 01 -- the tournament Cross bets screen is open to every player in the event.
#   Tyler 12/12: "for cross bets we should open this up to all. Make sure it opens all cross bets games and all
#   players are available to pick and choose from."
#   - a player (not only the organizer) may ADD a bet between ANY players of the field (the "tick yourself" rule is gone)
#   - CHANGE / REMOVE: the players in that bet + the organizer (was: whoever set it + the organizer; no change at all)
#   - a Match / Nassau whose players all sit on ONE card that has already started is refused up front
#     (the engine never pays it: it is a group game) instead of being saved and silently dropped
#   - the list is re-read from the server when the screen opens; a manager's fallback write re-checks on the merged row
#   - 12+ players: a search box over the player tiles; opts.closeOnSave returns to the caller after a save
# Needs the server change in migrations/01_crossbets_open_to_all.sql for a non-organizer to add a bet he is not in,
# for a player in a bet he did not set to remove it, and for any non-organizer to change one. Until it is applied the
# screen says so in plain words and nothing is written.
# Usage: python3 01_crossbets_open_to_all.py golf-app.html [www/index.html ...]
import sys

EDITS = [
 # ---- CSS (new rules only, next to the sheet's own) ----
 ("""  .bg-xb-foot .bg-btn:first-child { flex: 0 0 34%; }
""",
  """  .bg-xb-foot .bg-btn:first-child { flex: 0 0 34%; }
  /* v2263 cross bets open to all: change button, 44px actions, search, same-group note */
  .modal.bg-xb .bg-xb-rm, .modal.bg-xb .bg-xb-ed { width: 44px; height: 44px; }
  .bg-xb-ed { border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--bg-brand, var(--accent)); cursor: pointer; flex-shrink: 0; background: var(--bg-surface-sunk); }
  .bg-xb-ed svg { width: 18px; height: 18px; display: block; }
  .bg-xb-bet.editing { background: var(--bg-brand-tint); border-radius: 12px; padding-left: 8px; padding-right: 8px; }
  .modal.bg-xb .bg-xb-find { width: 100%; box-sizing: border-box; min-height: 46px; font-size: 16px; padding: 10px 12px; border: 1.5px solid var(--bg-border); border-radius: 14px; background: var(--bg-surface); color: var(--bg-text); margin: 0 0 4px; }
  .bg-xb-pl.lock { opacity: .55; pointer-events: none; }
  .bg-xb-pl[hidden], .bg-xb-grp[hidden], .bg-xb-pls[hidden] { display: none !important; }
  .bg-xb-none { font-size: 14px; color: var(--bg-text-muted); padding: 10px 2px; }
""", "css"),

 # ---- who may change / remove: the players in the bet + the organizer ----
 ("""    const canRemove = b => mgr || (!!meUid && b && b.byUid === meUid);
""",
  """    const inBet = b => !!(myKey && b && Array.isArray(b.names) && b.names.some(n => _t2SKey(n) === myKey));   // v2263
    const canRemove = b => mgr || inBet(b);   // v2263 (Tyler 12/12): the players in that bet + the organizer
    const _xbPencil = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    let editing = null;   // v2263: the id of the bet being changed
    // v2263: which group each player is in, and whether that group's card has started
    const _grpOfKey = {}, _grpStarted = {};
    try { rows.forEach(r => { if (r.group) _grpOfKey[_t2SKey(r.name)] = r.group; }); groups.forEach(g => { if (g && g.game_code) _grpStarted[g.group_number] = true; }); } catch (e) {}
    // A bet whose players are all on ONE card: Match / Nassau are that group's own game. Once the card has started
    // the event engine never pays it, so it is refused here; before the start it is kept (it lands on the card at launch).
    const vet = d => {
      const res = { bets: [], same: [], note: [] };
      try {
        (d.bets || []).forEach(b => {
          const gs = b.names.map(n => _grpOfKey[_t2SKey(n)] || null);
          const one = gs.every(x => x) && new Set(gs).size === 1;
          if (one && (b.kind === 'match' || b.kind === 'nassau')) {
            if (_grpStarted[gs[0]]) { res.same.push(b); return; }
            res.note.push(b);
          }
          res.bets.push(b);
        });
      } catch (e) { res.bets = (d.bets || []).slice(); }
      return res;
    };
    const _firsts = b => b.names.map(x => String(x).split(/\\s+/)[0]).join(' v ');
""", "perm"),

 ("""(canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-rm bg-xb-rm" data-id="'""",
  """(canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-ed bg-xb-ed" data-id="' + esc(b.id) + '" title="Change this bet" aria-label="Change this bet">' + _xbPencil + '</span>' : '') + (canRemove(b) ? '<span role="button" tabindex="0" class="t2xb-rm bg-xb-rm" data-id="'""",
  "list-change-btn"),

 # ---- the words: one explanation for everyone ----
 ("""    const intro = mgr
      ? 'Games between players""",
  """    const intro = (mgr || true)   // v2263: every player sets bets between any players
      ? 'Games between players""", "intro"),
 ("""'<p class="bg-xb-sub">' + (mgr ? 'Games""", """'<p class="bg-xb-sub">' + ((mgr || true) ? 'Games""", "sub"),
 ("""'<details class="bg-xb-how"><summary>How it works</summary>' + intro + '</details>' +""",
  """'<details class="bg-xb-how"><summary>How it works</summary>' + intro + ' <span class="bg-xb-who">Any player in the event can add a bet between any players. The players in a bet, or the organizer, can change or remove it.</span></details>' +""",
  "who-line"),

 # ---- search over the tiles when the field is long ----
 ("""'<div class="help-text bg-xb-step-lbl" style="' + lab + '">Players</div>' + listHtml +""",
  """'<div class="help-text bg-xb-step-lbl" style="' + lab + '">Players</div>' + (rows.length >= 12 ? '<input type="search" id="t2xb-find" class="bg-xb-find" data-no-draft placeholder="Search players" aria-label="Search players" autocomplete="off" autocapitalize="words" enterkeyhint="search"><div id="t2xb-none" class="bg-xb-none" hidden>No player by that name.</div>' : '') + listHtml +""",
  "search-box"),

 # ---- the form no longer forces "a bet you're in" ----
 ("""by: myName, mustInclude: mgr ? '' : myKey });""", """by: myName, mustInclude: '' });   // v2263: any players""", "must"),

 # ---- live summary: same-group bets said up front; change mode ----
 ("""      const d = bgT2CrossBetsBuild(form()), c = q('t2xb-count'), sb = q('t2xb-save');
      const n = (typeof d === 'string') ? 0 : d.bets.length;
""",
  """      let d = bgT2CrossBetsBuild(form()); const c = q('t2xb-count'), sb = q('t2xb-save');
      let _same = [], _note = [];
      if (typeof d !== 'string') {   // v2263
        const V = vet(d); _same = V.same; _note = V.note;
        if (!V.bets.length) d = _same.length === 1 && _same[0].names.length === 2 ? (_firsts(_same[0]).replace(' v ', ' and ') + ' are in the same group — set it as a group game (Edit my group)') : 'Those players are all in the same group — set it as a group game (Edit my group)';
        else d = Object.assign({}, d, { bets: V.bets });
        if (editing && typeof d !== 'string' && d.bets.length !== 1) d = 'A change keeps this bet as one game';
      }
      const n = (typeof d === 'string') ? 0 : d.bets.length;
""", "sync-vet"),
 ("""      if (sb) { sb.textContent = n ? ('Add ' + n + ' bet' + (n === 1 ? '' : 's')) : 'Add bets'; sb.disabled = !n; }
""",
  """      if (c && typeof d !== 'string') {   // v2263
        if (_same.length) c.textContent += '. Not included (same group, already playing — a group game): ' + _same.map(_firsts).join(', ');
        if (_note.length) c.textContent += '. Same group: ' + _note.map(_firsts).join(', ') + ' becomes that group’s own game at the start';
      }
      if (sb) { sb.textContent = n ? ('Add ' + n + ' bet' + (n === 1 ? '' : 's')) : 'Add bets'; sb.disabled = !n; }
      if (editing && c && typeof d !== 'string') c.textContent = 'Changing ' + _firsts(d.bets[0]) + ' — pick the game and units, then Save changes';
      if (editing) { try { if (sb) sb.textContent = 'Save changes'; q('t2xb-close').textContent = 'Cancel change'; } catch (e) {} } else { try { q('t2xb-close').textContent = 'Done'; } catch (e) {} }
""", "sync-foot"),

 # ---- remove: clearer words while the server change is not live ----
 ("""why === 'not_yours' ? 'Only whoever set this bet (or the commissioner) can remove it' :""",
  """why === 'not_yours' ? (inBet(b) ? 'Removing a bet someone else set needs an app update on the server — ask the organizer to remove it for now' : 'Only the players in this bet (or the organizer) can remove it') :""",
  "remove-msg"),
 ("""        else if (r && r.error && typeof _bgRpcMissing === 'function' && _bgRpcMissing(r.error) && mgr) ok = await t2MergeSettings(t.id, s => { s.crossBets = s.crossBets || {}; const bag = s.crossBets[day] = s.crossBets[day] || {}; if (bag[id]) bag[id] = Object.assign({}, bag[id], { off: true, offAt: Date.now() }); });""",
  """        else if (r && r.error && typeof _bgRpcMissing === 'function' && _bgRpcMissing(r.error) && mgr) ok = await t2MergeSettings(t.id, s => { s.crossBets = s.crossBets || {}; const bag = s.crossBets[day] = s.crossBets[day] || {}; if (bag[id] && !bag[id].off) bag[id] = Object.assign({}, bag[id], { off: true, offAt: Date.now(), offBy: meUid || '' }); });""",
  "remove-merge"),

 # ---- wiring: change mode, search, fresh list ----
 ("""    wireRemove();
    const close = () => { try { ov.remove(); } catch (e) {} if (typeof after === 'function') { try { after(); } catch (e) {} } };
    q('t2xb-close').onclick = close; q('t2xb-x').onclick = close;
""",
  """    wireRemove();
    // v2263: change a bet in place -- its players stay, the game / units / options can move
    const _setSel = (id, v) => { const s = q(id); if (s && v != null) { s.value = v; } };
    const endEdit = () => {
      editing = null;
      ov.querySelectorAll('.bg-xb-pl').forEach(l => { l.classList.remove('lock'); l.hidden = false; });
      ov.querySelectorAll('.bg-xb-pls, .bg-xb-grp').forEach(x => { x.hidden = false; });
      ov.querySelectorAll('.t2xb-pl').forEach(c => { c.disabled = false; c.checked = !!(myName && c.getAttribute('data-name') === myName); });
      ov.querySelectorAll('#t2xb-list .bg-xb-bet').forEach(x => x.classList.remove('editing'));
      try { const hd = ov.querySelector('.bg-xb-sec-add'); if (hd) hd.textContent = 'Add cross bets'; } catch (e) {}
      sync();
    };
    const startEdit = (id) => {
      const b = bgT2CrossBetsFor(t, day).find(x => x.id === id); if (!b || !canRemove(b)) return;
      editing = id;
      const keys = new Set(b.names.map(n => _t2SKey(n)));
      ov.querySelectorAll('.t2xb-pl').forEach(c => { c.checked = keys.has(_t2SKey(c.getAttribute('data-name'))); c.disabled = true; const l = c.closest('.bg-xb-pl'); if (l) { l.classList.add('lock'); l.hidden = !c.checked; } });
      ov.querySelectorAll('.bg-xb-pls').forEach(box => { const any = !!box.querySelector('.bg-xb-pl:not([hidden])'); box.hidden = !any; const hd = box.previousElementSibling; if (hd && hd.classList.contains('bg-xb-grp')) hd.hidden = !any; });
      _setSel('t2xb-kind', b.kind); q('t2xb-val').value = String(Number(b.value) || 0);
      _setSel('t2xb-net', b.net === false ? 'gross' : 'net'); _setSel('t2xb-pay', b.per ? 'per' : 'flat');
      _setSel('t2xb-fmt', b.format === 'match' ? 'match' : 'stroke'); _setSel('t2xb-seg', b.segments === 'fb' ? 'fb' : 'fbo');
      _setSel('t2xb-carry', b.carry === true ? 'on' : 'off'); _setSel('t2xb-mode', 'group');
      ov.querySelectorAll('#t2xb-list .bg-xb-bet').forEach(x => { const e = x.querySelector('.t2xb-ed'); x.classList.toggle('editing', !!(e && e.getAttribute('data-id') === id)); });
      try { const hd = ov.querySelector('.bg-xb-sec-add'); if (hd) hd.textContent = 'Change this bet'; } catch (e) {}
      try { const f = q('t2xb-find'); if (f) { f.value = ''; f.dispatchEvent(new Event('input')); } } catch (e) {}
      sync();
      try { q('t2xb-kind').parentNode.querySelector('.bg-xb-opts').scrollIntoView({ block: 'start' }); } catch (e) {}
    };
    ov.addEventListener('click', (e) => { try { const el = e.target.closest ? e.target.closest('.t2xb-ed') : null; if (el && ov.contains(el)) startEdit(el.getAttribute('data-id')); } catch (e2) {} });
    try { ov.querySelectorAll('.bg-xb-sec').forEach(x => { if (x.textContent === 'Add cross bets') x.classList.add('bg-xb-sec-add'); }); } catch (e) {}
    try {   // search
      const f = q('t2xb-find');
      if (f) f.addEventListener('input', () => {
        const s = String(f.value || '').trim().toLowerCase(); let shown = 0;
        ov.querySelectorAll('.bg-xb-pls').forEach(box => {
          let any = false;
          box.querySelectorAll('.bg-xb-pl').forEach(l => { const c = l.querySelector('input'); const hit = !s || String(c.getAttribute('data-name') || '').toLowerCase().indexOf(s) >= 0 || c.checked; l.hidden = !hit; if (hit) { any = true; shown++; } });
          box.hidden = !any; const hd = box.previousElementSibling; if (hd && hd.classList.contains('bg-xb-grp')) hd.hidden = !any;
        });
        const none = q('t2xb-none'); if (none) none.hidden = shown > 0;
      });
    } catch (e) {}
    // v2263: the list as the server holds it now (another phone may have added or removed a bet since this event was loaded)
    try {
      Promise.race([Promise.resolve().then(() => t2Get(t.id)), new Promise(r => setTimeout(() => r(null), 4000))]).then(f => {
        try {
          if (!f || !f.settings || !document.body.contains(ov)) return;
          const bag = (f.settings.crossBets && (f.settings.crossBets[day] || f.settings.crossBets[String(day)])) || {};
          t.settings = t.settings || {}; t.settings.crossBets = t.settings.crossBets || {}; t.settings.crossBets[day] = Object.assign({}, bag);
          if (!editing) { q('t2xb-list').innerHTML = renderList(); wireRemove(); }
        } catch (e) {}
      }).catch(() => {});
    } catch (e) {}
    const close = () => { try { ov.remove(); } catch (e) {} if (typeof after === 'function') { try { after(); } catch (e) {} } };
    q('t2xb-close').onclick = () => { if (editing) { endEdit(); return; } close(); }; q('t2xb-x').onclick = close;
""", "wiring"),

 # ---- save: vet again, change path, close-on-save ----
 ("""      const d = bgT2CrossBetsBuild(form());
      if (typeof d === 'string') { showToast(d); return; }
      const have = new Set(""",
  """      let d = bgT2CrossBetsBuild(form());
      if (typeof d === 'string') { showToast(d); return; }
      { const V = vet(d); if (!V.bets.length) { showToast('Those players are all in the same group — set it as a group game'); return; } d = Object.assign({}, d, { bets: V.bets }); }   // v2263
      if (editing) {   // v2263: change one bet in place
        const id = editing, cur = bgT2CrossBetsFor(t, day).find(x => x.id === id);
        if (!cur) { showToast('That bet was removed'); endEdit(); q('t2xb-list').innerHTML = renderList(); wireRemove(); return; }
        if (!canRemove(cur)) { showToast('Only the players in this bet (or the organizer) can change it'); endEdit(); return; }
        if (d.bets.length !== 1) { showToast('A change keeps this bet as one game'); return; }
        const nb = d.bets[0];
        const terms = { kind: nb.kind, value: nb.value, net: nb.net, per: nb.per, format: nb.format, segments: nb.segments };
        if (nb.kind === 'nassau') terms.carry = nb.carry === true;
        const ck = nb.kind + '|' + cur.names.map(_t2SKey).sort().join(',');
        if (bgT2CrossBetsFor(t, day).some(x => x.id !== id && (x.kind + '|' + (x.names || []).map(_t2SKey).sort().join(',')) === ck)) { showToast('Those players already have that game set for this day'); return; }
        busy = true; q('t2xb-save').disabled = true; q('t2xb-save').textContent = 'Saving…';
        let ok = false, why = '', out = null;
        try {
          const r = await supa.rpc('bg_t2_crossbets_change', { p_tid: t.id, p_day: day, p_id: id, p_bet: terms });
          if (r && !r.error && r.data && r.data.ok) { ok = true; out = r.data.bet || null; }
          else if (r && r.error && typeof _bgRpcMissing === 'function' && _bgRpcMissing(r.error)) {
            if (mgr) {
              let hit = false;
              ok = await t2MergeSettings(t.id, s => { s.crossBets = s.crossBets || {}; const bag = s.crossBets[day] = s.crossBets[day] || {}; const live = bag[id]; if (!live || live.off) return; hit = true; const nx = Object.assign({}, live, terms, { changedAt: Date.now(), changedBy: myName || '' }); if (terms.kind !== 'nassau') delete nx.carry; bag[id] = nx; out = nx; });
              if (ok && !hit) { ok = false; why = 'no_bet'; }
            } else why = 'no_server';
          } else why = (r && r.data && r.data.reason) || (r && r.error && r.error.message) || '';
        } catch (e) { ok = false; }
        busy = false;
        if (!ok) {
          showToast(why === 'no_server' ? 'Changing a bet needs an app update on the server — for now remove it and add it again, or ask the organizer' : why === 'not_in_bet' || why === 'not_yours' ? 'Only the players in this bet (or the organizer) can change it' : why === 'no_bet' ? 'That bet was removed' : why === 'already_set' ? 'Those players already have that game set for this day' : why === 'round_finished' ? 'Your round is finished — ask the organizer to change it' : 'Could not save — check your signal and try again');
          sync(); return;
        }
        const upd = Object.assign({}, cur, terms, out || {}); delete upd.id; if (terms.kind !== 'nassau') delete upd.carry;
        mirror({ [id]: upd });
        endEdit(); q('t2xb-list').innerHTML = renderList(); wireRemove();
        try { if (window._t2CrossGps) { window._t2CrossGps._sx = null; window._t2CrossGps.at = 0; } } catch (e) {}
        showToast('Cross bet changed ✓');
        if (opts && opts.closeOnSave) close(); else { try { q('t2xb-scroll').scrollTop = 0; } catch (e) {} }
        return;
      }
      const have = new Set(""", "save-head"),
 ("""        const msg = why === 'not_in_bet' ? 'You can only set a bet you’re in — tick yourself' :""",
  """        const msg = why === 'not_in_bet' ? 'Setting a bet you’re not in needs an app update on the server — tick yourself, or ask the organizer to set it for now' :""",
  "add-msg"),
 ("""      showToast(n + ' cross bet' + (n === 1 ? '' : 's') + ' saved ✓' + (dup ? (' (' + dup + ' already set)') : ''));
      try { q('t2xb-scroll').scrollTop = 0; } catch (e) {}""",
  """      showToast(n + ' cross bet' + (n === 1 ? '' : 's') + ' saved ✓' + (dup ? (' (' + dup + ' already set)') : ''));
      if (opts && opts.closeOnSave && n) { close(); return; }   // v2263: back to where you came from
      try { q('t2xb-scroll').scrollTop = 0; } catch (e) {}""", "close-on-save"),
]

def main():
    for path in sys.argv[1:]:
        src = open(path, encoding='utf-8').read()
        for old, new, name in EDITS:
            assert src.count(old) == 1, name + ' (' + str(src.count(old)) + ') in ' + path
            src = src.replace(old, new)
        open(path, 'w', encoding='utf-8').write(src)
        print('patched', path, len(EDITS), 'edits')

if __name__ == '__main__':
    main()
