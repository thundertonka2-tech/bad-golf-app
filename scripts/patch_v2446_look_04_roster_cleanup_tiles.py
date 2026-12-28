#!/usr/bin/env python3
# v2446 look 04 (Tyler 12/28) -- Friends > Clean up roster gets the tile look and player bubbles (it was plain text lines).
#   * the count, each suggested merge and the roster list are tiles (same border / radius as the tournament carts tiles)
#   * every player is a bubble + name + his handicap / rounds line; players read A to Z (the suggested keeper is still pre-picked)
#   * the row you pick shows a tick and a "Keep" pill (a shape and a word, not a colour alone)
#   * Skip / Merge into keeper are 44 px tall (they were 36)
#   * the roster list's title is "Roster contents (N)" (no leading emoji, no "tap to see" help text)
# Looks only: what is suggested, what Merge / Skip do and what is saved are untouched.
#   python3 scripts/patch_v2446_look_04_roster_cleanup_tiles.py        (run from the repo root; patches both files; safe to run twice)
import sys
FILES = ['golf-app.html', 'www/index.html']
CSS_ANCHOR = '.bg-shx-ttl { padding-right: 48px !important; }\n'
CSS = ('/* v2446 (Tyler 12/28): Clean up roster -- tiles + player bubbles (values copied from the tournament carts tiles, .t2c-grp / .t2c-row / .t2c-ck) */\n'
 '#cleanup-modal .bg-rcu-tile{border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin-bottom:10px;background:var(--bg-surface)}\n'
 '#cleanup-modal .bg-rcu-stat{font-size:15px} #cleanup-modal .bg-rcu-m{display:block;font-size:12px;color:var(--text-muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
 '#cleanup-modal .bg-rcu-why{font-size:13px;color:var(--text-muted);padding-bottom:8px;border-bottom:1px solid var(--border)}\n'
 '#cleanup-modal .bg-rcu-row{position:relative;display:flex;align-items:center;gap:10px;min-height:52px;box-sizing:border-box;padding:6px 2px;margin:0;border-top:1px solid var(--border);font-weight:400}\n'
 '#cleanup-modal .bg-rcu-why + .bg-rcu-row, #cleanup-modal .bg-rcu-list > .bg-rcu-row:first-child{border-top:0}\n'
 '#cleanup-modal label.bg-rcu-row{cursor:pointer}\n'
 '#cleanup-modal .bg-rcu-row > input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}\n'
 '#cleanup-modal .bg-rcu-pn{flex:1;min-width:0}\n'
 '#cleanup-modal .bg-rcu-n{display:flex;align-items:center;gap:6px;min-width:0;font-size:16px;font-weight:600;color:var(--bg-text)} #cleanup-modal .bg-rcu-n > span:first-child{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
 '#cleanup-modal .bg-rcu-keep{display:none;flex:0 0 auto} #cleanup-modal .bg-rcu-row > input:checked ~ .bg-rcu-pn .bg-rcu-keep{display:inline-flex}\n'
 '#cleanup-modal .bg-rcu-ck{flex:0 0 28px;width:28px;height:28px;box-sizing:border-box;border-radius:50%;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;line-height:1;color:#fff}\n'
 '#cleanup-modal .bg-rcu-row > input:checked ~ .bg-rcu-ck{background:var(--bg-success);border-color:var(--bg-success)} #cleanup-modal .bg-rcu-row > input:checked ~ .bg-rcu-ck::after{content:"\\2713"}\n'
 '#cleanup-modal .bg-rcu-row > input:focus-visible ~ .bg-rcu-ck{outline:2px solid var(--accent);outline-offset:2px}\n'
 '#cleanup-modal .bg-rcu-acts{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:8px} #cleanup-modal .bg-rcu-acts .bg-btn{min-height:44px;min-width:0}\n'
 '#cleanup-modal details.bg-rcu-tile > summary{cursor:pointer;min-height:44px;box-sizing:border-box;display:flex;align-items:center;font-size:15px;font-weight:700;color:var(--bg-text);margin:-10px -12px;padding:0 12px;list-style:none} #cleanup-modal details.bg-rcu-tile > summary::-webkit-details-marker{display:none}\n'
 '#cleanup-modal details.bg-rcu-tile > summary::after{content:"\\203A";margin-left:auto;font-size:20px;color:var(--text-muted);transition:transform .15s} #cleanup-modal details.bg-rcu-tile[open] > summary::after{transform:rotate(90deg)}\n'
 '#cleanup-modal details.bg-rcu-tile[open] > summary{margin-bottom:0;border-bottom:1px solid var(--border)} #cleanup-modal .bg-rcu-list{max-height:300px;overflow-y:auto}\n')
EDITS = [
 # 1. the count tile
 ('''    <div style="padding:10px;background:var(--surface-2);border-radius:8px;margin-bottom:12px;font-size:13px">
      <div><strong>${roster.length}</strong> player${roster.length === 1 ? '' : 's'} in roster</div>
      <div style="color:var(--text-muted);font-size:11px;margin-top:2px">''',
  '''    <div class="bg-rcu-tile bg-rcu-stat">
      <div><strong>${roster.length}</strong> player${roster.length === 1 ? '' : 's'} in roster</div>
      <div class="bg-rcu-m">''', 'count tile'),
 # 2. a bubble helper + the roster list rows
 ('''    const rows = sorted.map(p => {
      const full = displayFull(p) || p.firstName || '?';
      const rounds = (p.scoreHistory || []).length;
      return `<div style="display:flex;justify-content:space-between;padding:4px 8px;border-bottom:1px solid var(--border);font-size:12px">
        <span>${escAttr(full)}</span>
        <span style="color:var(--text-muted)">HCP ${p.hcp != null ? p.hcp : '—'} · ${rounds}r</span>
      </div>`;
    }).join('');''',
  '''    const rows = sorted.map(p => {
      const full = displayFull(p) || p.firstName || '?';
      const rounds = (p.scoreHistory || []).length;
      return `<div class="bg-rcu-row">${_rcuAv(p)}<div class="bg-rcu-pn"><div class="bg-rcu-n"><span data-noi18n>${escAttr(full)}</span></div>
        <span class="bg-rcu-m">HCP ${p.hcp != null ? p.hcp : '—'} · ${rounds}r</span></div>
      </div>`;
    }).join('');''', 'roster list rows'),
 ('''      <details style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:8px">
        <summary style="cursor:pointer;font-size:12px;color:var(--text-muted);font-weight:600">
          📋 Roster contents (${roster.length}) — tap to see what's actually saved
        </summary>
        <div style="margin-top:6px;max-height:240px;overflow-y:auto">${rows}</div>
      </details>''',
  '''      <details class="bg-rcu-tile">
        <summary>Roster contents (${roster.length})</summary>
        <div class="bg-rcu-list">${rows}</div>
      </details>''', 'roster list tile'),
 ('''  function buildRosterDump() {
    if (!roster.length) return '';''',
  '''  /* v2446 (Tyler 12/28): tile look + player bubbles; players read A to Z */
  const _rcuAv = p => { try { return bgAvCircleHtml(p, 'bg-ss-av bg-nma', 'bg-ss-av-photo', null, false); } catch (e) { return ''; } };
  const _rcuAz = l => { try { return (l || []).slice().sort((a, b) => String(displayFull(a) || a.firstName || '').localeCompare(String(displayFull(b) || b.firstName || ''), undefined, { sensitivity: 'base', numeric: true })); } catch (e) { return l || []; } };
  function buildRosterDump() {
    if (!roster.length) return '';''', 'bubble + A-Z helpers'),
 # 3. a suggested merge: bubble rows, A to Z, the keeper pre-picked
 ('''    const rowsHtml = sug.candidates.map((p, i) => {
      const rounds = (p.scoreHistory || []).length;
      const lastUsed = p.lastUsed
        ? new Date(p.lastUsed).toLocaleDateString()
        : '—';
      const isWinner = i === 0;
      return `
        <label class="cleanup-row" style="display:flex;align-items:center;gap:8px;padding:8px;border-radius:6px;background:${isWinner ? 'var(--accent-soft, rgba(34,139,34,0.08))' : 'var(--surface-2)'};margin-bottom:4px;cursor:pointer">
          <input type="radio" name="cleanup-winner-${sugIdx}" value="${escAttr(rosterKey(p))}" ${isWinner ? 'checked' : ''} style="margin:0;flex-shrink:0">
          <div style="flex:1;min-width:0">
            <div style="font-weight:600;font-size:14px">${escAttr(displayFull(p) || p.firstName || '?')}${isWinner ? ' <span class="small-text" style="color:var(--accent);font-weight:600;font-size:10px;background:var(--accent-soft, rgba(34,139,34,0.15));padding:1px 6px;border-radius:8px">KEEP</span>' : ''}</div>
            <div class="small-text" style="color:var(--text-muted);font-size:11px">
              HCP ${p.hcp != null ? p.hcp : '—'} · ${rounds} round${rounds === 1 ? '' : 's'} · last used ${lastUsed}
            </div>
          </div>
        </label>
      `;
    }).join('');''',
  '''    const rowsHtml = _rcuAz(sug.candidates).map((p) => {
      const rounds = (p.scoreHistory || []).length;
      const lastUsed = p.lastUsed
        ? new Date(p.lastUsed).toLocaleDateString()
        : '—';
      const isWinner = rosterKey(p) === winnerKey;
      return `
        <label class="cleanup-row bg-rcu-row">
          <input type="radio" name="cleanup-winner-${sugIdx}" value="${escAttr(rosterKey(p))}" ${isWinner ? 'checked' : ''}>
          ${_rcuAv(p)}
          <div class="bg-rcu-pn">
            <div class="bg-rcu-n"><span data-noi18n>${escAttr(displayFull(p) || p.firstName || '?')}</span><span class="bg-pill bg-rcu-keep">Keep</span></div>
            <span class="bg-rcu-m">
              HCP ${p.hcp != null ? p.hcp : '—'} · ${rounds} round${rounds === 1 ? '' : 's'} · last used ${lastUsed}
            </span>
          </div>
          <span class="bg-rcu-ck" aria-hidden="true"></span>
        </label>
      `;
    }).join('');''', 'suggested merge rows'),
 ('''      <div class="card" style="padding:12px;margin-bottom:10px;border:1px solid var(--border);border-radius:10px" data-sug-idx="${sugIdx}">
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px">${escAttr(sug.reason)}</div>
        ${rowsHtml}
        <div style="display:flex;gap:6px;margin-top:8px">
          <button class="bg-btn bg-btn--sm small" data-action="skip" data-sug-idx="${sugIdx}" style="flex:1">Skip</button>
          <button class="bg-btn bg-btn--primary bg-btn--sm small primary" data-action="merge" data-sug-idx="${sugIdx}" style="flex:1">Merge into keeper</button>
        </div>
      </div>''',
  '''      <div class="card bg-rcu-tile" data-sug-idx="${sugIdx}">
        <div class="bg-rcu-why">${escAttr(sug.reason)}</div>
        ${rowsHtml}
        <div class="bg-rcu-acts">
          <button type="button" class="bg-btn" data-action="skip" data-sug-idx="${sugIdx}">Skip</button>
          <button type="button" class="bg-btn bg-btn--primary primary" data-action="merge" data-sug-idx="${sugIdx}">Merge into keeper</button>
        </div>
      </div>''', 'suggested merge tile'),
 ('''  container.innerHTML = statsHtml + cardsHtml;

  // Wire merge / skip buttons''',
  '''  container.innerHTML = statsHtml + cardsHtml + buildRosterDump();   // v2446: the roster list sits under the suggestions too

  // Wire merge / skip buttons''', 'roster list under the suggestions'),
]
for path in FILES:
    src = open(path, encoding='utf-8').read(); done = 0
    if CSS in src: done += 1
    else:
        assert src.count(CSS_ANCHOR) == 1, 'style anchor: expected exactly 1 in %s, found %d' % (path, src.count(CSS_ANCHOR))
        src = src.replace(CSS_ANCHOR, CSS_ANCHOR + CSS)
    for old, new, name in EDITS:
        if new in src: done += 1; continue
        assert src.count(old) == 1, '%s: expected exactly 1 in %s, found %d' % (name, path, src.count(old))
        src = src.replace(old, new)
    if done == len(EDITS) + 1: print('already applied: ' + path); continue
    open(path, 'w', encoding='utf-8').write(src); print('patched: ' + path)
sys.exit(0)
