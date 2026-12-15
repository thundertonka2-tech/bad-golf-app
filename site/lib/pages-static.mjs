import { page, storeButtons, esc, appLd, orgLd, APPSTORE, PLAY, APP_URL, SITE, ctaBox, breadcrumbLd, crumbs, icon } from './layout.mjs';

import { shot, watch } from './shots.mjs';
import { gameIcon, gameBoard } from './pages-games.mjs';
// Art from the app itself; build-site.mjs copies these avatars (and every badge) into /img/.
export const HOME_AVATARS = ['bg03', 'bg04', 'bg22', 'bg60', 'bg12', 'bg57', 'bg09', 'bg63', 'bg82', 'bg15'];
const HOME_BADGES = ['snowman', 'ace', 'wolf', 'sandy', 'snake', 'streakbird'];
const S = {
  watchHero: watch('watch-map', 'Bad Golf App on Apple Watch: satellite map of hole 7 with 267 yards to the target, then 235 to the pin', 'hero-watch', true),
  watchMap: watch('watch-map', 'Bad Golf App on Apple Watch: satellite map of hole 7 with 267 yards to the target, then 235 to the pin'),
  watchYards: watch('watch-yards', 'Bad Golf App on Apple Watch: 152 yards to the middle, 138 front, 166 back, plays 157, 7 iron'),
  cards: shot('cards', 'Bad Golf App scorecard: Casey is tied for first at 1 over with 2 skins, with his hole-by-hole card open and Luis below', 'mid', true),
  games: shot('games', 'Bad Golf App game tiles: Skins, Nassau, Match play, Closest to Pin, Junk and Quota, each with its live status', 'side-l', true),
  gps: shot('gps', 'Bad Golf App GPS screen on hole 7: front, middle and back yardages with live game standings on both sides of the map', 'side-r', true),
  gpsBig: shot('gps', 'Bad Golf App GPS screen: the hole from above with yardages, a lay-up, and bubbles for match play, Nassau, skins, junk and Quota', 'big'),
  home: shot('home', 'Bad Golf App home screen: handicap index 11.8 and dropping, season stats and friends playing live right now'),
  gamesPair: shot('games', 'Bad Golf App game tiles above the scorecard'),
  dark: shot('dark', 'Bad Golf App scorecard in dark mode', 'second'),
  tourney: shot('tourney', 'Bad Golf App tournament leaderboard: every player in the field as a tile with score to par, net and holes played'),
  summary: shot('summary', 'Bad Golf App tournament summary: whole-field skins, long putt and closest to the pin with the winners of each', 'second'),
  league: shot('league', 'Bad Golf App league standings: each player with a won-lost-tied record, points and percentage'),
  friends: shot('friends', 'Bad Golf App Friends and Foes: the three players who give you the most units and the three who take them')
};

const FAQ = [
  ['Is Bad Golf App free?', 'Yes. Bad Golf App is free to download and free to play on iPhone, iPad and Android. Create rounds, invite your group, use GPS and run leagues and tournaments at no cost.'],
  ['How does scoring the games work?', 'Every game is scored in units. Set the units when you create the round, play, and at the end the Unit Totals card shows where everyone finished. Bad Golf App just keeps score.'],
  ['Which golf games can Bad Golf App score?', 'More than 40, including Skins, Nassau, Wolf, Vegas, Banker, Stableford, Quota, 11\'s, Match play, Best ball, Scramble, Ryder Cup, Bingo Bango Bongo, Hammer and side games like greenies, sandies, snake and closest to the pin. Every game has a rules page under Games.'],
  ['How do my friends join a round?', 'Start a round, tap Invite and send the link by text. Friends with the app land straight in the round; friends without it are taken to the download page and then into the round. Everyone scores on their own phone and the card stays in sync.'],
  ['Which courses does Bad Golf App have?', 'Bad Golf App has more than 11,000 courses across the United States with scorecards, tee ratings and slope, and GPS-mapped greens. Green outlines with slope colors are live on more than 10,000 of them. If your course is missing you can add it inside the app in a couple of minutes.'],
  ['Does Bad Golf App show the slope of the greens?', 'Yes. On more than 10,000 courses the GPS screen draws the green and colors it from today\'s pin: red means the putt goes up, blue means down, green means level. Move the pin and the whole group sees it. It works on the Apple Watch too.'],
  ['Can I look at a course before I play it?', 'Yes. Preview any course without starting a round: hole-by-hole satellite maps from the tee, a flyover, the scorecard and the greens. You can preview before you even create an account, and the app reminds you to take a look before a tee time.'],
  ['Can I run a tournament in Bad Golf App?', 'Yes. Build one-day or multi-day events with groups, tee times and field pools, add cross games between carts, and share a live leaderboard by link or on a TV. At the end, the Tournament Summary shows every pool and its winner.'],
  ['What languages does Bad Golf App support?', 'Five: English, Spanish, Korean, Japanese and Chinese. Choose yours the first time you open the app or change it any time in settings. Players in the same round can each use their own language.'],
  ['Can Bad Golf App run my golf league?', 'Yes. Create a league season, invite players, and the app builds the schedule, matchups, flights, handicaps, standings and playoffs, week by week.'],
];
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };

// v2000 (audit WEB-12/13): courseCount is the U.S.-state count; shorter titles/descriptions below.
export function home({ courseCount, gameCount, games, stateCount }) {
  const n = courseCount.toLocaleString();
  const row = (k, h, p) => `<div class="row">${icon(k)}<div><b>${h}</b><span>${p}</span></div></div>`;
  const body = `
<section class="hero"><div class="wrap">
  <div class="hero-copy">
    <h1>The golf app for your regular group.</h1>
    <p class="lead">One live scorecard, GPS on every hole, real handicaps and <span>${gameCount}</span> games that score themselves. On your phone and your Apple Watch.</p>
    <div class="actions">${storeButtons()}</div>
    <p class="try-demo"><a href="/app/?demo=1">Try a demo round in your browser &rarr;</a> <span>No sign-up. Nothing is saved.</span></p>
  </div>
  <div class="hero-art"><div class="phones trio">${S.games}${S.cards}${S.gps}${S.watchHero}</div></div>
</div></section>

<div class="wrap"><div class="stat-tiles">
  <div><b>${n}</b><span>U.S. courses mapped</span></div>
  <div><b>${gameCount}</b><span>games scored for you</span></div>
  <div><b>5</b><span>languages</span></div>
  <div><b>Free</b><span>no subscription, no ads</span></div>
</div></div>

<section class="sec" id="scorecards"><div class="wrap split">
  <div>
    <h2>A scorecard you can read in the sun.</h2>
    <p class="lede">Every player is a tile: place, score to par, net and strokes. Tap one and the full card opens. Everyone scores on their own phone, and the whole group stays in sync.</p>
    <div class="rows">
      ${row('stroke', 'Player tiles', 'Ranked live as scores go in, with a dot on every hole where a player gets a stroke.')}
      ${row('quota', 'A tile for every game', 'Skins, Nassau, Quota and the rest each get a tile under the scorecard. Open it to see where everyone stands.')}
      ${row('hcpBasics', 'Standard view', 'Prefer the classic grid? It is one tap away on every card.')}
    </div>
  </div>
  <div class="phones pair">${S.gamesPair}${S.dark}</div>
</div></section>

<section class="sec gps-band" id="gps"><div class="wrap">
  <div class="sec-head center"><h2>Every game you're playing, live on the GPS screen.</h2><p>You already look at the map before every shot. Now it tells you where you stand, too.</p></div>
  <div class="gps-stage">
    <div class="gps-side left"><h3>On the left: just you</h3>
      <div class="pill">${icon('match', 46)}<span><b>Match play</b><small>2 up on Luis</small><em>One on one, hole by hole.</em></span></div>
      <div class="pill">${icon('nassau', 46)}<span><b>Nassau</b><small>4 up on the front</small><em>Front, back and overall.</em></span></div>
      <div class="pill">${icon('ctp', 46)}<span><b>Closest to the Pin</b><small>On the par 3s you pick</small><em>Tap it to log who was closest.</em></span></div>
    </div>
    ${S.gpsBig}
    <div class="gps-side right"><h3>On the right: the whole group</h3>
      <div class="pill">${icon('skins', 46)}<span><b>Skins</b><small>2 skins, up 2</small><em>Skins won and units so far.</em></span></div>
      <div class="pill">${icon('junk', 46)}<span><b>Junk</b><small>Up 4</small><em>Sandies, polies, chip-ins and more.</em></span></div>
      <div class="pill">${icon('quota', 46)}<span><b>Quota</b><small>In 1st place</small><em>Your spot against everyone else.</em></span></div>
    </div>
  </div>
  <p class="gps-foot">Front, middle and back yardages, plays-like distances, lay-ups and carries. On more than 10,000 courses the green is drawn in slope colors, and when you move the pin the whole group sees it.</p>
  <p class="credit">Satellite imagery: Esri</p>
</div></section>

<section class="sec alt" id="watch"><div class="wrap split">
  <div class="watches">${S.watchYards}${S.watchMap}</div>
  <div>
    <h2>Leave the phone in the cart. Your Apple Watch has it.</h2>
    <p class="lede">A caddie and a scorecard on your wrist, in step with everyone's phones.</p>
    <div class="rows">
      ${row('ctp', 'Yardages at a glance', 'Front, middle and back, what it plays like in the wind, and a club to match.')}
      ${row('longDrive', 'Satellite hole map', 'Tap anywhere to aim. See the number to that spot and what is left to the pin.')}
      ${row('longPutt', 'Read the green', "Slope colors on your wrist. Turn the crown to move today's pin for the whole group.")}
      ${row('lgRunning', 'Score everyone', 'Strokes, putts, fairways and penalties for the whole group, plus live units and the leaderboard.')}
    </div>
  </div>
</div></section>

<section class="sec" id="tournaments"><div class="wrap">
  <div class="sec-head"><h2>Run the whole tournament from your phone.</h2><p>The buddies trip, the member-guest, the Saturday shootout. Set it up in minutes, then watch the field score itself.</p></div>
  <div class="split from-top">
    <div class="phones pair">${S.tourney}${S.summary}</div>
    <div>
      <div class="rows">
        ${row('t2FieldPools', 'Field pools', 'Skins, Quota, Low Net, Most GIRs, Fewest Putts, Long Drive and more, scored across every group.')}
        ${row('t2CrossBets', 'Cross games', 'Play a match, a Nassau, Stroke play or Quota against someone in another cart. Any player can add one.')}
        ${row('t2GroupBets', 'Group games', 'Each cart still gets its own Nassau, Banker or Wolf on top of the field games.')}
        ${row('t2PlayDay', 'One leaderboard, everywhere', 'Live on every phone, on a link anyone can open, and on the clubhouse TV.')}
        ${row('t2What', 'Tournament Summary', 'Every pool and its winner on one screen when the last group is in.')}
      </div>
      <p class="more-link"><a class="btn btn-primary" href="/tournaments/">How tournaments work</a></p>
    </div>
  </div>
</div></section>

<section class="sec alt" id="games"><div class="wrap">
  <div class="sec-head"><h2>Every game your group already plays.</h2><p>All ${gameCount} of them, scored as you go. Tap any game for the rules.</p></div>
  ${gameBoard(games)}
  </div></section>

<section class="sec" id="leagues"><div class="wrap split">
  <div>
    <h2>League night without the spreadsheet.</h2>
    <p class="lede">Create the season, invite the field, and the app handles the week: matchups, cards, handicaps and standings.</p>
    <div class="rows">
      ${row('lgWhat', 'Individual, team or scramble', 'With flights if you want them.')}
      ${row('lgWeeks', 'Absences and subs', 'The guy who missed week four is already handled.')}
      ${row('lgScoring', 'League handicaps', 'Updated every week from the cards that came in.')}
      ${row('t2What', 'Playoffs', 'The top of the table goes through and the app sets the matchups.')}
    </div>
    <p class="more-link"><a class="btn btn-primary" href="/leagues/">How leagues work</a></p>
  </div>
  <div class="phones">${S.league}</div>
</div></section>

<section class="sec alt" id="friends"><div class="wrap split">
  <div class="phones">${S.friends}</div>
  <div>
    <h2>Find out who really owns you.</h2>
    <p class="lede">Friends &amp; Foes adds up every game you've played together and shows who gives you the most units and who takes them.</p>
    <div class="avatars" aria-hidden="true">${HOME_AVATARS.map(a => `<img src="/img/avatars/${a}.jpg" alt="" width="64" height="64" loading="lazy">`).join('')}</div>
    <div class="rows">
      ${row('gtkParticipants', 'More than 90 avatars', 'Golfers, animals and a few characters you will recognize from your own group. Or use your own photo.')}
      ${row('marks', '77 badges', 'For the great stuff and the bad stuff. Yes, there is one for the snowman.')}
      ${row('hcpStored', 'Head-to-head stats', 'Put your handicap, average and best round next to any friend.')}
    </div>
    <div class="badges" aria-hidden="true">${HOME_BADGES.map(b => `<img src="/img/badges/${b}.webp" alt="" width="72" height="72" loading="lazy">`).join('')}</div>
  </div>
</div></section>

<section class="sec" id="more"><div class="wrap">
  <div class="sec-head"><h2>And the rest of the bag.</h2></div>
  <div class="rows two">
    ${row('hcpMath', 'Real handicaps', 'An index from your posted rounds, applied per tee and per hole, with a percentage setting for your group.')}
    ${row('hcpTees', 'Preview any course', 'Hole maps from the tee, a flyover, the scorecard and the greens. No round or account needed.')}
    ${row('hcpWeather', 'Light or dark', 'Follow your phone, or pick the one that is easier on your eyes.')}
    ${row('lgJoin', 'Tee times and invites', 'Schedule the round with its games, text the link, and start it with one tap on the day.')}
    ${row('gtkLeaves', 'Message board', 'Talk trash with your friends in the app. Messages clear after 5 quiet days.')}
    ${row('lgRunning', 'Unit restrictions', 'Set the most units any one player can lose, so a bad day stays a funny one.')}
  </div>
  <p class="more-link"><a class="btn btn-outline" href="/features/">See every feature</a></p>
</div></section>

<section class="sec alt" id="languages"><div class="wrap">
  <div class="sec-head"><h2>Plays in five languages.</h2><p>Pick your language the first time you open the app, or change it later in settings. Everyone in the group can use a different one on the same round.</p></div>
  <div class="lang-tiles">
    <a href="/" hreflang="en" lang="en"><b>English</b><span>Scorecard</span></a>
    <a href="/es/" hreflang="es" lang="es"><b>Español</b><span>Tarjeta</span></a>
    <a href="/ko/" hreflang="ko" lang="ko"><b>한국어</b><span>스코어카드</span></a>
    <a href="/ja/" hreflang="ja" lang="ja"><b>日本語</b><span>スコアカード</span></a>
    <a href="/zh/" hreflang="zh-Hans" lang="zh-Hans"><b>中文</b><span>记分卡</span></a>
  </div>
</div></section>

<section class="sec" id="courses"><div class="wrap">
  <div class="sec-head"><h2>Is your course in there? Probably.</h2><p>${n} U.S. courses in ${stateCount} states, with scorecards, tee ratings, slope and mapped greens.</p></div>
  <div class="search" id="course-search"><label class="sr" for="cs">Search courses</label><input id="cs" type="search" placeholder="Search a course or city…" autocomplete="off"><div class="results"></div></div>
  <p style="margin-top:16px"><a href="/courses/">Browse courses by state →</a></p>
</div></section>

<section class="sec alt" id="faq"><div class="wrap narrow">
  <div class="sec-head"><h2>Questions from the first tee.</h2></div>
  <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>

<section class="sec" id="download"><div class="wrap">
  <div class="dl">
    <div>
      <h2>Get Bad Golf App. It's free.</h2>
      <p>Download it, add your group, and your next round scores itself. Scan the code with your phone camera or tap a store button.</p>
      ${storeButtons()}
      <p style="margin-top:18px;font-size:.9rem">Already have it? <a href="${APP_URL}" style="color:#fff;text-decoration:underline">Open the web version</a>.</p>
    </div>
    <div class="qr"><img src="/img/qr-get.svg" alt="QR code linking to the Bad Golf App download page" width="170" height="170"><b>Scan to download</b><small>officialbadgolf.com/get</small></div>
  </div>
</div></section>`;
  // Legacy-link forwarder. Until v1686 the app lived at the bare root, so invite
  // links already in people's texts look like officialbadgolf.com/?join=CODE, and
  // Tyler's admin/import links use ?contactimport=ST etc. Anything carrying one of
  // the app's query keys (or a maintenance key in the hash) is sent straight to
  // /app/ with the query intact, before the marketing page paints. Plain visits
  // (and utm-tagged ones) stay here.
  //
  // 2026-09-13 — the auth keys were added for the same reason, one move later.
  // Signing in at /app/ sends Supabase redirectTo=https://officialbadgolf.com/app/
  // (location.origin + location.pathname). Supabase only honours a redirect_to
  // that matches its Redirect URLs allow-list; anything else is silently swapped
  // for the project's Site URL -- which is still the bare origin, i.e. THIS page.
  // So the callback landed on the marketing home with #access_token=... in the
  // hash, nothing here reads it, and the sign-in looked like it bounced the user
  // back to the home page. The real fix is the allow-list (add
  // https://officialbadgolf.com/app/** in Authentication -> URL Configuration);
  // this is the safety net, so a token that lands here is carried into the app
  // rather than dropped, and a future move can't silently break sign-in again.
  // location.replace leaves no history entry, so Back still works normally.
  const forwarder = `<script>(function(){try{var q=location.search||'',h=location.hash||'';var re=/[?&#](join|lg|lgs|tclaim|tjoin|claim|tt|cal|p|courseimport|courseoverride|courseremove|stateimport|osmimport|sweepimport|gpsimport|nextstate|coursecheck|coursegaps|courselist|contactimport|coursecleanup|multinine|dupcleanup|mergeplayer|cleanup|statsreset|statecheck|statefill|access_token|refresh_token|provider_token|error_code|error_description)=/;if(re.test(q)||re.test(h)){location.replace('/app/'+q+h);}}catch(e){}})();</script>\n`;
  return page({
    headFirst: forwarder,
    path: '/', title: 'Bad Golf App — Golf Scorecard, GPS & Side Games for Your Group', h1: '',
    description: `Free golf app for your group: a shared live scorecard, GPS, real handicaps, leagues, tournaments and ${gameCount}+ side games, scored automatically.`,
    body, jsonld: [appLd, orgLd, faqLd], extraHead: `<script defer src="/course-search.js"></script>`
  });
}

export function features({ courseCount, gameCount }) {
  const n = courseCount.toLocaleString();
  const groups = [
    ['On the course', [
      ['stroke', 'Live tile scorecard', 'Every player is a tile with place, score to par, net and strokes. Tap to open the full card, or switch to the Standard grid. Everyone scores on their own phone and the card syncs in real time, guests included.'],
      ['skins', 'Game tiles', 'Each game in the round has its own tile under the scorecard with the live status, and opens to show where everyone stands.'],
      ['gir', 'GPS rangefinder', `Satellite view of the hole with front, middle and back yardages, plays-like distances, lay-ups and carries. Greens are mapped on ${n} courses, and you can map a missing one yourself.`],
      ['nassau', 'Every game on the GPS screen', 'Your matches sit on the left, whole-group and tournament games on the right. Tap a bubble to jump to that game.'],
      ['longPutt', 'Green view with slope', 'On more than 10,000 courses the green is drawn on the map and colored from today\'s pin: red putts go up, blue go down, green is level. Move the pin and everyone in your group sees it.'],
      ['gtkEndEarly', 'Apple Watch', 'Score the whole group with putts, fairways and penalties, see live units and the leaderboard, aim on a satellite hole map, read the green and move the pin with the crown.'],
      ['hcpTees', 'Course preview and flyover', 'Look at any course without starting a round: every hole from the tee, a flyover, the scorecard and the greens. You can preview before you create an account.'],
      ['sixes', 'Play it your way', 'Full 18, start on the back, front or back nine only, a nine played twice, or any starting hole. The screen stays awake while the round is live.']
    ]],
    ['Games', [
      ['wolf', `${gameCount} games and side games`, 'Skins, Nassau with Huckle presses, Wolf, Vegas, Banker, Hammer, Stableford, Quota, 11\'s, Match play, Ryder Cup, Scramble, Shamble, Pot of Gold and more, plus greenies, sandies, barkies, snake and the rest of the junk.'],
      ['quota', 'Several Quota games on one card', 'Run one for the whole group and one-on-ones inside it, all at the same time.'],
      ['banker', 'Banker your way', 'Automatic triple on par 3s, presses on par 3s only, closest to the pin takes the bank, and more. Every option has a plain-English note under it.'],
      ['ctp', 'Nothing gets forgotten', 'After the last score on a closest-to-the-pin hole, the app asks who was closest, with a Measure button if it is tight.'],
      ['lgRunning', 'Unit restrictions', 'Set the most units any one player can lose in a round or a tournament cart.'],
      ['hcpBasics', 'Unit totals, not spreadsheets', 'At the end you see every game, every hole and one unit total per player. Bad Golf App just keeps score.']
    ]],
    ['Tournaments and leagues', [
      ['t2FieldPools', 'Field pools', 'Skins, Quota, Stableford, Low Net, Most GIRs, Fewest Putts, Closest to the Pin, Long Putt and Long Drive across every group in the event.'],
      ['t2CrossBets', 'Cross games', 'A match, Nassau, Stroke play or Quota against players in other groups. Any player can add one, even during the round.'],
      ['t2PlayDay', 'Live leaderboard and TV board', 'The whole field on every phone, on a link anyone can open, and full screen on the clubhouse TV.'],
      ['t2Setup', 'Setup that walks you through it', 'Players, groups, tee times, games and scorekeepers, one step at a time. Move players between groups even after the event has started.'],
      ['lgWhat', 'Leagues', 'Weekly matchups, flights, team or individual formats, scramble leagues, absences and subs, league handicaps, standings and playoffs.']
    ]],
    ['Your game and your group', [
      ['hcpMath', 'Handicaps', 'An index from your posted rounds, course handicaps per tee, strokes per hole by stroke index, and a percentage setting. A star marks every round that counts toward your index.'],
      ['hcpStored', 'Stats', 'Scoring average, best round, greens, fairways, putts, scoring mix and your handicap history, all from the rounds you actually play.'],
      ['t2GroupBets', 'Friends & Foes', 'See who gives you the most units and who takes them, worked out from every game you have played together, then compare stats head to head.'],
      ['gtkParticipants', 'Friends and Recents', 'Add a friend with one tap on their photo. Recents lists the people you have played with in the last 30 days.'],
      ['marks', '77 badges', 'Earned for the great stuff and the bad stuff: first birdie, sandy save, hero tax, double par, snowman.'],
      ['animals', 'More than 90 avatars', 'Illustrated golfers, first responders and animals, or your own photo. They show on every scorecard and leaderboard.'],
      ['gtkLeaves', 'Message board', 'Text-style conversations with your friends that clear after 5 quiet days.'],
      ['t2Invite', 'Five languages', 'English, Spanish, Korean, Japanese and Chinese. Everyone in the round can use their own.'],
      ['hcpWeather', 'Light or dark', 'Follow your phone, or pick the one that is easier on your eyes.']
    ]]
  ];
  const body = `<section class="page wide"><div class="wrap">
  ${crumbs([{ name: 'Home', path: '/' }, { name: 'Features', path: '/features/' }])}
  <h1>Everything in Bad Golf App</h1>
  <p class="lede" style="max-width:46rem">Built for the group that plays together every week. Free, on iPhone, iPad and Android.</p>
  <div class="phones pair page-phones">${S.home}${S.games.replace('side-l', 'second').replace('eager', 'lazy')}${S.watchMap}</div>
  ${groups.map(([t, rows]) => `<h2 class="group-h">${esc(t)}</h2><div class="rows two">${rows.map(([k, h, p]) => `<div class="row">${icon(k)}<div><b>${esc(h)}</b><span>${esc(p)}</span></div></div>`).join('')}</div>`).join('')}
  ${ctaBox('Ready to play?', 'Free download. Invite your group by text and your next round scores itself.')}
</div></section>`;
  return page({ path: '/features/', title: 'Bad Golf App Features — Scorecard, GPS, Handicaps & Leagues', description: `Every feature in the free Bad Golf App: live tile scorecard, GPS, ${gameCount} games scored automatically, handicaps, leagues, tournaments and stats.`, body, jsonld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Features', path: '/features/' }])] });
}

export function download() {
  const body = `<section class="page wide"><div class="wrap">
  ${crumbs([{ name: 'Home', path: '/' }, { name: 'Download', path: '/download/' }])}
  <h1>Download Bad Golf App</h1>
  <p class="lede" style="max-width:44rem">Free on the App Store and Google Play. No subscription, no ads in your round. Scan a code with your phone camera or tap a button.</p>
  <div style="margin:22px 0 10px">${storeButtons()}</div>
  <div class="qr-row">
    <div class="qr"><img src="/img/qr-get.svg" alt="QR code for the Bad Golf App smart download link" width="170" height="170"><b>Any phone</b><small>officialbadgolf.com/get sends iPhones to the App Store and Androids to Google Play</small></div>
    <div class="qr"><img src="/img/qr-appstore.svg" alt="QR code for Bad Golf App on the App Store" width="170" height="170"><b>App Store</b><small>iPhone, iPad and Apple Watch</small></div>
    <div class="qr"><img src="/img/qr-play.svg" alt="QR code for Bad Golf App on Google Play" width="170" height="170"><b>Google Play</b><small>Android phones and tablets</small></div>
  </div>
  <div class="tiles" style="margin-top:32px">
    <div class="tile"><b class="tt">Printing the code for your clubhouse or league</b><span class="tx">Right-click any QR code above and save it as an image; they are vector files that print sharp at any size. The "Any phone" code points at <strong>officialbadgolf.com/get</strong>, which sends each phone to its own store, so one code works for the whole league sheet.</span></div>
    <div class="tile"><b class="tt">Using Bad Golf App in a browser</b><span class="tx">The full app also runs in a browser at <a href="${APP_URL}">officialbadgolf.com/app</a>. Invite links open the native app when it is installed and fall back to the web version when it is not, so nobody in your group is left out.</span></div>
    <div class="tile"><b class="tt">Need help?</b><span class="tx">Email <a href="mailto:support@officialbadgolf.com">support@officialbadgolf.com</a> or see the <a href="/support.html">support page</a>. The <a href="/Bad_Golf_Player_Guide.pdf">Player Guide</a> walks through every screen.</span></div>
  </div>
</div></section>`;
  return page({ path: '/download/', title: 'Download Bad Golf App — Free for iPhone & Android', description: 'Get the free Bad Golf App on the App Store or Google Play. QR codes for your clubhouse, league sheet or group chat.', body, jsonld: [appLd, breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Download', path: '/download/' }])] });
}

// /get/ — one QR code for every phone. Sends iOS to the App Store, Android to Play,
// everything else to the download page. Kept noindex; it is a router, not a page.
export const getRedirect = () => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Get Bad Golf App</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/download/">
<script>(function(){var u=navigator.userAgent||'';var t=/iPhone|iPad|iPod|Macintosh/.test(u)&&!/Android/.test(u)?'${APPSTORE}':(/Android/.test(u)?'${PLAY}':'/download/');location.replace(t);})();</script>
<style>body{font-family:system-ui,sans-serif;text-align:center;padding:60px 20px;color:#14213d}a{color:#185fa5}</style></head>
<body><p>Sending you to the store…</p><p><a href="${APPSTORE}">App Store</a> · <a href="${PLAY}">Google Play</a> · <a href="/download/">All options</a></p></body></html>`;

export function notFound() {
  const body = `<section class="page"><div class="wrap" style="text-align:center;padding-top:40px">
  <img src="/img/bg-logo.png" alt="" width="120" height="120" style="margin:0 auto 20px">
  <h1>Out of bounds.</h1><p class="lede">That page isn't here. Take your drop and try one of these.</p>
  <p><a class="btn btn-primary" href="/">Home</a> &nbsp; <a class="btn btn-outline" href="/courses/">Find a course</a> &nbsp; <a class="btn btn-outline" href="/games/">Games</a></p>
</div></section>`;
  return page({ path: '/404.html', title: 'Page not found — Bad Golf App', description: 'That page is out of bounds.', body, noindex: true });
}
