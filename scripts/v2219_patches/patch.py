import sys
P = []
def add(old, new, name, n=1): P.append((old, new, name, n))
add("""const BG_BUILD = 'v2026.11.2218';""", """const BG_BUILD = 'v2026.11.2219';""", 'build')
add("""<!--BGVER=v2026.11.2218-->""", """<!--BGVER=v2026.11.2219-->""", 'bgver')

# ---- setup options ----
add("""              <select id="banker-par3-press">
                <option value="off" selected>Normal — every press doubles</option>
                <option value="on">First press on a par 3 TRIPLES, then presses double</option>
              </select>
            </div>""",
"""              <select id="banker-par3-press">
                <option value="off" selected>Normal — every press doubles</option>
                <option value="on">Mid-air triple press — the first press on a par 3 TRIPLES, then presses double</option>
                <option value="auto">Automatic triple — every par 3 is worth 3× before anyone tees off</option>
              </select>
            </div>
            <!-- v2219 (Tyler 12/4): more of the standard Banker variations -->
            <div class="field" style="margin-top:8px">
              <label for="banker-press-holes">When can players press?</label>
              <select id="banker-press-holes">
                <option value="all" selected>Any hole</option>
                <option value="par3">Par 3s only (keeps the math simple)</option>
              </select>
            </div>
            <div class="field" style="margin-top:8px">
              <label for="banker-ctp-bank">Closest to the pin takes the bank</label>
              <select id="banker-ctp-bank">
                <option value="off" selected>Off</option>
                <option value="on">On — whoever is closest on a par 3 banks the next hole, then the rotation resumes</option>
              </select>
            </div>
            <div class="field" style="margin-top:8px">
              <label for="banker-pays-double">Banker pays double</label>
              <select id="banker-pays-double">
                <option value="off" selected>Off — win or lose, it's the same value</option>
                <option value="par3">On par 3s — the banker pays 2× when he loses, wins 1×</option>
                <option value="all">Every hole — the banker pays 2× when he loses, wins 1×</option>
              </select>
            </div>""", 'html')
add("""    if (_p3 && !_p3.dataset.bgRestored) { var _pv = localStorage.getItem('golf:banker-par3-press'); if (_pv === 'on' || _pv === 'off') _p3.value = _pv; _p3.dataset.bgRestored = '1'; }""",
"""    if (_p3 && !_p3.dataset.bgRestored) { var _pv = localStorage.getItem('golf:banker-par3-press'); if (_pv === 'on' || _pv === 'off' || _pv === 'auto') _p3.value = _pv; _p3.dataset.bgRestored = '1'; }""", 'restore')
add("""    if ($('banker-par3-press')) $('banker-par3-press').value = games.banker.par3TriplePress ? 'on' : 'off';""",
"""    if ($('banker-par3-press')) $('banker-par3-press').value = games.banker.par3Auto ? 'auto' : (games.banker.par3TriplePress ? 'on' : 'off');
    if ($('banker-press-holes')) $('banker-press-holes').value = games.banker.pressPar3Only ? 'par3' : 'all';   // v2219
    if ($('banker-ctp-bank')) $('banker-ctp-bank').value = games.banker.ctpBank ? 'on' : 'off';
    if ($('banker-pays-double')) $('banker-pays-double').value = (games.banker.paysDouble === 'par3' || games.banker.paysDouble === 'all') ? games.banker.paysDouble : 'off';""", 'apply')
add("""      par3TriplePress: !!($('banker-par3-press') && $('banker-par3-press').value === 'on')
    };""",
"""      par3TriplePress: !!($('banker-par3-press') && $('banker-par3-press').value === 'on'),
      // v2219 (Tyler 12/4): Automatic par-3 triple, presses on par 3s only, CTP takes the bank, banker pays double
      par3Auto: !!($('banker-par3-press') && $('banker-par3-press').value === 'auto'),
      pressPar3Only: !!($('banker-press-holes') && $('banker-press-holes').value === 'par3'),
      ctpBank: !!($('banker-ctp-bank') && $('banker-ctp-bank').value === 'on'),
      paysDouble: ($('banker-pays-double') && ($('banker-pays-double').value === 'par3' || $('banker-pays-double').value === 'all')) ? $('banker-pays-double').value : ''
    };""", 'gather')

# ---- engine ----
add("""function _bgBankerPressMult(cfg, par, press, bankerRepresses) {
  const reps = bankerRepresses || 0;
  // An explicitly set multiplier is a manual override — leave it exactly as it was.
  if (press && press.multiplier) return press.multiplier * Math.pow(2, reps);
  let own = 0;
  if (press) {
    if (press.pressed === true) own = 1;
    else if (press.pressCount) own = press.pressCount;
  }
  if (!!(cfg && cfg.par3TriplePress) && par === 3) {
    const n = own + reps;                      // every press on THIS pairing
    return n > 0 ? 3 * Math.pow(2, n - 1) : 1; // first trebles, the rest double
  }
  return Math.pow(2, own + reps);              // identical to the previous behaviour
}""",
"""/* v2219 (Tyler 12/4): presses can be limited to par 3s; a par 3 can be worth 3x before anyone tees off; the
   banker can pay double when he loses. Everything multiplies (Tyler: "Everything multiplies"). */
function _bgBankerPressAllowed(cfg, par) { return !(cfg && cfg.pressPar3Only) || Number(par) === 3; }
function _bgBankerLossMult(cfg, par) { const d = cfg && cfg.paysDouble; return (d === 'all' || (d === 'par3' && Number(par) === 3)) ? 2 : 1; }
function _bgBankerPressMult(cfg, par, press, bankerRepresses) {
  const _ok = _bgBankerPressAllowed(cfg, par);           // v2219: presses only count where they are allowed
  const _auto = (cfg && cfg.par3Auto && Number(par) === 3) ? 3 : 1;   // v2219: automatic par-3 triple
  const reps = _ok ? (bankerRepresses || 0) : 0;
  if (!_ok) press = null;
  // An explicitly set multiplier is a manual override — leave it exactly as it was.
  if (press && press.multiplier) return press.multiplier * Math.pow(2, reps) * _auto;
  let own = 0;
  if (press) {
    if (press.pressed === true) own = 1;
    else if (press.pressCount) own = press.pressCount;
  }
  if (!!(cfg && cfg.par3TriplePress) && par === 3) {
    const n = own + reps;                      // every press on THIS pairing
    return (n > 0 ? 3 * Math.pow(2, n - 1) : 1) * _auto; // first trebles, the rest double
  }
  return Math.pow(2, own + reps) * _auto;      // identical to the previous behaviour
}""", 'press mult')
# calcBanker: blind only where presses are allowed; banker pays double on a loss
add("""      if (_bkMove.blind) mult *= 3;
      // Birdie auto-double (eagle auto-TRIPLE when that mode is on). Zero-sum: the""",
"""      if (_bkMove.blind && _bgBankerPressAllowed(cfg, par)) mult *= 3;   // v2219: no blind press where presses are off
      // Birdie auto-double (eagle auto-TRIPLE when that mode is on). Zero-sum: the""", 'calc blind')
add("""      let outcome = 'tie';
      if (_bkForf) {
        money[banker.id] -= wager;
        money[p.id] += wager;
        outcome = 'player';""",
"""      let outcome = 'tie';
      const _lossW = wager * _bgBankerLossMult(cfg, par);   // v2219: banker pays double when he loses
      if (_bgBankerLossMult(cfg, par) > 1) result.paysDouble = true;
      if (_bkForf) {
        money[banker.id] -= _lossW;
        money[p.id] += _lossW;
        outcome = 'player';""", 'calc forfeit')
for f in sys.argv[1:]:
    pass
add("""      } else if (playerNet < bankerNet) {
        money[banker.id] -= wager;
        money[p.id] += wager;
        outcome = 'player';
      }
      result.matchups.push({ player: p.name, playerId: p.id, wager, outcome, mult, bet: pBet, birdieDoubled, autoPressed });""",
"""      } else if (playerNet < bankerNet) {
        money[banker.id] -= _lossW;
        money[p.id] += _lossW;
        outcome = 'player';
      }
      result.matchups.push({ player: p.name, playerId: p.id, wager: (outcome === 'player' ? _lossW : wager), outcome, mult, bet: pBet, birdieDoubled, autoPressed });""", 'calc player win')
# the standings walker (second settle site)
add("""      let mult = _bgBankerPressMult(cfg, (g.pars && g.pars[h] != null) ? g.pars[h] : 4, press, bankerRepresses);
      if (_bkMoveS.blind) mult *= 3;   // v1193 blind press ×3; v1512: excludes the press-back""",
"""      const _parS = (g.pars && g.pars[h] != null) ? g.pars[h] : 4;
      let mult = _bgBankerPressMult(cfg, _parS, press, bankerRepresses);
      if (_bkMoveS.blind && _bgBankerPressAllowed(cfg, _parS)) mult *= 3;   // v1193 blind press ×3; v1512: excludes the press-back; v2219: not where presses are off""", 'walk blind')
add("""      if (_bkForfS) { money[banker.id] -= wager; money[p.id] += wager; return; }   // v2017 (decision 3): same as calcBanker""",
"""      const _lossS = wager * _bgBankerLossMult(cfg, _parS);   // v2219: banker pays double when he loses
      if (_bkForfS) { money[banker.id] -= _lossS; money[p.id] += _lossS; return; }   // v2017 (decision 3): same as calcBanker""", 'walk forfeit')
add("""      else if (pn < bn) { money[banker.id] -= wager; money[p.id] += wager; }
    });
  }
  return money;""",
"""      else if (pn < bn) { money[banker.id] -= _lossS; money[p.id] += _lossS; }
    });
  }
  return money;""", 'walk player win')
# ---- hole panel: no presses where they're off, and say what the par 3 rules are ----
add("""          const _sBl = hd.blindPress ? 3 : 1;""",
"""          const _sBl = (hd.blindPress && _bgBankerPressAllowed(cfg, _sPar)) ? 3 : 1;   // v2219""", 'banner blind')
add("""          if (_bkMoveL.blind) playerMult *= 3;   // v1193 ×3; v1512: excludes the press-back""",
"""          if (_bkMoveL.blind && _bgBankerPressAllowed(cfg, (g.pars && g.pars[h - 1] != null) ? g.pars[h - 1] : 4)) playerMult *= 3;   // v1193 ×3; v1512: excludes the press-back; v2219""", 'row blind')
add("""        const header = document.createElement('details');   // v2143: the rules fold away""",
"""        // v2219: presses limited to par 3s -> no press buttons on the other holes; the par-3 rules say themselves
        const _hPar = (g.pars && g.pars[h - 1] != null) ? Number(g.pars[h - 1]) : 4;
        playerBetsCtr.classList.toggle('bg-bk-nopress', !_bgBankerPressAllowed(cfg, _hPar));
        { const _notes = [];
          if (!_bgBankerPressAllowed(cfg, _hPar)) _notes.push('Presses are par 3s only');
          if (cfg.par3Auto && _hPar === 3) _notes.push('Par 3: every game is 3\\u00d7');
          if (cfg.par3TriplePress && _hPar === 3) _notes.push('Par 3: the first press triples');
          if (_bgBankerLossMult(cfg, _hPar) > 1) _notes.push('Banker pays 2\\u00d7 when he loses');
          if (_notes.length) { const nt = document.createElement('div'); nt.className = 'small-text bg-bk-rules'; nt.textContent = _notes.join(' \\u00b7 '); playerBetsCtr.appendChild(nt); } }
        const header = document.createElement('details');   // v2143: the rules fold away""", 'panel notes')
add("""        playerBetsCtr.appendChild(bankerRow);
""",
"""        playerBetsCtr.appendChild(bankerRow);
        // v2219 (Tyler 12/4): Closest to the pin takes the bank -- on a par 3 the group marks who was closest;
        // he banks the next hole and the rotation resumes after. A CTP game on this hole fills it in on its own.
        try {
          if (cfg.ctpBank && _hPar === 3) {
            const _ctpGame = (g.ctpData && g.ctpData[h] && g.ctpData[h].pid) ? g.ctpData[h].pid : null;
            const _ctpMine = hd.ctpPid || null;
            const _who = _ctpMine || _ctpGame;
            const cw = document.createElement('div');
            cw.className = 'bg-bk-ctp';
            const _ps = bgHoleParts(g, getParticipants(g, cfg), h);
            cw.innerHTML = '<div class="small-text"><strong>Closest to the pin</strong> \\u2014 banks the next hole' + (_ctpGame && !_ctpMine ? ' (from the CTP game)' : '') + '</div>'
              + '<div class="bg-bk-ctp-ps">' + _ps.map(p => '<button type="button" class="bg-btn bg-btn--sm small' + (_who === p.id ? ' active' : '') + '" data-ctp-bank="' + p.id + '" aria-pressed="' + (_who === p.id ? 'true' : 'false') + '">' + escapeHtml(displayFirst(p)) + '</button>').join('') + '</div>';
            playerBetsCtr.appendChild(cw);
            cw.querySelectorAll('[data-ctp-bank]').forEach(b => {
              b.onclick = async () => {
                const G = _bgLiveG(g); if (!G.bankerData) G.bankerData = { holes: {}, picks: {} }; if (!G.bankerData.holes) G.bankerData.holes = {};
                const H = G.bankerData.holes[h] || (G.bankerData.holes[h] = {});
                if (H.ctpPid === b.dataset.ctpBank) delete H.ctpPid; else H.ctpPid = b.dataset.ctpBank;
                _bgBkStamp(G, h, 'ctp');
                try { renderGameBanners(); } catch (e) {}
                await saveGame(G);
                try { renderGameBanners(); } catch (e) {}
              };
            });
          }
        } catch (e) {}
""", 'ctp panel')
# merge support for the stamped ctp field
add("""  if (key === 'blind') return hd.blindPress;
  if (key.indexOf('bet:') === 0)""",
"""  if (key === 'blind') return hd.blindPress;
  if (key === 'ctp') return hd.ctpPid;   // v2219
  if (key.indexOf('bet:') === 0)""", 'bkget')
add("""  if (key === 'blind') { if (val) hd.blindPress = true; else delete hd.blindPress; return; }
  if (key.indexOf('bet:') === 0) {""",
"""  if (key === 'blind') { if (val) hd.blindPress = true; else delete hd.blindPress; return; }
  if (key === 'ctp') { if (val) hd.ctpPid = val; else delete hd.ctpPid; return; }   // v2219
  if (key.indexOf('bet:') === 0) {""", 'bkset')
# who banks: the closest on the par 3 just played banks this hole
add("""  // v2017 (Banker full QA A1): the rotation is a TURN, walked in play order - see _bgBankerTurns.
  const _t = _bgBankerTurns(g, cfg)[hole];
  return _t ? _t.p : null;""",
"""  // v2219 (Tyler 12/4): Closest to the pin takes the bank -- the hole after a par 3 goes to whoever was closest on it
  // (the group's mark on the Banker panel, else the CTP game's winner). Only that one hole: the rotation resumes after.
  try {
    if (cfg.ctpBank) {
      const _seq = _bgPlaySeqOr(g, 18), _i = _seq.indexOf(Number(hole));
      const _prev = _i > 0 ? _seq[_i - 1] : null;
      if (_prev && g.pars && Number(g.pars[_prev - 1]) === 3) {
        const _bh = g.bankerData && g.bankerData.holes && g.bankerData.holes[_prev];
        const _cid = (_bh && _bh.ctpPid) || (g.ctpData && g.ctpData[_prev] && g.ctpData[_prev].pid) || null;
        const _cp = _cid ? participants.find(p => p.id === _cid) : null;
        if (_cp) return _cp;
      }
    }
  } catch (e) {}
  // v2017 (Banker full QA A1): the rotation is a TURN, walked in play order - see _bgBankerTurns.
  const _t = _bgBankerTurns(g, cfg)[hole];
  return _t ? _t.p : null;""", 'ctp bank')
add("""  .gps-mm .mm-lbl { font-size: 10px;""",
"""  /* v2219 Banker: no press buttons where presses are off; the CTP-takes-the-bank picker */
  .bg-bk-nopress .press-btn { display: none !important; }
  .bg-bk-rules { margin: 6px 0; font-weight: 700; color: var(--bg-brand, var(--accent)); }
  .bg-bk-ctp { margin-top: 10px; }
  .bg-bk-ctp-ps { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
  .gps-mm .mm-lbl { font-size: 10px;""", 'css')

for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    for old, new, name, n in P:
        c = s.count(old); assert c == n, (f, name, c); s = s.replace(old, new)
    open(f, 'w', encoding='utf-8').write(s); print('patched', f)
