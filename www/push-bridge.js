/* Bad Golf — push registration bridge (Phase B).
 * Load in www/index.html <head>, after supabase + native-bridge.js, before the app script.
 * Registers for APNs on launch and upserts the device token into push_tokens.
 * Defensive + silent: never blocks app boot. */
(function () {
  function ready(cb, tries) {
    tries = tries || 0;
    var Push = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PushNotifications;
    // v757: wait for the Push PLUGIN only — NOT Supabase — before asking for permission.
    // Coupling the permission prompt to supa meant that when supa was slow/unavailable the
    // iOS prompt never fired, so the app never registered and never appeared in iOS
    // Settings > Notifications. The token upsert still waits for supa via _flushToken().
    if (Push) return cb(Push);
    if (tries > 60) return;                 // ~30s then give up quietly
    setTimeout(function () { ready(cb, tries + 1); }, 500);
  }

  var _lastToken = null, _forgot = false;
  // v2352: signing out must stop this phone's notifications. The row stayed behind, so a signed-out phone kept
  // getting that account's pushes, and the next person to sign in on it could not take the row over (it belongs
  // to the old account). The app's sign-out calls this first, while the account may still delete its own row.
  window.bgPushForget = async function () {
    _forgot = true;   // nothing below may put it back; the app reloads right after a sign-out
    try { if (_lastToken && window.supa && window._authUser) await window.supa.from('push_tokens').delete().eq('token', _lastToken); } catch (e) {}
  };
  async function upsertToken(token) {
    try {
      if (token) _lastToken = token;
      if (_forgot) return false;
      var u = window._authUser;
      // The APNs `registration` event usually fires on launch, BEFORE sign-in
      // finishes, so _authUser was null and the token never reached push_tokens —
      // which is why iPhone pushes never arrived. Keep the token and let
      // _flushToken() save it the moment the user is available. (v696)
      if (!u || !u.id || !window.supa) return false;
      // ANDROID (2026-08): the registration event delivers an FCM token here, an
      // APNs token on iOS. Tag the row with the real platform so the send-push
      // edge function routes each token to the right service (APNs vs FCM).
      var _plat = 'ios';
      try { if (window.Capacitor && window.Capacitor.getPlatform) _plat = window.Capacitor.getPlatform(); } catch (e) {}
      await window.supa.from('push_tokens').upsert({
        user_id: u.id, token: token || _lastToken, platform: _plat, updated_at: new Date().toISOString()
      }, { onConflict: 'token' });
      return true;
    } catch (e) { console.warn('push upsertToken', e); return false; }
  }
  // Retry until BOTH a device token and a signed-in user exist, then persist it.
  function _flushToken(tries) {
    tries = tries || 0;
    try {
      if (_lastToken && window._authUser && window._authUser.id && window.supa) { upsertToken(_lastToken); return; }
    } catch (e) {}
    if (tries > 240) return;                 // ~10 min then give up
    setTimeout(function () { _flushToken(tries + 1); }, 2500);
  }

  // v2352: tapping a notification while the app was closed fires BEFORE the app script (12 MB) has
  // run and before the saved sign-in is back, so round / friend / handicap taps found no function to
  // call and just opened Home. Wait for both (up to ~15 s); an app that is already up routes at once.
  function whenAppUp(go, n) {
    n = n || 0;
    var up = false;
    try { up = typeof window.switchTab === 'function' && document.readyState !== 'loading' && !!(window._authUser && window._authUser.id); } catch (e) {}
    if (up || n >= 30) return go();
    setTimeout(function () { whenAppUp(go, n + 1); }, 500);
  }

  ready(function (Push) {
    try {
      Push.addListener('registration', function (t) { if (t && t.value) upsertToken(t.value); });
      // v696: re-save the token once auth completes / refreshes (covers the common
      // case where the token arrives before the user is signed in).
      _flushToken();
      try { if (window.supa && window.supa.auth && window.supa.auth.onAuthStateChange) window.supa.auth.onAuthStateChange(function () { _flushToken(); }); } catch (e) {}
      Push.addListener('registrationError', function (e) { console.warn('push reg error', e); });
      // v2259: a finish push that arrives while the app is open -> read the round right away.
      Push.addListener('pushNotificationReceived', function (n) {
        try {
          var d = (n && n.data) || {};
          if ((d.type || '') === 'round_summary' && d.round_code && typeof window.bgOnFinishPushReceived === 'function') window.bgOnFinishPushReceived(d.round_code);
        } catch (e) {}
      });
      // Tapped a notification -> deep link by notification type. (v1464: the
      // wager feature was removed in v1461, so the old default branch called a
      // function that no longer exists and the tap silently did nothing. Legacy
      // wager_round_code payloads can still arrive from before the removal.)
      Push.addListener('pushNotificationActionPerformed', function (ev) { whenAppUp(function () {
        try {
          var data = (ev && ev.notification && ev.notification.data) || {};
          var type = data.type || '';
          var code = data.round_code || data.wager_round_code;
          // v2259: "🏁 Kevin finished the round" -- open the results (closes the round out on a
          // phone that still had it live). The app may still be booting, so wait for it.
          if (type === 'round_summary' && code) {
            var _ft = 0;
            (function _goF() {
              try { if (typeof window.bgOpenFinishFromPush === 'function') return window.bgOpenFinishFromPush(code); } catch (e) {}
              if (++_ft > 30) { try { if (typeof window.openCrewRound === 'function') window.openCrewRound(code); } catch (e) {} return; }
              setTimeout(_goF, 500);
            })();
            return;
          }
          if (type === 'round_complete') {
            if (code && typeof window.openCrewRound === 'function') return window.openCrewRound(code);
            if (typeof window.switchTab === 'function') return window.switchTab('stats');
          }
          if (type === 'handicap') {
            if (typeof window.switchTab === 'function') return window.switchTab('stats');
          }
          if (type === 'remap') {
            if (typeof window.switchTab === 'function') {
              window.switchTab('admin');
              if (typeof window.openAdminDashboard === 'function') { try { window.openAdminDashboard(); } catch (e) {} }
              return;
            }
          }
          if (type === 'course_logo') {   // v2428: a course logo waiting for approval
            var _lt = 0;
            (function _goL() { try { if (typeof window.bgCourseLogoReview === 'function') return window.bgCourseLogoReview(); } catch (e) {} if (++_lt < 30) setTimeout(_goL, 500); })();
            return;
          }
          if (type === 'round_added') {
            // Added-to-a-round consent push (v626): land on Home — the incoming
            // invite modal (Accept / Decline) surfaces there on its own. This
            // type is deliberately NOT in the edge function's pref map, so it is
            // ALWAYS delivered (action-required, not an FYI).
            if (typeof window.switchTab === 'function') return window.switchTab('home');
          }
          // 'tourney_added' stays on Home on purpose: the invite is handled there, and an account that is not in the
          // event yet cannot read it (openT2Home would report it deleted).
          // v2352: the other league pushes: a sub invite, a commissioner invite, changed or reopened weeks.
          if (data.kind === 'league_sub_invite' || data.league || (/^league_/.test(type) && type !== 'league_reminder' && type !== 'league_week_complete')) {
            if (typeof window.switchTab === 'function') return window.switchTab('league');
          }
          if (type === 'friend_request') {
            if (typeof window.switchTab === 'function') return window.switchTab('crew');
          }
          // v1601: self-submit league pushes. The reminder lands on the week
          // ("pick the round that counts"); week-complete lands on the standings.
          // The app may still be booting when the tap arrives, so wait for the
          // league functions to exist (up to ~15s) instead of dropping the tap.
          if (type === 'league_reminder' || type === 'league_week_complete') {
            var _sid = data.season_id, _wid = data.week_id, _tries = 0;
            (function _go() {
              try {
                if (type === 'league_reminder' && typeof window.lgOpenWeek === 'function' && _sid && _wid) return window.lgOpenWeek(_sid, _wid);
                if (type === 'league_week_complete' && typeof window.lgOpenStandings === 'function' && _sid) return window.lgOpenStandings(_sid);
              } catch (e) {}
              if (++_tries > 30) { try { if (typeof window.switchTab === 'function') window.switchTab('league'); } catch (e) {} return; }
              setTimeout(_go, 500);
            })();
            return;
          }
          // v1914: the day-of tee-time push ("Tap to preview the course") opens that course's
          // map preview. The app may still be booting, so wait for the preview to exist.
          if (type === 'teetime_preview' && data.course_id) {
            var _pcid = String(data.course_id), _pt = 0;
            (function _goP() {
              try { if (typeof window.bgOpenPreviewFromPush === 'function') return window.bgOpenPreviewFromPush(_pcid); } catch (e) {}
              if (++_pt > 30) { try { if (typeof window.switchTab === 'function') window.switchTab('home'); } catch (e) {} return; }
              setTimeout(_goP, 500);
            })();
            return;
          }
          // v1859: tournament pushes (tee time tomorrow, sign-ups closing, join requests,
          // approvals) land on the event; a join request opens the requests sheet.
          if (data.tournament_id && (data.kind === 'event' || /^t2_|^event_/.test(type))) {
            var _tid = data.tournament_id, _tt = 0;
            (function _goT() {
              try {
                if (typeof window.openT2Home === 'function') {
                  try { if (typeof window.switchTab === 'function') window.switchTab('tourneys'); } catch (e) {}
                  window.openT2Home(_tid);
                  if (type === 't2_join_request' && typeof window.openT2JoinRequests === 'function' && typeof window.t2Get === 'function') {
                    setTimeout(function () { try { window.t2Get(_tid).then(function (t) { if (t) window.openT2JoinRequests(t); }); } catch (e) {} }, 900);
                  }
                  return;
                }
              } catch (e) {}
              if (++_tt > 30) { try { if (typeof window.switchTab === 'function') window.switchTab('home'); } catch (e) {} return; }
              setTimeout(_goT, 500);
            })();
            return;
          }
          // v2359: a trip canceled / back on -> that trip.
          if (data.trip_id && /^trip_/.test(type)) {
            var _trid = String(data.trip_id), _trt = 0;
            (function _goTr() {
              try { if (typeof window.bgTxOpen === 'function' && typeof window.bgTxLoad === 'function') { window.bgTxLoad(true).then(function () { window.bgTxOpen(_trid); }, function () { window.switchTab('home'); }); return; } } catch (e) {}
              if (++_trt > 30) { try { if (typeof window.switchTab === 'function') window.switchTab('home'); } catch (e) {} return; }
              setTimeout(_goTr, 500);
            })();
            return;
          }
          // Default (round_start / legacy / unknown) -> open that round if we have
          // a code, otherwise land on Home. Never a no-op: a tapped notification
          // that goes nowhere reads as a broken app.
          if (code && typeof window.openCrewRound === 'function') return window.openCrewRound(code);
          if (typeof window.switchTab === 'function') return window.switchTab('home');
        } catch (e) {}
      }); });
      // v1792 (Tyler): no more Apple/Android Allow popup the instant the app opens -- before
      // sign-in, with no reason given, and a "Don't Allow" there can never be asked again. The
      // app script (bgPushNudge) asks after sign-in with its own explanation first. Here we only
      // re-register people who already said yes, and expose the state + the ask.
      window.bgPushState = function () {
        return Push.checkPermissions().then(function (r) { return (r && r.receive) || 'prompt'; }).catch(function () { return 'prompt'; });
      };
      window.bgPushAsk = function () {
        return Push.requestPermissions().then(function (res) {
          var st = (res && res.receive) || 'denied';
          if (st === 'granted') { try { Push.register(); } catch (e) {} }
          return st;
        }).catch(function () { return 'denied'; });
      };
      window.bgPushState().then(function (st) { if (st === 'granted') { try { Push.register(); } catch (e) {} } });
      // Turned them on in Settings and came back? Register right away.
      try {
        var AppP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
        if (AppP && AppP.addListener) AppP.addListener('appStateChange', function (s) {
          if (s && s.isActive) window.bgPushState().then(function (st) { if (st === 'granted') { try { Push.register(); } catch (e) {} } });
        });
      } catch (e) {}
    } catch (e) { console.warn('push-bridge init', e); }
  });
})();
