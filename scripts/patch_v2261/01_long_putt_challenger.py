#!/usr/bin/env python3
"""v2261 (Tyler 12/12): "I held the long putt at 34 ft but when Kevin measured his at 31 ft it said we split the pool.
It should have told him I was still leading."  The Long Putt box kept ONE distance for the round, so a second
player's measured putt silently overwrote the leader's distance (and a tap on "Split among tied" then tied them at
the shorter number).  Now a putt by anyone but the standing leader is a CHALLENGE: it only changes the box when it is
longer (new leader) or exactly equal (tie); a shorter one leaves the leader alone and says so.  A camera measurement
taken while a distance stands asks whose putt it was before it changes anything."""
import sys
EDITS = [
("""function renderLongPuttEntry() {
  const g = state.game;
  const ctr = $('longputt-entry-section');""",
"""var _bgLpAsk = null;   // v2261: { code, pid } = a challenger picked, waiting for his distance; { code, ft, in, via } = a measured putt waiting for a name
function bgLpInches(x) { return (Number(x && x.ft) || 0) * 12 + (Number(x && x.in) || 0); }
/* A putt by `pid` of ft/in against the standing long putt d. Longer -> he leads; equal -> tied (d.co); shorter -> nothing
   changes. The leader's own putt only ever raises his distance. Returns 'lead' | 'tie' | 'keep' and says what happened. */
function bgLpChallenge(g, d, pid, ft, inch, via) {
  const nm = id => { try { const p = (g.players || []).find(x => x && x.id === id); return p ? displayFirst(p, g.players) : 'He'; } catch (e) { return 'He'; } };
  const say = (m, k) => { try { showToast(m, k); } catch (e) {} };
  const mine = { ft: ft, in: inch }, cur = { ft: d.ft, in: d.in };
  const a = bgLpInches(mine), b = bgLpInches(cur);
  const fm = x => ctpFmtDist({ ft: x.ft, in: x.in });
  if (a > b) {
    const was = d.pid;
    d.pid = pid; d.ft = ft; d.in = inch; d.via = (via === 'ar') ? 'ar' : 'manual'; d.at = Date.now();
    try { delete d.co; } catch (e) {}
    say(was === pid ? (nm(pid) + '\\u2019s long putt is now ' + fm(mine)) : (nm(pid) + ' takes the long putt lead at ' + fm(mine) + ' (' + nm(was) + ' had ' + fm(cur) + ')'));
    return 'lead';
  }
  if (a === b && pid !== d.pid) {
    const co = (Array.isArray(d.co) ? d.co : []).filter(x => x && x !== d.pid);
    if (co.indexOf(pid) < 0) co.push(pid);
    d.co = co; d.at = Date.now();
    say(nm(pid) + ' ties ' + nm(d.pid) + ' at ' + fm(cur) + ' \\u2014 the prize pool splits');
    return 'tie';
  }
  say(pid === d.pid ? (nm(pid) + '\\u2019s ' + fm(cur) + ' still stands') : (nm(d.pid) + ' still leads at ' + fm(cur) + ' \\u2014 ' + nm(pid) + '\\u2019s ' + fm(mine) + ' doesn\\u2019t beat it'), 'warn');
  return 'keep';
}
function renderLongPuttEntry() {
  const g = state.game;
  const ctr = $('longputt-entry-section');""", "helpers"),
("""    html += `<span class="junk-chip bg-pchip ${hd.pid === p.id ? 'active' : ''}" data-lp-pid="${p.id}">${bgPChipInner(p, g)}</span>`;
  });
  html += `</div>`;
  if (hd.pid) html += bgPrizeTieRowHtml(g, hd, 'lp', g.players);   // v2002 (matrix POOLS-7): mark an exact tie
  if (hd.pid) {
    html += `<div class="bg-dist-row" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:10px;min-width:0;max-width:100%">
      <span style="font-size:12px;font-weight:500">Distance:</span>
      ${bgDistInputsHtml('lp', hd)}
      ${bgMeasureBtnHtml('lp')}
      ${hd.ft != null ? `<span style="margin-left:auto;font-weight:700;color:var(--gold);white-space:nowrap">${ctpFmtDist(hd)}</span>` : ''}
    </div>`;
  }
  html += `</div>`;""",
"""    html += `<span class="junk-chip bg-pchip ${hd.pid === p.id ? 'active' : ''}${_lpChal && _lpChal.id === p.id ? ' bg-lp-chal' : ''}" data-lp-pid="${p.id}">${bgPChipInner(p, g)}</span>`;
  });
  html += `</div>`;
  if (hd.pid && !_lpAsk) html += bgPrizeTieRowHtml(g, hd, 'lp', g.players);   // v2002 (matrix POOLS-7): mark an exact tie
  if (hd.pid) {
    html += `<div class="bg-dist-row" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:10px;min-width:0;max-width:100%">
      <span style="font-size:12px;font-weight:500">${_lpChal ? escapeHtml(displayFirst(_lpChal, g.players)) + '\\u2019s putt:' : 'Distance:'}</span>
      ${bgDistInputsHtml('lp', _lpChal ? { ft: null, in: null } : hd)}
      ${bgMeasureBtnHtml('lp')}
      ${hd.ft != null ? `<span style="margin-left:auto;font-weight:700;color:var(--gold);white-space:nowrap">${ctpFmtDist(hd)}</span>` : ''}
    </div>`;
    if (_lpAsk) {
      const _ldr = g.players.find(p => p && p.id === hd.pid);
      const _ln = _ldr ? displayFirst(_ldr, g.players) : '';
      html += '<div class="small-text bg-lp-hint" style="margin-top:8px;font-weight:600">'
        + (_lpChal ? escapeHtml(_ln + ' leads at ' + ctpFmtDist({ ft: hd.ft, in: hd.in }) + '. Enter ' + displayFirst(_lpChal, g.players) + '\\u2019s distance \\u2014 it has to beat that to take the lead.')
                   : escapeHtml('Tap who made the ' + ctpFmtDist({ ft: _lpAsk.ft, in: _lpAsk.in }) + ' putt. ' + _ln + ' leads at ' + ctpFmtDist({ ft: hd.ft, in: hd.in }) + '.'))
        + '</div>';
    }
  }
  html += `</div>`;""", "render"),
("""  const _lpcfg = bgSideCfg(g, 'longPutt');   // v912: group games live in g.groupGames
  if (!_lpcfg) return;
  if (!g.longPuttData) g.longPuttData = { pid: null, ft: null, in: null };
  const hd = g.longPuttData;""",
"""  const _lpcfg = bgSideCfg(g, 'longPutt');   // v912: group games live in g.groupGames
  if (!_lpcfg) return;
  if (!g.longPuttData) g.longPuttData = { pid: null, ft: null, in: null };
  const hd = g.longPuttData;
  // v2261: a challenge only exists against a standing distance on this round
  if (_bgLpAsk && (_bgLpAsk.code !== g.code || !hd.pid || hd.ft == null)) _bgLpAsk = null;
  const _lpAsk = _bgLpAsk;
  const _lpChal = (_lpAsk && _lpAsk.pid) ? (g.players.find(p => p && p.id === _lpAsk.pid) || null) : null;""", "state"),
("""        if (!gg.longPuttData || typeof gg.longPuttData !== 'object') gg.longPuttData = { pid: null, ft: null, in: null };
        const d = gg.longPuttData;
        d.pid = (d.pid === pid) ? null : pid;""",
"""        if (!gg.longPuttData || typeof gg.longPuttData !== 'object') gg.longPuttData = { pid: null, ft: null, in: null };
        const d = gg.longPuttData;
        /* v2261: with a distance standing, a tap on a name is "this is whose putt it was", never a silent change of leader */
        if (d.pid && d.ft != null) {
          const _ask = (_bgLpAsk && _bgLpAsk.code === gg.code) ? _bgLpAsk : null;
          try { const _ae = document.activeElement; if (_ae && (_ae.id === 'lp-ft' || _ae.id === 'lp-in')) _ae.blur(); } catch (e) {}
          if (_ask && _ask.ft != null) {   // a measured putt was waiting for its name
            _bgLpAsk = { code: gg.code, pid: pid };
            return saveDist(_ask.via, { ft: _ask.ft, in: _ask.in });
          }
          if (pid !== d.pid) { _bgLpAsk = (_ask && _ask.pid === pid) ? null : { code: gg.code, pid: pid }; try { renderLongPuttEntry(); } catch (e) {} return; }
          if (_ask) { _bgLpAsk = null; try { renderLongPuttEntry(); } catch (e) {} return; }   // tapping the leader backs out of a challenge
        }
        d.pid = (d.pid === pid) ? null : pid;""", "chip tap"),
("""  const saveDist = async (via) => {""",
"""  const saveDist = async (via, _fixed) => {""", "saveDist sig"),
("""    g.longPuttData.ft = ft; g.longPuttData.in = inch;
    g.longPuttData.via = (via === 'ar') ? 'ar' : 'manual';   // v1952: how it was entered""",
"""    if (_fixed) { ft = _fixed.ft; inch = _fixed.in; }   // v2261: a measured putt that waited for its name
    let _lpDone = false;
    try {
      const _d0 = g.longPuttData, _ask = (_bgLpAsk && _bgLpAsk.code === g.code) ? _bgLpAsk : null;
      if (_d0 && _d0.pid && _d0.ft != null) {
        if (_ask && _ask.pid) {
          if (ft == null) return false;
          _bgLpAsk = null;
          const _o = bgLpChallenge(g, _d0, _ask.pid, ft, inch, via);
          try { const _ae = document.activeElement; if (_ae && (_ae.id === 'lp-ft' || _ae.id === 'lp-in')) _ae.blur(); } catch (e) {}
          try { renderLongPuttEntry(); } catch (e) {}
          if (_o === 'keep') return false;
          ft = g.longPuttData.ft; inch = g.longPuttData.in;
          _lpDone = true;
        } else if (via === 'ar' && ft != null) {
          _bgLpAsk = { code: g.code, ft: ft, in: inch, via: 'ar' };
          try { renderLongPuttEntry(); } catch (e) {}
          try { showToast('Tap who made the ' + ctpFmtDist({ ft: ft, in: inch }) + ' putt'); } catch (e) {}
          return false;
        }
      }
    } catch (e) { try { console.warn('long putt challenge', e); } catch (e2) {} }
    if (!_lpDone) {
    g.longPuttData.ft = ft; g.longPuttData.in = inch;
    g.longPuttData.via = (via === 'ar') ? 'ar' : 'manual';   // v1952: how it was entered
    }""", "saveDist challenge"),
("""    if (typeof save === 'function') await save('ar'); """,
"""    if (typeof save === 'function') { const _sr = await save('ar'); if (_sr === false) return; }   // v2261: false = not recorded (the card has said why)
    """, "measure: no 'recorded' toast when nothing was recorded"),
("""  .junk-chip.active{ background:var(--bg-brand); color:var(--bg-text-inverse); border-color:var(--bg-brand); }""",
"""  .junk-chip.active{ background:var(--bg-brand); color:var(--bg-text-inverse); border-color:var(--bg-brand); }
  .junk-chip.bg-lp-chal{ border:2px dashed var(--bg-brand); }""", "css"),
]
for path in sys.argv[1:]:
    src = open(path, encoding='utf-8').read()
    for old, new, name in EDITS:
        assert src.count(old) == 1, (path, name, src.count(old))
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)
