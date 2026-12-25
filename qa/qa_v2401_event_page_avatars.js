// qa_v2401_event_page_avatars.js -- signed out, the shared event page shows the Bad Golf avatar each player picked and the tourney's logo; a photo player keeps the default; a pick is
// reported when it is saved, a photo is not.  BG_WEBKIT=1 = iPhone engine.
const fs = require('fs'), path = require('path'); if (process.env.BG_WEBKIT) { const pw = require('playwright'), l = pw.webkit.launch.bind(pw.webkit); pw.chromium.launch = () => l({}); }
const U = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '../assets/event-pics/seniorsunday.jpg')).toString('base64');
const run = async ({ page, ev, ok, tag, shot }) => {
  const R = await ev(async (U) => {
    const tid = '3b8e22ba-151d-4431-b8c2-19b7c596f43c', D = { id: tid, name: 'SR Sunday Invitational', num_days: 1, status: 'scheduled', settings: {}, vans: [], game_settings: {}, players: [], rounds: [], photos: [], days: [{ day: 1, date: '2026-12-27', course: 'Buffalo Creek', format: 'stroke', groups: [{ n: 1, time: '7:20 AM', players: ['Josh Vance', 'Tyler Test', 'Photo Phil'], teams: ['A', 'A', 'A'] }] }] };
    const was = isSignedIn; isSignedIn = () => false; supaReady = true; const calls = []; const rpc = supa.rpc; supa.rpc = async (n, a) => { calls.push([n, a]); if (n === 'bg_event_page') return { data: D, error: null }; if (n === 'bg_event_page_pics') return { data: { logo: U, picks: { 'Josh Vance': 25, 'Tyler Test': 154, 'Bad': 9999 } }, error: null }; return { data: true, error: null }; };
    await bgEventPageOpen({ tid, key: 'ABCDEFGH23456789' }); document.querySelector('#bgevp [data-evtab="tee"]').click(); await W(900);
    const src = [...document.querySelectorAll('#bgevp .evp-gav')].map(e => (e.querySelector('img') || {}).getAttribute ? e.querySelector('img').getAttribute('src') : e.textContent), logo = document.querySelector('#bgevp .evp-logo').getAttribute('src').slice(0, 22); window.__done = () => { bgEventPageClose(); };
    isSignedIn = was; return { src, logo, calls: calls.map(c => c[0]) }; }, U);
  ok(R.src[0] === 'avatars/bg25.jpg' && R.src[1] === 'avatars/bg154.jpg', tag + ' each picked avatar shows', R); ok(R.src[2] === 'avatars/default-guy.jpg', tag + ' a player with a photo keeps the default', R); ok(/^data:image/.test(R.logo), tag + " the tourney's logo is on top", R); await shot('evp_' + tag.split(' ')[1] + '.jpg');
  const S = await ev(async () => { __done(); const calls = []; _authUser = { id: 'me' }; supaReady = true; supaOnline = true; supa.rpc = async (n, a) => { calls.push(n + ':' + JSON.stringify(a)); return { data: true, error: null }; }; const f = supa.from; supa.from = t => t === 'profiles' ? { update: () => ({ eq: async () => ({ error: null }) }) } : f.call(supa, t);
    const mk = async s => downscaleImageToDataUrl(await (await fetch(s)).blob(), 96, 0.7); const a = await mk('avatars/bg110.jpg'), b = await mk('assets/event-pics/seniorsunday.jpg'); _bgAvPickNote(a, 'avatars/bg110.jpg'); await saveMyAvatarToCloud(a); const n1 = calls.filter(c => /avatar_pick/.test(c)); await saveMyAvatarToCloud(b); return { n1, n2: calls.filter(c => /avatar_pick/.test(c)).length }; });
  ok(S.n1.length === 1 && /110/.test(S.n1[0]) && S.n2 === 1, tag + ' picking an avatar reports its number, a photo reports nothing', S);
};
require('./_t.js')('qa_v2401_event_page_avatars', [{ vp: 'main', run }, { vp: 'small', dark: true, run }]);
