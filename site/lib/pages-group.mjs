// One page for a group's tourneys (Tyler 12/27/2026: "can you make this a page on our website that I can share everyone?").
// The page holds no names or scores: site/static/group.js asks the database for them with the key in the link (supabase/v2440_group_page.sql).
import { SITE, attr, page } from './layout.mjs';
const API = 'https://ojclesuwxhtzvrymqrwg.supabase.co', KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qY2xlc3V3eGh0enZyeW1xcndnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0MzgzMzksImV4cCI6MjA5NTAxNDMzOX0.GtqDnGsaAmolHplj65_90c50bwqzLaryZnlJYl2GoDk';   // the public key the app and site already use
export const GROUPS = [{ slug: 'kerbo', name: 'Kerbo Group', logo: '/img/groups/kerbo.png' }, { slug: 'senior-sunday', name: 'Senior Sunday', logo: '/img/groups/seniorsunday.png' }, { slug: 'wednesday', name: 'Bad Golf Wednesday', logo: '/img/groups/wednesday.png' },
  { slug: 'group', name: 'Group', title: 'Group stats', logo: '/og.png' }];   // everyone else's: made in the app (tourney setup, Group stats page), told apart by the key in the link
export const groupPage = g => page({
  path: `/${g.slug}/`, title: `${g.name} tourneys | Bad Golf App`, description: `Every ${g.name} tourney: gross and net scores, hole-by-hole cards and units.`, noindex: true, bodyClass: 'gp', ogImage: SITE + g.logo,
  extraHead: '<link rel="stylesheet" href="/group.css">\n<meta name="referrer" content="no-referrer">',
  body: `<div class="wrap" id="gp" data-api="${attr(API)}" data-key="${attr(KEY)}" data-slug="${attr(g.slug)}"></div>\n<noscript><div class="wrap">Turn on JavaScript to see the scores.</div></noscript>\n<script src="/group.js" defer></script>`
});
