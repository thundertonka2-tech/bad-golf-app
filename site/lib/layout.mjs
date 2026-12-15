// Shared page shell for officialbadgolf.com. Every generated page goes through page().
export const SITE = 'https://officialbadgolf.com';
export const APP_URL = SITE + '/app/';
export const APPSTORE = 'https://apps.apple.com/app/id6779399027';
export const PLAY = 'https://play.google.com/store/apps/details?id=com.simplisticfishing.badgolf';
export const SUPPORT = 'support@officialbadgolf.com';
export const TAGLINE = 'Bad Golf, Better Times';
// v2000 (audit WEB-11): the footer line reads exactly "All rights reserved © <year> KRWellsGolf, LLC" (owner wording).

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const attr = esc;
// The app's own illustrated icons (assets/game-icons/*.webp), copied to /img/games/ by build-site.mjs.
// 2026-12-15: the site shows these instead of emoji, same as the app.
export const icon = (key, size = 44) => `<img class="gicon" src="/img/games/${key}.webp" alt="" width="${size}" height="${size}" loading="lazy" decoding="async">`;
export const slugify = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Official store badges: Apple's "Download on the App Store" SVG (Apple marketing tools) and
// Google's "Get it on Google Play" PNG (play.google.com/intl/en_us/badges), used per each
// store's badge guidelines (unaltered artwork, black versions, equal height).
export const storeButtons = (cls = '') => `
<div class="stores ${cls}">
  <a class="store-badge" href="${APPSTORE}" rel="noopener" target="_blank" aria-label="Download on the App Store"><img src="/img/badge-appstore.svg" alt="Download on the App Store" width="134" height="45"></a>
  <a class="store-badge" href="${PLAY}" rel="noopener" target="_blank" aria-label="Get it on Google Play"><img src="/img/badge-googleplay.png" alt="Get it on Google Play" width="152" height="45"></a>
</div>`;

export function page({ path, title, description, h1, body, ogImage, jsonld = [], noindex = false, extraHead = '', headFirst = '', bodyClass = '' }) {
  const url = SITE + path;
  const img = ogImage || SITE + '/img/og-badgolf.jpg';
  // v2000 (audit WEB-1): JSON.stringify does not escape </script>, so a course name could break out of
  // the structured-data block. \u003c/\u003e/\u0026 are valid JSON and inert inside <script>.
  const ld = jsonld.length ? `<script type="application/ld+json">${JSON.stringify(jsonld.length === 1 ? jsonld[0] : jsonld).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')}</script>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${headFirst}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bad Golf App">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(title)}">
<meta name="twitter:description" content="${attr(description)}">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#185fa5">
<meta name="apple-itunes-app" content="app-id=6779399027">
<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap">
<link rel="stylesheet" href="/site.css">
${ld}
${extraHead}
</head>
<body class="${bodyClass}">
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/img/bg-logo-96.png" alt="Bad Golf App logo" width="40" height="40"><span>Bad Golf App</span></a>
  <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mainnav"><span></span><span></span><span></span></button>
  <nav class="main" id="mainnav" aria-label="Main">
    <a href="/features/">Features</a>
    <a href="/games/">Games</a>
    <a href="/courses/">Courses</a>
    <a href="/leagues/">Leagues</a>
    <a href="/tournaments/">Tournaments</a>
    <a href="/handicaps/">Handicaps</a>
    <a class="cta" href="/download/">Get the app</a>
  </nav>
</div></header>
<main>
${body}
</main>
<footer><div class="wrap">
  <div class="cols">
    <div>
      <a class="brand" href="/"><img src="/img/bg-logo-96.png" alt="" width="40" height="40"><span>Bad Golf App</span></a>
      <p style="margin-top:12px;max-width:26rem">The golf app for your regular group: one shared live scorecard, GPS yardages, real handicaps and every side game you already play, scored automatically. ${esc(TAGLINE)}.</p>
      ${storeButtons()}
    </div>
    <div><h4>App</h4><a href="/features/">Features</a><a href="/download/">Download</a><a href="/games/">Games explained</a><a href="/leagues/">Leagues</a><a href="/tournaments/">Tournaments</a><a href="/handicaps/">Handicaps</a></div>
    <div><h4>Courses</h4><a href="/courses/">Find a course</a><a href="/courses/tx/">Texas</a><a href="/courses/fl/">Florida</a><a href="/courses/ca/">California</a><a href="/courses/mi/">Michigan</a><a href="/courses/ny/">New York</a></div>
    <div><h4>Help</h4><a href="/support.html">Support</a><a href="mailto:${SUPPORT}">${SUPPORT}</a><a href="/Bad_Golf_Player_Guide.pdf">Player guide (PDF)</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a><a href="/delete-account.html">Delete account</a></div>
  </div>
  <div class="fine"><span>All rights reserved © ${new Date().getFullYear()} KRWellsGolf, LLC</span><span>Already have the app? <a href="/app/" style="display:inline;padding:0">Open the web version</a></span></div>
</div></footer>
<script>(function(){var b=document.querySelector('.menu-btn'),n=document.getElementById('mainnav');if(!b||!n)return;b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});document.addEventListener('click',function(e){if(n.classList.contains('open')&&!n.contains(e.target)&&!b.contains(e.target)){n.classList.remove('open');b.setAttribute('aria-expanded','false');}});})();</script>
</body>
</html>`;
}

export const breadcrumbLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE + it.path }))
});
export const crumbs = items => `<div class="crumbs">${items.map((it, i) => i < items.length - 1 ? `<a href="${it.path}">${esc(it.name)}</a><span>›</span>` : `<strong>${esc(it.name)}</strong>`).join('')}</div>`;

export const appLd = {
  '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Bad Golf App',
  operatingSystem: 'iOS, Android', applicationCategory: 'SportsApplication',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: 'Golf scorecard, GPS rangefinder, handicap tracker and side-game scorer for your regular golf group. Leagues, tournaments and thousands of U.S. courses.',
  url: SITE, image: SITE + '/img/icon-512.jpg', installUrl: [APPSTORE, PLAY],
  author: { '@type': 'Organization', name: 'Bad Golf App', url: SITE }
};
export const orgLd = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Bad Golf App', url: SITE, logo: SITE + '/img/icon-512.jpg', email: SUPPORT, slogan: TAGLINE };

export const ctaBox = (h, p, href = '/download/', label = 'Get Bad Golf App free') => `
<div class="cta-box"><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div><a class="btn btn-gold" href="${href}">${esc(label)}</a></div>`;
