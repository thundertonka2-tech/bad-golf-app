import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SCREENS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'static', 'img', 'screens');
// A real app screen inside the CSS iPhone frame (see site.css "phone mockups"). Screens are 600x1304,
// taken from the app running with the demo crew, so no real player is ever shown.
// To replace one, drop `<name>.jpg` + `<name>.webp` into site/static/img/screens/. A missing file renders nothing.
export const shot = (name, alt, cls = '', eager = false) => {
  if (!fs.existsSync(path.join(SCREENS, `${name}.jpg`))) return '';
  const webp = fs.existsSync(path.join(SCREENS, `${name}.webp`)) ? `<source srcset="/img/screens/${name}.webp" type="image/webp">` : '';
  return `
<div class="phone ${cls}"><span class="btns" aria-hidden="true"><i class="a"></i><i class="vu"></i><i class="vd"></i><i class="p"></i></span><div class="screen"><picture>${webp}<img src="/img/screens/${name}.jpg" alt="${alt}" width="600" height="1304" loading="${eager ? 'eager' : 'lazy'}"></picture></div></div>`;
};

// A watch screen (410x502) inside a CSS watch body. The screens follow the watch app's own layout
// (HoleMapView.swift / DistanceView.swift) with the demo round on Texas Star hole 7.
export const watch = (name, alt, cls = '', eager = false) => {
  if (!fs.existsSync(path.join(SCREENS, `${name}.jpg`))) return '';
  return `
<div class="watch ${cls}"><i class="strap up" aria-hidden="true"></i><i class="strap dn" aria-hidden="true"></i><i class="crown" aria-hidden="true"></i><i class="key" aria-hidden="true"></i><div class="case"><picture><source srcset="/img/screens/${name}.webp" type="image/webp"><img src="/img/screens/${name}.jpg" alt="${alt}" width="410" height="502" loading="${eager ? 'eager' : 'lazy'}"></picture></div></div>`;
};
