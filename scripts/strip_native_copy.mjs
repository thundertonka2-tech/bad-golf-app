#!/usr/bin/env node
// strip_native_copy.mjs — v2184 (Tyler 12/3: speed up startup). Runs as the npm
// "capacitor:copy:after" hook, i.e. right after `npx cap sync|copy` copies www/ into the
// native project. Strips JS comments from the COPIED index.html only — the same
// strip_app_comments.mjs the web deploy has used since v1805 (~2.6 MB of comments, ~23%
// faster boot at phone CPU speed). www/index.html in the repo is never touched, and
// Codemagic still reads BG_BUILD from www/index.html.
//
// Fails OPEN: any problem leaves the full, commented copy in place and exits 0, so a
// sync can never fail because of this step.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

try {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const root = process.env.CAPACITOR_ROOT_DIR || path.resolve(here, '..');
  const plat = process.env.CAPACITOR_PLATFORM_NAME || '';
  const target = {
    ios: 'ios/App/App/public/index.html',
    android: 'android/app/src/main/assets/public/index.html'
  }[plat];
  if (!target) { console.log('[strip-native] platform "' + plat + '" - nothing to do'); process.exit(0); }
  const f = path.join(root, target);
  if (!fs.existsSync(f)) { console.log('[strip-native] ' + target + ' not found - skipped'); process.exit(0); }
  const tmp = f + '.stripped';
  const r = spawnSync(process.execPath, [path.join(here, 'strip_app_comments.mjs'), f, tmp], { stdio: 'inherit' });
  if (r.status === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 1000000) {
    fs.renameSync(tmp, f);
    console.log('[strip-native] ' + plat + ': ' + target + ' now ' + (fs.statSync(f).size / 1024).toFixed(0) + ' KB');
  } else {
    try { fs.unlinkSync(tmp); } catch (e) {}
    console.log('[strip-native] strip failed - keeping the full copy');
  }
} catch (e) {
  console.log('[strip-native] skipped: ' + (e && e.message));
}
process.exit(0);
