#!/usr/bin/env node
// Re-copies the in-app "Games explained" text (Info tab of golf-app.html) into
// site/content/games.json, with the website's units-only wording applied.
//   node site/sync-games.mjs            rewrite games.json
//   node site/sync-games.mjs --check    list any wording that still needs a human
// Run it whenever the in-app rules change. The drinking-games section is left out on purpose.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../golf-app.html', import.meta.url), 'utf8');
const file = new URL('./content/games.json', import.meta.url);
const old = JSON.parse(fs.readFileSync(file, 'utf8'));
const start = src.indexOf('<div class="panel" id="panel-bets">');
const end = src.indexOf('<div class="panel"', start + 40);
const panel = src.slice(start, end).replace(/<!--[\s\S]*?-->/g, '');
const decode = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;|&#39;/g, "'").replace(/\s+/g, ' ').trim();
const slugify = s => s.toLowerCase().replace(/&/g, 'and').replace(/'/g, "'").replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const WORDS = [
  // whole phrases first, so the single-word swaps below never produce an odd sentence
  [/Two ways to pay/g, 'Two ways to score'], [/Pay each hole/g, 'Score each hole'], [/One bet per pair per game per day/g, 'One cross game per pair, per format, per day'],
  [/You (bet|game) (?=<|\d)/g, 'You play for '], [/Tyler (bet|game) (?=<|\d)/g, 'Casey plays for '], [/Tyler O\. \+ Tar B\. vs Gregory J\. \+ Steve M\./g, 'Casey R. + Luis O. vs Mike T. + Dave O.'], [/Tyler vs Kevin/g, 'Casey vs Mike'], [/\b(Tyler|Kevin|Gregory|Hoon|Britt)\b/g, 'Mike'], [/\bare charged\b/g, 'are in'],
  [/\bA bet waits\b/g, 'A cross game waits'], [/pays only when/g, 'closes only when'],
  [/buy-in game/g, 'prize-pool game'], [/\bBuy-ins\b/g, 'Entries'], [/\bbuy-ins\b/g, 'entries'], [/\bBuy-in\b/g, 'Entry'], [/\bbuy-in\b/g, 'entry'],
  [/💰/g, '🏆'], [/🎲/g, '🤝'],
  [/\bcross bets\b/g, 'cross games'], [/\bCross bets\b/g, 'Cross games'], [/\bcross bet\b/g, 'cross game'], [/\bCross bet\b/g, 'Cross game'],
  [/\bGroup bets\b/g, 'Group games'], [/\bgroup bets\b/g, 'group games'], [/\bgroup bet\b/g, 'group game'],
  [/\bside bets\b/g, 'side games'], [/\bside bet\b/g, 'side game'], [/\bBets\b/g, 'Games'], [/\bbets\b/g, 'games'], [/\bBet\b/g, 'Game'], [/\bbet\b/g, 'game'],
  [/\bpays out\b/g, 'settles'], [/\bpaid out\b/g, 'settled'], [/\bpayouts\b/g, 'results'], [/\bpayout\b/g, 'result'],
  [/\bpays\b/g, 'gives'], [/\bpaid\b/g, 'gave'], [/\bpaying\b/g, 'giving'], [/\bpay\b/g, 'give'],
  [/\bstakes\b/g, 'units'], [/\bstake\b/g, 'unit value'], [/\bowes\b/g, 'gives'], [/\bowe\b/g, 'give'],
  [/(?<!tournament )\bpots\b/g, 'prize pools'], [/\bpot\b/g, 'prize pool'], [/\bmoney\b/g, 'units'], [/\bcash\b/g, 'units'], [/\ba entry\b/g, 'an entry'],
];
const clean = h => { for (const [a, b] of WORDS) h = h.replace(a, b); return h; };
const out = [];
let section = null;
// Walk <details> in order, tracking nesting.
const re = /<details\b[^>]*>|<\/details>/g; const stack = []; let m;
while ((m = re.exec(panel))) {
  if (m[0][1] !== '/') {
    const sm = /\s*<summary[^>]*>([\s\S]*?)<\/summary>/y; sm.lastIndex = re.lastIndex; const s = sm.exec(panel);
    const label = s ? decode(s[1]) : ''; const isGame = /bet-explainer/.test(m[0]);
    if (!isGame && stack.length === 0) section = label.replace(/^[^A-Za-z0-9]+/, '');
    stack.push({ isGame, label, section, from: s ? sm.lastIndex : re.lastIndex });
  } else {
    const d = stack.pop(); if (!d || !d.isGame) continue;
    const body = panel.slice(d.from, m.index).replace(/^\s*<div class="bet-body">/, '').replace(/<\/div>\s*$/, '').trim();
    const em = /^((?:\p{Extended_Pictographic}|[0-9]️?⃣|️|‍)+)\s*/u.exec(d.label);
    const full = clean(em ? d.label.slice(em[0].length) : d.label);
    const q = /\s*\(([^()]*)\)\s*(?:\(([^()]*)\))?$/.exec(full);
    const name = q ? full.slice(0, q.index) : full;
    out.push({ section: d.section, emoji: em ? clean(em[1]) : '', name, qualifier: q ? (q[2] || q[1]) : '', slug: '', html: clean(body).split('\n').map(l => l.trim()).join('\n') });
  }
}
// The Banker par-3 options live on the setup screen, not in the Info text. Plain words from BG_BANKER_OPT_NOTES.
const banker = out.find(g => g.name === 'Banker');
if (banker) banker.html += `
<p><strong>Par 3 options:</strong> set these when you create the round. Everything multiplies.</p>
<p>• <strong>Automatic triple</strong> — every par 3 is worth 3× before anyone tees off. Presses double on top.<br>
• <strong>Mid-air triple press</strong> — on a par 3 a player's press triples; the banker's press-back doubles it.<br>
• <strong>Presses on par 3s only</strong> — presses, press-backs and blind presses only count on par 3s.<br>
• <strong>Closest to the pin takes the bank</strong> — whoever is closest on a par 3 banks the next hole. Then the rotation resumes.<br>
• <strong>Banker gives double</strong> — the banker gives 2× when he loses and takes 1× when he wins, on par 3s or on every hole.</p>`;
// Keep the published URL of every page that already exists.
const key = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
for (const g of out) {
  const was = old.find(o => key(o.section) === key(g.section) && key(o.name).replace(/^\d+(?=6s|niners|no)/, '') === key(g.name));
  g.slug = was ? was.slug : slugify(g.name.replace(/'/g, ''));
  if (was) { g.name = was.name; g.qualifier = was.qualifier; g.emoji = was.emoji; }
}
const order = [...new Set(old.map(o => o.section))];
const keep = out.filter(g => order.includes(g.section));
if (process.argv.includes('--check')) {
  console.log('sections', [...new Set(out.map(g => g.section))], 'old', order);
  console.log('new', keep.filter(g => !old.some(o => o.slug === g.slug)).map(g => g.section + '/' + g.slug));
  console.log('gone', old.filter(o => !keep.some(g => g.slug === o.slug)).map(o => o.slug));
  const BAD = /.{0,60}(\bbet|wager|money|cash|\bpa(y|id)|payout|\bstake|buy-in|\bpot\b|\bow(e|es|ed)\b|dollar|\$|gambl).{0,60}/gi;
  for (const g of keep) for (const x of decode(g.html).match(BAD) || []) console.log(g.slug, '::', x);
} else { fs.writeFileSync(file, JSON.stringify(keep, null, 1) + '\n'); console.log('wrote', keep.length, 'entries'); }
