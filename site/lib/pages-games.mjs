import fs from 'node:fs';
import { page, esc, ctaBox, breadcrumbLd, crumbs, SITE, icon } from './layout.mjs';
import { shot } from './shots.mjs';
import { GAMES } from '../content/games-meta.mjs';
import { GUIDES } from '../content/guides.mjs';

const RAW = JSON.parse(fs.readFileSync(new URL('../content/games.json', import.meta.url)));
// slug -> the app's icon file (assets/game-icons/<key>.webp)
export const ICONS = { 'dynamic-vegas': 'dvegas', 'team-stableford': 'stableford', skins: 'skins', nassau: 'nassau', 'stroke-play': 'stroke', banker: 'banker', vegas: 'vegas', '6-6-s-round-robin': 'sixes', 'splix-6-s-split-sixes': 'splixSixes', 'bingo-bango-bongo': 'bingoBangoBongo', stableford: 'stableford', 'wolf-captain': 'wolf', hammer: 'hammer', 'match-play': 'match', 'team-match-play': 'teamMatch', 'team-low-ball': 'teamLowball', 'combo-score': 'comboScore', 'ryder-cup': 'ryderCup', scramble: 'scramble', shamble: 'shamble', quota: 'quota', 'team-quota': 'teamQuota', '9-niners': 'niners', 'high-and-low': 'highLow', animals: 'animals', marks: 'marks', 'hot-potato': 'hotPotato', umbrella: 'umbrella', 'pot-of-gold': 'potofgold', 'par-3-greenie': 'p3greenie', 'closest-to-the-pin': 'ctp', 'low-net-pool': 'lowNetPool', 'gir-pool': 'girPool', 'fewest-putts-pool': 'puttsPool', '11s': 'elevens', 'team-11s': 'teamElevens', 'birdie-bump': 'birdiePool', gir: 'gir', sandy: 'sandy', rolo: 'rolo', barkie: 'barkie', polie: 'polie', snake: 'snake', arnie: 'arnie', 'chip-in': 'chipIn', 'long-putt': 'longPutt', 'long-drive': 'longDrive',
  'handicap-basis': 'hcpBasis', 'handicap-percentage': 'hcpPct', '3-no-strokes-on-par-3s': 'noPar3', 'the-basics': 'hcpBasics', 'what-gets-stored': 'hcpStored', 'weather-adjustment': 'hcpWeather', 'the-handicap-math': 'hcpMath', 'tee-selection-per-player': 'hcpTees', 'the-temp-badge': 'hcpTemp',
  'what-a-tournament-is': 't2What', 'setting-one-up': 't2Setup', 'tournament-games-vs-group-games': 't2GamesVsGroup', 'field-pools': 't2FieldPools', 'group-games': 't2GroupBets', 'cross-games': 't2CrossBets', 'inviting-the-field': 't2Invite', 'playing-a-day': 't2PlayDay', 'deleting-one': 't2Delete',
  'what-a-league-is': 'lgWhat', 'joining-one': 'lgJoin', 'weeks-and-missing-one': 'lgWeeks', 'scoring-and-handicaps': 'lgScoring', 'side-games-in-a-league': 'lgSideGames', 'league-fees-and-prize-pools': 'lgFees', 'running-one': 'lgRunning' };
export const gameIcon = (g, size) => ICONS[g.slug] ? icon(ICONS[g.slug], size) : (g.emoji || '');
// games-translated.json holds the rules text that site/i18n/*.json has translations for. The /es/ /ko/ /ja/ /zh/
// pages are built from it, so a rule that changed in English never shows up half-translated. When the new
// rules are translated, copy games.json over it.
const RAW_TR = JSON.parse(fs.readFileSync(new URL('../content/games-translated.json', import.meta.url)));
const bySection = (sec, raw = RAW) => raw.filter(g => g.section === sec);
export const trGame = g => ({ ...g, html: (RAW_TR.find(o => o.slug === g.slug) || g).html });

// Same three groups as the app's Games setup screen: Single games, Team games, Junk (junk, pools and extras).
export const GROUPS = [['single', 'Single games', 'Single game', 'Everyone for themselves.'], ['team', 'Team games', 'Team game', 'Partners, carts and whole sides.'], ['junk', 'Junk', 'Junk', 'Pools and extras that stack on top of any game.']];
const TEAM = new Set(['vegas', 'dynamic-vegas', '6-6-s-round-robin', 'wolf-captain', 'team-match-play', 'team-low-ball', 'shamble', 'combo-score', 'ryder-cup', 'scramble', 'team-quota', 'high-and-low', 'hammer', 'umbrella', 'team-11s', 'team-stableford']);
const SINGLE = new Set(['skins', 'nassau', 'stroke-play', 'banker', 'stableford', 'match-play', 'quota', 'pot-of-gold', 'splix-6-s-split-sixes', '9-niners', 'bingo-bango-bongo', '11s']);
export const groupOf = slug => TEAM.has(slug) ? 'team' : SINGLE.has(slug) ? 'single' : 'junk';
// Versions of a game the app offers as an option inside another game, but that golfers look for by name.
const EXTRA = JSON.parse(fs.readFileSync(new URL('../content/games-extra.json', import.meta.url)));
// Every game page: the in-app reference plus games-extra.json.
export function gameList() {
  return [...bySection('Main games'), ...bySection('Side games'), ...EXTRA].map(g => {
    const m = GAMES[g.slug] || {};
    return { ...g, name: m.name || g.name, emoji: m.emoji || g.emoji, search: m.search || '', players: m.players || '', intro: m.intro || '', side: groupOf(g.slug) === 'junk', group: groupOf(g.slug) };
  });
}

// Reference text (<p> blocks with "<strong>Label:</strong> ..." and "• item<br>" lists) -> tiles. The words are left as
// they are, because the translations are looked up by them; tidy() below drops the leftover bullets, dashes and colons
// after the page has been translated.
export function tileize(html) {
  const out = []; let open = false;
  const start = () => { if (!open) { out.push('<div class="tiles">'); open = true; } }, stop = () => { if (open) { out.push('</div>'); open = false; } };
  const plain = h => h.replace(/<[^>]+>/g, '').trim();
  const tile = raw => {
    const m = raw.trim().replace(/^(?:•|&bull;)\s*(?=<strong>)/, '').match(/^<strong>([\s\S]*?)<\/strong>([\s\S]*)$/);
    const named = m && plain(m[1]).length <= 62;
    const t = named ? m[1] : '', x = named ? m[2] : raw.trim(); const n = plain(x).length;
    start(); out.push(`<div class="tile${n > 330 ? ' wide' : n < 70 && named ? ' sm' : ''}">${t ? `<b class="tt">${t}</b>` : ''}${plain(x) ? `<span class="tx">${x}</span>` : ''}</div>`);
  };
  const ps = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1].trim());
  const isList = p => /^(?:•|&bull;)/.test(p);
  ps.forEach((p, i) => {
    if (isList(p)) { p.split(/<br\s*\/?>\s*(?=•|&bull;)/).forEach(tile); return; }
    if (ps[i + 1] && isList(ps[i + 1]) && plain(p).length < 130) {   // "Par 3 options: ..." above a list = a small heading
      stop(); const m = p.match(/^<strong>([\s\S]*?)<\/strong>([\s\S]*)$/);
      out.push(m ? `<h3 class="tile-h"><b class="tt">${m[1]}</b>${plain(m[2]) ? `<span class="tx">${m[2]}</span>` : ''}</h3>` : `<p class="tile-note">${p}</p>`); return;
    }
    tile(p);
    if (ps[i + 1] && !isList(ps[i + 1]) && i > 0 && isList(ps[i - 1])) return;
  });
  stop(); return out.join('');
}
// the older translated reference text still carries emoji; the site uses the app's icons instead
const noEmoji = html => /class="tiles/.test(html) ? html.replace(/(?:\p{Emoji_Presentation}|\p{Emoji}\uFE0F)\uFE0F?\u20E3?(?:\u200D\p{Emoji}\uFE0F?)*\s?/gu, '') : html;
export const tidy = html => noEmoji(html).replace(/(<b class="tt">)([\s\S]*?)\s*[:：]\s*(<\/b>)/g, '$1$2$3')
  .replace(/(<span class="tx">)\s*(?:(?:•|&bull;)\s*)?(?:[—–]\s*|[=:：]\s*)?([a-zà-ÿ]?)/g, (m, a, c) => a + c.toUpperCase());
const guideTile = ([ic, t, x, size]) => `<div class="tile${size ? ' ' + size : ''}${ic ? ' has-ic' : ''}">${ic ? icon(ic, size ? 36 : 44) : ''}<div><b class="tt">${esc(t)}</b><span class="tx">${esc(x)}</span></div></div>`;
// columns on a wide screen, so no tile is left alone on the last row
const cols = l => { const n = l.filter(t => t[3] === 'sm').length || l.length; return l[0][3] === 'sm' ? (n === 5 ? 5 : 4) : (n % 3 === 1 ? 2 : 3); };
const secHead = (id, ic, h) => `<h2 class="h-ic tile-sec" id="${id}">${ic}<span>${esc(h)}</span></h2>`;

const stripTags = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const firstPara = html => { const m = html.match(/<p>\s*<strong>How it works:<\/strong>\s*([\s\S]*?)<\/p>/); return m ? stripTags(m[1]) : stripTags(html).slice(0, 220); };

export function gamePage(g, all) {
  const path = `/games/${g.slug}/`;
  const kind = g.side ? 'side game' : 'golf game';
  // v2000 (audit WEB-13): titles <= 65 and descriptions <= 160 characters. A long one drops the brand
  // suffix / the closing "Bad Golf App scores X" sentence; site/i18n carries both forms.
  const title0 = `${g.name} — Golf Game Rules & How to Score It | Bad Golf App`;
  const title = title0.length > 65 ? title0.replace(/ \| Bad Golf App$/, '') : title0;
  const desc0 = `How to play ${g.name} in golf: rules, scoring, an example and setup options. ${g.players ? 'Best with ' + g.players + '. ' : ''}Bad Golf App scores ${g.name} automatically for your group.`;
  const desc = desc0.length > 160 ? desc0.slice(0, desc0.lastIndexOf(' Bad Golf App scores ')) : desc0;
  const pool = all.filter(x => x.group === g.group); const at = pool.findIndex(x => x.slug === g.slug);
  const rel = Array.from({ length: Math.min(6, pool.length - 1) }, (_, i) => pool[(at + 1 + i) % pool.length]);
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
    { '@type': 'Question', name: `How does ${g.name} work in golf?`, acceptedAnswer: { '@type': 'Answer', text: firstPara(g.html) } },
    { '@type': 'Question', name: `How many players do you need for ${g.name}?`, acceptedAnswer: { '@type': 'Answer', text: g.players ? `${g.name} works best with ${g.players}.` : `${g.name} works with any number of players.` } },
    { '@type': 'Question', name: `Is there an app that scores ${g.name}?`, acceptedAnswer: { '@type': 'Answer', text: `Yes. Bad Golf App is free for iPhone and Android that scores ${g.name} and 40+ other games automatically on a shared live scorecard.` } }
  ] };
  const body = `<section class="page wide"><div class="wrap">
  ${crumbs([{ name: 'Home', path: '/' }, { name: 'Games', path: '/games/' }, { name: g.name, path }])}
  <h1 class="h-ic">${gameIcon(g, 64)}<span>${esc(g.name)}</span></h1>
  <p>${g.players ? `<span class="badge">${esc(g.players)}</span>` : ''}<span class="badge ${g.side ? 'gold' : 'green'}">${GROUPS.find(x => x[0] === g.group)[2]}</span></p>
  ${g.intro ? `<p class="lede">${esc(g.intro)}</p>` : ''}
  <h2 class="tile-sec">How ${esc(g.name)} works</h2>
  ${tileize(g.html)}
  ${ctaBox(`Score ${g.name} automatically`, `Bad Golf App keeps the ${g.name} tally for your whole group on one live scorecard. Free on iPhone and Android.`)}
  <div class="related"><h2>More games like this</h2><div class="chips">${rel.map(r => `<a class="chip" href="/games/${r.slug}/">${gameIcon(r, 24)}${esc(r.name)}</a>`).join('')}<a class="chip more" href="/games/">All games</a></div></div>
</div></section>`;
  return page({ path, title, description: desc, body, jsonld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Games', path: '/games/' }, { name: g.name, path }]), faq] });
}

export function gamesIndex(all) {
  const card = g => `<a href="/games/${g.slug}/"><span class="em">${gameIcon(g, 48)}</span><span><b>${esc(g.name)}</b><small>${esc(g.players || '')}</small></span></a>`;
  const body = `<section class="page wide"><div class="wrap">
  ${crumbs([{ name: 'Home', path: '/' }, { name: 'Games', path: '/games/' }])}
  <h1>Golf games, explained</h1>
  <p class="lede">Rules, scoring and an example for all ${all.length} games Bad Golf App can score. Pick them when you set up a round and the app keeps every tally in units.</p>
  <div class="jump">${GROUPS.map(([k, t]) => `<a href="#${k}"><b>${all.filter(g => g.group === k).length}</b><span>${t}</span></a>`).join('')}</div>
  ${GROUPS.map(([k, t, , d]) => `<div class="group-head" id="${k}"><h2>${t}</h2><p>${d}</p></div>
  <div class="gamegrid">${all.filter(g => g.group === k).map(card).join('')}</div>`).join('')}
  ${ctaBox('Stop keeping score on a napkin', 'Bad Golf App scores every one of these on a shared live card. Free on iPhone and Android.')}
</div></section>`;
  return page({ path: '/games/', title: `${all.length} Golf Games & Side Games — Rules and Scoring | Bad Golf App`, description: `Rules and scoring for ${all.length} golf games: Skins, Nassau, Wolf, Vegas, Banker, Stableford, Quota, snake and more, scored automatically in the free Bad Golf App.`, body, jsonld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Games', path: '/games/' }])] });
}

// Long-form pages built from the other reference sections (Leagues, Tournaments, Handicaps).
function sectionPage({ path, sections, title, h1, lede, description, cta, shots = [], tiles = [], guide }, tr) {
  const parts = sections.flatMap(s => bySection(s, tr ? RAW_TR : RAW));
  const body = `<section class="page wide"><div class="wrap">
  ${crumbs([{ name: 'Home', path: '/' }, { name: h1, path }])}
  <h1>${esc(h1)}</h1>
  <p class="lede">${lede}</p>
  ${shots.filter(Boolean).length ? `<div class="phones page-phones${shots.filter(Boolean).length > 1 ? ' pair' : ''}">${shots.join('')}</div>` : ''}
  ${tr && tiles.length ? `<div class="rows two">${tiles.map(([k, h, p]) => `<div class="row">${icon(k)}<div><b>${esc(h)}</b><span>${esc(p)}</span></div></div>`).join('')}</div>` : ''}
  ${tr ? parts.map(p => secHead(p.slug, gameIcon(p, 44), p.name) + tileize(p.html)).join('') : GUIDES[guide].map(([id, ic, h, list]) => secHead(id, icon(ic, 44), h) + `<div class="tiles c${cols(list)}">${list.map(guideTile).join('')}</div>`).join('')}
  ${ctaBox(cta[0], cta[1])}
</div></section>`;
  return page({ path, title, description, body, jsonld: [breadcrumbLd([{ name: 'Home', path: '/' }, { name: h1, path }])] });
}

export const leaguesPage = tr => sectionPage({
  guide: 'leagues', path: '/leagues/', sections: ['Leagues'],
  title: 'Golf League App — Run Your Weekly League in Bad Golf App',
  h1: 'Run your golf league in Bad Golf App',
  lede: 'A golf league app for the commissioner who is tired of the spreadsheet. Create a season, invite the players, and Bad Golf App builds the weekly matchups, flights, handicaps, standings, side games and playoffs. Everyone scores on their own phone; the standings update as the cards come in.',
  shots: [shot('league', 'Bad Golf App league standings: each player with a won-lost-tied record, points and percentage')],
  description: 'Free golf league app: schedules, matchups, flights, league handicaps, standings, prize pools and playoffs, run from your phone.',
  cta: ['Create your league', 'Free in the Bad Golf App on iPhone and Android. Set up a season in five minutes.']
}, tr);

export const tournamentsPage = tr => sectionPage({
  guide: 'tournaments', path: '/tournaments/', sections: ['Tournaments'],
  title: 'Golf Tournament App — Buddies Trips & Events | Bad Golf App',
  h1: 'Run a golf tournament or buddies trip in Bad Golf App',
  lede: 'One-day or multi-day events with groups, pairings and tee times, field pools, cross games between carts and a live leaderboard the whole field can watch. Built for buddies trips, member-guests, charity scrambles and the annual grudge match.',
  shots: [shot('tourney', 'Bad Golf App tournament leaderboard: every player in the field as a tile with score to par, net and holes played'), shot('summary', 'Bad Golf App tournament summary: whole-field skins, long putt and closest to the pin with the winners of each', 'second')],
  tiles: [
    ['t2FieldPools', 'Field pools', 'Skins, Quota, Low Net, Most GIRs, Fewest Putts, Closest to the Pin, Long Putt and Long Drive across every group.'],
    ['t2CrossBets', 'Cross games', 'Play a match, a Nassau, Stroke play or Quota against anyone in another group. Any player can add one.'],
    ['t2GroupBets', 'Group games', 'Each cart still plays its own Nassau, Banker or Wolf beside the field games.'],
    ['t2PlayDay', 'Live on every phone', 'The leaderboard follows every group hole by hole, and the TV board puts it on the clubhouse screen.']
  ],
  description: 'Free golf tournament app: field pools, cross games, pairings, tee times, a live leaderboard and a TV board for the clubhouse.',
  cta: ['Set up your event', 'Free in the Bad Golf App. Invite the field by text and let the leaderboard run itself.']
}, tr);

export const handicapsPage = tr => sectionPage({
  guide: 'handicaps', path: '/handicaps/', sections: ['How handicaps work', 'Handicap rules'],
  title: 'How Handicaps Work in Bad Golf App — Index & Strokes',
  h1: 'How handicaps work in Bad Golf App',
  lede: 'Bad Golf App keeps a handicap index from the rounds you post, turns it into a course handicap for the tees you play, and hands out strokes hole by hole by stroke index. Here is exactly how the math works and the settings your group can change.',
  description: 'How Bad Golf App calculates your handicap index, course handicap per tee, strokes per hole, handicap percentages and temporary handicaps.',
  cta: ['Get a real handicap', 'Post your rounds in Bad Golf App and your index updates automatically. Free on iPhone and Android.']
}, tr);

const SHORT = { '6-6-s-round-robin': "6's", 'splix-6-s-split-sixes': 'Split Sixes', '9-niners': 'Niners', 'par-3-greenie': 'Greenies', gir: 'GIR' };
// Every game on one screen, in the app's three groups (home page).
export const gameBoard = all => `<div class="board">${GROUPS.map(([k, t]) => { const l = all.filter(g => g.group === k);
  return `<div class="board-col ${k}"><div class="board-h"><h3>${t}</h3><span>${l.length}</span></div><div class="board-list">${l.map(g => `<a href="/games/${g.slug}/">${gameIcon(g, 34)}<span>${esc(SHORT[g.slug] || g.name)}</span></a>`).join('')}</div></div>`; }).join('')}</div>`;
