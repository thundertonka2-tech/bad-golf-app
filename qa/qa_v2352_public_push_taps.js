// Taps on every notification type: right screen when the app is open AND when the tap started the app (script + sign-in arrive later).
// usage: node qa/qa_v2352_public_push_taps.js   (reads www/push-bridge.js; optional argv[3] = another copy)
const fs = require('fs'), vm = require('vm'), path = require('path'); const src = fs.readFileSync(process.argv[3] || path.join(__dirname, '..', 'www', 'push-bridge.js'), 'utf8');
const CASES = [[{ type: 'round_start', round_code: 'R1' }, 'crew:R1'], [{ type: 'round_complete', round_code: 'R1' }, 'crew:R1'], [{ type: 'round_summary', round_code: 'R1' }, 'finish:R1'], [{ type: 'handicap' }, 'tab:stats'], [{ type: 'round_added', round_code: 'R1' }, 'tab:home'], [{ type: 'friend_request' }, 'tab:crew'], [{ type: 'remap' }, 'tab:admin,admin'],
  [{ type: 'league_reminder', season_id: 's', week_id: 'w' }, 'week:s:w'], [{ type: 'league_week_complete', season_id: 's', week_id: 'w' }, 'stand:s'], [{ type: 'league_reopen_request', season_id: 's' }, 'tab:league'], [{ type: 'league_week_results_changed' }, 'tab:league'], [{ kind: 'league_sub_invite', absence_id: 'a' }, 'tab:league'], [{ league: 'L' }, 'tab:league'],
  [{ type: 'teetime_preview', course_id: 'c' }, 'preview:c'], [{ type: 'event_reminder', kind: 'event', tournament_id: 't' }, 'tab:tourneys,event:t'], [{ type: 't2_join_approved', kind: 'event', tournament_id: 't' }, 'tab:tourneys,event:t'], [{ type: 'tourney_added', tourney_id: 't' }, 'tab:home'], [{ type: 'teetime', tt: 'x' }, 'tab:home'], [{ type: 'round_left' }, 'tab:home'], [{ type: 'feedback_reply' }, 'tab:home']];
let bad = 0;
for (const mode of ['open', 'cold']) for (const [data, want] of CASES) {
  let now = 0; const q = []; const log = [], L = {};
  const setT = (f, ms) => { q.push([now + (ms || 0), f]); return q.length; };
  const doc = { readyState: 'loading' };
  const w = { document: doc, setTimeout: setT, clearTimeout() {}, console: { warn() {}, log() {} }, Promise, Capacitor: { Plugins: { PushNotifications: { addListener: (n, f) => { L[n] = f; }, checkPermissions: () => new Promise(() => {}), register() {} } } } }; w.window = w;
  vm.runInNewContext(src, w);
  const app = () => { Object.assign(w, { switchTab: t => { log.push('tab:' + t); }, openCrewRound: c => { log.push('crew:' + c); }, bgOpenFinishFromPush: c => { log.push('finish:' + c); }, openAdminDashboard: () => { log.push('admin'); }, lgOpenWeek: (a, b) => { log.push('week:' + a + ':' + b); }, lgOpenStandings: a => { log.push('stand:' + a); }, bgOpenPreviewFromPush: c => { log.push('preview:' + c); }, openT2Home: t => { log.push('event:' + t); } }); doc.readyState = 'complete'; };
  const run = to => { while (q.length) { q.sort((a, b) => a[0] - b[0]); if (q[0][0] > to) break; const [t, f] = q.shift(); now = t; f(); } now = to; };
  if (mode === 'open') { app(); w._authUser = { id: 'u' }; } else { setT(app, 1800); setT(() => { log.push('AUTH'); w._authUser = { id: 'u' }; }, 3200); }
  L.pushNotificationActionPerformed({ notification: { data } }); run(20000);
  const got = log.join(','), exp = mode === 'cold' ? 'AUTH,' + want : want; const ok = got === exp; if (!ok) { bad++; console.log('  FAIL ' + mode + ' ' + JSON.stringify(data) + ' -> ' + got + ' (want ' + exp + ')'); }
}
console.log((bad ? 'FAIL ' : 'PASS ') + (CASES.length * 2 - bad) + '/' + CASES.length * 2); process.exit(bad ? 1 : 0);
