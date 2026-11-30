# HANDOFF v2112 — Live now no longer lists a round I am in; Score screen drops the per-game status boxes

**Build:** v2026.11.2112 · **Date:** 2026-11-29 · **Branch:** main · web + iOS source (`golf-app.html`, `www/index.html`)
**Patch:** `scripts/patch_v2112_no_live_now_for_my_round_no_status_banners.py`
**QA:** `qa/qa_v2112_no_live_now_for_my_round_no_status_banners.js` (22 checks per file, 390 px light and 320 px dark)

## What Tyler asked for (11/29, 19:28, two TestFlight screenshots)
1. Home: "If I am part of the round the spectating tile should not show. Just the one below it when I join the round under the your round tab. It's confusing showing both."
2. Score screen: "remove all the stuff at the top except the huckle. It is the same information that we are stating below. I am talking about boxes for Nassau, Match Play and Quota, and any other games we have this for. The new tiles replace this now."

## What changed
- **Live now** (`renderCrewLive`): a round I am in (`bgAmInRound`) is filtered out — v1801 had shown it there with a **Join** button. It stays in **Your rounds** as the LIVE row with **Join now**. If my own round is the only live one, the Live now card is hidden. A card saved by an older build (first paint from the snapshot) has its `data-mine` rows stripped so it is not flashed on launch.
- **Score screen** (`renderGameBanners`): the per-game STATUS boxes are off — Nassau, Match play, Split 6's, Bingo Bango Bongo, Stableford, Quota, Team Quota, Ryder Cup, Scramble, Team match / low ball / combo / shamble. The code is still there behind `window._bgStatusBanners` (false by default).
- **Kept at the top:** the units strip, Huckle, Banker (pick / values / presses), Wolf / Captain pick, 11's keep or toss, ➕ Cross bet, warnings, the tournament summary link — and the **6's, Vegas and Dynamic Vegas** boxes, because they say who your partner is on the hole being played, which the tiles do not.

## Not done / open
- Not run on a real phone; iOS with the next Codemagic build.
- Open question for Tyler: remove the 6's / Vegas / Dynamic Vegas partner boxes too (and put "this hole's teams" on their tiles), or leave them?
