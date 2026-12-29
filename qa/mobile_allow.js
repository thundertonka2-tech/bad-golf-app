'use strict';
/* Documented allow-list for qa_v2260_mobile_audit.js. Every entry is a deliberate exception with its reason.
   Anything NOT listed here that breaks a rule fails the audit. */
module.exports = {
  /* Rule 1 -- strips that are MEANT to slide sideways inside themselves (the page itself never moves). */
  sideScroll: [
    '.t2wz-steps',                    // Tourney setup: the steps of one day, one line; the current step is kept in view (v2369)
    '#badges-body .bgb-strip',        // Badges: "Recently earned" carousel
    '.bg-gc-tabs',                    // the scorecard's game tabs: Scores / Match / Quota / ... one line that slides (v2453)
    '.evlb-tabs',                     // Tournament leaderboard: Tournament / Group 1 / Group 2 ... tab strip (v1589)
    '#score-edit-body',               // Edit scores card: 9 holes + OUT per table, slides inside the sheet (see Questions for Tyler)
    '.maplibregl-map', '.maplibregl-canvas-container',   // the GPS map pans by design
    '#gps-scorecard-body',            // classic 18-across scorecard pans + pinch-zooms by design (v1983)
    '.scorecard-wrap', '.bg-chip-scroll', '.bg-hscroll', '[data-hscroll]',
  ],
  offscreen: ['.maplibregl-map *', '#gps-map *', '.bg-rt-sr', '.sr-only', '.visually-hidden'],
  /* Rule 3 -- controls allowed under 44x44, and why. */
  smallTap: [
    '.bg-ss-cell',                    // scorecard hole boxes: 9 holes + totals across one phone-wide card; 48px tall, 19-34px wide by necessity
    'input.sce-cell',                 // Edit scores card boxes: 36x44, same reason (10 columns)
    '.bnav-info',                     // the tiny "i" (app version) under More: deliberately small so it never steals a tab-bar tap
    '.maplibregl-ctrl-attrib', '.maplibregl-ctrl-attrib-button', '.maplibregl-ctrl',   // the map library's own (c) control
    'input[type=range]',              // sliders: the thumb is the target, the phone gives it its own touch slop
    '.putt-stepper button',           // putts -/+ : 44 tall, deliberately 40 wide on phones <= 340px so the row fits (existing v-rule, line "width: 40px; min-width: 40px")
    '#clubs-list .bg-ct-tool', '#clubs-list .bg-ct-tools button', '#clubs-list .bg-ct-name',   // My clubs row tools: deliberately 30-34px (existing max-width:374px rule) -> Questions for Tyler
    '.t2-wiz-dot',                    // tournament setup progress dots (16 across two rows); Back / Next are the real controls -> Questions for Tyler
    '.t2-row-details, .t2-row-lb, .t2-row-msgs, .t2-row-edit, .bg-evseg .bg-btn--seg',  // tournament tile's five-button row: 42x56 at 320 only (5 across)
    '#panel-admin *', '[id^=adm-]',   // admin-only tools (Tyler / Kevin), not player screens
    'a.bg-doc-link',                  // Privacy / Terms text links
    '#t2-carts-modal .bg-btn--sm',    // cart arrows 42x40 (commissioner setup, not on-course) -> Questions for Tyler
    '.t2-hcp-stepper button', '.t2-pl-ctrls > button',   // tournament roster steppers 34-38 wide (commissioner setup) -> Questions for Tyler
    '.evlb-tab',                      // leaderboard tab strip: 38 tall inside a strip that clips the 44px tap pad -> Questions for Tyler
    '.track-row', '#setup-hcp-block > label', '#natural-boost-row > label', '#hcp-rules-detail > label', '#nassau-instances label', '#league-body label', '#t2hw-detail > label',   // setup switch rows 24-40 tall (the whole row is the target) -> Questions for Tyler
    '.bg-sseg .bg-btn--seg',          // setup segmented choices (70% / 80% / Custom): 5 across at 320
    '#match-instances .bg-btn--danger', '#nassau-instances .bg-btn--danger',   // 36x36 remove-match x (setup)
    'details.bg-rules > summary',     // "How it works" 40px rows in setup
    '#crew-leaderboard .crew-player-row span > span',   // decorative rank badge that inherits the row's tap
    '#tt-players-list .tt-p-hcp', '#tt-course', '#upd-gate-floor', '.player-row .bg-btn--danger',
    '#league-body .bg-sec', '#crew-sort-chips .bg-sortchip', '#gps-sc-view',
    '.bg-cm-ta',                      // message-board text boxes: 38px tall to match their round Send button, full width
    '#t2-home-body .card > label', '.game-options > label',    // tournament setup switch rows (the whole row is the target) -> Questions for Tyler
  ],
  smallFont: [],
  /* Rule 6 -- sheets with no close button on purpose. */
  noClose: [
    '#incoming-invite-modal',         // you must answer: Decline / Join now
    '#friend-request-modal',          // you must answer: Decline / Accept
    '#bnav-sheet',                    // More menu: closes by tapping outside it, More again, or Back
    '#gps-overlay',                   // the map: Score is the way out while playing (Tyler decision Q39)
    '#auth-modal',
  ],
  overlap: ['.maplibregl-map', '#gps-map'],
};
