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

// The Apple Watch pictures are finished cut-outs (watch, strap and screen in one 600x1040 transparent webp), so they
// always look like a watch. Screens follow the watch app's own layout (HoleMapView.swift / DistanceView.swift).
export const watch = (name, alt, cls = '', eager = false) => fs.existsSync(path.join(SCREENS, `${name}.webp`))
  ? `<img class="watch ${cls}" src="/img/screens/${name}.webp" alt="${alt}" width="300" height="520" loading="${eager ? 'eager' : 'lazy'}">` : '';
