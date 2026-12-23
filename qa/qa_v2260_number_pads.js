// qa_v2260_number_pads.js -- number boxes ask the phone for the number pad (inputmode), names ask for capitals on
// every word; and the Banker value box still saves exactly what is typed. Base: no keyboard hint on these boxes.
//   node qa_v2260_number_pads.js golf-app.html
const SRC = require('fs').readFileSync(process.argv[2] || 'golf-app.html', 'utf8').split('\n').filter(l => /<input type="(number|text)" (inputmode|autocapitalize)/.test(l) || /class="bgan-f"/.test(l)).join('\n');
require('./_t.js')('qa_v2260_number_pads', [{ vp: 'main', run: async ({ ev, ok, tag }) => {
  const R = await ev(async (ARG) => { const out = {}; const im = sel => [...document.querySelectorAll(sel)].map(e => e.getAttribute('inputmode') || '');
    await live(); state.currentHole = 12; renderScoreEntry(); await W(600); out.banker = im('#banker-player-bets input.banker-pbet-input');
    // typing a value still lands in the round exactly as typed
    const i = document.querySelector('#banker-player-bets input.banker-pbet-input'); if (i) { i.focus(); i.value = '2.5'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); await W(500); const h = state.game.bankerData && state.game.bankerData.holes && state.game.bankerData.holes[12]; out.saved = h && h.playerBets ? h.playerBets[i.dataset.pid] : null; out.type = i.type; }
    switchTab('setup'); await W(1200); out.stakes = { skin: im('#skin-value'), quota: im('#quota-value'), bankerDef: im('#banker-default-bet') };
    // boxes that are built on the fly (one per Nassau / match / player): check the template the app builds them from
    const has = t => ARG.indexOf(t) >= 0;   // the app drops its script text after load (v2335): the source comes from the file
    out.tpl = { nassau: has('<input type="number" inputmode="decimal" class="nassau-value"'), match: has('<input type="number" inputmode="decimal" class="match-value" data-idx'), matchAll: has('<input type="number" inputmode="decimal" class="match-value-all"'), first: has('<input type="text" autocapitalize="words" class="first-name"'), last: has('<input type="text" autocapitalize="words" class="last-name"'), t2: has('<input type="text" class="bgan-f" data-no-draft autocapitalize="words"') && has('<input type="text" class="bgan-l" data-no-draft autocapitalize="words"') /* v2349: one Add player screen replaced the tourney's own name boxes */ };
    switchTab('rounds'); await openPastRoundModal(); await W(700); out.past = { total: im('#past-total'), slope: im('#past-slope'), rating: im('#past-rating') }; bgDismissTop(); await W(300);
    await openEditMyName(); await W(500); out.edit = ['edit-name-first', 'edit-name-last'].map(id => document.getElementById(id).getAttribute('autocapitalize') || ''); return out; }, SRC);
  ok(R.banker.length >= 3 && R.banker.every(x => x === 'decimal'), tag + ': Banker value boxes on the score screen open the number pad', R.banker);
  ok(R.type === 'number' && Number(R.saved) === 2.5, tag + ': a typed Banker value (2.5) is saved exactly as typed', { saved: R.saved, type: R.type });
  ok(['skin', 'quota', 'bankerDef'].every(k => R.stakes[k][0] === 'decimal') && R.tpl.nassau && R.tpl.match && R.tpl.matchAll, tag + ': stake boxes in round setup open the number pad', { stakes: R.stakes, tpl: R.tpl });
  ok(R.past.total[0] === 'numeric' && R.past.slope[0] === 'numeric' && R.past.rating[0] === 'decimal', tag + ': Enter a past round: total, slope and rating open the number pad', R.past);
  ok(R.tpl.first && R.tpl.last && R.tpl.t2 && R.edit.every(x => x === 'words'), tag + ': name boxes capitalise every word', { tpl: R.tpl, edit: R.edit });
} }]);
