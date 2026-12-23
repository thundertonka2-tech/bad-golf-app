// Signing out removes this phone's notification token while the account can still do it, and nothing puts it back.
// usage: node qa/qa_v2352_public_push_signout.js golf-app.html
const fs = require('fs'), vm = require('vm'), path = require('path'); const root = path.join(__dirname, '..');
(async () => { let bad = 0; const ok = (c, n) => { console.log((c ? '  ok   ' : '  FAIL ') + n); if (!c) bad++; };
  const rows = {}, L = {}; const w = { console, Promise, setTimeout: (f, ms) => setTimeout(f, Math.min(ms, 5)), clearTimeout, _authUser: { id: 'A' }, document: { readyState: 'complete' },
    supa: { auth: {}, from: () => ({ upsert: async r => { rows[r.token] = r.user_id; return {}; }, delete: () => ({ eq: async (k, v) => { delete rows[v]; return {}; } }) }) },
    Capacitor: { Plugins: { PushNotifications: { addListener: (n, f) => { L[n] = f; }, checkPermissions: async () => ({}), register() {} } } } }; w.window = w;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'www/push-bridge.js'), 'utf8'), w);
  L.registration({ value: 'TOK' }); await new Promise(r => setTimeout(r, 30)); ok(rows.TOK === 'A', 'signed in: this phone is registered');
  ok(typeof w.bgPushForget === 'function', 'the app can ask it to forget the phone'); if (w.bgPushForget) await w.bgPushForget();
  L.registration({ value: 'TOK' }); await new Promise(r => setTimeout(r, 30)); ok(!('TOK' in rows), 'signing out: the token is gone and stays gone');
  const app = fs.readFileSync(process.argv[2] || path.join(root, 'golf-app.html'), 'utf8'); const i = app.indexOf('async function signOutUser()'), b = app.slice(i, app.indexOf('\n}\n', i));
  ok(b.indexOf('bgPushForget()') > 0 && b.indexOf('bgPushForget()') < b.indexOf('supa.auth.signOut()'), 'sign-out calls it before the session ends');
  console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0); })();
