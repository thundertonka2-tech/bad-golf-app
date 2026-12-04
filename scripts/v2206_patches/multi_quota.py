import sys
R = []
# 1. options markup: the "add another Quota bet" area inside the Quota options
R.append(("""            <div class="help-text">
              2+ players. Points each hole: Albatross 8, Eagle 6, Birdie 4, Par 2, Bogey 1, Double bogey+ 0.""",
"""            <!-- v2206 (Tyler 12/3: "we need to allow multiple quota games at one time"): more Quota bets on the same card -->
            <div id="quota-extra-wrap" class="bg-qx-wrap">
              <div id="quota-extra-list"></div>
              <button type="button" class="bg-btn bg-btn--sm bg-qx-add" id="quota-extra-add">+ Add another Quota bet</button>
              <div class="help-text bg-qx-help">Another Quota between players on this card (Kevin vs Roland, say). It settles on its own, alongside the one above.</div>
            </div>
            <div class="help-text">
              2+ players. Points each hole: Albatross 8, Eagle 6, Birdie 4, Par 2, Bogey 1, Double bogey+ 0."""))
# 2. save: build games.quotaMore from state.quotaExtras
R.append(("""    games.quota = qCfg;
  }
  if ($('game-team-quota').checked) {""",
"""    games.quota = qCfg;
    try {   // v2206: more Quota bets on this card
      const _qx = bgQuotaExtrasCfg(state.quotaExtras, players, qCfg);
      if (_qx.length) games.quotaMore = _qx;
    } catch (e) {}
  }
  if ($('game-team-quota').checked) {"""))
# 3. restore
R.append(("""    if (games.quota.quotaNames) {
      if (!state.quotaManual) state.quotaManual = {};
      Object.assign(state.quotaManual, games.quota.quotaNames);
    }
    updateQuotaUI();
  }""",
"""    if (games.quota.quotaNames) {
      if (!state.quotaManual) state.quotaManual = {};
      Object.assign(state.quotaManual, games.quota.quotaNames);
    }
    try { state.quotaExtras = (Array.isArray(games.quotaMore) ? games.quotaMore : []).map(c => ({ names: (c.participantNames || []).slice(), mode: c.mode === 'pool' ? 'pool' : 'perpoint', value: c.value != null ? c.value : 1, buyin: c.buyin != null ? c.buyin : 5, payout: c.payout || 'winner' })); } catch (e) { state.quotaExtras = []; }   // v2206
    updateQuotaUI();
  }"""))
# 4. reset on a fresh form
R.append(("""  // Reset multi-instance Match Play and Nassau lists — fresh on every new round
  state.matchInstances = [];
  state.nassauInstances = [];
""",
"""  // Reset multi-instance Match Play and Nassau lists — fresh on every new round
  state.matchInstances = [];
  state.nassauInstances = [];
  state.quotaExtras = [];   // v2206
"""))
# 5. updateQuotaUI repaints the extra list
R.append(("""  if (basis === 'manual') renderQuotaManualLists();
}

// Show/hide Team Quota settlement mode + manual-quota inputs.""",
"""  if (basis === 'manual') renderQuotaManualLists();
  try { renderQuotaExtras(); } catch (e) {}   // v2206
}

// Show/hide Team Quota settlement mode + manual-quota inputs."""))
# 6. engine: settle each extra Quota (computeAllGameMoney)
R.append(("""    potofgold: calcPotOfGold(g)
  };
  // v2009 (cross audit RL F9 / POOLS-2)""",
"""    potofgold: calcPotOfGold(g)
  };
  // v2206: more Quota bets on the same card -- each settles on its own under quotaX1, quotaX2 ...
  const _qxList = (g && !g._qxView) ? bgQuotaExtras(g) : [];
  _qxList.forEach(x => { try { results[x.key] = calcQuota(x.view); } catch (e) { results[x.key] = null; } });
  // v2009 (cross audit RL F9 / POOLS-2)"""))
R.append(("""    umbrella: 'Umbrella',
    potofgold: 'Pot of Gold'
  };
  // TOURNAMENT rounds: the scoring-screen units bubble""",
"""    umbrella: 'Umbrella',
    potofgold: 'Pot of Gold'
  };
  _qxList.forEach(x => { labels[x.key] = x.label; });   // v2206
  try { const _mq = bgQuotaMainLabel(g); if (_mq) labels.quota = _mq; } catch (e) {}   // v2206: a head-to-head reads "Quota: Tyler vs Kevin"
  // TOURNAMENT rounds: the scoring-screen units bubble"""))
# 7. board: a card per extra Quota + head-to-head label on the main one
R.append(("""  _bgPaintGameCards(g, results, false);
  try { _bgGtWatch();""",
"""  _bgPaintGameCards(g, results, false);
  try { bgQuotaBoardCards(g, results, gr); } catch (e) {}   // v2206
  try { _bgGtWatch();"""))
# 8. helpers + setup UI
ANCH = "function getCurrentSetupPlayers() {"
HELP = r"""/* v2206 (Tyler 12/3: "we need to allow multiple quota games at one time"): more Quota bets on one card.
   g.games.quotaMore = [{ mode, value, buyin, payout, net, basis, participants:[ids], participantNames:[names] }, ...]
   Each one is settled by calcQuota on a view of the round holding just that bet, filed as quotaX1, quotaX2 ... so the
   units, who-pays, per-game breakdown and the board all carry it as its own game "Quota: Kevin vs Roland". */
function bgQuotaExtras(g) {
  const out = [];
  try {
    const list = (g && g.games && Array.isArray(g.games.quotaMore)) ? g.games.quotaMore : [];
    const nm = s => normalizeNameSegment(String(s || '').trim());
    list.forEach((c, i) => {
      if (!c || typeof c !== 'object') return;
      let ps = [];
      if (Array.isArray(c.participantNames) && c.participantNames.length) ps = c.participantNames.map(n => (g.players || []).find(p => p && nm(p.name) === nm(n))).filter(Boolean);
      if (ps.length < 2 && Array.isArray(c.participants)) ps = (g.players || []).filter(p => p && c.participants.indexOf(p.id) >= 0);
      if (ps.length < 2) return;
      const cfg = Object.assign({}, c, { participants: ps.map(p => p.id) });
      const view = Object.assign({}, g, { games: { quota: cfg }, groupGames: null, _noGroupGames: true, _qxView: true });
      out.push({ key: 'quotaX' + (i + 1), cfg: cfg, view: view, players: ps, label: 'Quota: ' + ps.map(p => displayFirst(p, g.players)).join(' vs ') });
    });
  } catch (e) {}
  return out;
}
function bgQuotaMainLabel(g) {
  try {
    const c = g && g.games && g.games.quota; if (!c || c._t2field) return '';
    const ids = Array.isArray(c.participants) ? c.participants : [];
    const ps = (g.players || []).filter(p => p && ids.indexOf(p.id) >= 0);
    if (ps.length < 2 || ps.length >= (g.players || []).length) return '';
    return 'Quota: ' + ps.map(p => displayFirst(p, g.players)).join(' vs ');
  } catch (e) { return ''; }
}
/* Board: the main Quota card says who is in it when it is not the whole card, and each extra bet gets its own card
   in the same shape (points, points vs quota) right after it. */
function bgQuotaBoardCards(g, results, gr) {
  if (!g || !gr) return;
  const icon = () => { try { return (typeof bgGameIconHas === 'function' && bgGameIconHas('quota')) ? bgGameIconTagged('quota', 20, '') + ' ' : ''; } catch (e) { return ''; } };
  const holesN = (typeof roundHoles === 'function' ? roundHoles(g) : 18) || 18;
  const thruOf = p => { let n = 0; try { const a = (g.scores || {})[p.id] || []; for (let i = 0; i < holesN; i++) if (a[i] != null && a[i] !== '') n++; } catch (e) {} return n; };
  // the stakes in brackets (the tile reads them as its terms) and who is up in the pill
  const dress = (lblEl, valEl, label, cfg, ps, r) => {
    const pool = cfg.mode !== 'perpoint';
    const stake = pool ? ((Number(cfg.buyin) || 0) > 0 ? (cfg.buyin + ' entry') : 'no stakes') : ((Number(cfg.value) || 0) + ' a point');
    lblEl.innerHTML = icon() + escapeHtml(label + ' (' + stake + ')');
    if (!valEl || !r || !r.result || ps.length !== 2) return;
    const a = r.result[ps[0].id] || 0, b = r.result[ps[1].id] || 0, d = a - b;
    const done = !!g.finishedAt || ps.every(p => thruOf(p) >= holesN);
    const lead = d > 0 ? ps[0] : (d < 0 ? ps[1] : null), by = Math.abs(d);
    const any = ps.some(p => thruOf(p) > 0);
    if (any) valEl.textContent = lead ? (displayFirst(lead, g.players) + (done ? ' won (by ' + by + ')' : ' up ' + by)) : (done ? 'Tied' : 'All square');
  };
  const mq = bgQuotaMainLabel(g);
  const cards = Array.prototype.slice.call(gr.children);
  let anchor = null;
  cards.forEach(c => { try { const l = c.querySelector(':scope > .head .lbl'); if (!l || l.querySelector('.bg-grp-tag')) return; if (/^\W*Quota$/.test((l.textContent || '').trim()) || l.querySelector('[data-gk="quota"]')) { anchor = c; if (mq) { const cfg = g.games.quota; const ps = (g.players || []).filter(p => (cfg.participants || []).indexOf(p.id) >= 0); dress(l, c.querySelector(':scope > .head .val'), mq, cfg, ps, results && results.quota); } } } catch (e) {} });
  const xs = bgQuotaExtras(g);
  let after = anchor;
  xs.forEach(x => {
    const r = results && results[x.key];
    if (!r || !r.result) return;
    const ps = x.players.slice().sort((a, b) => (r.result[b.id] || 0) - (r.result[a.id] || 0));
    const div = document.createElement('div');
    div.className = 'game-result';
    div.innerHTML = '<div class="head"><span class="lbl"></span><span class="val">points vs quota</span></div>'
      + ps.map(p => { const pts = r.points[p.id] || 0, res = r.result[p.id] || 0; return '<div class="sub">' + displayFull(p) + ': ' + pts + ' pts (' + (res > 0 ? '+' : '') + res + ')</div>'; }).join('');
    dress(div.querySelector('.lbl'), div.querySelector('.val'), x.label, x.cfg, x.players, r);
    if (after && after.parentNode === gr) gr.insertBefore(div, after.nextSibling); else gr.appendChild(div);
    after = div;
  });
}
/* Setup: state.quotaExtras = [{ names:[...], mode, value, buyin, payout }] -> the saved games.quotaMore list. */
function bgQuotaExtrasCfg(extras, players, main) {
  const out = [];
  (Array.isArray(extras) ? extras : []).forEach(x => {
    if (!x || !Array.isArray(x.names)) return;
    const nm = x.names.filter((n, i, a) => a.indexOf(n) === i && (players || []).some(p => p.name === n));
    if (nm.length < 2) return;
    const mode = x.mode === 'pool' ? 'pool' : 'perpoint';
    const c = { mode: mode, net: true, basis: (main && main.basis) || 'auto',
      value: mode === 'perpoint' ? (parseFloat(x.value) || 0) : 0, buyin: mode === 'pool' ? (parseFloat(x.buyin) || 0) : 0,
      payout: mode === 'pool' ? (x.payout || 'winner') : 'winner',
      participants: nm.map(n => players.find(p => p.name === n).id), participantNames: nm };
    if (main && main.quotas) { c.quotas = main.quotas; c.quotaNames = main.quotaNames; }
    out.push(c);
  });
  return out;
}
function renderQuotaExtras() {
  const box = document.getElementById('quota-extra-list'); if (!box) return;
  if (!Array.isArray(state.quotaExtras)) state.quotaExtras = [];
  const players = (typeof getCurrentSetupPlayers === 'function') ? getCurrentSetupPlayers() : [];
  const names = players.map(p => p.name);
  box.innerHTML = state.quotaExtras.map((x, i) => {
    const sel = new Set((x.names || []).filter(n => names.indexOf(n) >= 0));
    const pool = x.mode === 'pool';
    return '<div class="bg-qx-card" data-i="' + i + '">'
      + '<div class="bg-qx-hd"><span>Quota bet ' + (i + 2) + '</span><button type="button" class="bg-btn bg-btn--sm bg-qx-del" data-i="' + i + '" aria-label="Remove this Quota bet">Remove</button></div>'
      + '<div class="bg-qx-ps" role="group" aria-label="Players in this bet">' + players.map(p => '<button type="button" class="bg-btn bg-btn--sm bg-qx-p' + (sel.has(p.name) ? ' on' : '') + '" data-i="' + i + '" data-n="' + escapeHtml(p.name) + '" aria-pressed="' + (sel.has(p.name) ? 'true' : 'false') + '">' + escapeHtml(displayFirst(p, players)) + '</button>').join('') + '</div>'
      + '<div class="bg-qx-row"><label>Mode <select class="bg-qx-mode" data-i="' + i + '"><option value="perpoint"' + (pool ? '' : ' selected') + '>Per point</option><option value="pool"' + (pool ? ' selected' : '') + '>Entry pool</option></select></label>'
      + (pool ? '<label>Entry <input type="number" class="bg-qx-buyin" data-i="' + i + '" min="0" step="1" value="' + escapeHtml(String(x.buyin != null ? x.buyin : 5)) + '"></label>'
              : '<label>Units a point <input type="number" class="bg-qx-val" data-i="' + i + '" min="0" step="0.5" value="' + escapeHtml(String(x.value != null ? x.value : 1)) + '"></label>')
      + '</div>'
      + (sel.size < 2 ? '<div class="help-text bg-qx-need">Pick at least 2 players.</div>' : '')
      + '</div>';
  }).join('');
  if (!box._bgQxWired) {
    box._bgQxWired = true;
    const wrap = document.getElementById('quota-extra-wrap') || box;
    wrap.addEventListener('click', e => {
      try {
        const t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
        if (t.id === 'quota-extra-add') { state.quotaExtras.push({ names: [], mode: 'perpoint', value: 1, buyin: 5, payout: 'winner' }); renderQuotaExtras(); return; }
        const i = Number(t.dataset.i); const x = state.quotaExtras[i]; if (!x) return;
        if (t.classList.contains('bg-qx-del')) { state.quotaExtras.splice(i, 1); renderQuotaExtras(); return; }
        if (t.classList.contains('bg-qx-p')) { const n = t.dataset.n; x.names = x.names || []; const k = x.names.indexOf(n); if (k >= 0) x.names.splice(k, 1); else x.names.push(n); renderQuotaExtras(); }
      } catch (e2) {}
    });
    wrap.addEventListener('change', e => {
      try {
        const t = e.target; const i = Number(t.dataset && t.dataset.i); const x = state.quotaExtras[i]; if (!x) return;
        if (t.classList.contains('bg-qx-mode')) { x.mode = t.value === 'pool' ? 'pool' : 'perpoint'; renderQuotaExtras(); }
        else if (t.classList.contains('bg-qx-val')) x.value = parseFloat(t.value) || 0;
        else if (t.classList.contains('bg-qx-buyin')) x.buyin = parseFloat(t.value) || 0;
      } catch (e2) {}
    });
    wrap.addEventListener('input', e => {
      try { const t = e.target; const x = state.quotaExtras[Number(t.dataset && t.dataset.i)]; if (!x) return;
        if (t.classList.contains('bg-qx-val')) x.value = parseFloat(t.value) || 0; else if (t.classList.contains('bg-qx-buyin')) x.buyin = parseFloat(t.value) || 0; } catch (e2) {}
    });
  }
}
try { window.bgQuotaExtras = bgQuotaExtras; window.renderQuotaExtras = renderQuotaExtras; } catch (e) {}
"""
R.append((ANCH, HELP + ANCH))
# 9. player list changes repaint the chips
R.append(("""function renderParticipantPickers() {
  // v1033: see updateGameVisibilityForPlayerCount""",
"""function renderParticipantPickers() {
  try { setTimeout(function () { try { renderQuotaExtras(); } catch (e) {} }, 0); } catch (e) {}   // v2206: the extra Quota bets' player chips follow the player list
  // v1033: see updateGameVisibilityForPlayerCount"""))
# 10. CSS
CA = "  .bg-fb-empty{font-size:13px;color:var(--bg-text-muted);text-align:center;padding:4px 0 2px}\n"
R.append((CA, CA + """  /* v2206: extra Quota bets in setup */
  .bg-qx-wrap{margin-top:12px;display:flex;flex-direction:column;gap:8px}
  .bg-qx-card{border:1px solid var(--bg-border);border-radius:12px;padding:10px;background:var(--bg-surface);display:flex;flex-direction:column;gap:8px}
  .bg-qx-hd{display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:14px}
  .bg-qx-ps{display:flex;flex-wrap:wrap;gap:6px}
  .bg-btn.bg-qx-p{border-radius:16px !important;min-height:34px}
  .bg-btn.bg-qx-p.on{background:var(--bg-brand) !important;border-color:var(--bg-brand) !important;color:#fff !important}
  .bg-qx-row{display:flex;gap:10px;flex-wrap:wrap}
  .bg-qx-row label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--bg-text-muted);flex:1;min-width:120px}
  .bg-qx-row input,.bg-qx-row select{font-size:16px}
  .bg-btn.bg-qx-add{align-self:flex-start}
  .bg-qx-need{color:var(--danger-text, #b42318)}
"""))
R.append(("BGVER=v2026.11.2205", "BGVER=v2026.11.2206"))
R.append(("const BG_BUILD = 'v2026.11.2205';", "const BG_BUILD = 'v2026.11.2206';"))
for f in sys.argv[1:]:
    t = open(f).read()
    for a, b in R:
        assert t.count(a) == 1, (f, a[:80], t.count(a)); t = t.replace(a, b)
    open(f, 'w').write(t)
print('patched')
