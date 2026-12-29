# Bad Golf App — Complete User Documentation
**Build Version:** v2026.11.2464
**Documentation Date:** December 2026
**Audience:** Non-technical users, Kevin, and support staff

---

## Table of Contents
1. [Account & Authentication](#account-authentication)
2. [Getting Around the App](#getting-around-the-app)
3. [Bad Golf Pro (the gold PRO badge)](#bad-golf-pro-the-gold-pro-badge)
4. [Home Tab](#home-tab)
5. [Play / Setup Tab](#play-setup-tab)
6. [Score Tab](#score-tab)
7. [Games Screen (Units & Final Standings)](#games-screen-units-final-standings)
8. [GPS Rangefinder](#gps-rangefinder)
9. [Apple Watch App](#apple-watch-app)
10. [Games (35+)](#games-35+)
11. [Info Tab (Rules & Help)](#info-tab-rules-help)
12. [Bad Golf badges](#bad-golf-badges)
13. [Sending Feedback](#sending-feedback)
14. [Profile Tab](#profile-tab)
15. [Stats Tab](#stats-tab)
16. [Rounds Tab](#rounds-tab)
17. [Trips Tab (Trip Expenses)](#trips-tab-trip-expenses)
18. [Tourney Tab (Events & Tournaments)](#tourney-tab-events-tournaments)
19. [Leagues](#leagues)
20. [Friends Tab](#friends-tab)
21. [Courses Tab](#courses-tab)
22. [Admin Side Features](#admin-side-features)
---

## Account & Authentication

### Sign-In Options

Users access the sign-in screen — titled **"Bad Golf, Better Times"** — from the Stats tab (Account section) or when joining a round.

**Sign-in methods:**
- **Continue with Google** — OAuth sign-in via Google account
- **Continue with Apple** — sign in with your Apple ID (working again as of v939; it had been showing a "not live yet" message)
- **Email & password** — standard email/password authentication

**Saved passwords work now.** The credential fields are a real form with proper autofill hints, so iOS offers **Save Password**, **Sign in** is a submit button (the keyboard's **Go** key signs you in), and your last successful email is pre-filled. *A password saved inside the iOS app won't be offered on the public website, and vice versa — they're separate to your phone's password manager.*

**You can close the sign-in screen.** If you opened sign-in yourself from inside the app, it has a **✕**, a backdrop tap and Escape. Only the two genuine launch gates (first boot, and right after signing out) hold you there.

**Account creation:**
- Tap **Create account** on the sign-in modal
- **Pick your look** *(new)*: right after your name, choose **Male** or **Female** and use a photo or tap a Bad Golf avatar. **Skip for now** is fine: you get the Bad Golf guy, or the lady if you chose Female, and you can change it any time in **Edit profile**. Male or Female also sets which course rating and slope your handicap uses
- Enter email and password (minimum 6 characters)
- Confirm the name you'll play as (see below)
- **Already have an account with that email?** Instead of a raw error you get: *"An account already exists for that email. Try Login with Google or Apple, sign in with your password, or use "Forgot password"."*

**Requirements:** iPhone/iPad on **iOS 15 or newer**. Bad Golf is also live on **Google Play** — the invite links include both stores, since the sender can't know which phone you carry.

**Sharing a phone.** Signing out clears the cached roster, friends and profile data and **reloads the app**, so the next person to sign in never sees — or absorbs — the previous account's players and history. If a different account signs in on the same phone, the previous account's photo, name, home course, rounds, drafts and badges are wiped from the phone too.

**Rounds that haven't synced yet.** If a round on this phone hasn't reached the cloud, **Sign out** asks first — **"Unsaved rounds"**: signing out now would delete it from this phone. Tap **"Stay signed in"** and let it sync (a bar of signal is enough), or **"Sign out anyway"** if you're sure.

**Signed out means nothing loads from the cloud.** A device that hasn't signed in reads only what's stored on that phone. Anything you save while signed out is written to your own account on the first sync after you sign in.

### "You'll Play As…" — Confirming Your Name

Signing up with Google or Apple used to silently create your player from the legal name on that account, which is often not what your crew calls you. Now the app shows that name in an **editable** prompt:

> **You'll play as…** This is the name your crew sees on scorecards and leaderboards. Change it if they know you by something else.

Fix it here and you avoid becoming a second, empty duplicate of yourself in everyone's roster.

### Claiming the Player Your Crew Already Made for You

If your buddies added you as a guest before you signed up, the app offers to hand you that history on first sign-in:

- The modal reads **"Is one of these you?"** — *"These are players the crew already added who haven't joined yet. If one is you, tap it to claim that history."*
- Buttons: **"I'm not listed — create my player"** and **"Decide later."**
- The match is decided by **email** first. If the guest entry has no email, it's only offered when you've actually shared a scorecard with it, and the prompt shows the round count so you can confirm. A stranger's entry with history you never played in is never offered, and if two entries could match, neither is.

**Host-initiated claims.** A host can hand a guest their history directly: tap the guest anywhere (leaderboard, Home, Crew) → their profile → **"📤 Invite <first name> to claim these rounds."** It texts them a one-time link if the host has their number, otherwise it opens the share sheet. When they open it and sign in they see something like *"Brian Myers — 8 rounds, −40 units lifetime. Claiming moves those rounds, that handicap and those unit totals onto your account."* **Units rides along with the rounds.** The button only appears for guests with no email on record, and the app refuses to mint a claim link for a name that already belongs to a registered user.

### Joining From an Invite Link (Zero Typing at the Tee Box)

If someone added you at the first tee and sent you the link, signing in gives you **one confirmation** — e.g. *"You are set up as Brian Myers, handicap 12"* — and you're in, using the name and handicap the host entered. No name prompt, no handicap prompt, no phone prompt.

If the link isn't tied to a specific person, you get a **"Which player are you?"** picker — and it lists **only the open guest spots**: players the host added by name who don't have an account attached yet. The host's own row, anyone who signed in with an account, and any spot already claimed through a link never appear, so there's nothing to pick by mistake. Tap your name and you're in — name and handicap come from the spot, no prompts. There's also **"I'm someone else"** and **"None of these — I'm new"** (which runs normal signup); if the round has no open spot at all, the picker is skipped and normal signup runs. An account that already has a linked player is never renamed by a link.

**"That's you?"** If you join a round where an unlinked player spot matches your name, the app asks once: *"Save the seat "‹name›" to your account? Next time this round will recognise you without asking."* Tap **"Yes, that's me"** and the round, its scores and your stats follow your account; **"Not now"** leaves it alone. Your answer sticks — you won't be asked again for that round.

**"⛳ Rejoin your round?"** is only offered for a round you're actually on — matched by your account (or by your name when signed out) — and waits until any name or handicap prompt is closed.

If a claim fails, the app now says why — whether the slot is already tied to one of *your* other logins (naming the email you're signed in as) or to somebody else's — and opens the event anyway. *This is the classic "the invite just dumps me on the home screen" complaint, and the usual cause is a duplicate account.*

> ### "I'm in the tournament but I can't see it" — the fix is the invite link
>
> A player added to an event **by name only** can be scored normally by whoever holds the card, but until that spot is tied to an account, **the event never appears on their phone and the round never lands in their own history or stats.** They aren't broken and nothing is lost — the spot simply has no account attached to it yet.
>
> **The cure is the invite link, not rebuilding the carts.** Open the event → **Invite** → send that player their own link. They sign in, tap their name, and the spot, the handicap and every round already played on it stay attached. A general event link lands everyone on the *"tap your name"* claim page and works just as well.
>
> Older advice to "rebuild the groups and they'll link up" is worse: it only works at cart-build time, it needs the commissioner, and it does nothing at all if the player doesn't have an account yet.

### Handicap Ask at Sign-Up (and the "TEMP" Badge)

New players are asked for their handicap the first time they sign in — **including Google and Apple sign-ins**. It's optional: tap **"Skip"** and you're never nagged again.

- Whatever you type is treated as a **placeholder**, not a real index, and everywhere it appears it's marked **TEMP**.
- Your **Handicap Index** tile shows the number with a **"TEMP"** badge instead of a bare "—".
- Round setup shows a small **"TEMP"** pill beside a player's HCP box whenever that handicap isn't a real established index.
- The **Share handicap** text and the **Times** tee-time player picker append a plain-text **"(TEMP)"** marker.
- **The Crew leaderboard deliberately never shows a TEMP number** — it shows a real computed index or **"N/A"**. That's the anti-sandbagging rule.
- The Info tab has an explainer card: **"🏷️ The 'TEMP' badge"**.

Your index replaces the placeholder automatically as soon as you have real rounds.

### Phone Numbers

**Bad Golf never asks for your own phone number**, and there is no SMS login: signing in is email, Google or Apple only.

When you add someone new to a round, tourney, league or trip, you can type **his mobile number if you want to**. It is optional and only you can see it. The app uses it to fill in the text you send him from your own Messages app; Bad Golf never sends texts itself.

### Profile Editing

**Two ways in:** **Home → Account card → Edit profile**, or tap your profile photo / the handicap box on the Stats tab.

The Account card lists **Edit profile → Sign out → Delete account**.


**What you can edit:**
- **Profile photo** — tap **"📷 Add / change photo"** to upload an image from your device, or **"🙂 Pick a Bad Golf avatar"** to choose from **more than 150 built-in avatars**, sorted into **Men, Women, Animals, Golf balls, Jobs, Characters** and **On the course** with filter buttons. Either one shows as your avatar on the roster, in Friends and on every leaderboard
  - **The change shows the moment you tap.** The preview, your Home photo and your circle on every tile update straight away and the picker closes; the save to your account runs behind it. With no signal you'll see **"Saved on this device — it will sync when you are back online"** and it is sent the next time the app opens. Your newest choice is the one that sticks — on this device and on your other devices.
  - **A picture is only saved if it opens.** Some browser privacy / anti-tracking extensions scramble pictures a web page creates. The app checks the picture first and works around it; if the browser blocks it completely you'll see **"This browser is blocking the picture from being saved"** and nothing is changed — turn the extension off for the site, or use the phone app.
- **Display name** — first and last name (32-character limit)
- **Nickname (optional)** *(new)* — one word, up to 14 letters. It shows instead of your name only when somebody else in the same round, trip or event has the same name as you
- **Email** — view the address on the account. If you used Apple's *Hide My Email*, this reads **"Signed in with Apple"** rather than a scrambled relay address
- **Password** — New password + Update password (email sign-in only; the fields sit below the fold — the modal scrolls)
- **Home course** — see [Your Home Course](#your-home-course) below. **Choose** / **Change** (the old Clear button is gone — Change covers it)
- **Gender (for handicap rating/slope)** — a **Male / Female** picker. Women golfers are automatically scored against each tee's **women's** rating/slope (when the course has them) so net games and handicaps are fair. Men's numbers are used by default if gender is unset.

**Crew photo / avatar visibility:**
- Your photo displays as a small circle avatar in crew lists, live leaderboards, and the highlights feed
- If no photo is set, the system shows a "?" placeholder — and your own row carries a small **camera badge** nudging you to add one, which disappears the moment you do
- Names can't contain `<` or `>`

**Your profile is private.** Other players see only what is needed to show your **name, avatar and handicap** on a leaderboard, in friend search, or on a round you are both in. Your email is never shown to other players.

### Forms Remember What You Were Typing

Every editor in the app — round setup, the rating/slope editor, the pars/stroke-index editor, the add-past-round grid, tournament day config, edit-name — **auto-restores what you had typed** if you get interrupted.

- Leave a form half-filled, take a call, come back, and reopening that screen refills it with a toast reading **"↩️ Restored what you were typing."**
- Auto-restore only applies **within 30 minutes**, only to text boxes (not dropdowns), never overwrites a field the screen already filled in, and never refills search or filter boxes.
- Tapping into an older field still recovers drafts up to **12 hours** old.

**What is deliberately NOT remembered:** the "new tournament" setup fields (name, team names, location and settings) and **your game selections**. A brand-new round or tournament always starts clean. Per-game option values — stakes, formats, allowances — *are* remembered, so switching a game back on recalls what you last played it for.

### Duplicate Accounts — the #1 Support Cause

If a player has two logins (say Google sign-in and email/password), their tournament slots, rounds and units can be pointed at one account while they sign in on the other. Symptoms: "my rounds don't show up", "the invite dumps me on Home", "my handicap is different on my iPad".

**A spelling difference is no longer mistaken for a guest.** A player with a real account whose roster name doesn't match their profile name — "Mike" on the roster, "Michael" on the account — used to wear a **GUEST** pill inside the round. Account holders are identified by **email** now, whatever the name on the card says.

The fix for a genuine duplicate is an **admin account merge** (see Admin → User Management). Afterwards the player must sign in with the surviving login only. A merge repoints tournament slots, round players, invites, push tokens, stats and friendships, unions the score histories, and **recomputes the handicap index off the merged history** — which can move it (one merge took an index from 4.6 to 5.2). Rounds already played are not re-settled at the new index.

---

## Getting Around the App

**The bottom bar has five slots, and two of them change as you play:**

`Home · Rounds · **Play** · Friends · More`

- **Home** — your dashboard. While a round is live and you're on the scoring screen, this first slot becomes **Score** instead.
- **Rounds** — open rounds, scheduled rounds, your saved round history and round templates. *(This tab used to be called Events.)*
- **The middle button** reads **Play** normally and **Round** while a round is live. It used to be the Bad Golf logo artwork; since v1030 it's the word, because nobody knew what the logo did. Its ring is **red while a round is live** and green when nothing is active. On the round-setup screen it hides itself — it sat directly under **"▶ Start round now"** and people were tapping the wrong one.
- **Friends** — your friends, the roster and the crew message board. *(This slot used to be labelled Crew. The **Live now** list lives on **Home** now, directly above Your rounds.)*
- **More** — opens a sheet of solid, colour-coded tiles, alphabetical: **🏅 BG Badges · 🗺️ Courses · 💡 Info · ⛳ League · 🧑 Profile · 📊 Stats · 📅 Times · 🏆 Tourney**, drawn **four across in two rows**, with **🛡️ Admin** for admins only. The Badges tile carries a pill with the number of badges you haven't looked at yet. The bottom bar itself uses the same full-colour glyphs — 🏠 Home, 📋 Rounds, 🧑‍🤝‍🧑 Friends, and ✏️ Score while a round is live. **League is open to every signed-in user** — the BETA pill and the tester-only access list are both gone. Because there are now six tiles, the sheet draws them as a **3-across, two-row grid**; signed-out users still see a five-across single row without League.

**The new look (December 2026).** The bottom bar was redrawn: **outline icons**, a soft **pill behind the tab you are on**, and a **flag** on the middle **Play** button. Across the app:

- **No emoji at the start of a button.** Buttons read as plain words now ("Score", "Board", "Start round"); icon-only buttons, the nav bar and tile icons keep their pictures.
- **Illustrated game icons** sit beside every game, and the 77 badges have new **medallion** art.
- **Lists are tiles.** Your rounds, the Rounds tab, Stats round lists, Bad Golf users, Tee times, Tournaments, Scheduled rounds, Game history, the league card, round setup and every game panel on the Score screen use the same white 14px-rounded tile with 48px rows, and they read the same in dark mode.
- **One type scale on every tab**, so headings and rows are the same size wherever you are.
- **Sheets never slide sideways** and long text wraps to fit a 320px phone.

**An info dot and a sync dot sit in the bar's lower-right corner.** Tap the **i** for your build number; the dot beside it colours itself by sync status.

**There is no Games tab in the bottom bar.** The 💵 Games screen still exists and every other route to it works — the units bubble and match chips on the GPS screen, the Games buttons on the Rounds list, the end-of-round summary. It was removed because the same numbers now live on the scoring sheets, and a fifth item appearing and disappearing mid-round made the bar jump under your thumb.

**Side games are scored in units.** Skins, Nassau, Wolf, Vegas, Banker, Ryder Cup and the rest keep every tally in units, and the **Inbox** invite list holds round invites only. The Get Started **"Side games"** card now carries a trophy icon in place of the old coin.

**Smack-talk voice is gone.** The spoken roasts and hype, the voice engine, the per-hole trigger, the system-voice picker, both **Round settings** rows and Roland's Spanish round-start announcement have all been removed, and the app clears the old saved settings off your phone by itself. If a guide or a screenshot still shows a "Smack-talk voice" toggle, it's out of date.

- **What stayed:** the silent **Roland birdie photo pop-up** — still gated by **Round pop-ups**, just with no audio.
- **What was never part of it:** **tournament and league chat**. Its own description mentions "smack talk + live updates", but that's typed chat between players and it works exactly as before.

**Back always goes back one step now.** The Games screen can be reached about fifteen different ways — the tab strip, the bottom bar, the floating **"View board"** bar on an active round, the GPS units bubbles, the end-of-round flow, a Crew row. **Back returns you to whichever tab you opened it from**, and from a GPS units bubble it puts you back on the **same hole of the map**. It used to be hardcoded to the Score tab, so opening Games from Home and pressing Back dumped you on a scoring screen — sometimes a disabled one.

**Escape / back:** on web, **Escape** closes any overlay. On Android, the hardware **back** button works inside the app instead of minimizing it and throwing away what you were typing.

### The Welcome Tour — Six Cards

A new account is walked through **six cards**, each with an illustration, a sentence or two, and a mini-phone that lights up the tab the card is talking about. The step counter and the dot row size themselves to the cards, so they always read "Step N of 6".

1. Getting started and your first round
2. Scoring
3. GPS
4. **Side games** *(the card used to be titled "Side games & games"; its icon is now a trophy rather than the old coin)*
5. **"Leagues — play a season"** — *"A league is a season with the same group — 6 to 12 weeks, one round a week…"* It points at the **More** tab
6. Stats, handicap & help — also pointing at **More**

The League card sits fifth on purpose: a league is what you graduate to *after* you understand a round and its games, so it follows Side games rather than interrupting the play sequence. It points at the same tab as the card after it, so the two read as one thought — here's the feature, and here's where everything else lives.

*The Info tab's old "Replay the Get Started guide" card and its embedded how-to video were both removed.*

### Every Button Looks and Behaves the Same Now

A pass across the whole app put every button on one system. You won't find a new feature here — you'll find that things stop surprising you.

- **One set of button styles** — filled, outline, danger, icon and segmented — used consistently, with a visible **focus ring** when you navigate by keyboard, and every undersized button brought up to a **44px** touch target. The team chips in round setup were a 29px sliver before; they're full-size now.
- **The ✕ close button is the same glyph everywhere**, and every one of them carries a proper label for screen readers.
- **Dismissing a dialog now always means "nothing happened."** Tapping outside a confirmation, pressing Escape, or using Android's back button could previously fire whatever action sat in the dialog's other slot — backing out of **"Delete event?"** could delete the event. That class of bug is closed.
- **An apostrophe in a name no longer breaks the button next to it.** A player called O'Brien, or a league called Men's League, could silently make a button permanently unresponsive. Roughly 146 buttons were exposed to this.
- **Confirmation wording was cleaned up** so no button lies about what it does — **"Leave round?"** now offers **"Leave"** and **"Stay"** rather than Yes/No.
- **Escape and Android back close the right thing** in more places: the More sheet, the GPS map, and each individual GPS panel now close themselves instead of taking the whole screen down with them.

**Update available banner.** When a newer build is out, a banner appears above the bottom nav reading **"Update available — you're on ‹your build› — ‹new build› is out"** with an **Update** button (App Store on iPhone, Google Play on Android, page reload on web) and a **✕** that snoozes that one version. The app asks the App Store what version is actually live, so it can't tell you to update to a build the store doesn't have yet.

**The app got materially faster to open.** The web app had been downloading its whole 5 MB bundle **twice** on every launch, because the version check read the wrong slice of the file and fell through to a full uncached re-fetch. Launch traffic dropped by about **half**. Opening the course picker and typing in it are noticeably quicker too.

### Where the App Lives on the Web — officialbadgolf.com/app

**officialbadgolf.com** is now the Bad Golf App home page — what the app does, every game explained, a page for every course in the library, and the download buttons with one **QR code** that sends an iPhone to the App Store and an Android phone to Google Play. **The web app itself lives at `officialbadgolf.com/app/`.** Every invite and share link the app sends out (round, league, tournament, tee time, calendar) now points there, and an older link that still lands on the home page is forwarded to the app automatically with nothing lost — texts already sitting in someone's Messages keep working. On a phone with the app installed, tapping any officialbadgolf.com link opens the app.

---

## Bad Golf Pro (the gold PRO badge)

You'll see a small gold **PRO** pill next to a lot of games and features. Here's exactly what it means today:

**Nothing is locked.** Every game with a PRO badge is fully selectable and fully playable right now, for everyone. The badge is **informational** — it marks the features that will belong to **Bad Golf Pro** when Bad Golf Pro launches later. There are no in-app purchases and nothing is billable.

**Tap any PRO pill** and a short explainer opens:

> **Pro features — free right now**
> Features with this badge will be part of **Bad Golf Pro** down the road.
> Nothing is locked today — and as an early member, you'll keep **90 days of Pro free** after plans launch.

Dismiss it with **"Got it"** (or tap the backdrop). On a junk-game row, tapping the badge opens the explainer **without** switching that game on. The badge renders as the gold pill everywhere now, including inside the Info tab's game popups (it used to print the letters "PRO" as plain text in those headings).

### What's free forever

**Four games are permanently free** (five tiles, counting the tournament version of Skins):

- **🎯 Skins**
- **⛳ Nassau** (with Huckle)
- **🤝 Match Play**
- **💰 Stroke Play Prize Pool**
- **Tournament Skins** (the event-wide Skins prize pool) — because it *is* Skins

Free features outside the game list:

- The **whole round experience** — scorecard, putts/GIR/fairway/penalty/sand tracking, live leaderboard, the Games screen, final standings
- **Basic GPS** — satellite map, Front/Mid/Back yardages, target drag
- **Final standings and Unit Totals** — the whole units surface, never badged, free forever
- Your **WHS handicap index**, rounds history, and **Add past round**
- The whole **social layer** — Crew, friends, invites, the crew message board, Live Now, spectating, and highlights
- The **Times** tee-time calendar
- **Hydration / drinking games** (they're not games)
- The **Info tab** help topics — handicap rules, "How handicaps work", "Good to know"

### What carries a PRO badge

- **Every other game** — Vegas (all four rotations), Wolf/Captain, Banker, 6's, Splix 6's, Niners, Stableford, Bingo Bango Bongo, Quota, Team Quota, Ryder Cup, Scramble, Team Match, Team Low Ball, High & Low, Hammer, Umbrella, Pot of Gold, and the three round pools (**Low Net Pool**, **GIR Pool**, **Fewest Putts Pool**)
- **Every side game** — Par 3 Greenie, Closest to the Pin, Long Putt, Long Drive, Birdie Bump, Animals, Marks, Hot Potato
- **All eight junk games** — GIR, Sandy, Rolo, Barkie, Polie, Arnie, Chip-In, Snake
- **The tournament Event Prize Pools** — Low Net, Most GIRs, Fewest Putts, Long Putt, the **Scramble Prize Pool**, and the Tourney-tab **Side Prize Pools** row
- **The GPS intelligence layer** — Plays-Like, wind & temperature, the club suggester, and **My Clubs** (badged at their settings screens; no pills are ever drawn on the live GPS heads-up display)
- **The Apple Watch app**
- **Shot tracking** — drive auto-estimate and the **My Shots** log
- **Advanced stat drill-downs** (the basic tiles stay free)
- **Events / multi-day tournaments** (the "+ New event" button)
- **Round templates**

*Admin note: Admin → Users carries a per-account Pro toggle (`⭐ Pro: ON` / `☆ Pro: off`). It records who granted it and when. It changes nothing today — it's the plumbing ahead of a future paywall.*

---

## Home Tab

The Home tab is your dashboard — your handicap, your home course, your crew's chatter, and every round you're in.

**Top to bottom:** handicap & stat tiles → **🏅 Bad Golf badges** card (your earned badges, up to 15 coins plus a "+N" coin that opens the Badges tab) → **🏠 Home course** card → **Crew message board** → **Friends highlights** (their own card) → **Live now** → **"Your rounds"** → **Account card**.

**The Home header** carries the Bad Golf mascot logo, a **settings gear**, the **envelope** (messages and requests, with the unread count) and **your own player bubble**. On a narrow phone the logo drops to a small one under the icons. *(Find a course and the Live Holes cameras moved to the new **Courses** tab.)*

Home **paints your saved rounds immediately** from what's already on the phone, then fills in invites, tournament groups and trophies as the network answers arrive. It also redraws the moment fresher data lands, so your photo, handicap and stats are never stale on a cold open. A card that genuinely fails to load says so instead of sitting on "Loading…" forever.

### Handicap Box (KPI)

**Location:** top of Home tab, labeled "👋 Hey [name]"

**What it shows:**
- **Handicap index** (to one decimal place)
  - WHS-style: calculated from your best differentials in the last 20 rounds
  - **Provisional** label appears if you have fewer than 5 rounds
  - A **TEMP** badge instead, if all you have is the handicap you typed at sign-up
- **Last round score** (gross) if available
- **Tap the box** to open the Stats tab for full handicap details and round history

**Stat tiles:** the small tiles under the greeting (Rounds, Avg score, and friends) all tap through to the round-by-round stat detail popup. A player with no rounds yet sees **N/A** in every tile rather than the box vanishing or reshaping — the putts / GIR / fairway row is always drawn (tiles stay non-clickable until there's data).

### Three Icons on the Home Card — Bag · Ball · Envelope

The top line of the Home stats card is your **profile photo on the left** and three icons **right-aligned on the same line**, vertically centred on the photo. They're drawn as small filled, multi-colour illustrations in the same style as the app's achievement icons — the bag is gold with silver shafts, the ball sits on green turf, the envelope is blue.

| Icon | Opens | Getting back |
|------|-------|--------------|
| **🏌️ Bag** | **My clubs** | **Close** returns you to Home |
| **⛳ Ball** | **Profile**, with **My shots** already expanded and scrolled to | Back returns you to Home |
| **✉️ Envelope** | Messages & requests, with the unread badge | Back returns you to Home |

All three are full **44 × 44** tap targets.

**On phone-width screens the card's three header lines are shortened** so the icons and the wording fit on one card without pushing everything down — **"Handicap Index 3.8"** reads **"Index 3.8"**, **"avg of lowest 8 of 20"** reads **"lowest 8 of 20"**, and **"▲ Declining (1.1 worse)"** reads **"▲ Declining"**.

- The short wording is **only on the Home handicap card**. The **Stats tab and the Crew cards keep the full wording at every width**, and the full wording comes back on Home too at tablet width and on a wide web window.
- Phones narrower than a standard iPhone keep the earlier layout — icons on their own row above the header, full wording.

### Your Home Course

Tell the app where you normally play and two things happen: your rounds get a badge, and new rounds default to your course.

**Setting it — two routes:**
- **Home tab → the home-course card.** Unset, it reads **"Set your home course"** with a **"Choose my home course"** button. **One tap opens the course picker** — titled **"🏠 Pick your home course"** — and that's it.
- **Edit profile → Home course**, with **Choose** / **Change** and **Clear** (Clear asks first).

Once set, the card collapses to a compact **"🏠 HOME COURSE / ‹name›"** row with a **"Change"** button. A one-time, dismissible prompt appears the first time; it's never blocking, and once you've seen it, it shrinks to a single quiet line. The card stays blank until your account has actually been checked, so it won't pitch at you when you already set a home course on another device.

**The home / away badge.** Every round you play is stamped **home** or **away** on the saved rounds list, the Home rounds card, the Stats round card, the round summary subtitle and the round Games sheet header.

- "Home" means the **whole facility** — nine combinations, a nine played twice, and every course at a multi-course club all reduce to the same base course, so every routing at your club reads **home**
- **If you haven't set a home course, no badge is drawn anywhere.** That's by design
- The badge is deliberately kept off the scorecard grid itself and out of share text and images

**New rounds default to it.** With a home course set, round setup pre-picks it and says so: *"🏠 Defaulted to your home course — X. Search above to play somewhere else."*

- A **three-nine, reversible or multi-course** home club is deliberately **not** auto-applied — it would pop the "which nine?" picker every single round. Those get a one-tap chip above the search instead: **"🏠 Play my home course — ‹name›"**
- Order of precedence: a tournament or live-round prefill beats a restored setup draft, which beats your home course, which beats an empty picker

*Guests can set a home course too — it saves on that phone. Signing in is only what syncs it across devices.*

### Account Card

**Edit profile · Sign out · Delete account.** This is the reliable way into the profile editor — a brand-new user with no rounds used to have no route to change their own name.

**Delete account works properly now.** It used to leave your friendships and game invites behind, never anonymised the rounds you'd shared with other players, and could half-finish — your sign-in gone but your profile left over, or the other way round. It now completes or it doesn't: **a failure leaves the account fully intact and you can just run it again.**

### Crew Card — Message Board & Highlights

A single card near the top of Home holds your crew's social feed.

**💬 Crew message board · friends only**
- **It reads like a text thread.** Each post and reply is a message bubble (yours on the right). The reply box is full width, grows as you type and stays above the keyboard
- **Threads fold up.** Tap a thread to open or close it; a thread with replies you haven't seen is highlighted
- Post a message straight from the box in the card; posts and replies from your friends appear below it
- The header literally reads **"💬 Crew message board · friends only"** — it is **not** a public wall
- **Messages arrive in real time.** The old ↻ refresh button on the board is gone because it did nothing
- The board shows **3** top-level messages before collapsing, and replies collapse at 3 per thread with a **"Show N more replies"** toggle
- **Edit** and **Delete** appear on messages and replies you posted — editing happens inline with Save/Cancel (Enter saves) and leaves an **(edited)** tag. Admins can edit or delete anything
- Threads auto-delete **5 days after their last activity** (it was 30), so an active conversation survives and the board stays fresh. Deleting a message that has replies removes the whole thread, after a confirmation naming the reply count
- **A comment or a fist-bump that doesn't reach the server now says so.** Both used to report success and then quietly disappear — and a failed fist-bump used to add a *second* bump instead of toggling the first one off

**Friends highlights** (their own card, below the board)
- Aces, eagles, birdies, and hero moments from the last 24 hours, plus each friend's finished rounds
- Shows **player name**, **hole**, **course**, and **photo** (if available); a round shows its **units as a whole number** (the same zero-sum figure as everywhere else) beside the score
- **Comment** — tap **Comment** and type up to 280 characters. *(The Fist bump button was removed.)*
- Tap a round to open its scorecard and games
- Previews **7** items, with **"Show more (N)"** / **"Show fewer"** to expand up to 40

> **Everything on Home is friends-only.** The old Friends only / Everyone scope dropdown was removed — crew highlights and the message board are permanently limited to you and your accepted friends.

### Watching Friends Play — "Live now" (Home Tab)

**Live now sits on Home, directly above "Your rounds"** — *"Friends' rounds in progress — tap 👀 Spectate to watch live."* It only shows while something is live. *(It used to be on the Crew/Friends tab.)* **A round you are part of is never in Live now** — it sits in **Your rounds** as the **LIVE** row with **Join now**, so you are not shown the same round twice.

**Your own live round says "▶ Join", never Spectate.** If you're a player in a round that's in progress, its row reads **"▶ Join"** and tapping it drops you into the round to score. A Spectate link for your own round (from a notification or alert) takes you into the round too. Friends' rounds keep **👀 Spectate**.

- Rounds currently in progress by you and your accepted friends, refreshing in real time
- **Player names**, **course**, and **status** (holes scored so far)
- Tap a row to **spectate** — watch their GPS live and see scores update
- A live round can be watched by its players, their friends, anyone invited to it, and people in the same event or league. Nobody else sees it
- Live rows carry a **red** border and tint so an in-progress round can't be confused with a finished one
- A round you deleted disappears immediately, and a finished round can no longer masquerade as LIVE
- A past event with a group that launched but never finished no longer shows a pulsing **"live"** pill
- **One tile per player.** Each live round shows a tile for every player in it — photo, name, **gross** and **net** so far — so you can see who's going well at a glance

**Crew round-start alerts:** when a friend starts a round with **"Alert friends"** on, you get an **in-app pop-up** and a **push notification** ("*Name* started a round at *Course, City*").

### "Your rounds" Card

One list for everything you're in — live invites, scheduled rounds, open rounds you joined, tournament group rounds, and your full completed-round history.

**Row layout:** title and subtitle on the left, a status chip, and one small action button on the right.

- **Status chips:** **"LIVE"** (red), **"SCHEDULED"**, **"✓ COMPLETE"**, **"PAST"**
- **Action button:** **"View"**, **"Resume"**, or **"Join now"** — and **Join now on your own live round works**, taking you straight to the scorecard and opening GPS
- **"View" on a completed round opens the 💵 Games sheet directly.** The separate 💵 icon button that used to sit beside View is gone from Home, Rounds and Crew — one button does the job. *(A manually logged round has no game record, so View on those still opens Stats.)*
- **home / away** marker before the course name
- **🏆 trophy** next to the course name if the round was part of a **tournament**
- **🏌️ partner scores** on completed rounds — a second line reading e.g. `🏌️ Mike 79 · Kevin 82 · Paul 88`, best score first, capped at 5 names with **"+N more"**
- Extra actions sit in a compact wrapped row underneath: **"Edit details"** / **"Edit settings"** on scheduled rounds, and **"Leave round"** on a round you didn't create

> **The "🗂 Scorecard" and "📍 GPS preview" shortcuts were removed from these Home rows** — from scheduled rows and live tournament rows alike. A scheduled row now carries only Edit/View details, Edit/View settings and Leave round; a live tournament row carries only its primary action and Leave round. **Both features still exist** — the scorecard preview and the GPS course preview are still reachable from the **Rounds tab**, from the **course detail** screen, and from inside a live round. Only the Home shortcuts went away.

**Loading:** only the 10 newest completed rounds draw at first. **"Show all N rounds"** builds the rest; **"Show fewer"** drops back to 10.

### Round and Tournament Details Cards *(new)*

**Tap a scheduled round on Home or the Rounds tab** and a details card slides up instead of the setup screen:

- **Date, tee time, course and city**, then **Players** — each with his photo, **tee** and **course handicap** under the name — then the **games** with their stakes
- **Start round** sits above the players (**Join round now** once it is live; hidden when it is finished)
- **Edit round** (the person who set it up) opens the setup editor straight away; **Round options** opens the older screen
- **Save** on an edited scheduled round no longer waits on the cloud — it lands you on Rounds right away

**Tap a tournament on Home or Rounds** and you get the same kind of card: date, tee time, course, **your group** and the games.

- **Start tourney** — the organizer only. It starts the day and drops him into his own scoring group's round
- **Start group** — your own group, once the tournament has started
- **Edit tourney** — the organizer only; opens that tournament's edit screen
- An unanswered tee-time invite still opens its **answer** screen first

**Chips at the top of Your rounds:** **All · Live · Upcoming · Complete** fill the row evenly. Completed rounds are tiles with each player's **photo** and first name on the score line; scheduled rounds have a **blue tint**, and a tournament tile shows the event's logo.

### 💵 The Games Sheet

Tap **View** on any completed round (on Home, **Rounds**, **Crew** or the Tourney tab) to open a full units breakdown for that round. No data loads until you open it.

**What's inside, top to bottom:**
- A header line — **course · date · group**, with the home / away badge
- **Group games** — every units game with each player's green (up) or red (down) amount. Games where everyone is at 0 units are hidden; a round with no units games says so and shows **"All square"**
- **Final standings — this group** — the exact who-trails-who lines
- **The full scorecard** — with birdie/eagle circles, strokes-given dots, skin circles, and **gross and net on every nine**. **Blue** = your group's own skins; **gold** = a tournament-wide field skin; a hole that wins both gets a combined blue+gold ring
- **🏆 <Event name>** *(tournament rounds only — the whole block is left out on a casual round)* — Team Quota standings, **Final standings — whole event**, **Tourney games — who won what**, **Other groups' games — who won what** (one row per prize pool, each tagged `— Group N`, your own group left out), the whole-field scorecard, and **Tournament results**
  - **Who won what, for every kind of game.** After the event's own prize pools the sheet lists **Cross games** (each game, who won, and what each side made or lost — a 0-unit game still names the winner), then **this group's own games** (11's, greenies, Nassau, Wolf …), then **the other groups' games**. One row per game, all already in the totals above.
  - **Prize-pool tiles.** Every "who won what" list (Tournament summary included) is a tile per prize pool: the game's name across the top with what it paid on the right, then a row for each winner with their circle and how many they won ("×10"), then the detail line (which holes, the distance, the score).
- **📋 Every game — who won what** and **📲 Text final standings**
- **🔓 Reopen round** on a finished round

> **Why the event block matters.** The sheet's final standings used to be group-only. On an event where all the units sat in event prize pools, it could cheerfully say *"All square — nobody trails anybody. 🍻"* while real units were still outstanding across the field. Now the group block is labelled **Final standings — this group** and the event block sits right under it, so the two read as group-then-event. While other groups are still playing, the whole-event final standings carries a **"Provisional — N of M groups finished"** note.

> **Putts & greens only show when a game uses them** *(new)*. The **Putts & greens** block on the Games sheet, and the small *"Putts & GIR tracked"* line on the Board, now appear only when putts or greens in regulation decide a game on that round (Fewest Putts, Most GIRs, a GIR or 3-putt junk, Arnie and the like). If nothing is riding on them, they stay out of the way. Your stats still record them.

### Find a course — Moved

The **Find a course** card moved off Home to the new **Courses** tab (**More → 🗺️ Courses**), together with the **Live holes across America** cameras. See [Courses Tab](#courses-tab). The **"Can't find your course?"** request still works from there — type the name and city and send it; admins add it (usually within 24h).

### ✍️ Share Feedback

A **"✍️ Share feedback"** button on Home opens a form for course problems, bugs and ideas. You can attach screenshots (**📎 Add screenshots**) and tap **Send feedback**; it lands in the admin Feedback inbox.

The form behaves itself: it shrinks and scrolls so **Send** is always reachable above the keyboard, a backdrop tap **keeps your draft** (with a toast saying so), **Cancel** asks before discarding, and only a successful send clears it.

### Beta Invite

The Home **Beta Invite**, round/game invites and tournament invites all carry both store links, because the sender can't know what phone the recipient has:

> 📱 Get the free app first (best experience): iPhone: *<App Store>* / Android: *<Google Play>*

**Group invites no longer carry a web link.** The two invites you send to a whole group changed:

- **A tournament invite** now reads *"Get the free app, sign in, then open Events and tap your name to join"*, plus the two store links. No URL to tap.
- **A casual round invite** now carries the **round code in plain text**, plus the two store links. The recipient types the code in rather than following a link.

*Still link-based, because there is no in-app path to them:* the **personal tournament slot claim** and the **guest-account claim** invites both still send their own token links.

---

## Play / Setup Tab

The Play / Setup tab is where you create and configure a new round.

### Starting a Round

**"New round" button** (top of Play tab) launches the setup flow.

**Step 1: Choose a course**
- **"Search by course name or state…"** input field
- Browse nearby courses (auto-populated by your location) or type to search — search is fast and results can't land out of order
- Results are **sorted alphabetically within each state**, so every multi-course club pairs up automatically (Winged Foot East/West, Oak Hill East/West, and so on)
- **If you've set a home course, it's already picked** — *"🏠 Defaulted to your home course — X. Search above to play somewhere else."* A three-nine or multi-course home club offers a one-tap chip instead: **"🏠 Play my home course — ‹name›"**
- Tap a course card to select it
- **"View details"** shows par, rating/slope, GPS coverage status

**Course status indicators:**
- 🟢 **complete** — full par + rating + GPS mapped
- 🟣 **mapped (needs targets)** — GPS tees & greens mapped, needs fairway centers
- 🟠 **partial** — some holes mapped, needs more GPS data
- ⚪ **no GPS** — in the library but no GPS yet
- 🔴 **possible duplicate** — admin flagged

**Multi-course and multi-nine facilities.** A club with several full 18s shows as **one search result with a picker** — searching "Bethpage" returns **Bethpage State Park** and tapping it offers **Black / Red / Blue / Green / Yellow**, each playing as its own full 18 with its own rating, card and stats. A 27- or 36-hole club offers its real **combinations** (e.g. Woodlands Palmer: King/General, General/Deacon, Deacon/King), each officially rated, rather than one generic 18.

**Can't find your course?** Tap **"Can't find a course?"**, enter the course name and city, and tap **"Send request"** — admins will add it (usually within 24h).

**Step 2: Select your tees**
- Each course may have multiple tee boxes (Championship, Blue, White, Red, etc.)
- **The picker shows the numbers.** The course card lists each tee with a colour dot plus rating/slope and yardage instead of just a colour name, and every dropdown option reads like `Blue · 6,808 yds`. Women-only tees show **(W)**; missing values show **—** (about 96% of tees have rating and slope, 89% have yardage)
- **Course Handicap** auto-fills based on your Handicap Index × the tee's slope/rating formula
- You can override the handicap if playing a different set
- **On a course with per-tee par data, your tee's own par and stroke index are what you're scored against** — see [Per-Tee Par](#per-tee-par-and-stroke-index)
- **"Edit tees"** button (admin only) — add/update tee ratings and slopes

**Every player picks their own tee.** The setup screen carries a tee box **per player**, not one tee for the group — so the two guys on the blues, the one on the whites and the one on the reds are each scored against their own tee's rating, slope, par and stroke index, and each see their own tee's yardage on the GPS. Set them in the player rows during setup; in a tournament they're set in the event's **Tees** step instead, not on this form.

**Step 3: Add players**
- **"Select a player"** — one full-width button opens the roster picker
- The picker pins your **5 most recently used players at the top** and sorts everyone else strictly **A–Z**. There's a **Done** button at the *top* of the picker as well as the bottom, so you don't have to scroll a long roster
- A newly picked player's row **stays expanded** so you can set their handicap right away
- A **"TEMP"** pill appears beside any handicap that isn't a real established index
- Manually enter a new player with first name, last name, and optional handicap (32-character limit on names)
- Tap **"📤 Invite — share join link"** to send an invite to that player
- Reorder players by dragging the **⋮** handle
- **Remove player** — tap the **×** button on their row (see the confirmation rule below)

**A round can have up to 8 players** (it used to cap at 5). Two things to know:
- **High & Low needs an even number**, so it blocks at 7 (6 and 8 are fine)
- **Vegas (any rotation), 6's, Ryder Cup, 2-man Scramble and Umbrella still require exactly 4**

**Team games balance themselves as you add players.** Every team-game picker — Vegas (fixed or switch-at-the-turn), Team Match, Team Low Ball, Team Quota, Ryder Cup, Scramble, High & Low, Umbrella — puts each new player on **whichever side is currently smaller**. A normal foursome now reads **"Balanced 2v2"** straight away. It used to assign by row position, so adding players one at a time produced **"Unbalanced: 1 vs 3 — tap a player to swap teams"** and blocked the round until you fixed it by hand. Any team you set yourself is never overwritten. *The team chips are also full-size tap targets now (44px) instead of the old 29px sliver.*

**Removing a player is an explicit, confirmed action.** A player is only dropped if you tap **×** on their row and confirm a dialog that names them and spells out the cost:

> Their scorecard — 14 holes already scored — will be deleted, along with their putts, GIRs, fairways, sand saves and any game they are in. This cannot be undone.

Previously, simply saving settings on a 6+ player round could silently delete a player and their scores. Removing someone and re-adding them in the same session is a true no-op.

**Step 4: Choose format & games**

_See [Games](#games-35) for complete rules and options._

**Watch how it works** — every game's options panel opens with a small **▶ Watch how it works** link: a 20-second video of that game, played in the app. The game options keep only the settings and real warnings; the explanation lives in the video, the Info tab and the collapsed **How does this work?** panels.

**Main games (choose one or more — exact in-app labels):**
- **🎯 Skins** *(free)* — low score wins the hole; ties carry or split; its own handicap allowance slider
- **⛳ Nassau (with Huckle)** *(free)* — front 9 / back 9 / overall; 2–5 players per Nassau; Huckle press
- **💰 Stroke play prize pool** *(free)* — lowest total takes the prize pool
- **🤝 Match play (1v1)** *(free)* — head-to-head by holes won (add multiple matches)
- **🏦 Banker** — rotating or per-hole-picked banker plays everyone 1-on-1 each hole
- **🎰 Vegas (4 players, 2v2)** — paired-digit scoring, birdie flips, capped tie escalation
- **6️⃣ 6's / Round Robin (4 players)** — best-ball, partnerships rotate by segment
- **🔢 Splix 6's / Split Sixes (3 players)** — 6 pts/hole (4-2-0), entry or per-point
- **🌙 Niners (5-3-1)** — 3 players, 9 points a hole, optional **Blitz**
- **📊 Stableford** — points-based (Dbl Eagle 5, Eagle 4, Birdie 3, Par 2, Bogey 1)
- **🎯 Bingo Bango Bongo** — 3 pts/hole (first on green, closest, first out)
- **🐺 Captain (Wolf)** — Wolf rotates; pick partner, Lone Wolf (2x), or Blind Lone Wolf (3x)
- **🔨 Hammer** — match play with a doubling cube; Team (2v2) or Individual
- **⚖️ High & Low (2v2)** — a point for the better low ball, a point for the better high ball
- **👥 Team match play** — any even teams, best-ball per hole
- **🎯 Team low ball** — even teams, sum of best-ball over 18
- **🏁 Shamble** — everyone drives, the team picks the best drive, then each player plays their own ball in; best **1 or 2** net scores per team per hole, lowest 18-hole total wins
- **➕ Combo Score** — 2-man or 4-man aggregate: **both partners' net scores are added together every hole**, and nothing is dropped. Unlike best ball, a partner's bad hole counts. Requires exactly 4 players.
- **🎯 Quota (Points)** — Albatross 8/Eagle 6/Birdie 4/Par 2/Bogey 1 vs. your quota
- **🎯 Team Quota** — even teams, sum of (points − quota); entry prize pool
- **🏆 Ryder Cup (2v2, 3 segments)** — Best Ball / Scramble / Alternate Shot (your order)
- **🏌️ Scramble (2v2)** — both hit, pick best, repeat
- **☂️ Umbrella (4 players, 2v2)** — 5 points a hole, each worth the hole number
- **🪙 Pot of Gold** — a prize pool on every hole, weighted by difficulty
- **🎯 Closest to the Pin** — per-hole awards, or pool mode for one prize pool
- **🐾 Animals** — penalty animals pass around; only the last holder gives units
- **⭐ Marks** — most highlight-reel plays wins, not lowest score
- **🥔 Hot Potato** — one token that doubles every time it changes hands (capped)
- **Low Net Pool** — everyone puts in the entry, lowest net over 18 takes the prize pool; its own handicap allowance slider
- **GIR Pool** — everyone puts in the entry, most greens in regulation takes the prize pool
- **Fewest Putts Pool** — everyone puts in the entry, fewest total putts takes the prize pool

> **⚠️ Ten of these are unavailable inside a tournament.** **Banker, Splix 6's, Bingo Bango Bongo, Wolf, Hammer, Umbrella, Pot of Gold, Animals, Marks and Hot Potato** can't be set as a tournament day game *or* as a foursome's own group game inside an event. (Animals, Marks and Hot Potato used to leak through into group games because their tiles sit in the Side games section, so a group could switch on a game the director could never offer.) **Normal rounds are unaffected — all eleven still work there.** Junk, Snake, Greenie, Long Putt and Birdie Bump are untouched.

**Side games (enable/disable independently):**
- **⛳ Par 3 Greenie (with Hero Tax)** — closest to pin on par 3s; optional "3-putts still win" mode
- **📏 Long Putt** — everyone puts in the entry; longest putt of the round takes the prize pool
- **💥 Long Drive** — everyone puts in the entry; longest drive on the designated hole takes the prize pool
- **🐦 Birdie Bump** — awards for birdie / eagle / hole-in-one
- **Junk** — 🟢 GIR, 🏖️ Sandy, 🍫 Rolo, 🌳 Barkie, 📏 Polie, 🐍 Snake, ⛳ Arnie, 🎯 Chip-In (per-game toggle & amount)

**Player pickers.** Most games let you choose exactly who's in, with a chip per player plus **"Select all"** / **"Clear all"** (minimum 2) — Nassau has one too. The three pools, **Long Putt**, and **Long Drive** **pre-select everyone** the first time you switch them on. **Players added mid-round appear in every game's picker**, and the pools auto-include them unless you explicitly take them out.

**Game amounts** are capped at **10,000 units** per field and open a numeric keypad. Fractional steps (the old Dynamic Vegas at 0.05 units) and 0 units friendly games still work.

**Hydration games (💧 sip trackers — no units):** In the drink, Bunker, OB/lost ball, Whiff, Worm burner, Chunk & skull, Three-putt, Loser drinks, Par or drink, Honors pours, Snake, Wolf, Tee box toast, The Turn, 19th hole tally — plus a "Sips-of-water mode" to keep it dry.

**Step 5: Configure scoring rules**

**Handicap application:** **Gross** · **Net** · **Gross & Net**.

**Round Tracking** — a settings-style list with a switch on each row:

| Toggle | What it adds |
|--------|--------------|
| **Putts** | A counter under each score. With GIRs also on, GIR computes automatically (score − putts ≤ par − 2). |
| **GIRs** | Greens in regulation. With putts off, tap the GIR chip on each score row. Fills the GIR junk game automatically. |
| **Fairways** | A hit/miss tap on par 4s and 5s (par 3s have no fairway). |
| **Penalties** | A **+pen** tap beside the fairway chip. Auto-fills the **Rolo** side game. |
| **Sand saves** | A **🏖️ sand** tap on every hole. Par or better from the sand auto-fills **Sandy**. |
| **Mulligans** *(new)* | A do-over counter beside putts (the toggle is plain "Mulligans", like the others), with an optional **Mulligans per player** cap set at setup. Mulligans never change the score or any game — but **any player who takes one has that round left out of their handicap** (the round's "Count toward my handicap" switch is locked off and says why). Every hole with a mulligan gets a small do-over mark on the scorecard, the Board standings show "3 mulligans" under the player, the Board's tracking card and the Games sheet list each player's count with a **"Most mulligans"** line, and Stats shows **Mulligans / round**. Earns the **Do-Over** badge (first mulligan) and **Breakfast Ball** (a mulligan on hole 1). |

**Game visibility (who sees what):** **Everyone** · **Friends only** · **Just me**. *(When two accounts share a name, the app keeps the more restrictive of the two settings, so a "just me" player can never be exposed by a same-named stranger's choice. A change that doesn't reach the server now says so rather than confirming a privacy setting that never saved.)*

**Other settings:** **Drive distance estimate** · **Round pop-ups** · **Alert friends**.

**Step 6: Schedule or start**

- **"▶ Start round now"** — begins play immediately. Double-tapping can no longer create two rounds on the same code
- **"Save for later"** — saves the setup; all settings stay editable until you start

### Games Are Grouped on Every Setup Screen

Every place you pick games — a normal round, a tournament's Configure games, a cart's group games, a league's game step, and the Info tab — sorts them into four collapsible groups, each with a **"▴ Collapse"** bar at the foot:

| Group | Games |
|-------|-------|
| **Single games** | 11's, Banker, Bingo Bango Bongo, Hammer, Match play, Nassau, Niners, Pot of Gold, Quota, Skins, Splix 6's, Stableford, Stroke play |
| **Team games** | 6's, Combo Score, High & Low, Ryder Cup, Scramble, Shamble, Team 11's, Team low ball, Team match play, Team Quota, Umbrella, Vegas, Wolf |
| **Junk** | Animals, Birdie Bump, Hot Potato, Junk, Marks, Par 3 Greenie, Snake |
| **Extras** | Closest to the Pin, Fewest Putts Pool, GIR Pool, Long Drive Pool, Long Putt Pool, Low Net Pool |

**A game you can't play is grey and says why** *(new)* — for example *"Needs 4+ players — there are 2."*

Every group starts collapsed; a group opens itself only if something in it is already ticked. **In a normal round you can stack formats** — Skins, Match play and Stroke play can all be on together. **Inside a tournament it's one format at a time** (Stroke / Match / Stableford / Quota / Team Match / Team Quota / Team low ball / Shamble / Combo Score / High & Low): ticking one greys the others with *"Already playing ‹X› — one format at a time."*

**Units steppers.** Every units box is a big **− value +** stepper that moves by one whole unit; on an empty box "+" starts from the placeholder.

**Adding people.** The player picker shows profile photos (and in a two-team event a team ring); tapping the search box with the phone keyboard up scrolls the list so about four results stay visible. **"➕ Add a player"** (a guest who isn't on the app yet) asks for First name, Last name and HCP — nothing else. The form opens **blank every time** — Cancel, Done or tapping away never leaves the last person's name in the boxes — and the moment you tap **Save** the new player is **ticked into the round** with their handicap, exactly as if you'd tapped their row. Removing a player who already has scores warns you first: *"X already has N holes scored in the live round — removing them deletes those scores and re-settles every game without them."*

**Send the invites?** The moment a round, tournament or league is created, the app asks once: *"Your round is set. Send the invites now? Players with the app get a notification; everyone else gets the link by text."* → **📨 Send invites** / Later. Each person gets one in-app invite per round — **"✓ Invited — tap to resend"** forces another. The text invite says what you're playing: *"Today we're playing Birdie Bump and Low Net Pool."*

**Somebody on the card isn't on Bad Golf yet?** When you start a round (or a league or tournament) with a guest you added by name, the app asks once more — only for those people, and only once per round: *"Deez Nuts isn't on Bad Golf yet. Send them the link by text? They tap it, sign in, and pick their name — handicap and games are already set."* → **📨 Send invite** / Later. Send invite opens your own Messages app with any saved numbers filled in and the text ready: *"Tyler added you to a golf round at Buffalo Creek on Bad Golf!"*, the join link, *"Open it, sign in, and tap your name — your handicap and games are already set up,"* and the App Store / Google Play links. If everyone on the card already has an account, this prompt never appears — the normal in-app invites cover them.

### Play Without the Course Adjustment *(new)*

Turn on **Don't adjust handicaps for the course** in the round's handicap settings (or a tourney's **Handicap rules**) and everyone plays his plain handicap: 12.4 plays as 12 from any tee. Your percentage and *off the lowest* settings still apply. A round played this way never counts toward your handicap.

### Your Setup Is Saved While You Poke Around

Backing out of round setup doesn't wipe what you picked.

- Reopen a fresh setup **within 30 minutes** and the course, players, games and options come back — with the toast **"↩️ Picked up your round setup."**
- Drafts older than 30 minutes are thrown away so you always start clean.
- The draft is cleared the moment you actually **create** something — starting a round, saving a scheduled round, or saving a template.
- **Your game selections are deliberately not part of the draft.** A brand-new round always starts with nothing ticked, even if you played Skins + Nassau + Junk yesterday. The per-game *values* are remembered, so ticking Skins again recalls your unit value.

**Invite players (any time during setup or scoring)**

- **"📤 Invite players — share the join link"** creates a shareable URL
- Already-added players show their status (Joined / Not yet joined)
- Invites of every type **expire after 14 days**, and finishing or deleting a round retires its invites for everyone at once — no more Join buttons that lead nowhere

**Templates**

- Save any round setup as a reusable template: in the schedule flow tick **"⭐ Save as reusable template"**
- Templates keep your format, games, and default course; **"Use"** spins up a fresh copy
- **Round templates are private to you.** They used to be a shared list where everyone saw everyone else's; they're now filtered to their creator, and deleting one can't remove someone else's. *(Very old untagged templates whose owner can't be determined stay visible to all.)*
- The templates card on the **Rounds** tab no longer sits on **"Loading…"** forever on a slow connection — it resolves immediately, and when you're signed out it reads **"Sign in to save and use round templates."** Its description line reads **"course, players, games & side games"**

> **Tournament templates have been removed.** The Tourney tab's template card, **"Save as template"** and **"Use template"** are gone. **Round templates, described above, are a different feature and are untouched.**

---

## Score Tab

The Score tab is live during a round — enter scores hole-by-hole and track side games.

### Scorecard Entry

**Layout:**
- **Hole number** (1–18) with par in parentheses, e.g. "Hole 1 (Par 4)"
- **Player rows** — one per player with score entry field
- **Handicap strokes** shown as small dots under player name (if net game)
- Tap the score field to open the **score entry stepper** (±1 buttons or type directly)

**Scoring rules:**
- Scores range 0–15
- **GIR chip** — if GIR tracking is on and putts off, tap to toggle. On an unplayed hole it reads **"GIR —"**
- **Fairway chip** — HIT/MISS for par 4s and 5s
- **+pen tap** — beside the fairway chip when penalties tracking is on
- **🏖️ tap** — sand saves, available on every hole
- **Putts counter** — under the score (tap to edit). **Chip in or hole out from off the green?** Tap **−** on an empty putts box and it logs **0** (tap **+** and it starts at 2)

### Starting Somewhere Other Than Hole 1

**Back 9 rounds show holes 10–18 everywhere** — the tile scorecard, the Board and the summary (they used to show 1–9 with no pars or scores). The Holes switch also offers **Start 10**.

**"Start on the Back 9 (holes 10–18 first)"** is set in round setup, and it now sticks when you save it from the live round-edit screen too — it used to silently fail to apply from there.

> **⚠️ If your group starts on the back nine, update the app.** Match Play could declare the match over and settle early on any round that didn't start at hole 1 — it miscounted the holes remaining. The same fault hit cross-group 1-v-1 matchups inside a tournament. Fixed, but a phone on an older build still has it.

**The next-hole buttons are always visible.** **"Next hole → GPS"** and **"Next hole → Scorecard"** stay on screen, greyed until every player's score for the hole is in. They used to disappear entirely on a round that started on the back nine.

### Holes to Play — Every Game, Any Start *(new)*

Every round setup has a **Holes to play** choice, and it works for **every game type**:

- **Full 18** · **Start on the Back 9** (holes 10–18 first) · **Front 9 only** · **Back 9 only**
- **Front 9 twice** / **Back 9 twice** — a nine played as 18, with the second loop's stroke indexes split the way the card prints them
- **Pick a starting hole** — choose any hole 1–18 and play **all 18 in order from there**, wrapping around (like a shotgun cart). Nassau's front and back stay holes 1–9 and 10–18.

A saved round template or a scheduled round remembers the start, and the start can be changed from the live round-edit screen too (same 18, new order).

**Tournaments** set this **per day**: a **Holes** row on the setup checklist (after Tees) offers the same list, and every group that day plays those holes. On a nine-hole day the Shotgun sheet offers nine start holes (labelled 10–18 on a back-nine day) and spreads the groups across that nine. It locks once any group of the day has started. *(Leagues are unchanged — they pick front or back per week.)*

### Auto-Advance After the Last Score *(new)*

Once the last score on a hole goes in, the app can move to the next hole for you. A small pill appears at the bottom — **"Next hole → GPS in 3…"** with a **Stay** button — and counts down three seconds. Any tap on the hole (a putt, a chip, a junk pick) restarts the clock, so you're never pulled away while you finish the hole's extras; **Stay** keeps you on the hole; the two next-hole buttons still work exactly as before.

- **Setting:** More › ⚙️ Additional settings › **"Auto-advance after the last score"** — **GPS** (the default: the next hole opens on the GPS map), **Scorecard** (the next hole's scoring screen), or **Off**; the chosen one is highlighted with a ✓. The same choice sits as a small chip right under the next-hole buttons; tap it to switch mid-round.
- **It only fires when the hole is fully entered.** Every player's score; putts for everyone when putts are tracked; a fairway hit or miss for everyone on a par 4/5 when fairways are tracked; the **Greenie** winner on a par 3; the **CTP** winner on a CTP hole; the **Long Drive** winner on its hole; and no missing **Wolf** pick. If anything is still blank, nothing happens and you advance with the buttons as usual. Things that are simply "none" when blank — penalties, sand, mulligans, junk chips, sips — never hold it up.
- It never fires while you're scrolled back looking at an earlier hole, while spectating, or on the round's last hole (Finish takes over there).

### The Scorecard on the Score Screen *(new look)*

Under the score buttons, the scorecard now opens as **one big row per player**, built to be read at arm's length:

- **Who:** the player's **profile photo**, or a colored circle with his initials. Every player in the group gets a **different color**. Two players with the same first name show a last initial — **Kevin W.** and **Kevin B.**
- **Handicap:** a blue **HCP 12** tag on every row. It is the handicap for **the game being played**: in a tournament, the main game's own percentage (a net game at 85% shows *HCP 3 (85%)* for a 4); in any other round, the percentage the net games on the card share. If the games use different percentages, or none sets one, it is the round's own handicap.
- **Where he stands:** his **place** (ties show a **T**), then a large **gross score to par** for the holes played so far — the big number is always gross. Under it: *"thru 14"* and **Net −2 · 64 gross** (net to par first, then total strokes; the net part is left off when the round has no handicaps or the player plays gross). Players are listed **low to high on the big gross number**.
- **Your own card starts open; everyone else's is collapsed.** Tap any row to open or close it.
- **An open card** shows each nine on its own block: **Hole**, **Par**, **HCP** (the hole's handicap) and **Score**. A **white dot** above a score means he gets a stroke on that hole. The end of each nine shows the **gross with the net underneath**, and a **Total** line gives gross, net and net to par.
- **Birdies are circled, bogeys are boxed, doubles or worse are filled in.**
- **Skins:** a hole that won a skin gets a **bold blue circle**, and the row shows *"2 skins"*. In a tournament with whole-field skins, an **event skin** is circled in **gold** (a hole that won both gets both rings). Works the same in casual rounds, league rounds and tournament carts.
- **A profile photo that is blank** (or fails to load) is replaced by the initials circle, so nobody shows up as an empty dot.
- **Tap any score — played or not, yours or anyone's — to fix it.** It opens the same + / − editor described below.
- **Game tabs** *(updated)* — a row of tabs sits above the cards: **Scores** first, then **one tab for each game being played** (Quota, Stableford, 11's, Banker, Pot of Gold, Split 6's, Bingo Bango Bongo, Hammer, Team Quota, Vegas), then **Match** and **Units**. Slide the row sideways when there are more than fit. Each game's tab is a full scorecard for that game:
  - the same **Hole / Par / HCP** rows, circles and squares as the Scores card, with **that game's figure** big on every hole and your score small under it;
  - color tells you how the hole went: **green** is good, **solid green** is the best on the hole, **orange or red** is behind or lost, and a **gold tint** marks the hole a player was the banker or threw the hammer;
  - everyone in the group is on it, best first. A player who is not in that game says so;
  - a player in **two matches** gets one line per match, each named for the opponent (*"Match v Kevin W."*).
- **Team rounds — Scramble and Ryder Cup:** one card **per team**, with every partner's circle side by side, the team's score to par as the big number, and the team's hole-by-hole card inside (Hole, HCP, Par, Score — plus the Format line on Ryder Cup and the Match line on a match-play scramble). Your own team's card starts open. Team scores are entered with the score buttons, not by tapping the card.
- **Team best ball (tournament carts):** below the player cards, a dashed **team card** shows all partners' circles, the team's best ball on every hole and its total to par.
- **Games — a tile for every game.** Under the scorecard, a **Games** section has one tile per game being played (Skins, Quota, Stableford, 11's, Nassau, Closest to the Pin…). Each shows the game, its terms and who is leading; tap a tile to open it: a row per player with his circle and his number, or a row per hole for games like Skins. Buttons such as **Show all 18 holes** are inside the tile.
- **Every game has a tile.** Games that only ever showed as units — Hammer, Niners, High & Low, Marks, Hot Potato, Birdie Bump, Long Drive, Long Putt and the Low Net / GIR / Fewest Putts pools — have a tile too: a row per player with the units that game has given or cost him so far (or **No units yet** before it settles).
- **Cross games have tiles.** In a tournament, every cross game a player on your card is in gets its own tile after your group's games — `Match: Tyler vs Kevin`, `Stroke play: Tyler vs Britt`, `Quota: Tyler, Larry, Britt` — showing **cross game**, the stake, and where it stands right now (`Tyler 3 up thru 13`). A Nassau opens to its Front / Back / Total lines. They settle on the Event leaderboard. Open a cross-game tile to see its **running units**: each player with what he would win or lose **if it ended now** (a side still being played counts for whoever leads it), and the settled figure, marked **final**, once the rounds are finished. A game you set from your own card has a **Remove this game** button inside its tile. The Score screen no longer shows a separate banner for each cross game — only the **Add a Cross Game** button and any warning about a game that will not count.
- **No hole recap box.** The box under the score buttons that recapped each game for the hole just played is gone as well; the game tiles carry it.
- **No status boxes at the top of the Score screen.** The boxes that repeated each game's standing above the score buttons (Nassau, Match play, Quota, Stableford, Split 6's, Bingo Bango Bongo, Team Quota, Team match / low ball, Scramble, Ryder Cup) are gone — the game tiles below carry it. What stays up top is what you act on: **Huckle**, **Banker**, the **Wolf / Captain** pick, 11's keep or toss, and **Add a Cross Game**.
- **This hole's teams are on the tile.** For the games whose teams move — **6's**, **Vegas** and **Dynamic Vegas** — the tile's header says who is with whom on the hole you are on, for example `Hole 13: Gregory & Larry vs Steve & Tyler`, and it shows whether the tile is open or closed. It follows you as you move from hole to hole, and adds `🔥 2x` when a tie streak has the hole doubled. (Their boxes at the top of the Score screen are gone as well.)
- **One game starts open.** Game tiles start closed; when the round has just one game, its tile starts open.
- **On the GPS Card sheet too.** The **Card** button's tiles now carry the same **Games** section under the player tiles, so you can check any game or cross game without leaving the map. Each time you tap **Card**, your own scorecard tile is open and so is every game or cross game **you are in**; a game between other players on your card starts closed. Tap any tile to close or open it.
- **A GPS bubble takes you to its game.** Tap the Quota, 11's, Stableford, Bingo Bango Bongo, Split Sixes, Niners, Nassau or Pot of Gold bubble on the GPS screen and you land on the Score screen with **that game's tile open and on screen** and the other game tiles closed. The chips on the **left** of the map do the same — each Nassau side, a match, your Quota place, Skins, Birdie Bump, a cross game: tap one and you land on that game's tile (a cross-game chip lands on its cross-game tile). The net-units bubble still opens the leaderboard. The **Long Putt** and **Long Drive** bubbles take you to where you enter one until one has been recorded; after that they land on that game's tile.
- **Round time** (for example `⏱ 14m · live`) sits beside the Scorecard title on the Score screen as well as on the leaderboard.
- **On the GPS screen too.** The **Card** button on the GPS screen opens these same tiles for your group (strokes: gross to par with net under it; your own tile open). In a tournament, **Full field / My group** at the top switches between everybody and your cart.
- **Auto-advance** (GPS / Scorecard / Off) is now the last thing at the bottom of the Score screen.

### One Scorecard Look Everywhere *(updated)*

Every scorecard in the app is player tiles with a tab for each game. The old **Standard / Tiles** button and the **Classic score buttons** setting are gone.

**Score screen extras:**
- **You score first.** Your own row is first on the score buttons.
- **One-time hole pop-ups.** A CTP, Long Drive or similar pop-up on a hole shows once, not every time you come back to the hole.
- **Match play shows player bubbles** — each hole row starts with the bubble of the player who won it.
- **Every game panel is a tile** — Banker, Wolf / Captain, Hammer (with the hole history at the bottom, newest first), Closest to the Pin and the rest.
- **Each game's rows show the player's own figure** beside his units — his 11's score, GIRs, putts, Low Net net score, skins, greenies, CTP and Par 3 Greenie **hole numbers**, long putt, quota points. Players with equal units are sorted by the better figure, and a player who isn't in a game shows no figure for it.

### The Course Logo on the Scorecard *(new)*

When a course has a logo, it sits at the top of the scorecard and the Games sheet. A course without one shows **Add logo** to the players in that round: pick a picture and it goes to Bad Golf for approval. Until then only you see it, marked *Waiting for approval*. Once approved it shows on every round at that course, past ones too.

### Team Scorecards *(new)*

Team games now have a **team scorecard** — the team's score on every hole and its total — on the Score screen's game tiles, the **Board**, the GPS **Card** sheet, the **Games** sheet and the round summary. It covers **Team match play, Team low ball, Combo Score, Shamble, Team Quota and Team 11's**. Each team's tile shows every partner's bubble and which ball counted on each hole.

### Fix the Card — Wrong Par or Hole Handicap *(new)*

Sometimes the app's card doesn't match the one on the cart, and a wrong hole handicap moves strokes — and games. You can fix it for **your round** right from the Score screen.

**How:**
1. The hole line reads **"Par 4 ✎ · SI 13 ✎"**. Tap **Par** or **SI**.
2. A **"Fix the card"** sheet slides up with two tabs: **Par** and **Hole HCP**. It opens on the one you tapped, on the hole you're on.
3. **Par tab:** tap a hole, then tap **3, 4, 5 or 6**. The front, back and **total par** update as you go (the old total is crossed out beside the new one).
4. **Hole HCP tab:** tap a hole, then tap its number **1–18**. A number that another hole already has **swaps** with it — "Swapped with hole 7 (now 13)" — so the card always uses each number once. A card that came in with the same number twice shows both holes in **red**, and Save stays off until it's fixed.
5. Add a **note for Kevin** if it helps ("the card on the cart says 7 on hole 5"), then **Save for this round**. The button counts every change on both tabs.

**What happens:**
- **This round only, for everyone in it.** Strokes, net scores and every game follow the new card at once on every phone. The hole line now shows the fixed number with a highlighted chip.
- **Kevin reviews it for the course.** The fix goes to Kevin as a **Par fix**, **Hole HCP fix** or **Par + HCP fix**. If he approves, the course's card is updated for everyone and you get a notification; if he doesn't, the course stays as it was and your round keeps your fix.
- **Different tees:** the sheet shows your tee's card. Fixing a par also fixes any other tee that showed the same wrong number; a tee whose card really is different (a ladies' par 5 on a men's par 4) is left alone.
- **Course handicaps don't move mid-round.** They were set when the round started. A par fix changes scoring to par, net-to-par games, stats and your posted score.

**Who can fix it:**
- **Casual rounds:** anyone playing in the round.
- **Tournament rounds:** only the **commissioner** (and the admins he named for the event).
- **League rounds:** only the **commissioner** or a **co-commissioner**.
- Everyone else sees a plain "Par 4 · SI 13"; tapping it explains that only the commissioner can change the card. A finished round, or one you're only watching, can't be changed.

> **Example:** the app has hole 5 as SI 13 and hole 7 as SI 7, but the cart card says the reverse. Steve taps **SI 13 ✎**, taps **7** — hole 7 becomes 13 automatically — and saves. Kevin (a 14) now gets his stroke on 5 and 7 as before, but Larry (an 8) now gets his on hole 5 instead of hole 7, for everybody's phone, immediately.

### Editing a Score Without Leaving the Card

**Tap any score on the scorecard** and a small **+ / −** editor opens for that player and hole, with a **"Go to hole N"** shortcut beside it. The big number moves the instant you tap **+** or **−** — the cloud save happens behind it, so on weak course signal you'll never see the popup sit on 4 while your taps quietly count to 7. Read-only surfaces — the recap, the final-standings scorecard — are unaffected; tapping there still does nothing.

### The Last-Hole Recap Covers Every Game

The live banner under the scorecard used to show only per-hole games, so roughly a third of the app's games were invisible for all 17 holes before the last — Combo Score, Team Low Ball, Team Match, Stroke and several pools simply didn't appear. **Every game now prints a line for each hole**, and pool-style games show a running standings line.

- **Combo Score** shows the previous hole's team result, e.g. *"Hole 1 net: Tyler & Desmond 7 · Dana & Ivy 5"*
- **The finished-round summary states the result, not just the number** — each game gets a plain-English line like *"Bo & Di win by 9"* or *"Cy & Di win 6–5"* alongside its units

### Posting to GHIN

**"Post this round to GHIN"** sits on the finished-round summary. It copies the numbers GHIN needs so you can paste them in. There's no automatic posting — the USGA offers no public interface for it.

**Score-tab controls:** **End early** · **Leave round** · **Delete round** · **Edit settings** · **Invite** · **Return home**. **"End early"** becomes **"🏁 Finish round"** once every hole is scored, and is a permanent Finish shortcut on tournament rounds. *(Finish and the round's other close-out actions also appear on the Games screen — the duplicate is deliberate.)*

> **There is no "Abandon round" any more.** It was added briefly and then removed from the whole app. A finished round opened read-only carries a **"🗑️ Delete"** button instead — that removes the round **from your list only** and recalculates **your** handicap. It never appears on a live round, and it never deletes the round for anyone else.

### 🎤 Say the Scores (Voice Entry)

A **"🎤 Say the scores"** button sits at the top of the score entry. Tap it and a sheet opens:

> **🎤 Voice scores — Hole 7**
> Say a name, the score, then putts. Like: "Kevin 5 with 2 putts". Players: Kevin, Tyler, Mike…

- The box shows **"Listening… or type here"** and a live **"Heard:"** preview, so you can see what it caught before committing
- If your device has no speech recognition, the placeholder reads **"Tap the mic on your keyboard, then talk"** — the keyboard's own dictation works fine
- Buttons: **Cancel** and **Add scores**
- Nothing is written until you tap **Add scores**
- The button is hidden in view-only mode, on a finished round, and on a scramble (team scores only)

### Scoring Out of Signal *(updated)*

Scores you enter with no signal are kept on the phone and reach the group as soon as you are back in range — even if the phone never says it reconnected. **Retry** sends them straight away.

- **Closed the app before you got signal back?** Your holes are still there when you open it. They are added to whatever the rest of the group has scored, then sent up — neither set replaces the other
- **Two people scoring?** Holes scored on different phones are combined
- **Finish counts too** *(new)*. Tap **Finish** with no signal, even if you then close the app, and the round finishes for everyone as soon as you're back in range
- **Settings changed with no signal are kept** *(new)* — a handicap, a game or a value you changed goes up when signal returns, unless someone changed the same thing after you
- **Taking a mark off sticks** *(new)*. Junk, Bingo Bango Bongo and Animals marks, Wolf picks, Hammers and team scores keep the newest edit, whichever phone made it
- **Running a tourney with a weak signal?** If the app can't read the tourney's saved settings, it holds your change and tries again instead of saving over the other settings. The player list works the same way

### Two Phones Scoring the Same Round

Scoring from more than one phone is safe. Before saving, the app re-reads the shared card, queues the save rather than blindly overwriting when it can't read, and re-sends any of your own entries that got wiped on another device (within about 15 seconds). Solo rounds behave exactly as before, and tapping Finish still saves immediately.

Scores you type with no signal **survive an app restart** — the record of which cells you edited is written to the phone, not just held in memory. **Opening a round can no longer overwrite your phone's scores with a staler cloud copy**: if the local card has more scores, it wins and gets pushed up.

**⏳ The amber "waiting to sync" bar.** If a round has been waiting to reach the cloud for more than **90 seconds**, a persistent amber bar appears at the top of the Score and Games panels — it says how long it's been waiting, confirms the scores are safe on your phone, and offers **Retry now**. It clears itself the moment the sync lands. Before this, the only signal was a six-pixel dot turning amber, which nobody could see on a phone in sunlight.

**Opening a tournament round with no signal** now warns you rather than silently making you the scorekeeper — two phones could both end up thinking they held the card. You can still score; you're just told.

### Per-Tee Par and Stroke Index

**Ladies' and senior tees are now scored against their own par.** On a course where the tees genuinely publish different pars, each player is scored against the par printed on **their** tee — and against that tee's own stroke index where the club publishes a separate women's index.

- The hole header shows **`4 / 5`** when the tees on the card disagree about that hole
- There's nothing to switch on. It activates automatically on courses that carry per-tee data, and a course without it behaves exactly as before
- It flows all the way through: net scoring, course handicap, Stableford, Quota, Skins (both the par-or-better gate and the natural-birdie trump), Banker, Vegas, Birdie Bump, Animals, Marks, High & Low, Umbrella, Pot of Gold, Hammer and GIR

**Three rules worth knowing:**
- **A scramble is scored against the card par** — one ball, one team score
- **Best ball uses the par of the player whose ball counted**
- **Closest to the Pin, Greenies and the Long Drive par-3 gate are deliberately NOT per-player.** They're one shared contest, so the card's par-3 list is what counts

*Per-tee data exists on a few hundred courses so far and is added by admins through the course importer. A wrong par or hole handicap can be fixed for your round with **Fix the card** (above) — Kevin then reviews it for the course.*

### Pars & Stroke Index

- **Par column** — set during admin course setup; fix a wrong one for your round with **Fix the card**
- **Stroke Index (SI) row** — 1–18 handicap strokes, shown at the bottom of the scorecard

**Handicap strokes on a nine.** A 9-hole round allocates strokes over the holes you're actually playing. A 12-handicap on a nine gets **12 strokes** (2 on SI 1–3, 1 on SI 4–9) — it used to give 9. 18-hole rounds are unchanged.

### Gross and Net on Every Nine

**Every scorecard in the app** — the round scorecard, the one on the Games screen, the GPS mini card, the score edit grid, the tournament field card, the event scorecard and the shared images — shows **Out / In / Tot with the gross score large and the net score small beneath it**, under a small **`net`** sublabel in the header.

- Net is allocated **by stroke index on each nine**, not by halving your handicap, so front net + back net always equals the round net
- The tournament/event scorecard previously had **no Out/In split at all** — it has Out, In and Tot now
- **Net is left off entirely when it equals gross** — a scratch player, a "plays gross" player, or a no-handicap round renders exactly as it always did, and the `net` sublabel only appears when somebody on that card is getting a stroke
- **Scramble and Ryder Cup team rows keep the plain header** — a team row has no single handicap
- On a genuine 9-hole round the "In" column is empty by construction

### GIR / Fairways / Putts / Penalties / Sand saves / Mulligans

Set these six toggles under **Round Tracking** during setup. On the scorecard:

- **Putts** — tap the number under each score to edit
- **GIRs** — tap the chip on each hole if putts is off
- **Fairways** — tap HIT or MISS on par 4s/5s
- **Penalties** — tap **+pen** each time a player takes a penalty stroke
- **Sand saves** — tap **🏖️ sand** when a player was in a bunker
- **Mulligans** — tap **+** in the "Mull" stepper beside putts each time a player takes a do-over (− backs it out; the + greys out at the cap). A small do-over mark shows on that hole of the scorecard. Stats shows **Mulligans / round** on the Player stats card and in Compare. A round with a mulligan does not post to that player's handicap.

All of it syncs to your Stats tab and lifetime statistics.

### Junk Games That Fill Themselves

Four junk games mark themselves off data you're already entering. **A hand-tapped chip always sticks** — a manual add or remove is never overwritten by a later resync.

| Game | Auto-fills when | Needs |
|-----|-----------------|-------|
| **🟢 GIR** | The tracked GIR is hit | GIR tracking on |
| **🏖️ Sandy** | A hole marked "in the sand" is scored par or better | Sand-save tracking on |
| **🍫 Rolo** | A penalty stroke **and** a par-or-better score are both in | **Penalties** tracking on |
| **🎯 Chip-In** | Putts for the hole are exactly **0** and the score is par or better | **Putts** tracking on |

Notes worth knowing:
- **Chip-In excludes a score of 1** — a hole-in-one is an ace, not a chip-in.
- **⛳ Arnie** requires knowing you missed the green, which only exists when putts are tracked. **If a round tracks Fairways and GIRs but not Putts, Arnie will never award** — turn Putts on if you're playing Arnie.
- Each of these only appears if the round was set up with that game ticked.

### Side Game Entry

**Per-hole rows below player scores:**

**Par 3 Greenie** (on par 3s only, if enabled):
- Tap chips for each player to mark the closest to pin
- If **Hero Tax** is on and a winner is marked, a sub-row asks "Did the greenie winner 3-putt?" — tap to mark, and the greenie chip crosses out (forfeit) with the Hero Tax penalty applied
- If the **"3-putts still win"** option is on, none of that appears — the greenie counts regardless and the header says so

**Closest to the Pin:** tap the winner's name, punch in **feet + inches**. A CTP winner logged with no distance still wins the hole — a player from another group who *does* log a measured distance beats them.

**Long Putt / Long Drive:** tap who holds the longest putt and log the distance — update it any time someone drains a longer one. Long Drive is marked by the organizer on the designated hole (there's no auto-measure).
Tapping a name always takes — also while the distance box has the keyboard, and when the round has just refreshed from the server. A pick made on your phone is kept if the server's copy arrives without it, and if marking it ever fails the app says so ("Couldn't mark the long putt — tap the name again").

**Junk:** a row of toggles for GIR, Sandy, Rolo, Barkie, Polie, Snake, Arnie, Chip-In. Tap player names to toggle; multiple players can score the same junk.

**Hammer:** Team (2v2) mode shows the two side-fold buttons; Individual mode shows one **"{Name} declined"** toggle per player.

**Banker:** the banker row for the hole. Every player's game box is prefilled from your **Default game per player**; the banker enters min/max range and players pick their game. In **Pick each hole** mode the banker picker appears from hole 1 (tap a player to "Take bank", listed worst-to-best, with a **Change pick** button) and the banner header reads **"Pick the banker."**

**Match play:** shows current match status (e.g. "You are 2 up").

**Animals / Marks / Hot Potato / Bingo Bango Bongo:** each has its own per-hole tap row.

**Birdie Bump:** automatic from the scorecard — no manual entry.

> **In a tournament:** your foursome's **own group games** show their per-hole entry rows too — Par 3 Greenie, Junk, CTP, Long Putt, Long Drive and Birdie Bump.

> **⚠️ Re-saving a live round's games can wipe per-hole data.** Editing and re-saving the games on a round in progress has been seen to erase already-logged Greenie winners (and the same risk applies to junk, CTP and long putt). If you edit a live round's games, re-check your per-hole winners afterwards.

### Celebrations During a Round

Birdie and eagle pop-ups now identify you by **account**, not by matching your name — so you no longer see every player in the field's celebration on your own phone. In a tournament, an identity the app can't resolve shows **nothing** rather than showing everything; a plain single-phone round still shows all of them.

In a live tournament round, **birdies, eagles, long putt, long drive and lead changes surface as toasts** on screen. They used to be posted only into tournament chat with nothing listening, so you'd only see them if the chat panel happened to be open. Only events that arrive **after** you open the round are shown, each once, and never your own.

**"SNOWMAN ALERT" only fires on an 8.** Other blow-up holes get one of the other lines. The **Snowman Season** badge is unchanged (an 8 on one hole).

### A Player Leaves Mid-Round

Every player's row carries **"· left the round?"** on its HCP line. Tap it, confirm the last hole they played, and the button reads **"Steve is out"**. Through that hole every game settles with them in; from the next hole they get no scores, are out of every per-hole game (banker, skins and carries, junk, greenie, birdie bump, CTP, BBB, wolf, Pot of Gold, hammer), out of the banker rotation, and don't hold the hole open. The row then shows **"🚶 left after hole 12 · bring back"** — **bring back** undoes it. Anyone in the round can mark it.

**Leaving early forfeits** *(updated)*:

- **Stroke and Quota cross-group games** — the player who left loses once the other player has finished. With three or more, the rest play on for all their holes
- **Match, Nassau and team games** — a side whose players have all left loses. In **Combo Score** one partner leaving is enough, because every hole needs both scores. A match that was already won stands
- If **both sides** leave, it settles on the holes they played

### Match View on Every Scorecard

Match play, Team match play and Scramble-as-match rounds show a **Match | Strokes** tab pair on every card — Games screen, Score tab, the GPS mini-card, results and the share image. Cells read `1↑ / AS / 2↓`, totals read `W 3&2`, `L 1 up`, `Halved`, `2↑ thru 11`. Match opens first; a round that also has a stroke format opens on Strokes.

### Scorecard Tabs — Scores · One per Game · Match · Units *(updated)*

Every scorecard in the app — Games screen, Score tab, the GPS mini-card, the round summary, the event leaderboard and the shared page — carries a row of tabs for the games on that round. Only tabs with something behind them show.

- **Scores** — the plain card.
- **A tab for each game being played** — a full scorecard with that game's own figures (see above).
- **Match** — hole-by-hole match status (see above).
- **💵 Units** — what each hole moved.
  - **What these units are from.** Under the Units grid one short line per game names the game and what each player made or lost on it — *11's (your group) (paid at the end, not hole by hole) — Rolo +15 · Tyler −5 · Kevin −5 · Larry −5*. A game that pays once at the end (a pool like 11's) says so, which is why its holes read 0 and only **Tot** moves. Same line on the new scorecard's Units tab and on the results sheet.
- **🎯 Quota** — points per hole, then a line under each player: *"27 pts · quota 24 · +3"*. **Players are listed 1st to last**, with the place in front of each line.
- **Points games** (Stableford, 6's, Niners and the rest) — one tab each, with *"34 pts · 1st"* under each player.
- **🔢 11's / Team 11's** *(new)* — each **kept** hole shows its score to par (−1, E, +1), each **tossed** hole is **crossed out**, and a hole still waiting on a choice shows a **?**. **Players are listed 1st to last**, with the place in front of each line: *"1st · −3 to par · 11/11 kept"*. On a tournament's whole-field card the places are across every group.
- **A cross-group Quota game** lives on the **Quota tab** *(updated)*, not the Match tab: your row shows your **points per hole**, then *"27 pts · quota 24 · +3"*, then one line per game — *"v Rolo · +3 v −2 · won · 20"*. A game for **0 units** is listed the same way, without the units. On the event's **Matches** card the row ends *"27 pts · quota 24 · +3"*.
- **A round that starts on the back nine** shows holes 10–18 first, then the front nine.

### Editing Scores

- Tap any score to open the stepper and adjust
- Putts, GIR, fairways, penalties, and sand saves update live
- Final standings update if units games are active
- **Pop-ups open in front of the GPS map.** 37 of the app's 41 modals used to open *behind* the live-round map, which is why tapping a button mid-round looked like nothing happened

### Finishing — and Reopening — a Round

- Tap **"Save & return home"** on the round recap to finish. *(That's the only button on the recap now — the old "Back to board" is gone.)* Saving is bounded at ~6 seconds, then the modal closes and you land Home while the bookkeeping finishes in the background — it can't hang on course wifi. If a save genuinely fails, the app tells you instead of sending you home believing it worked
- **You always land on Home.** Finishing a round that had been reopened used to strand you on a disabled Score tab, and finishing from the GPS view left the full-screen map covering the app
- The button can't be double-tapped into a duplicate archive or a doubled "completed a round" push
- **Everyone else sees the award too.** When the scorer finishes, every other phone opens the same award summary rather than just getting a toast and being dropped home
- **"📤 Share results"** on the recap sends **both** images — the scorecard **and** the every-game card. It used to send only the scorecard
- **The round summary appears once.** *(If a second screen does appear after **"Save & return home"** on a tournament round, that's the **event leaderboard**, and it's meant to.)*
- **Finishing a tournament round lands you on the event leaderboard and the tournament results** — not back in the setup wizard. Commissioners were being dumped on wizard step "players", or on **"⚙️ Configure games · Step 6 of 6"**, after every single group finished. The wizard now only reopens if you explicitly tap Edit
- **"🏁 Finish round" on a round that's already closed says so** — **"That round is already closed — open it from Rounds to reopen or review it"** — and switches you to the Rounds tab. It used to do nothing whatsoever

**Reopening.** A finished round opens read-only with **"🔒 Round complete… Read-only view — tap Reopen to make edits"** and a gold **"🔓 Reopen round"** button (also on the Games sheet).

- Tap **Reopen round**, fix the score or log the missed greenie, then tap **Finish round** again — **every award recalculates automatically, and the corrected card is what reaches your stats and handicap.** (The archive is written first, while the round is still fully loaded, so a bad connection can't leave the old scores behind.)
- **Straight from the results sheet:** right after **Finish round**, the sheet's **🔓 Reopen round & edit** puts you back on the Score screen with the round live again — for the putt or greenie you forgot to mark.
- Only one person should edit at a time. Everyone else should back out and back in to see the corrected numbers

**Three banner states, and they now say the right thing:**

| Banner | Means |
|--------|-------|
| **🔒 Round complete** | finished, read-only |
| **✏️ Reopened for edits** | reopened; only the scorer can change scores |
| **👀 Spectating** | somebody else's round, read-only |

Tapping a score as a viewer gives the matching toast — **"Round is finished — reopen to edit"**, **"Reopened for edits — only the scorer can change scores"**, or **"Spectating — read-only. If this is YOUR round, open it from the Rounds tab."** A round you reopened days later used to say **"👀 Spectating"** on every surface, which read as though it were someone else's. Opening a reopened round from the spectate path now takes you to the units screen rather than the live map — nobody's out there walking it.

---

## Games Screen (Units & Final Standings)

**This is the tab that used to be called Board.** Same place in the bottom bar, now labelled **💵 Games**, and the whole screen was rebuilt: it no longer draws its own hand-made units list, it renders the same layout as the round Games sheet. One units surface, one set of numbers, everywhere in the app.

It still appears only when the round actually has games on it, and every old way in still works — the tab button, **View leaderboard** on the Score tab, the GPS units bubbles, the Event leaderboard award buttons, and the spectator landing.

### Whole Numbers Everywhere

Every printed units figure is a **whole number**: an exact half and anything over it rounds up, less than a half rounds down (2.33 → 2, 8.75 → 9, 2.5 → 3) *(updated)*. That is display only — the settle math underneath stays exact. It applies to the boards, Unit Totals, share images, leaderboards, league units, lifetime games and Stats.

### Old Rounds Keep Their Result *(new)*

When a game's rule changes in an update, rounds you already finished keep the units they were settled with. Only reopening a round and finishing it again settles it under today's rules.

### What's On It, Top to Bottom

1. A **view-only / spectating banner**, if you're not the scorer
2. A one-line round header — **course · date · group** (e.g. *"🏆 Team Quota Test · Buffalo Creek Golf Club · 8/19/2026 · Group 2"*)
3. **Scope chips** — **🏆 Tournament total** / **👥 Group total** *(tournament rounds only; a casual round shows no chips)*
4. **Event prize pools** *(tournament rounds under Tournament total only)*
5. **Units standings** — a rounded tile per player: place, his circle, name and handicap, strokes so far underneath, and his units as the big number on the right (green ahead, red behind)
6. **Per-game breakdown** (its own card) — a tile per player: circle, name, his total, and a small box for each game with what it gave or cost him. Nothing to swipe sideways
7. **Scorecard** — opens on the same **player tiles** as the Score screen (place, circle, gross to par with net under it; your own tile open, tap any player for his hole-by-hole card). A row of tabs has **Scores** and one tab per game. In a tournament under **Tournament total** the tiles are the **whole field** for the day — every cart's players ranked together by gross to par, tap anyone for his card — and under **Group total** they are your cart.
8. **Game results** — a tile per game, all open (the same tiles as the Score screen's Games section). Open a tile for the per-hole detail (`H16: Marcus Reed +15.00 units`, carries, **"Show all 18 holes"**)
9. **Unit Totals — who gives whom**, as a tile per transfer (both players' circles, the giver over the receiver, the units as the big number), with **📋 Unit totals** and **📲 Text final standings** underneath
10. **Actions** — Back · Home · Finish round · Invite friends · Edit round settings · Edit scorecard

**The 🏅 Games sheet has the same tiles.** Its scorecard — the whole field on the **Tournament** tab, your cart on the **Group** tab, the round's players on a casual round — opens as player tiles **sorted by best net score** (the big number is gross to par, net is on the line under it; tap a player for his card). **Final standings** (who gives whom) and **Tournament summary** / who-won-what are tiles too: a rounded tile per transfer with both players' circles, and a rounded tile per prize pool with the winner and the amount. **Tournament total — every game, every group** is a rounded tile per player (place, circle, name, his units as the big number, best first), and **Each group's own games** is a tile per group with its players inside. **Putts & greens** is a tile per player too: circle, name, and a box each for Putts and GIR.

**Round complete screen (since v2114).** The screen you land on at Finish reads, top to bottom: **Final standings** (a rounded tile per player: place, circle, name, gross and net underneath, units as the big number — green ahead, red behind), **💸 Who pays who** (a tile per payment), then the **📋 Scorecard** as player tiles — best net first, all closed, tap a player for his card — and then **Games**: a tile per game with **every player's total** for it (circle, name, signed units) and the game's result line. Quota is one of those tiles (its separate standings block and the one-winner "Unit totals" list are gone). Stats follow. The old **Final award** list is gone: it repeated Final standings. On a tournament round the second block is **Tournament total** — the whole event's combined figure and its who pays who. The **🏅 Games sheet** follows the same order: **Final standings**, the **Scorecard** tiles, then **Games** — a tile per game (icon, name, result line, a row per player with his circle and units). On these two results screens every player tile starts **closed**; tap one to open it.

**Unit Totals is at the bottom** (since v2109), right under the game tiles: standings, scorecard and games first, then who gives whom. The invite and edit buttons sit below it.

### Group and Tournament Tabs

On a tournament round the Games sheet opens on the scope you came from — open it from your own group's results and your group's numbers come first; open it from the tournament screen and the whole field comes first.

**The screen was reshaped so it can't read as two separate awards.** It now shows, in order: the whole-event total for every player, then each group's own games *(only when a group actually ran games of its own)*, then exactly **one** final Unit Totals covering everything above it.

- **A whole-field Net column** was added to the standings table, sorted by gross — a genuine gap
- **Every tournament game is one row** in a single **"Tournament games — who won what"** table. Long Putt and Long Drive used to get their own separate boxes and Birdie Bump was missing from the table altogether
- **Three buttons were retired** because this screen now shows everything they did: the old **"Every game — who won what"** button, the separate **"Tournament results"** button, and the leaderboard's **"Group total"** button
- **Reopen round** is limited to the scorekeeper, an assigned admin or the tournament director. It used to be offered to any spectator
- **On the event leaderboard, tapping a group tab switches the view in place**, showing that cart's units and scorecard, and the tab you picked survives the 15-second live refresh. Every tap used to stack a whole new full-screen panel on top, leaving the previous groups' panels sitting behind it

**Finishing a round gives you a ✕ at the top right and a Close at the bottom** — both do the same thing and return you wherever you came from, whether that's Home, a tournament or a league. The old "Save & finish" wording is gone.

### The Two Scopes

- **🏆 Tournament total** *(default)* — everything combined: every group's games plus every event-wide prize pool
- **👥 Group total** — just your own group's games

Your choice is remembered per round. **The chips now govern everything below them** — final standings, the prize pool lists, the scorecard and the greenie card, not just the units rows. Under **Tournament total**, the **Putts & GIR** block and the **Scorecard** show **every player in the event**, once each.

**When your group has no games of its own**, Group total shows the whole tourney's unit totals instead of a page of zeros, with a note saying so *(new)*.

**Every group and every player** *(new)*. Under Tournament total, a card for **Quota** and one for **Strokes** lists each group's score with its players' scores inside, best first. Team games show a tile per team: its name and logo (or its players' bubbles), where it stands, and for Team Quota a **progress bar** of points against the team's total quota. Tap a team for its players and scorecard.

Previously the standings table and the Unit Totals card underneath could show two different answers on one screen. They're built from the same numbers now, with a header line saying what the scope covers and a note when groups are still out.

> **On a multi-day event, "Group total" now means the round you're actually looking at.** It used to re-derive "your group" as *day one's* round, so a round you weren't in on day one reported **0 units in group totals while Group games showed 40 units**.

### "Running totals — not final"

While a round is unfinished, the **Unit Totals** heading carries a **"Running totals — not final"** stamp. It disappears the moment the round is finished. Units and final standings are visible from hole 1 as always, and nothing appears or vanishes mid-round — this just fills the gap where a fully-scored-but-unfinished round gave you no signal that the numbers could still move.

### Live Leaderboard

**Columns (left-aligned, scrollable):**
- **Player name** (with crew photo if available — rows fall back to the account profile photo when the roster entry has none)
- **Score vs. par** (±0 notation)
- **Units** — green chip = up, red = down, gray = even
- A thin sub-row under each player shows live running tracking totals, e.g. `⛳ 24 putts · 🟢 GIR 4/9`

**Sorting:** tap column headers to sort by name, score, or units. Default is units, highest win first.

**Event leaderboard (multi-day tourney):** each player's tile reads **HCP 11.6 · Net · Gross · Today · Thru**. Tap a player for his scorecards — his handicap index is on top, and each day shows that day's **Course HCP** (where his stroke dots come from), Gross, Net and to par.

### Scorecard Circles

- **Blue circle** — your group's own skin
- **Gold circle** — a tournament-wide **field skin**
- **Blue + gold ring** — a hole that won both
- On the **Tournament results** full scorecard only, birdies circle **blue** and eagles-or-better get a blue **double** circle

### Games & Units Chips

**Per-game breakdown:** *(shown as a tile per player; the columns below are the boxes on each tile)*
- **Games that actually gave out units sort to the front** of the horizontally-scrolling table; configured-but-empty prize pools move to the end. Nothing is dropped — *"the table is missing games we played"* was almost always games scrolled off to the right
- Each group side game gets **its own named column** (Nassau, Birdie Bump, Stroke play…). The old catch-all **"Group games"** column only appears if there's group units that can't be attributed to a named game — so if you see it, it means something
- **"Skins won"** shows your **net** (unit totals minus entry) with the skin count in parentheses, e.g. `+13.33 units (2)`
- **A prize pool that's configured but hasn't awarded anyone yet shows as 0.00 units** instead of disappearing
- **Prize Pools that can't settle until everyone finishes say so.** Skins, Closest to the Pin, Long Putt and tournament Nassau show a **still live** sub-label under the header and **not settled** in the cells, instead of a bare `—` that looked identical to "nobody won it"
- **0 units friendly games still show who won** — a green **W**, red **L**, or **AS** in each player's cell

**Junk games:** a collapsed section — tap to expand and see every greenie, sandie, Rolo, etc. with amount and winner.

**Settled vs. unsettled:** during the round, **provisional** units (marked in yellow); after the round, final settled amounts.

### 📋 Every Game — Who Won What

On the final standings card, **"📋 Every game — who won what"** opens a read-only, document-style page listing every prize pool, every winner and every unit total on one screen with no horizontal scrolling. A line underneath reads *"This is exactly what goes out with the texted final standings."*

**It respects the scope chip.** Opened under **🏆 Tournament total** it shows the event prize pools plus every group's side games. Opened under **👥 Group total** it shows **this group only**, titled `👥 <course> — Group N — this group's games` with the subtitle *"This group only · switch to 🏆 Tournament total for the whole event."* It used to always show the whole event no matter which chip was lit.

*The round Games sheet opened from the Rounds list is deliberately pinned to the full view — it always shows group games and then tournament games.*

**"🖼️ Share this as an image"** hands the same page to your phone's share sheet as a PNG.

**The images are zoomable.** Tap the games card or the scorecard image and it opens full-screen with explicit **−**, **+** and **Fit** buttons, a scrollable pane, double-tap to toggle and **Esc** to close. Two-finger pinch works where the platform allows it — but the app ships with page zoom disabled, so **the buttons are the zoom**.

### Reading an Award Screen: PRIZE POOL / WINNER / WINS

Every award screen lists **one row per prize pool**:

| Column | What it means |
|--------|---------------|
| **PRIZE POOL** | the game |
| **WINNER** | who took it |
| **WINS** | **what the winner collects from that prize pool** — *not* the prize pool size |

Under each row is a grey **detail line** with the specifics — a CTP distance, the skin count, the winning net, the prize pool size. For Skins, WINS shows the per-skin value (e.g. `4.44 units`) with `9 skins · prize pool 40 units` and the winning holes underneath.

Detail lines are written for all 35 games. Examples:

- **Nassau** — `front: … · back: Tie — carries · overall: …`
- **Banker / Wolf / Vegas / Hammer / BBB / Pot of Gold** — `Tyler 2 holes · Steve 1 hole`
- **Best Ball** — `Tyler & Steve 71 – 74 Kevin & Chris`
- **Hot Potato** — `ends with Chris · 16 units · doubled ×3`
- **Junk** — `birdie ×2, sandie ×1`
- **Greenies** — `holes #4, #12`

*On the less common games the detail line is best-effort — if the app can't summarise a game confidently it prints nothing rather than risk a wrong line. The PRIZE POOL / WINNER / WINS row is always correct.*

**On mobile, each prize pool is now its own block** — prize pool name and amount on the top line, winner full-width beneath. Five prize pools fit in roughly the space one used to take. Team standings rows are two stacked lines per team for the same reason: a paired team name like *"Corey Whitfield & Ines Marchetti"* used to break mid-word and render fourteen lines tall.

### Detailed Final Standings

**After round completion**, the round summary is a full-page mobile screen that scrolls as one — buttons included. There's a single **"Final award"** board plus the per-game breakdown table.

- **All units games** count toward the group figure rolled into the total — Wolf, Vegas, Hammer, Stableford, Umbrella, Pot of Gold and the rest no longer drop out
- A **day game that settles inside each group** (Stroke is the common case) is recovered automatically, so it can't appear in the breakdown table but vanish from the prize pool tables and the shared image

### Texting the Final Standings — One Button

There is now **one** share button, with **one** label, in all three places it appears — the Games screen's final standings card, the round-complete summary, and the round Games sheet:

> **📲 Text final standings**

**It always attaches the images** — the scorecard image and the games card — on every game type. (The Games sheet's version used to send bare text with no images and, on a tournament, none of the event units.)

**The message body is deliberately short:** a title line, the **⚠️ PROVISIONAL** banner when it applies, and the **Final standings:** who-trails-who lines. The old `Standings:` list and per-game `Breakdown:` text were dropped from the message — that detail is on the attached image, and long texts were being split in ways that broke a URL in half.

**Retired labels** — if you see these in an old screenshot or an old support note, they no longer exist: `📲 Text final standings — with images`, `📲 Text everyone — with images`, `📤 Text this breakdown`, `💬 Text the numbers — auto-fill my crew`, and `📣 Brag to crew`. *(System-generated brag posts to the crew feed are a separate feature and still happen.)*

**Other final standings behaviour:**
- **One line per transfer.** Each who-trails-who line names both players and the units, with a blank line between transfers so it reads easily
- **There is no settled checkbox.** The app only keeps score; older rounds carrying that old flag simply don't show it
- **Sending before everyone has finished warns you first** — the app confirms, naming the count ("1 of 2 groups have finished… send anyway?"), and the message carries a **⚠️ PROVISIONAL** banner
- On a tournament round the text **always sends the combined event total**, no matter which scope is on screen
- Final standings scales to any group size — the old 100-transfer ceiling that silently left debts unassigned is gone, and anything still outstanding is called out on screen

### The Texted Round Page *(updated)*

The link in a texted summary opens a round page with the **scorecard as player tiles** and the **awards (who won what) as tiles**, the same look as the app.

### Squaring Up

**No units ever move through Bad Golf.** The app works out who trails who and prints the arithmetic — it never takes, holds, tracks or forwards anything of value. Square up between yourselves however you already do.

- The **Unit Totals** card gives you the exact who-trails-who lines
- **📲 Text final standings** sends those lines, with the scorecard image and the every-game card attached, so everybody has the same numbers
- A line reads like **"You trail Mike by 12.50 units"** — what you do about it is between you and Mike

*Units are for keeping score only. They can't be bought, redeemed or exchanged.*

*The three-line store footer that used to be appended to every settle-up text — "Scored & settled free with the Bad Golf app ⛳" and the two store links — is gone. A settle-up message is now just the numbers.*

---

## GPS Rangefinder

The GPS is the marquee feature — satellite view of every hole with live distances and course overlay.

### Launching GPS

**From Score tab:**
- **"Score" button** (blue pill below the scorecard) — opens the full GPS view of the hole
- **"Track shot" pill** — manually log a drive distance

**Spectate mode:** from the **Live now** card on Home, tap **👀 Spectate** on a friend's live round to open GPS read-only, following that player. *(A round you are in is not listed there — it is in **Your rounds** with **Join now**.)*

**That's you on the map** *(new)*: where you're hitting from is your own picture, with the line running to your target. When you spectate, it's the player you're watching.

**It works offline on iPhone.** The map library is bundled on the device, so a course with no signal still draws the map.

### Distances to Green

**Main readout (center-top):** **FRONT** / **MID** / **BACK** in yards, updating as you move the map pin. Hole number and par flank the Score button; the **Strokes field** sits upper-right.

The map **auto-fits the whole hole** — the green is always in frame, sized to the real yardage bar and score button, and it adapts to any device or notch.

### The Right-Hand Bubble Stack

Small heads-up bubbles ride down the right side of the GPS screen. Tap one to jump straight to logging that game. The units and tracking stacks don't overlap, and long text truncates instead of spilling.

- **🪙 Pot of Gold** — this hole's prize pool, with a sub-line reading **"SI n"** or **"+X units carried"**. Computed live: base × (19 − stroke index) + carry, so the prize pool escalates by hole *difficulty*
- **📏 Long Putt** — jumps you to logging the longest putt
- **💥 Long Drive** — the tournament's longest drive
- **LEADER / net +X** — the **Low Net Pool** leader only. It ranks pool players by running net-to-par using the pool's own handicap allowance, and its tooltip reads *"Low Net Pool — current net leader."*
- **🏹 Team Quota** — in a tournament this reads the **whole field**, not just your cart. It names the leading team and the gap to second — e.g. **`SHANK +3 · 8 teams`** — with **long-press** listing every team, and **tapping it opens the Event leaderboard scrolled to the Team Quota block** (closing returns you where you were). Dead level reads **TIED**. Outside a tournament it falls back to your round's own teams. *If the tournament can't be read, the bubble stays put and says the standings couldn't load rather than silently rerouting you.*
- **🎯 Quota** — your **place**. In a tournament pool it is your place in the **whole tournament** (*"T2nd · of 14"*), not just your group
- **🔢 11's** *(new)* — while you are still choosing, your **score to par over the holes you have kept** (like **−2**) with *"7/11"* underneath; once your 11 are in, your **place** (*"T2nd · of 14"*). Ties show a **T**. If the tournament has an 11's pool **and** your group has its own, the bubble shows the **tournament** one — that is the main game. The edge turns gold while a hole is waiting on Keep or Toss. Tap it to open the Board
- **Match play status chips** — e.g. **"vs SJ 3 UP"**, including day-level, group-level and cross-group matches inside a tournament. Status only — no units on these chips
- **NET bubble** and game chips — tap either to jump to the Games screen

**Every game shows on the GPS screen** *(new)*. Games for the whole group or the whole tournament sit on the **right** as a bubble or chip; **1-v-1s, cross games and part-group games** (a second Quota game between two players, say) sit on the **left** with CTP, Greenies and your money. Each extra Quota game shows your margin (**+2 vs Kevin**), or who is up when you're not in it (**Kevin up 1**), with the quota scaled to holes played so it starts all square. Chips are slim: a units chip shows one number, and a place chip reads **"Tied 5th"** without "of N". Games with nothing to show mid-hole (Stroke, 6's, High & Low, Animals, Marks, Hot Potato, Shamble, Junk, Snake, Ryder Cup, Scramble, Umbrella) don't add a chip.

The board bubble recognises you on every device — it's resolved from your account rather than a name saved on that phone. **Back from a units bubble returns you to the same hole of the map.**

### The On-Course Scoreboard

Tapping the scorecard overlay in a tournament shows **the whole field**, not just your own cart.

**The GPS Card in a tournament shows the whole field as tiles** *(new)*. A **Full field / My group** switch sits at the top: Full field gives every player in the tournament his own tile (place, gross, net, open to his hole-by-hole card), My group shows just your cart. Team games show their team scorecards here too.

### Plays-Like vs. Plays-As *(PRO)*

**"Plays-Like" mode** shows **your custom club distances** (from My Clubs) and recommends a club from distance to flag plus wind and temperature. **"Plays-As" mode** (default) shows amateur yardage averages. Toggle between them with the **Mode** button on the GPS overlay.

### Target Drag & Layup

- Drag the **target marker** (yellow flag) anywhere on the map; distance updates in real time
- **The map re-frames as you drag** so your ball and the target both stay on screen (zoom is capped)
- Tap a distance pill to snap to front, middle, or back of green

### Fairway Center

The **fairway target** (light green dot, if mapped) shows the ideal landing area for par 4s and 5s — the aim point an admin set as the wizard's "target" tap. The rangefinder uses it to suggest the layup yardage. Par 3s don't display one.

### 🎯 Distance Arcs & Miss Zone

Yardage arcs drawn on the hole map from where you stand, like a yardage book for every shot, plus a **miss zone** around your target. It's **off until you turn it on**, and it's all drawing — nothing is saved or sent while you use it.

**Turn it on:** More › ⚙️ Additional settings › **"🎯 Distance arcs & miss zone"**. A new **ARCS** button then appears on the right side of the GPS map, under the Strokes box.

**The ARCS button — tap to step through:**
- **Arcs** (off) → **Yards** → **Clubs** → back to off. The button turns **green** while arcs are showing, and its label tells you which view you're in
- It **stays on from hole to hole** and **resets to off when a new round starts**
- Not shown while spectating or during a course-mapping session

**Yards — yardage arcs:**
- Up to five curved lines centred on **you** (on the tee until your GPS takes over): your target distance in the middle, with arcs before and beyond it
- The **target arc** is the bold one, with its yardage on a dark label
- **Spacing follows your zoom** — about 50 yards apart when you can see the whole hole, tightening to 20 and then 10 yards as you pinch in
- **Wind, slope, temperature and altitude:** the arcs stay at the real ground yardage, and a second line reads **"plays 238"** whenever conditions move a number by 2 yards or more. It's the same math as the **Plays like** pills, so the target arc always matches the pill
- Drag the target and the arcs follow it

**Clubs — one arc per club:**
- Each club in your bag gets an arc at the spot **it lands today** — your club's number, adjusted for today's wind, slope and temperature. For example, a 150-yard 7-iron into the wind might sit at **"7i 142y"** with **"plays 150"** underneath
- Up to five clubs near your target show; the one closest to your target is the bold arc
- A club with **5 or more saved shots** uses what you really hit it (the label adds **"measured"**); otherwise it uses the middle of the range you typed in **My clubs**, and with no bag set up it uses a standard bag
- The putter never gets an arc, and neither does the driver when you're previewing a shot off the fairway

**To green — preview your next shot:**
- While arcs are on, a **TO GREEN** button appears under ARCS on par 4s and 5s (when your target is 40+ yards short of the green)
- Tap it and the arcs **redraw from your target spot toward the green** — "if my drive lands here, what's left?" The button changes to **FROM ME**; tap it to go back
- It turns itself off when you move to the next hole

**The miss zone — the gold band under the target:**
- Shows how wide your miss might be, labelled under the crosshair (e.g. **"miss ±15y"**)
- **To start with it's a width you choose:** under the setting, pick **±10y**, **±15y** (the default), **±20y** or **±30y** — how far either side of the target you tend to miss
- **Then it becomes your real miss.** Once the club you'd hit has **5 tracked shots saved with an aim** (see *Shot Tracking*), the band becomes a **gold oval** built from those shots — shifted toward the way you actually miss and sized to your typical miss. The caption reads like **"7i miss ±12y · tends 4y right, 6y short · 8 shots"**
- Before that, the caption counts you in: **"7i: 3 of 5 shots"**

*Example:* on a 410-yard par 4 you drag the target to 245 yards. **Yards** shows arcs at 195 / 220 / 245 / 270 / 295 with "plays 252" on the target arc (it's into the wind). Tap again for **Clubs**: **"Dr 248y"** sits right on the target, **"3W 226y"** short of it. Tap **TO GREEN** and the arcs jump to your target spot, aimed at the green 165 yards away — in Clubs view **"6i 163y"** is the bold arc.

### Wind & Temperature *(PRO)*

**Wind panel** (left side): direction dial (where the wind is blowing **to**), speed & colour (0–5 green, 5–15 yellow, 15+ red), and light streaks drifting across the map. **Temperature panel** shows current temp and a "feels like" carry adjustment. Toggle with the **⊙** and **🌡** icons.

### Hole Map

Full-colour aerial photo of the hole with tee marker, green outline, fairway and visible hazards. **Pinch to zoom works everywhere in the app** — it used to be disabled app-wide, which was miserable on 9–11px outdoor text.

**Find an address:** the search sheet lifts above the phone keyboard instead of hiding behind it, the keyboard closes after a successful search so you can see the dropped pin, and **touching the map dismisses the keyboard**.

**Minimize the options panel (phone):** tap **▾** to collapse the panel and see the whole map; **"⤢ Show options"** brings it back.

### 🟢 Green View — Outlines, Slope Colours & Today's Pin *(new)*

On courses where every green has been mapped, the GPS screen grows a **GREEN** chip (it stacks under the Arcs / To green chips). Tap it — or just **zoom in on the green** — to see:

- **The green's outline** drawn on the satellite view.
- **Slope colours**, measured from today's pin: **red = the putt goes up**, **blue = down**, **green = level** (within about 1½ inches). Small arrows every few yards show the fall line — which way a putt breaks. There are no putt lines; the colours tell the story.
- **Today's pin** 🚩 — defaults to the centre of the green. The round's creator (or anyone in a casual round) can **tap the flag, then tap the green** to move it; **the whole group sees the new pin within seconds**, your aim line and approach yardage follow it, and the colours re-draw from the new spot. A small *"Tap the flag to move the pin"* hint shows once per round.

**Where it's on:** green outlines and slope are live on **10,900+ U.S. courses** (every state) and growing. A course shows greens only when **every** hole has both an outline and slope — a course missing even one is hidden completely so you never see a half-mapped green. Players never trace or re-map greens; that is done by the Bad Golf team.

**Three switches** in **Profile → Additional settings** — **Green view**, **Slope colours** and **Today's pin** — each on by default. The data comes from public lidar surveys; a green that was rebuilt after the survey is held back until newer data exists.

**Clubs with more than one course** (Medinah No. 1 / 2 / 3, Bethpage and the like) ask which course you mean, in preview and in setup, so the right greens load.

### Closing a GPS Panel

**Escape, or Android's back button, now closes the panel you're looking at** — Plays, Scorecard, Weather, Find, Shot or Wind — instead of closing the entire map out from under you and losing your place. The hole-mapping wizard is the one exception, because it has no natural "leave this panel" state.

### 👀 Course Preview — Look Before You Play *(redesigned)*

You can look at any course without starting a round, from four places:

- **The course page** — from **More → Courses → Find a course**, from round setup (**👀 Preview** beside the picked course), or from any tee time's sheet. Big **👀 Preview course** and **⛳ Start round** buttons, plus **▶ Flyover** and **🗂 Scorecard**, and a line with holes · par · tees.
- **At the course** — a card on **Home** shows the course you're standing at (or a couple nearby) with Preview and Start round right there. It hides during a live round, once you've played there today, and for the rest of the day if you tap **Not now**.
- **Signed out** — **👀 Preview a course** sits beside the demo round on the login screen. Every course is previewable; Start round asks you to sign in (free).
- **Before a tee time** — about 1–2 hours before a tee time you're on, Bad Golf sends a reminder; tap it to open the preview. Turn it off under **Profile → 🔔 Notifications → "Course preview before my tee time."**

**In the map preview:** every hole is shown **from the mapped tee** (never from where your phone is), with Front / Mid / Back, the hole's handicap and — where the card has them — each tee's yardage. **▶ Flyover** steps through the holes every few seconds and stops the moment you touch the map. Green outlines and slope show on courses that have them. **⛳ Start round** drops you into the normal setup with the course picked and you already added. Preview never raises a lock-screen round card.

### Spectate / Watch Another Player

From **Home** → the **Live now** card, tap **👀 Spectate** on a friend's round. GPS opens in **spectator mode** (read-only), showing their live location if they've shared it, with scores and shots updating in real time. A dropdown at the top — **"Spectating: [Player Name]"** — switches between players in the same round.

**Spectating somebody else's group no longer costs you your own round.** The app remembers your round, your hole and your tab, and the **✕** puts you back there. Before, opening **Awards → Group award** forced your own live round into spectator mode and the ✕ discarded it outright — you could lose your round by looking at your own award.

### Drive Distance Estimate *(PRO)*

**Automatic:** GPS logs your location at address and compares to the ball location after the shot. The **Est. Drive** bubble is controlled by **Profile → Additional settings → 📏 Est. drive distance** (on by default) — switch it off and the bubble never shows.

**Two accuracy fixes worth knowing:**
- The start point can no longer be set more than 15 yards **behind** the mapped tee, and it falls back to the mapped tee if a bad fix slips through. A 168-yard approach used to read **365 y** on a 462-yard par 4
- The app doesn't lock a reading while you're still rolling up to the tee — the start point follows you inside the tee area, and only a genuinely parked position locks a drive. It used to show a ~84-yard drive before you'd hit
- The reading is scaled to **your own tee's** yardage rather than the tips, so a player on the blues sees ~260 y instead of 294 y

**Manual (Track shot button):** tap **"Track shot"** below the Score button, confirm the estimate or type a custom yardage, then **"📤 Share it"** to post the drive to your crew. Don't use it? **Profile → Additional settings → ⛳ Track shot button** hides the button from the GPS map (on by default).

### Shot Tracking & My Shots Log *(PRO)*

Tracked shots are saved in **Stats tab → My Shots** — a searchable log with date, course, hole, distance, wind, temp and club. Tap **×** to delete any shot.

**Track shot now remembers where you were aiming.** When you tap **"Track shot"**, the app notes where the **target crosshair** is. When you finish and **save the shot with a club**, it also records how far the ball finished **left or right** of that line and **long or short** of the target. The save dialog shows it — e.g. **"vs aim: 4y right, 6y short"**.

- **Aim first, then track:** drag the target to the spot you're actually aiming at *before* you tap Track shot
- **Pick the right club** in the save dialog — that's how the miss is filed
- Five of these per club turn that club's **miss zone** on the map into your real miss (see *Distance Arcs & Miss Zone*)
- Obvious junk is left out automatically — a target under 30 yards away, a shot under 20 yards, or a finish nowhere near the line
- **No shot is ever saved under 5 or over 500 yards.** Anything outside that range is a GPS glitch, and the app says so: *"That read as 640 yards — a GPS glitch, so the shot wasn't saved."*

### Club Suggester & My Clubs / Bag *(PRO)*

**"🏌️ My clubs"** (Stats tab): one input per club with a **distance range** in yards, renameable labels, drag-to-reorder, blanks to skip clubs you don't carry, and a **"Reset to standard bag"** button. On GPS, the club recommendation appears on the Plays-Like sheet and updates as you drag the target; **"Pick from My Clubs"** overrides the auto-pick.

*Opening My clubs from Home and pressing Back (or Save) returns you to Home — it used to dump you wherever you last switched tabs, sometimes a round's units screen.*

**The yardage boxes take whole numbers only, up to three digits.** A fourth digit, a decimal point, a minus sign and letters are all refused — including on paste and autofill — and the numeric keypad still comes up on iPhone and Android. The boxes used to swallow `1234`, `12.5`, `-45` and `1e4` and then quietly poison every club recommendation built from them.

#### 📏 Measured Distances — What You Actually Hit

Under each club's entered range, My clubs shows what your **tracked shots** say you really hit that club:

```
7 Iron      150–160
📏 measured 253–265 · 11 shots
```

- **You need 5 tracked shots with a club** before numbers appear. Below that the line reads **`📏 3 shots — need 5`**. A club with no tracked shots shows nothing at all, and its row looks exactly as it always did.
- **The range is the median and the 25th–75th percentile**, not the average and not min-to-max. One shank, or one bad GPS read, can't blow the range out.
- **The line is tinted in the accent colour** when the midpoint you typed and the measured median are more than 10% apart. That's the whole signal — no badge, no toast, no nagging.
- **It is display-only.** There's no "update to this" button, nothing is written back to your entered range, and **your GPS club recommendations are unchanged by it.** It tells you; you decide.
- **Club arcs do use it.** With 5+ shots, a club's arc on the GPS map (Distance arcs → Clubs) is drawn at the measured number.
- **Your miss, too.** Once a club has 5 tracked shots saved with an aim, the line adds its miss pattern — e.g. `📏 measured 148–156 · 9 shots · miss ±12y, tends 4y right`.

#### 🏷️ Brand, Model and Type

One toggle above the club list — **"🏷️ Add brand / model / type"** — reveals three optional fields on every club row: **Brand**, **Model**, and **Type** (a picker: Driver · Wood · Hybrid · Iron · Wedge · Putter). It's one switch for the whole bag, not a disclosure per club, and it opens itself automatically if you already have details saved.

- With the drawer closed, a one-line recap sits under each club name — e.g. `TaylorMade · Qi10 · Driver`.
- **The club's name is still what drives everything.** Recommendations and shot history key off the label, never the brand or model, so renaming a club immediately re-targets which tracked shots it shows. Brand/model/type are yours to keep track of and nothing more.

---

## Apple Watch App

The Apple Watch companion is a **full caddie and scorecard on your wrist** — the phone stays in the pocket. Sign in on your iPhone and the watch picks up the round automatically; no separate watch sign-in. It needs the phone nearby (it is a companion, not a standalone app). Supported from **Series 6 / SE 2nd gen**.

*Watch changes ship through the App Store / TestFlight build, not the web build, so the watch app can be a release behind the phone.*

### The Four Pages — Distance · Map · Scoring · Units

Swipe between them. **Distance** (hole, par, FRONT / MID / BACK from the watch's own GPS, the wind/slope **plays-as** number when that toggle is on, and a suggested club from your bag) · **Map** · **Scoring** · **Units**.

### 🗺️ Map — the Phone's GPS Screen on the Wrist *(new)*

- A **satellite view of the hole**, turned tee-up like the phone, with a dashed aim line ball → target → pin and **today's pin in red**. Your dot, the fairway target dot, and orange dots for group members sharing their location. Turn the crown to zoom.
- **Tap anywhere to aim there** — yards to the spot, plays-as, a club, and *"then N to pin."* Tap the target again (or ⊙) for the automatic aim.
- **Arcs** button (when arcs are on in your phone profile) cycles **Yards → Clubs → off**, with your miss ring.
- **◌ Green view** on courses with greens: slope colours from the pin (red up, blue down, green level), front/back and yards to the pin. **Move today's pin:** tap the green, turn the crown front ↔ back, tap **Set pin** — it goes to everyone in the group.
- **⚑ Mark shot** (when Track shot is on): tap at your ball, walk to it, tap **Done**, pick the club. The shot lands in **My shots** on the phone with the same 5–500 yard rule; shots of 200+ yards join the round's big shots.
- **Est. Drive** box on par 4s and 5s (when it's on in your profile): stand still on the tee for 3 seconds, hit, walk — it counts the yards.

### Scoring From Your Wrist — the Whole Group *(expanded)*

- **Scoring** lists every player in the group with you first; tap a name to score them. − / + or the crown set strokes (+ on an empty hole starts at par, − at a birdie, like the phone).
- **Who you can score follows the phone's rules:** anyone in a casual round; **only the group's scorekeeper** in an event (others show 🔒); your opponent only in a bracket.
- **Every phone follows the group to the next hole.** When the scorekeeper finishes a hole and moves on, the other phones in the group move with them. Looking ahead at a later hole (on GPS or the Score screen) is just looking — it does not move anyone else's phone, and a phone is only ever taken to a hole the group has actually reached.
- **Hole stats** appear when the round tracks them: **putts** (+ starts at 2, − on empty = chip-in), **fairway ← L · Hit · R →** on par 4s and 5s, **penalties** 0–3, and **GIR** worked out on the phone and shown read-only.
- Scores write straight through to the phone's round (the phone toasts **"⌚ Score from your watch saved"**), go through the same protected save path as a tap, and fill junk games and the 3-putt snake exactly like the phone. **Out of range?** They queue and flush when the watch reconnects. Latest entry wins when two devices touch the same cell.
- **Haptics:** a tap when another player's score lands; a stronger tap when you win a skin, closest-to-the-pin or a greenie, and on birdies, a new hole and the final score.
- **Penalties on Animals rounds** still need the phone (the watch can't ask OB vs. water).

### 💵 Units Page

**Units · thru N** for the group (**Group units** in events); tap a game to see that game's units. A **Matches** section shows match-play status chips (*vs KW · 2 UP*). The numbers are the phone's own game math.

### Finish Round & the Final Card

**Finish round** shows to anyone in a casual round and only to the scorekeeper in an event. The watch first makes sure every queued score reached the phone, then the phone runs its normal Finish flow (a missing Wolf pick or blank holes are asked there). The **final card** — score, to par, putts, fairways, GIR, your units and the group board — stays until you tap Done.

### GPS Stays Warm (Workout Session)

The watch starts a **golf workout session** when a round goes live and ends it when the round clears, so watchOS keeps the app alive with your wrist down.

- Drop your wrist mid-fairway, raise it, and the yardage is there in about a second instead of "acquiring…"
- Because it's a real workout, the round also shows up in **Apple Fitness**
- **First run after installing, the watch asks for Health permission when a round starts — tap Allow.** If Health access is declined, everything still works; GPS just cold-starts on each raise

### "Close on Watch" — Getting Out of the App

The Scoring page has a dim **"Close on watch"** button with a confirmation dialog.

- It sends any unsent scores first, clears the round from the watch and ends the workout, so the app stops appearing on every wrist raise
- **It never ends or edits the round on your phone**
- The watch stays closed until a new round starts or you tap **"Check again"**

A round cached with no activity for 12 hours is dropped at launch, and opening the phone app with no live round clears the watch.

### Sign-In & Sync

- Sign in on the iPhone and start (or open) a round — the watch signs in automatically
- Syncs on launch, **on every wrist-raise**, and whenever it reconnects; **the phone answers even when it's locked in your pocket**
- **Finishing the round on the phone clears the watch**; **"Continue on iPhone"** hands off to the full scorecard
- Satellite imagery on the watch is Esri World Imagery ("Powered by Esri")

---

## Games (35+)

This section details every game with rules, setup, and award logic. Four games are free forever — **Skins, Nassau, Match Play, and Stroke Play Prize Pool** — everything else carries a gold **PRO** badge and is still completely unlocked.

> **A general rule that changed:** several games used to hand the current leader the whole prize pool from hole 1, or award nothing at all if you stopped early. Both are fixed. Pool-style games show points (or a "still live" marker) during play and settle at the end, and games that used to require a full 18 settle correctly on a nine or an early finish.

> **In a tourney,** Bingo Bango Bongo, Hammer, Umbrella, Pot of Gold, Marks and Hot Potato are not offered. Banker, Wolf, Niners and Splix 6's can be one group's own game. **Normal rounds have them all.**

### Main Games

#### **🎯 Skins** *(free)*
- **Players:** 2+
- **How it works:** The lowest score on a hole wins the "skin". If two or more players tie for low, no one wins — the skin either **carries over** or is **split**, depending on your tie rule.
- **Par-or-better requirement (optional):** the low score must also be at par or better — **net par** or **gross par**, your choice. *(On a course with per-tee pars, this is measured against each player's own tee par.)*
- **Two formats, one switch — "Play a pool":** off, each skin has a fixed unit value (**default 5**); on, everyone puts in the entry and the prize pool divides by skins won.
  - **With the pool on, the tie rule is locked to "No skin"** and the control greys out with a note explaining why — a tied hole simply dies and the prize pool splits only among skins actually won. Switch the pool off and your tie rule returns.
  - In **Pool** mode, no unit figures show mid-round (a pool skin is worth prize pool ÷ total skins won, which isn't knowable until the last hole). The breakdown reads a muted count like **"2 skins"** and the units shows at the end. Per-skin mode shows units live as always.
- **Its own handicap allowance.** A slider (0–100%, steps of 5, default 100%) labelled **"Handicap for skins"** sets how much handicap counts in Skins. **0% = skins played gross.** It **replaces** the round's handicap percentage rather than stacking on it — a round at 90% with Skins at 80% means 80% of full course handicap, not 72%. Rounds set to "No handicaps", and players marked "plays gross", still get zero strokes.
  - *Support note: the stroke dots on the scorecard show the **round-level** pops. If Skins is running at a different allowance, the dots and the Skins result can legitimately differ on a hole. That's expected, not a bug.*
- **Skins use your COURSE handicap** (index adjusted for the tee), not the raw index. Before v1043 tournament Skins used the raw index and handed every player about two strokes too many — results settled before that build may have gone to the wrong players (the prize pool total was always right).
- **Award math:** prize pool ÷ number of skins won = per-skin value; each player nets unit totals minus their entry share, shown as `+13.33 units (2)`.
- **A carry left at the end of a finished round** goes to the player with the **lowest net total** — among the players who played the most holes. Tied on total, it's **void**. The Games screen header reads e.g. *"5 won · 1 void"* (or *"carrying"* while the round is live), and the row reads *"Carry-over — ‹name› on low total"* or *"Carry-over of N void — tied on total"*. It doesn't count as a skin for badges or scorecard circles.
- **The saved round card prints the setup**, e.g. `Pool — split by skins won · 80% hcp · All players`.
- **In tournaments:** the tie setting is exactly **"No carry overs" / "Carry overs"**. With only one group on the course, Skins settle **live on the leaderboard** as you play — a hole settles as soon as every player in the field has posted a score for it, so a late-entered score can't take a skin back.

#### **⛳ Nassau (with Huckle)** *(free)*
- **Carry overs:** every Nassau has a **Carry overs** choice and starts on **Off — a tied side is a wash**: nobody wins that side and nothing rides on the next one. Switch it to **On — a tied side carries to the next** and a tied front rides on the back, a tied back rides on the overall — for two players as well as three or more. A tie on the last side never pays. The same choice is on a cross-game Nassau.
- **Example (three players, 10 a side, carry overs off):** Tyler wins the front (+20), Gregory and Steve tie the back (a wash), Steve wins the overall (+20) → Tyler +10, Steve +10, Gregory −20. With carry overs **on** the overall would be worth double: Tyler 0, Steve +30, Gregory −30.
- **Players:** 2–5 per Nassau. With 2 it's head-to-head; with 3+ it's group stroke. Add as many Nassaus as you want, each with its own pair/group and game value. There's a **Select all** on the Nassau card, like every other picker.
- **Three separate games in one:** front 9, back 9, and overall 18 — each worth the same unit value.
- **Two scoring formats:** **Stroke play** (lowest total wins each segment) or **Match play** (holes won, e.g. "3&2").
- **Ties follow the Carry overs choice above.** Any carry left over after the Overall is forfeited. *In a field of more than 10 players where the prize pool pays 2–3 places, ties split.*
- **Special-score bonuses:** every **birdie, eagle, and hole-in-one** earns a bonus from each other player (Albatross counts at the eagle rate).
- **📣 Huckle (the press):** if you're **down 2+** in any segment — strokes in stroke play, holes in match play — you can call a **Huckle**: a fresh side game for the same amount, between you and the current leader, from that hole to the end of the segment. The original segment game plays out separately.
  - **How you call one:** nothing pops up on its own. When someone is eligible, the Score screen shows a highlighted **"📣 Huckle available"** banner (*"N player(s) down 2+ — tap to see the options"*) with a **"📣 Call Huckle"** button that opens the options. No Huckle is offered on a finished round, or on the last hole once its scores are in.
  - A **cart's own Nassau** in a tournament gets the same banner.
  - **Huckles are available on stroke-play Nassau again** (they'd been restricted to match play since v683). Cross-group Nassau still shows the "Huckles off" note.
- **Quit-early rules:** a stroke segment only settles when **both players completed it** — a player who walks off after 12 holes can no longer win the back or the overall. A fully played front still settles normally; an unfinished segment is void. Group Nassau (3–5 players) settles on an early finish too; it used to award nobody.

#### **💰 Stroke Play Prize Pool** *(free)*
- **Players:** 2+
- **How it works:** everyone puts a fixed amount in the prize pool; **lowest 18-hole total takes it all** (gross or net).
- **Example:** 4 players, 20 units entry = 80 units prize pool; low score wins the whole 80 units.
- **Handicap allowance:** the stroke prize pool has its own **Handicap allowance %** field. ⚠️ **Unlike Skins and Low Net Pool, the stroke prize pool's allowance still stacks on top of the round allowance rather than replacing it.** If your group expects 80% to mean 80%, set the round to 100%.
- It respects **"Plays gross"** and **"No handicaps"** like every other net game.
- **Quit-early rule:** settles among everyone who played the round's full (shortened) length.

#### **🤝 Match Play (1v1)** *(free)*
- **Players:** pair players head-to-head; add as many matches as you want.
- **How it works:** count holes won, not strokes. The match closes when one player can't catch up ("3&2").
- **Setup options:** Units per match, net or gross.

#### **🏦 Banker**
- **Players:** 3+ (one banker vs. everyone). In a tourney it is one group's own game.
- **How it works:** one player is the **banker** each hole; every other player plays a **1-on-1 match against the banker**, each picking their own game. Low score wins each match.
- **"How is the banker chosen?"** — two modes:
  - **Rotation** *(default)* — rotates through the order on holes 1–15 (configurable cutoff); on the last few holes the **biggest loser picks** who's banker next
  - **Pick each hole** — from hole 1, every hole shows the banker picker (tap a player to "Take bank", listed worst-to-best, with **Change pick**). If nobody picks, the rotation order fills in silently. The in-round header reads **"Pick the banker."**
  - In pick mode, **"Loser-picks rule starts on hole"** and **"Banker rotation order"** grey out with a tooltip — the rotation order is still saved and still acts as the fallback
- **"Default game per player (fills in every hole)"** — prefills every player's game box on every hole, so after hole 1 it's one tap. You can still type over any individual box.
- **Pressing:** any player can **press** (double their own game value). **The banker gets ONE move per hole** — **press back** (doubles every game on the hole) *or* the **🎯 blind press** before the hole plays out (triples every game), not both. Taking one hides the other; Undo lets you switch. Press buttons respond on the first tap.
- **Birdie rule (house default):** *"Net birdies do not double. Only gross birdies. A birdie doubles only that player's own match with the banker — unless the BANKER made it, in which case every match on the board doubles."* **Counts on** defaults to gross. The auto-double setting offers: Off · **Birdie 2× / eagle 3× on that match — banker's hits every match** (default) · Anyone's birdie or eagle doubles EVERY match (2×) · Anyone's birdie doubles every match (2×), eagle triples (3×). The live banner and the board say which one fired ("banker birdie — every match" vs "birdie — that match only").
- **A banker pick that no longer matches anyone settles nothing** — the banner says so and nothing moves on that hole until someone takes the bank again. To change a past hole's banker, scroll back to that hole and use **Change pick**.
- **The value box** clears when you tap it (old value as placeholder), saves as you type, and flashes a green **"✓ saved"** on the player's status line.
- **More Banker options** *(new)* — each is a short choice with a note under the box that explains it:
  - **Par 3 rules:** **Normal** · **Mid-air triple press** (on a par 3 a player's press triples; the banker's press-back always doubles — ×2 on an unpressed game, 3 → 6 on a pressed one) · **Automatic triple** (every par 3 plays at 3×)
  - **When can players press?** **Any hole** or **Par 3s only** (no press buttons on the other holes)
  - **Closest to the pin takes the bank** — on a par 3 the CTP winner is the banker for the next hole, even on a loser-picks hole, then the rotation picks up again
  - **Banker pays double** — **Off**, **On par 3s** or **Every hole**
  - Everything multiplies together: a double-pay par 3 with a press is worth the full product
- **Banker in tournaments:** Banker can be a group game on a tournament cart; its **Default value per player** box stays on Configure Day.
- **"Par 3 presses"** *(toggle, default OFF)* — on a par 3, the **first** press on a given banker-vs-player pairing **triples** the game value and every press after that doubles it. The banker's press-back counts as a press on each pairing independently: against a player who never pressed it's the first press (5 units → 15 units); against one who already pressed it doubles again (15 units → 30 units). Nobody else's math changes, and the setting is stored on the round so every phone settles the same.

#### **🎰 Vegas (4 players, 2v2)**
- **Players:** exactly 4
- **How it works:** each team's scores combine into a **two-digit number, lower digit first** — a 4 and a 5 = **45**. The **difference** between the two teams' numbers = points won by the lower team.
- **Team rotation — four options:**
  - **6-6-6 rotation** *(default)*
  - **Fixed teams all 18**
  - **Dynamic — partners reshuffle every hole (high + low pair up).** Hole 1 is random (the same on every phone); from hole 2 the highest scorer on the previous hole partners with the lowest. *(This replaces the old standalone "Dynamic Vegas" tile — old rounds still load.)*
  - **🆕 Switch teams at the turn (9 & 9)** — you pick the front-nine 2v2 (the picker relabels to **"Teams — front nine"**) and partners **auto-swap on hole 10**, so nobody plays with the same partner twice. A live preview under the picker shows both nines and refuses to guess a back nine if the front isn't a clean 2v2. It settles as **one running total across all 18** (one Vegas line in final standings), and **the tie multiplier resets at the turn** — a tie on hole 9 does not double hole 10. The on-course banner reads *"Front nine · Holes 1–9 · teams switch at the turn"* then *"Back nine · Holes 10–18 · teams switched"*, with a **"Show both nines"** table.
- **Boosts:** a **birdie flips** the opponent's number (5+4 becomes 54) — and it genuinely flips against a 10 or higher, which it silently failed to do before. **Two birdies, or any eagle, also doubles** the hole; two eagles ×4. If both teams boost they cancel, but the next hole still doubles.
- **Tie escalation:** a tied hole **doubles** the next hole's game — **and the doubling is capped.** It used to be unbounded: six ordinary tied holes made hole 7 worth ×64, turning a 1 units-a-point game into a 352 units hole. The first hole someone wins clears the streak.
- **Setup options:** Units per point, team rotation, and **Net or gross** — three choices *(v1814)*:
  - **Net — only natural birdies/eagles flip or double** *(default)* — handicap strokes count toward every score and can win the hole, but only a real (gross) birdie or eagle flips the other team's number or doubles. A 4 on a par 4 with a stroke is a net 3 that can win, but it does not flip.
  - **Net — handicap-stroke birdies/eagles flip & double too** — the old net behaviour.
  - **Gross.**
  - Rounds played before v1814 settle exactly as they did. Starting a new round from an old setup picks the new default.

#### **6️⃣ 6's / Round Robin (4 players)**
- **Players:** exactly 4 (2v2 teams)
- **The tile** shows who's up, segments won and the teams for the segment being played.
- **How it works:** partnerships **rotate by segment** so everyone partners with everyone. **Best ball per team** wins or loses each hole's game.
- **Segments follow the round length** — three 6-hole segments on an 18, three 3-hole segments on a nine.

#### **🔢 Splix 6's / Split Sixes (3 players)**
- **Players:** exactly 3. In a tourney it is one group's own game.
- **How it works:** **6 points per hole** — **4 best, 2 middle, 0 worst**. Ties split evenly (two tie for best = 3-3-0; two tie for second = 4-1-1; all tie = 2-2-2).
- **Game mode 1 — Per-point value:** settled per hole against the field; the average is always 2 points.
- **Game mode 2 — Entry pool:** everyone puts in the entry; most points after 18 wins. **Winner takes all** (split on tie) or **80/20**. **The pool doesn't settle mid-round** — it shows points while you play and settles when the round ends.
- **The banner shows a per-hole line**, e.g. `H15: Tyler 4 +2.00 units · Kevin 2 · Matt 0`.
- **Plain words:** the tile shows **entry each / pot**, one line per player, and who is **leading** (or the units each is up or down) rather than "even".

#### **🌙 Niners (5-3-1) — the 9-Point Game**
- **Players:** exactly 3 (enforced)
- **How it works:** **9 points per hole** by finish order — **low 5, middle 3, high 1**. Most points over 18 wins.
- **Ties split the 9 points:** two tie for low → **4-4-1**; two tie in the middle/high → **5-2-2**; all three tie → **3-3-3**.
- **⚡ Blitz (optional, off by default):** win a hole **outright by 2 or more strokes** and you **sweep all 9 points** (9-0-0). A tie for low, or a win by one, splits normally. Tap the **"?"** beside the toggle for the full explanation.
- **Two award modes:** **Pool (entry)** — winner takes all or 80/20, settling at the **end of the round** — or **Per-point** (average is 3 a hole).

#### **📊 Stableford**
Points against par — **Double Eagle 5, Eagle 4, Birdie 3, Par 2, Bogey 1, Double or worse 0.** High score wins. **Entry pool** (winner takes all / 80/20) or **per-point**. Net recommended.

#### **🎯 Bingo Bango Bongo**
Three points per hole: **Bingo** (first on the green), **Bango** (closest once all balls are on), **Bongo** (first to hole out). Each point earns the winner **X units from every other player**. Tap the winners on the score screen each hole. **Not available in tournaments.**

#### **🐺 Captain (Wolf)**
- **Players:** best with 4. In a tournament it is one group’s own game (set on that group’s games), never a whole-field game.
- The **Wolf rotates each hole.** After watching the others tee off, the Wolf either **picks a partner** (1v1 against the other two) or goes **Lone Wolf** against all three (**2x**). **Blind Lone Wolf**, called before anyone tees off, is **3x**.
- **Net or gross:** every Wolf game has a **Net or gross** choice and starts on **Net** — each player’s full handicap strokes count on the stroke holes. Pick **Gross** to play it straight up.
- **A 2 v 2 hole pays the units per man:** at 5, each loser pays 5 and each winner gets 5. A **Lone Wolf** still doubles against each of the other three, and **Blind** triples.
- **Example:** 5 units Wolf game. You and your partner win the hole → +5 each, the other two −5 each. Go Lone Wolf and win → each of the three gives you 10 (30 for the hole). Lose → you give 10 to each.
- **If a player leaves,** his turn is skipped and the order carries on for everyone else *(new)*.
- **Every scored hole needs a pick before the round can finish.** If one is missing — hole 18 is the usual one — tapping **Finish** opens a **Wolf pick** sheet that names the wolf and asks who he picked (a partner, **Went alone (2x)** or **Blind (3x)**). Whoever is finishing enters it for him; **Go back** cancels the finish. The last hole also shows a reminder as soon as it is scored.
- **Commissioners** get the same sheet when they force-finish a group or end the event early, with a **Skip** choice that leaves that hole out of Wolf.
- *Wolf games finished before v2061 stay as they were paid (gross, each loser paying each winner).*
- *The captain rotation order has been reviewed and is deliberately as written.*

#### **🔨 Hammer**
- **Where:** under **Single games**. **Not available in tournaments.**
- **Players:** 2+ (any number in Individual; exactly 4 for Team).
- **How it works:** match play with a **doubling cube.** At any time a player can **throw the hammer** to double the hole's value; the opponent **accepts** (game doubles, they get the hammer next) or **declines** and concedes the hole at the current game. Low score wins the hole and the prize pool; halved holes can carry (optional).
- **Format:** **Team (2v2)** *(default)* — two fixed sides, best ball, winners split the prize pool, declining concedes for both partners — or **Individual**, where every player declines for themselves and gives the current hole value, split among whoever is still in.
- **Folding costs the value before that hammer** *(new)* — not the doubled one. In Individual with carry overs, a player who folds pays what he is in for and is done: he can't pay or win those carried units again.
- **Pick the 2v2 teams** in setup *(new)*.
- **Team 2v2 is worth the same as 1v1 at the same setting.** It used to be worth half.
- **Watch how it works:** the Info tab's Hammer card leads with a **"▶ Watch how it works"** button that plays a short vertical how-to video in the app.
- **⚠️ Setup gotcha:** the **net-match checkbox defaults to checked (net scoring ON).** Tapping it turns net **off**.

#### **⚖️ High & Low (2v2)**
An **even** number of players, **4+**. **Two points per hole:** one to the team with the better **LOW** ball, one to the team with the better **HIGH** ball. A tied ball halves that point. Optional birdie-double with a **"Counts on: Gross only (a natural birdie/eagle) / Net"** setting, default gross. Settle on the point difference × Units per point. If a partner leaves, he plays on as a net double bogey. *With the 8-player cap, this game blocks at 7 players — it needs an even field.*

#### **👥 Team Match Play**
Any even-sized teams. Each hole the **better ball** on each team competes; the match closes when a team can't catch up. **If your partner picks up, your ball still counts** — a single missing partner score used to void the whole hole.

*In a tournament with 3 or more teams, Team Match settles per cart — each cart is a genuine two-team match — and the units is routed into the group pool so nothing goes missing. With two teams it still merges field-wide exactly as before.*

#### **🎯 Team Low Ball**
Same teams, but **sum each team's best ball over all 18 holes**; lowest total wins. *Same per-cart rule as Team Match in a 3+ team event.*

**Tied hole goes to the next lowest score** *(new — Team Match Play, Team Low Ball, Best Ball Pool and the 4-man Best Ball field)*. Switch **"Tied hole: next lowest score breaks it"** on and a hole where both teams' best balls tie is decided by each team's **second** ball, then the third and fourth; only if every ball matches is the hole halved. A team with a second ball beats a team with none.

- **Example:** you and Kevin both make par. Rolo makes par and Steve makes bogey. Best balls tie at par, your team's second ball is a par against their bogey — **your team wins the hole.**
- In **Team Low Ball** the tie-breaker decides a tied **total** the same way: the team with the better second-ball total wins.
- Off by default, so existing games play exactly as before.

#### **🏁 Shamble**
A scramble off the tee, then real golf. **Everyone on the team tees off, the team picks the best drive, and every player plays their own ball from that spot into the hole.** Two even teams, **4+ players**.

- **Scoring:** on each hole a team counts its **best 1 or 2 net scores** (you choose at setup) and adds them together. The **lowest 18-hole team total wins** the Units per player; a tie is a push.
- **Shamble handicap allowance:** because everyone plays from the best drive, handicaps are cut — **50% by default** (50% is common for pairs, 30–35% for foursomes). It **replaces** the round's handicap percentage for this game only, and still respects no-strokes-on-par-3s and gross players.
- **Tracking drives:** the Score screen shows a **Shamble** row with a chip for each player on each team. Tap whose drive the team used on the hole (tap again to clear). The scorecard keeps a running count per player and shows **n/min** on anyone short of the **Minimum drives per player** (3 by default; **0** turns the check off). The Game results card lists **🚗 Drives used** with a ⚠️ next to anyone under the minimum. **Drives never move any units.**
- **A partner who has to leave:** mark them with **"· left the round?"** and from the next hole the team counts the balls it has. **A blank score from a player who is still playing leaves the hole incomplete** — it isn't treated as a walk-in.
- **Ending early:** settles on the holes played.

> **Example:** 5 units per player, best 1 net ball, 50% allowance. Team A's best net balls add up to **71**, Team B's to **74**. Team A wins by 3 — **each Team A player +5, each Team B player −5.**

**In a tournament:** on **Configure games**, Shamble plays as **each cart is a team** against the whole field. The A/B team picker is hidden and a note explains the rules: every player puts in the amount set, the **winning cart splits it**, and a tie for first is halved. Carts are ranked on the **Event leaderboard**, and the award waits until every cart is in. Each cart taps its own drives on its score screen.

**Setup options:** Units per player · Balls that count per hole (1 or 2) · Net or gross · Shamble handicap allowance (%) · Minimum drives per player · team picker.

#### **🎯 Quota (Points)**
- Each hole earns **Albatross 8, Eagle 6, Birdie 4, Par 2, Bogey 1, Double or worse 0.** Quota target: **Auto = 36 − handicap**, or Manual. Your result = points earned − quota; furthest **over** wins.
- **On a nine, both halves scale** — it used to use the 18-hole target of 36 while still subtracting your full 18-hole handicap.
- **Game value:** entry pool (winner takes all / 80/20) or per-point.
- **In a tournament:** a group's own Quota game settles when **your** round finishes.
- **More than one Quota game on a card** *(new)*. In setup, **"Add another Quota game"** adds a second (third…) Quota between any players on the card — each with its own players (photo bubbles + **Select all**), stake and settle. Each gets its own Board card and tile, e.g. **"Quota: Kevin vs Roland"** with the stakes and who won; the main Quota is labelled the same way when it's head-to-head. The main Quota's players are listed above the extra games.
- **Quota is shown in points** everywhere during the round (not units).

#### **🎯 Team Quota**
Even teams; **team total = sum of each member's (points − quota)**. Higher total wins.

**It's a prize pool game now — there is no settlement dropdown.** You type an entry and the winning team splits the prize pool. The screen does the maths for you:

> *"Prize Pool: 80 units (4 × 20 units). Winning team splits it — about 40 units each, so roughly 20 units up on your entry."*

- A **0 units entry** shows an amber box saying **no units will settle**
- **There's no Net/Gross dropdown either** — quota is always scored gross, because the handicap is already inside the 36 − handicap target. The old control had one option and the engine ignored it
- **Blank manual quotas are named out loud:** *"Team Quota: no manual quota set for Tyler, Chris, Frank +5 more — they default to 36."*
- Rounds already set up per-point keep settling on their original terms; reopening one shows an amber note plus the per-point field so it can still be edited
- **If a player leaves,** he is held to his quota for the holes he played *(updated)*
- **Individual Quota is untouched** and still offers both pool and per-point

**Following along** *(new)*. While you play, the team's **total quota** and points so far show at the top with a **progress bar**; the line on the bar is where the team should be for the holes played. On the tournament leaderboard every team has the same tile. Tap one for its players and scorecard.

**In a tournament**, Team Quota is a **field-wide prize pool** with three award shapes — **winner takes all**, **top 2 at 70/30**, or **top 3 at 50/30/20** — and the maths shows live. *16 players at 20 units = a 320 units prize pool; winner-takes-all gives the winning pair 160 units each; 50/30/20 gives 160 units / 96 units / 64 units.* See [Tourney Tab](#tourney-tab-events--tournaments).

**Three honest messages replace the old blanket "teams are uneven":**

| Message | What it means |
|---------|---------------|
| **🏹 Team Quota — settles event-wide** | Normal on a tournament round. It settles once across the whole field; the units shows on Tournament results, not your group's board |
| **🏹 Team Quota — not settling** | The teams genuinely are uneven, and it names the counts (e.g. 9 v 7). The "even the teams up in round settings" advice only appears on a live, editable round. **Nothing has been charged** |
| **🏹 Team Quota — didn't settle** | *"The teams look even (2 v 2), so this needs a look."* No invented reason |

#### **🏆 Ryder Cup (2v2, 3 segments)**
- **Players:** exactly 4
- The round splits into three segments, **each a different format — Best Ball, Scramble, or Alternate Shot** — in the order you choose. **Segments follow the round length** (3/3/3 on a nine).
- **Scoring:** 1 point for a hole win, 0.5 each for a halve. After the round the winning team collects **point differential × Units per point per player.**
- Scramble and Alternate Shot holes show a **team score entry panel**.
- **A 9-hole cup match becomes final** — it used to show a projection forever while the official total stayed 0–0.
- **Team handicap allowance** is settable (see Scramble below).
- **In a multi-team event:** Ryder Cup settles correctly **per cart** and feeds the per-team cup table, so it's usable — but there is **no event-wide N-team format**. There's no bracket, no round-robin and no fixture list; the matchups are whoever the commissioner seated together. Ryder Cup remains three six-hole segments *inside one foursome*, not field-wide sessions.

#### **🏌️ Scramble**
- **How it works:** both (or all) players hit, the team picks the best shot, and everyone plays from that spot. One team score per hole. *A scramble is scored against the **card** par, not per-tee par.*
- **Game value:** match play (most holes won) or stroke play (lowest total). **Match-play scrambles closed out early settle** — a match won 6&5 used to settle 0 units — and **9-hole scrambles settle too.**
- **⚠️ Picking Scramble switches off the games that can't work.** A scramble team plays one ball, so there's no individual score for Skins, Low Net, Most GIRs, Fewest Putts, Nassau, Stroke, Banker and the rest to settle on. Ticking **Scramble** disables and dims **30** game toggles, unchecks them, shows a tooltip explaining why, and toasts once saying how many were switched off.
  - **Survivors that still work with a scramble:** Scramble, Closest to the Pin, Long Putt, Long Drive and Greenies (a team birdie still counts for the birdie pool).
- **Team handicap allowance:** a checkbox (plus an optional custom percentage) on both the Scramble and Ryder Cup option panels, off by default. In a tourney it is **Handicap strokes: No strokes / USGA strokes** on the day's Match type, for Scramble, Foursomes and Ryder Cup mix *(new)*. Defaults are the USGA standards — **2-man scramble 35% of the lower handicap + 15% of the higher; alternate shot 50/50.** "No handicaps" still overrides it.
  - **Three- and four-man teams use the USGA table too** *(updated)*: 30 / 20 / 10 percent for three, 25 / 20 / 15 / 10 for four, low handicap first.
- **3 v 3** works in a regular round with six players *(new)*.
- **Field scramble (tournament):** see **Scramble Prize Pool** under Tourney → Event Prize Pools. In a multi-team event a scramble day settles per cart, same as Ryder Cup.
- **Best Ball Pool (tournament, any number of teams):** under Tourney → Event Prize Pools → **Best Ball Pool**. Use it when you have three or more teams, or teams split across groups. The teams are the event's own teams from the **Teams** step, and partners do not have to ride together. On every hole each team counts its better ball (**Net** gives each player his strokes; **Gross** gives none). The lowest team total for the round takes the whole pool; a tie splits it. Every player on a team puts in the **Buy-in per player**. A player who is not on a team is not in the pool and pays nothing, so one extra player can still play the day's other games. A team that did not finish every hole pays but cannot win. It pays on the Event leaderboard once every group has finished, and the standings (team, total, to par, thru) show beside the payout while the day is live.
  - Example: three two-man teams at 50 a player is a pool of 300. Team totals 65, 67, 67: the two players on 65 collect 100 each, and the other four pay 50 each.

#### **☂️ Umbrella (4 players, 2v2)**
Five points a hole, **each worth the hole number** — 1 apiece on hole 1, 18 apiece on hole 18. The five points: **Low ball**, **Low total**, **GIR (partner 1)**, **GIR (partner 2)**, and **Birdie**. Win a point outright to take it; a tie awards it to nobody. **☂️ The umbrella:** sweep all five while the other team scores zero and that hole's points **double**. **Not available in tournaments.**

**Example:** on hole 8 you win low ball, low total, one GIR and the birdie — 4 × 8 = 32 — but they grab the other GIR, so no umbrella. On hole 12 you sweep all five: 5 × 12 = 60, doubled to **120**.

*The two GIR points need GIR tracking turned on for the round.*

#### **🪙 Pot of Gold**
- **A separate prize pool rides on every hole**, and the low score wins that hole's prize pool. You set one **base value** before the round. Each hole is worth the base × its difficulty: **18×** on the hardest hole (stroke index 1), down to **1×** on the easiest.
- **One prize pool per hole.** Each hole's value is one prize pool that everyone chips into equally — an **8-unit hole in a four-ball is 2 from each of the other three, so the winner nets +6**. Want a bigger game? Raise the base value. *(The old "per player" option was removed; rounds saved before v1605 still settle the old way.)*
- **🐦 Birdie bonus (optional):** winning a hole with a **gross** birdie is worth **2×** that hole's prize pool (carry included); an eagle or better is worth **3×**. A net birdie doesn't count. The GPS bubble shows "· 🐦×2 🦅×3" when it's on.
- **The tile** says who is up, each player's total, every hole won and what the **next hole** is worth with the carry.
- **Carryover (optional):** a tied hole's prize pool rolls onto the next hole until someone wins it outright. Off, a tie splits that hole's prize pool. A carry left at the end settles on low total, and voids if the total is still tied.
- Play it gross or net, any number of players (2+). Pot of Gold sits under **Single games**.

#### **🐾 Animals**
A running side game of penalty **animals**: **Gorilla** (OB) · **Snake** (3-putt) · **Shark** (water) · **Camel** (bunker) · **Jackal** (shank) · **Dolphin** (two waters) · **Crab** (two bunkers). Each animal **passes to the last player who did it**, so only the **final holder** gives units. Birdies, eagles and albatrosses cancel penalties out. *Animals and Long Putt can't run at the same time.* **Not available in tournaments.**

#### **⭐ Marks**
A **highlight-reel game — most marks wins, not lowest score.** Each mark earns its units **from every other player** on that hole *(updated)*: at 1 a mark with four players, a two-mark hole is +6 for you and −2 for each of the others. Earn a mark for GIRs · sandies · chip-ins · **fishies** (par after a penalty) · **darts** (closest on a par 3) · **muscles** (longest drive) — plus birdies, eagles and albatrosses off the card. **Not available in tournaments.**

#### **🥔 Hot Potato**
**One token nobody wants.** Pick a **trigger** at setup — 3-putt, double bogey, OB, or water — and tap who just did it; the potato moves to them **and doubles every time it changes hands.** Whoever holds it after the 18th **gives the current value**, split among everyone else. **Not available in tournaments.**

**⚠️ The doubling is capped** — at **64× (six doubles)**, with **one move per hole** (last tap wins). It used to be uncapped: 12 passes on a 1 units game reached 2,048 units, and a single hole could double the prize pool twice.

### Round Pools (whole-group prize pools)

Three pools where everyone puts in the same entry and the single best result takes the whole prize pool; **ties split it evenly.**

**How all three behave:**
- Nothing settles until **every player in the pool has all their holes entered** (9-hole rounds work too), so no units shows mid-round. **They do settle on a round you finish early** — they used to return nothing at all and the units just disappeared with no row and no message
- If **nobody qualifies**, the prize pool is **void** and no units moves
- **Player picker:** each pool **pre-selects everyone** the first time you switch it on — you only tap to take someone *out*, and players added mid-round are auto-included. A deliberate "Clear all" stays cleared. A player left out neither puts in nor can win, and his unfinished card doesn't hold up the award
- **In a tournament:** these three are hidden from the director's Configure Day screen (the Event Prize Pools cover that), but each foursome can run them as their **own group game**

#### **Low Net Pool**
- The **lowest NET score over 18** takes the prize pool.
- **Its own handicap allowance slider** (0–100%, default 100%), labelled **"Handicap for Low Net Pool"**. **0% = the prize pool plays straight gross.** Like Skins, the allowance **replaces** the round percentage rather than compounding with it — an 80% prize pool inside a 50% round used to actually play at 40%.
- It measures off your **tee-adjusted course handicap**, and respects **"Plays gross"** and **"No handicaps"**.
- **Worked example:** 4 players at **5 units** each (20 units prize pool). Player A has the best net → **A +15 units**, the other three **−5 units each.** If A and B tie → **+5 units / +5 units / −5 units / −5 units.**

#### **GIR Pool**
The **most greens in regulation over 18** takes the prize pool. **Turning this on switches GIR tracking on automatically**, and a toast tells you it did. If nobody makes a single GIR, the prize pool is void.

#### **Fewest Putts Pool**
The **fewest total putts over 18** takes the prize pool. **Turning this on switches putt tracking on automatically.** **Blank putts count as 0 once the round is finished.** On any hole you scored with the putts box left empty, the app treats it as **0 putts** (a chip-in or hole-out) — as long as you logged putts at least once that round. There are no mid-round warnings. A player who logged **no putts at all** can't win it but still puts in his entry.

#### **🔢 11's** *(new — under Single games)*
Everyone puts in the same entry, but **only your best 11 holes count** (6 on a nine-hole round). The catch: you have to decide **right after each hole** whether that hole is one of your 11.

- **As a tournament game.** In a tournament's day setup (**Tournament games**), **11's** is under *Single games* and **Team 11's** under *Team games*. Turn it on there and it is one pool for the whole field by default ("Who plays for the pool: Whole field"); switch it to *Each group plays its own* if you want every cart to settle its own.
- **One sheet per hole.** Enter everyone's score as usual. When the last score for the hole is in, a sheet pops up: **"Hole 5 — keep or toss?"** with every player listed, what they made in plain words (*made par*, *made bogey*, *made double*, *made triple*, then *+4* and up), their score to par, and two big buttons each — **Keep** and **Toss**.
- **Everyone's score on the sheet.** Under each player's name is a row of four boxes: **this hole** (to par), **11's total** (their kept holes so far), **kept** (how many of the 11 they have used) and **tosses left** (how many holes they can still throw out). All of them follow whichever button is lit — tap **Keep** or **Toss** and you see the result before you move on. The sheet's two buttons read **→ GPS** and **→ Scorecard**: each saves the answers and goes to the next hole on that screen.
  - **When putts (or fairways, a greenie, closest to the pin) are tracked,** the sheet waits for them: it opens once the rest of the hole is entered, not on the last score. Tapping **Next hole** always asks first, whatever is still missing.
- **The app suggests, you confirm.** Par or better starts on **Keep**; anything worse starts on **Toss**. Flip any player with one tap, then tap **→ GPS** or **→ Scorecard**. That one tap saves the whole group's answers and takes you to the next hole. (On the last hole, or on a sheet for a hole you have already left, the button is a plain **Done**.)
- **Nothing is asked until every score is in.** While the group is still entering scores the 11's card just says *"Score first"* or *"Waiting on scores"*. The sheet then pops up **once**.
- **The ✕ in the corner** closes the sheet without saving if you need to fix a score first. The 11's card then shows *"Keep or toss before the next hole"* with a **Keep** / **Toss** pair for each player, and the Board has a **"Keep or toss — hole N"** button that reopens the sheet.
- **The 11's card on the score screen** has one row per player: his **profile photo** (or the circle with his initials), his **total to par**, **holes kept** (*"4/11 kept"*) and **tosses left**. Once a hole is answered, the row also shows that hole's **Keep** / **Toss** buttons with the choice lit up — tap the other one to fix a mistake. Team 11's shows both partners' photos side by side.
- **Tapping Next hole too fast is fine.** If you tap **Next hole** before the sheet has popped up, the sheet opens first; its own Next button then takes you on.
- **You must choose before the next hole.** If you try to score the next hole first, the app says which hole is waiting and **opens that hole's sheet for you**.
- **The choice locks.** You can change an answer until the next hole has a score. After that it is locked (an app admin can still correct a mistake). A hole that was never answered can always be answered.
- **Typing scores into the scorecard** works the same way: when a hole's last score is typed, its sheet opens.
- **7 tosses, 11 keeps.** Once you have tossed 7 holes, every hole left counts automatically. Once you have kept 11, the rest are not needed. So the last hole never needs a choice.
- **Scored against par, net or gross.** Each hole you keep counts your score **against that hole's par** — a net birdie is −1, a par is E, a bogey is +1 — and your total is **to par** over the 11 holes you kept. So a par 5 is worth exactly as much as a par 3; there is no reason to throw the long holes out. Pick **Net** (with its own **"Handicap for 11's"** slider) or **Gross** when you set the game up. **Lowest total wins.**
- **Split:** **Winner takes all**, **80/20** or **70/30** between 1st and 2nd. **Ties share the places they cover** — two players tied for 1st on an 80/20 split the whole pool; two tied for 2nd split the 20.
- **Player picker:** tick who is in, like every other pool. A player who leaves the round gives his entry and cannot win.
- **Game results** (Board and round summary) lists 11's with the same rows: place, photo or initials, total to par, holes kept, and the name with tosses left.
- **Where you see it:** the **11's** card on the score screen, an **11's bubble** on the GPS screen, an **11's tab** on the scorecard, the **Board**, and the round summary.
- **Worked example:** 4 players at **5 units** (20 in the pool), 80/20. Totals over each player's 11 kept holes: Ann −3, Bob −1, Cal +2, Dan +2. **Ann +11** (16 less her 5), **Bob −1** (4 less his 5), **Cal −5, Dan −5.**

> **A hole you never answered.** If a round is finished with a hole still unanswered, that hole counts as kept (as long as you still owed keeps). Scores typed through the scorecard editor are not blocked, so answer those holes on the score screen before you finish.

#### **🔢 Team 11's** *(new — under Team games)*
The same game for two even teams, on the **team's low ball**.

- Each hole the team's score is its **lowest ball against par** (net or gross — your choice at setup). The team's hole is ready once every partner still in the round has a score.
- **The team** chooses **Keep** or **Toss**, and nobody on the team can score the next hole until it does. Best **11 team holes** count, 7 tosses, same locking rule.
- **Lowest team total wins.** Each player on the other team gives the units. A tie moves nothing.
- **Example:** 2 units a player. Team A's 11 kept holes total −4, Team B's total −1 → each Team A player **+2**, each Team B player **−2.**

**In a tournament** both games can be **one pool across every group** — see *Whole-Field 11's and Team 11's* in the Tourney section.

### Side games

#### **⛳ Par 3 Greenie** (with optional Hero Tax)
- **Applies to:** par 3 holes only. *The par-3 list comes from the course card, not from each player's tee — it's one shared contest.*
- Mark the player **closest to the pin** on the green. Default 5 units per other player.
- **Must make par or better to win** — unless you turn on the option below.
- **Hero Tax (optional penalty):** if the Greenie winner **3-putts**, they **forfeit the award** and **give each other player a fixed Hero Tax** (default 5 units). A sub-row on the scorecard asks "Did the greenie winner 3-putt?" and the chip crosses out.
- **"3-putts still win" (default OFF):** turn it on and you no longer need par or better to collect, a 3-putt doesn't forfeit, and **Hero Tax is switched off entirely** — its row disappears from the score screen and the game header says the greenie counts no matter what.
- **Birdie override — somebody has to tap it.** If the option is on, a birdie can take the greenie away from the closest-to-the-pin player, **but only when a person taps the birdie chip.** Nothing changes hands on its own any more.
  - The score screen walks it in two labelled steps: **"Step 1 — was the birdie on the green?"**, shown only for the players the app can't call on its own, then **"Step 2 — tap the birdie that takes the greenie."** The chip that wins reads **"Name 🐦 — takes it"**.
  - A player the app reads as a **chip-in** is drawn struck through, and is still tappable if you disagree.
  - **Leave the hole alone and the greenie stays with closest-to-the-pin** — the same result as having Birdie override switched off.
  - Marking somebody back **off** the green clears them as the birdie winner too.
  - *Why it changed:* the app used to reassign the greenie by itself whenever exactly one other player birdied and its derived GIR read them as on the green — with nobody tapping anything, and settling that way even if the score screen was never opened. A chip-in logged as one putt looks identical to a putt holed from the green, so chip-ins were stealing greenies. **The trade-off is one extra tap on a legitimate steal**, which is the price of never having one happen behind your back.
  - **GIR itself is untouched** — Junk GIR, Arnie, the GIR Pool, your stats and the board all behave exactly as before.
- **In a tournament:** under the tournament scope, the Greenie card merges **every group's** greenie events into one hole-sorted list.

#### **🎯 Closest to the Pin**
- **Applies to:** any holes you choose (usually the par 3s)
- **Per-hole mode (default):** every player puts in the entry; the group marks who stuck it closest (ball must be on the green) and logs the distance in **feet and inches**. Closest takes that hole's prize pool. **A winner logged with no distance still wins the hole** — someone from another group with a measured distance beats them.
- **Pool mode (toggle in the CTP options panel):** CTP becomes **one single prize pool** — everyone puts in the entry once, the player with the **most CTPs takes the prize pool**, ties split, settling at the end.
- **Units example:** 4 players at 5 units, A wins 2 CTPs to B's 1. **Pool mode:** A +15 units, everyone else −5 units. **Per-hole:** A +25 units, B +5 units, C −15 units.
- **CTP sits in the main games list**, not buried in Side games, with its hole picker, pool-mode toggle and participant picker.
- **With one group on the course, CTP settles live** as you play, recomputing if someone logs a closer shot later.
- **Tournament rounds:** entries combine across groups. A CTP added *after* a day has launched reaches the groups — each group's round heals itself when opened.

#### **📏 Long Putt Pool**
Everyone puts in the entry; the **longest putt of the round** wins the prize pool. Tap who holds it and log the distance; update any time someone drains a longer one. The **📏 bubble** on GPS jumps you straight there. **With one group on the course it settles live.** In tournaments, the longest putt across the **entire field** wins one prize pool — and **every group is included**.

*Switching Long Putt on mid-round now reaches every phone.* The repair check used to run once per session and treat a failed read as "the prize pool is off", so a device that looked at the wrong moment never looked again; it re-checks every couple of minutes now.

#### **💥 Long Drive Pool**
Everyone puts in the entry; the **longest drive on the designated hole** wins the prize pool. The organizer marks the winner and an optional yardage — **there's no auto-measure.** Available in normal rounds, not just tournaments.

#### **🐦 Birdie Bump**
- Awards units per great shot with **no tracking required** — it reads straight off your scorecard. Configure **three unit values: birdie, eagle, and hole-in-one.** Any participant who makes one **collects that amount from every other participant.**
- **Example:** 10 units birdie, 4 players → a birdie collects 10 units × 3 = **+30 units.**
- **An eagle can never be worth less than a birdie.** If you left Eagle blank an eagle used to be worth 0 units — the player who made it actually *lost* units to the birdie makers. Same for an ace with no hole-in-one amount, which falls back to the eagle rate.
- **Birdie Bump settles during play**, like every other group game — it used to sit at 0 units in running totals, the GPS units bubble and the group board all day and only appear at the end.
- **In a tournament, it now actually settles.** Birdie Bump on a tournament group round used to appear on the games list and then settle **0 units for everyone** — the prize pool never reached group totals, group games or who-trails-who. On a tournament group round, a missing participant list is read as **"this group"**, and the units lands where it should. *There is no field-wide Birdie Bump — it's a group-level game only.*
- **On a casual round, Birdie Bump still refuses to settle with no participant list.** That's deliberate: there, an empty list means the setup was never finished.
- *(This is the game formerly called "Birdie Pool" — only the display name changed; old rounds still resolve correctly.)*

#### **Junk Games (toggle each independently)**

Each junk game earns **X units from every other player** to whoever earns it. Multiple players can earn the same junk on a hole, and one player can earn several junks on one hole.

| Game | Trigger | Auto-fill |
|-----|---------|-----------|
| **🟢 GIR** | Ball on the putting surface in **par − 2** shots | ⚡ with **GIRs** tracking on |
| **🏖️ Sandy** | Par or better **after being in a bunker** | ⚡ with **Sand saves** tracking on |
| **🍫 Rolo** | Par or better **after taking a penalty stroke** | ⚡ with **Penalties** tracking on |
| **🌳 Barkie** | Par or better **after hitting a tree** | manual |
| **📏 Polie** | Make a **long putt** — typically 10+ feet (group sets the standard) | manual |
| **🐍 Snake** | Whoever **3-putts gets the snake**; holder at the end gives units (defaults to 0.50 units) | manual |
| **⛳ Arnie** | Par **without hitting the fairway or the green in regulation** | manual — **needs Putts tracking on to award at all** |
| **🎯 Chip-In** | **Hole out from off the green for par or better** | ⚡ with **Putts** tracking on (putts = 0, par or better; an ace is excluded) |

- **A hand-tapped chip always sticks.**
- **Known limitation:** when junk is configured as a tournament **group** game, the chips render and are tappable but **GIR / Arnie / Sandy auto-fill doesn't fire** — tap them by hand in that case.

### Hydration Games (💧 sip trackers — no units)

Just-for-fun sip trackers that ride along with any round — **no units change hands, nothing touches your games or lifetime stats**, and they're **never** Pro features. Turn on **"Sips-of-water mode"** in Setup to keep it dry. **Auto** games read the scorecard; **manual** ones use the 💧 chip on the score row. At round end the **Sip totals** card colour-codes everyone green (dry) to red, and the player with the most sips wins **"Do the Dance"** — a tap-to-dismiss dancing-chicken send-off.

| Game | Trigger | Sips / Logging |
|------|---------|----------------|
| **💦 In the drink** | Find a water hazard | 1 · manual 💧 chip |
| **🏖️ Bunker / Sand trap** | End up in a bunker | 1 · manual 💧 chip |
| **🚧 OB / lost ball** | Out of bounds or lost ball | 2 · manual 💧 chip |
| **🌀 Whiff** | A full air-swing | 1 · manual 💧 chip |
| **🪱 Worm burner** | Top it off the tee | 1 · manual 💧 chip |
| **⛳ Chunk & skull** | Fat or thin chip that never reaches the green | 1 · manual 💧 chip |
| **🕳️ Three-putt** | 3+ putts on a hole | 1 · **auto** (needs Putts on) |
| **🥄 Loser drinks** | Highest score on the hole (ties → all tied drink) | 1 · **auto** |
| **📈 Par or drink** | Anyone over par — bogey 1 sip, double+ 2 | 1–2 · **auto** |
| **🎖️ Honors pours** | Winner of the last hole hands out the sips | 1 · **auto** |
| **🐍 Snake (hydration)** | 3-putt holds the snake; holder at 18 finishes their drink | **auto** |
| **🐺 Wolf** | Rides along with the Wolf game | 1 · **auto** |
| **🛎️ Tee box toast** | Everyone sips on every tee box | 1 each · **auto** |
| **🔄 The Turn** | Finish your drink after hole 9 | **auto** |
| **🍻 19th hole tally** | Bank every offense and settle at the clubhouse | running total |
| **💃 Sip totals & "Do the Dance"** | End-of-round summary | — |

### Unit Restrictions — a Max Loss per Player *(new)*

**Round setup → Unit restrictions** (same card style as Handicaps) protects a player from losing too much in one round.

- **Max units a player can lose** — Off (no limit) or a number
- Once a player hits the limit he stops paying. What he would have owed past it comes off what the winners collect, shared by how much each is up
- **Cross games and tournament prize pools are never capped.** In a tournament, a cart can set its own limit under **Group games**
- It can be changed later from **Edit settings**

> **Example:** max loss 50. Larry finishes −80. He pays 50; the 30 he didn't pay comes off the winners — Kevin (+60) gives up 20 and Steve (+30) gives up 10.

### Changing a Game Mid-Round

- **Unit-value changes apply retroactively to all 18 holes** — including holes already scored.
- Editing a game **after a round has started actually updates that live round.** A toast reports what happened, e.g. *"Saved — updated 2 already-started rounds with these games"* or *"Saved for future rounds — 1 group already finished, so it wasn't changed."*
- **Already-finished rounds are never retroactively changed.**
- **⚠️ Re-check your per-hole winners after editing a live round's games** — re-saving the games has been seen to clear already-logged Greenie (and potentially junk / CTP / long-putt) entries.

### Changing the Course Mid-Round

Started on the East course when you meant the West? **Edit settings** on a live round now has **📋 Change course**.

- **Who:** the person who started the round (or an admin), on **regular rounds** — not tournament or league rounds.
- **Tees carry over by name.** A player whose tee doesn't exist on the new course shows **"— pick tee —"** and the app asks you to pick one for everyone before it switches.
- **You confirm first:** *"Switch this round from A to B? The 6 holes already scored stay on the same hole numbers. Pars, stroke holes, tees, handicaps, the GPS and every game result will use B from here on."* → **Switch course** / **Keep current course**.
- Scores stay where they are; handicaps recompute from the new tee. The new course must have a scorecard and the same number of holes — otherwise start a new round there.

### Removing a Player Mid-Round

Ten team games (Team match, Team low ball, High & Low, Umbrella, Ryder Cup, Scramble, Vegas, 6's, Team Quota, Hammer) correctly refuse to settle when the teams no longer match the player list. They used to do it **silently at 0 units**; the round flags the calculation error so you know why.

---
## Info Tab (Rules & Help)

The **Info** tab (More → 💡 Info) is the app's built-in **rulebook and help center** — the authoritative source for every game's scoring, settlement and setup. It opens straight onto **Games explained**; every section below it is a collapsible row (all start collapsed) that opens into a grid of tiles, and each tile opens a rules window.

**What's inside, top to bottom:**

- **Single games · Team games · Junk · Extras** — one tile per game with **How it works · Example · Setup options**, the same four groups and the same icons as the round-setup screen. Vegas lists its four rotations (Dynamic included); Skins covers the **Play a pool** switch; Banker carries the one-move-per-hole and gross-birdie rules; Pot of Gold covers the one-prize-pool-per-hole and birdie-bonus rules.
- **🍀 Side games** — Par 3 Greenie (with Hero Tax), Closest to the Pin, Low Net / GIR / Fewest Putts pools, Birdie Bump, GIR, Sandy, Rolo, Barkie, Polie, Snake, Arnie, Chip-In, Long Putt, Long Drive. Rolo and Chip-In carry an "⚡ Auto-fill" note explaining which tracking toggle powers them.
- **Handicap rules** and **📊 How handicaps work** — basis, percentage, no strokes on par 3s, what gets stored, the math, tee selection per player and **"🏷️ The 'TEMP' badge"**.
- **🏆 Tournaments** — *new in this edition.* Six tiles: **What a tournament is** (Team / Individual / Bracket play, the commissioner and the "Commissioner is a player" switch) · **Setting one up** (every wizard step in order, from Team names & logos to Review & start, and the automatic pairing for a 2-v-2) · **Tournament games vs. group games** (field formats and pools vs. each cart's own action, one format at a time, what settles when both are on) · **Inviting the field** (the send-invites prompt, Personal invites, the "Is this you?" card, the Times calendar) · **Playing a day** (▶ Start Day N, scorekeepers, the Event leaderboard tabs, Awards, Text final standings, where finished events file) · **Deleting one** (commissioner only; removes the event and every round it launched — scores, units, stats and badges — for everyone).
- **🏅 Leagues** — seven tiles: what a league is (6–12 weeks, the two formats, playoff weeks are extra) · joining one · weeks and missing one (the daily 9 am reminder, auto-close, no excused week, subs) · scoring and handicaps · side games in a league (the seven pools) · **League fees and prize pools** (units, the held-back share) · running one (**+ Create a league**, the non-playing commissioner, ⚙️ Edit settings, 🛺 Configure carts, 🔁 Update players, 📨 Text everyone the link).
- **How-to videos** — a list of short videos, one per game (Stroke play through Marks), plus the Nassau Huckle and Banker presses. Tap one to watch it right in the app. A game's explainer also has a **Watch how it works** link when it has a video.
- **🧭 Good to know** — per-game participants, **🚶 A player leaves mid-round**, **🗑️ Deleting a round, tournament or league** (remove from my list vs. delete for everyone), and ending a round early.
- **Documentation & legal** — links to this Player Guide PDF, the Privacy Policy and the Terms of Service. All three are served from **officialbadgolf.com** and open in a new page (on the phone, an in-app browser sheet with **Done**).

**Support and legal details, as they read everywhere in the app:**

- **Support address: `support@officialbadgolf.com`.** This is the address on the About card's **Support** row and behind both in-app feedback links.
- **The About card's copyright line reads "© 2026 Bad Golf".**
- **The Terms of Service and the Privacy Policy name the party as "KRWellsGolf LLC, doing business as Bad Golf."** Same wording on the public terms, privacy, support and delete-account pages, and in the ToS and Privacy PDFs.
- **The company line is "Bad Golf, Better Times"**, on the splash, the sign-in screen, the public site, the footer and the share card.

Games and side games carry the gold **PRO** pill here too. The handicap, tournament, league and help topics are never badged — they're not games.

## Bad Golf badges

**More → 🏅 BG Badges.** **Seventy-five** achievements, earned automatically from the rounds you post — a mix of bad golf and good play, in six categories: **Bad Golf (19) · The Card (24) · Games & Units (13) · Crew (8) · League & Tourney (7) · Tee times (4)**. Most are one-and-done; a few have **levels**, and a couple repeat every time you beat yourself. Badges that depend on a tracked stat (putts, GIRs, fairways, bunkers, penalties) stay silent unless that stat was switched on for the round — nobody gets *Forty Putts* from a round that never counted putts.

### Where They Show

- **Home** and **Stats** each carry a **Bad Golf badges** card under the handicap card (the header reads e.g. **"29 of 75"**) — your earned coins, up to **15 plus a "+N" coin** that opens the Badges tab.
- **The Badges tab** lists every badge with its icon and **how to earn it**; locked ones are greyed. Tap any badge for a sheet with the coin, category, how it's earned, the date and **the round it came from** (course · date). New badges carry a red dot and a **NEW** pill until you've looked.
- **Friends** — pick a player under Player stats and their badges row appears; tap one for "‹name›'s badge". Someone with no account yet reads "hasn't signed up yet".
- **A badge earned more than once** shows a bold **×N** pip tucked into the bottom corner of its coin, readable in light mode and dark. Levelled badges show roman numerals in the same spot.

### The Levelled Badges

| Badge | Levels |
|-------|--------|
| **Regulars** | I / II / III — 10 / 25 / 50 rounds with one friend |
| **Home Game** | I / II / III — 10 / 25 / 50 rounds posted at your home course |
| **Weekend Warrior** | I / II / III — 10 / 25 / 50 rounds posted on a Saturday or Sunday |
| **Tee times** | I–IV — 5 / 25 / 75 / 200 rounds posted |
| **Course Collector** | I–IV — 3 / 10 / 25 / 50 different courses |
| **Road Trip** | I / II — 3 / 6 states |

**New Low** and **Career Nine** repeat: every time you beat your own best 18 (or best nine) the ×N ticks up.

### All Seventy-Five

**Bad Golf (19)** — Snowman Season (an 8 on one hole) · Full Send (double digits on one hole) · Bounce Back (birdie right after a double or worse) · The Comeback (down 5+ units at the turn, finish positive) · Sunrise Service (tee off before 7 am) · Double Par · Back-Nine Collapse (back nine six shots worse than the front) · Century Club (100 or more for 18) · Par-Free Round · Beach Day (in the sand on four holes, bunkers tracked) · Forty Putts (putts tracked) · Hero Tax (win the Par-3 Greenie, then three-putt it) · Wooden Spoon (last in units with three or more on the card) · **Triple Threat** (three triples or worse in one round) · **Water Hazard** (three or more penalty strokes, penalties tracked) · **Front-Nine Faceplant** (front nine six shots worse than the back) · **The Slide** (bogey or worse on each of the last three holes) · **Four-Jack** (four putts on one hole, putts tracked) · **Nobody's Home** (zero GIRs for 18, GIRs tracked).

**The Card (24)** — First Tee (post your first round) · Clean Card (18 holes with no double or worse) · Circle Squad (three birdies in a round) · Big Bird (an eagle) · One and Done (a hole in one) · New Low (beat your best 18, repeats) · Rolo (take a penalty and still make par or better) · Par Train (five pars or better in a row) · Two Birds (back-to-back birdies) · Breaking 90 · Breaking 80 · Sandy (up and down from a bunker for par) · Chip-In · Greenie Bandit (steal the Par-3 Greenie with a birdie) · Dart Board (10+ GIRs, tracked) · Fairway Finder (10+ fairways, tracked) · **Level Par** (even par or better on a nine) · **Clean Nine** (par or better on every hole of a nine) · **The Turnaround** (over par at the turn, back nine at par or better) · **Steady Eddie** (every hole within one of par for 18) · **Career Nine** (a new personal-best nine, repeats) · **Streak Bird** (birdies on three holes in a row) · **Twenty-Something** (29 or fewer putts, tracked) · **Breaking 100** (an 18-hole round in the 90s or better).

**Games & Units (13)** — On the Board (first round finished with a game running) · Snake Charmer (18 with the Snake running and never three-putt) · Greenie Machine (three greenies in a round) · Hammer Time (accept a hammer and win the hole) · Lone Wolf (go lone wolf and win the hole) · Payday (finish up 10 units or more) · Bomb Squad (win the Long Putt on a round) · Arnie (par without ever touching the fairway) · **Skins Bandit** (three or more skins in a round) · **Rob the Bank** (as the banker, beat every player in the group on one hole) · **Nassau Sweep** (front, back and overall in one Nassau) · **Hot Streak** (finish up in units five rounds in a row) · **Grinder** (win a skin with a bogey).

**Crew (8)** — Foursome (three others on the card) · Regulars (levelled) · Couch Caddie (spectate a friend's live round) · Night Owl (finish after 8 pm) · Six Pack (six or more players on one card) · **Home Game** (levelled) · **Full Cart** (eight players on one card) · **Weekend Warrior** (levelled).

**League & Tourney (7)** — Week Winner (win a league week) · Season Champ (win the league) · Commish (run a league or tournament as commissioner) · Podium (top three in a finished league) · **Field Day** (play your first tournament round) · **Money List** (finish a tournament round up in units) · **Iron Man** (play every week of a league season without missing one).

**Tee times (4)** — Tee times (levelled) · Course Collector (levelled) · Road Trip (levelled) · Double Header (two real 18-hole rounds scored on one calendar day — imports, manual rounds and nines don't count).

### Mid-Round Pop-Ups

A badge earned during a round pops a sheet — coin, name, ×N, how — with **See badges / Nice!** and a light vibration. **One notification per hole:** if the hole already fired a birdie or snowman celebration, the badge is awarded silently (red dot + NEW pill instead). Switch the pop-ups off under **Profile ▸ Push notifications ▸ "🏅 I earn a badge"**.

### Deleted Rounds and Events Take Their Badges With Them

Delete a round and any badge it earned goes too — per-round badges drop, an ×N falls by one, and history badges recompute — on every player's phone, not just yours. **League and tournament badges follow the event the same way:** delete a league or tournament and Week Winner, Season Champ, Podium and Iron Man from it come off, and Commish comes off if that was the last event you ran. Opening the Badges tab re-checks your league and tournament badges against what still exists every time, so a badge from a test league you deleted can't linger. A weak connection never strips a real badge — the re-check only removes something when it got a complete answer from the server.

---

## Sending Feedback

**"✍️ Share feedback"** (Home) opens a short form for course problems, bugs and ideas.

- Type your message and optionally tap **"📎 Add screenshots"**
- Tap **Send feedback** — it lands in the admin **Feedback inbox**
- The sheet shrinks and scrolls so **Send** is always reachable above the keyboard
- Tapping the backdrop **closes and keeps your draft** (with a toast saying so); **Cancel** asks before discarding; only a successful send clears the form

There's also a separate **Contact us** form for course problems and general questions.

**We can write back.** When the Bad Golf team replies to a message you sent through Contact us or Help us improve, you get a push ("Bad Golf team replied 💬") and a ✉️ item in your inbox: "The Bad Golf team replied to your message." Tap it to read your message and every reply in full; **✉️ Write back** opens Contact us with the topic already filled in. Replies stay in the inbox for 60 days.

---

## Profile Tab

**More → Profile.** Everything about *you* — as opposed to a round — moved off the Home screen into a tab of its own, with its own identity header: your photo, your name, and **Edit profile**.

**What lives here:**

- **Appearance** — see below
- **Account** — your email, sign-in method, and the **Edit profile / Sign out / Delete account** actions
- **🔔 Push notifications** — see below
- **Additional settings** — auto-advance, Track shot, distance arcs, **Green view / Slope colours / Today's pin**, **Yards or meters** for the GPS readouts, badge pop-ups. **Your settings follow your account** — sign in on another phone, or sign out and back in, and they're still what you chose.
- **🏌️ My clubs** and **📋 My shots**
- **🏠 Home course**

**Avatars — nearly 100 to choose from** *(updated)*. Edit profile → **Choose an avatar** opens a picker of illustrated golfers in the Bad Golf look: guys and women of every age and build, firefighters, police and paramedics, team fans, a tour pro, crew specials, animals (rooster, eagle, bulldog, donkey, unicorn, dogs and more), and golf moments — the chip-in, the missed putt, the bunker blast that stays in, into the pond, a money stack, a king and a queen. The same picker works for a player on a round. A new photo or avatar shows up on round tiles straight away.

### 🌗 Appearance — System / Light / Dark

A plain card at the **top of the Profile tab** with three buttons: **System · Light · Dark**. The one you're on is highlighted.

- **The default is System**, which follows your phone's own light/dark switch — including flipping itself over at sunset if your phone is set to do that.
- **The choice is per-device**, saved on that phone rather than on your account. Setting your iPhone to Dark doesn't darken the web app, and vice versa.
- It works from a cold open — you don't have to visit any other tab first.

*Dark mode reaches everywhere it should now: the stats KPI tiles (Rounds, Avg score, Best, Putts/Rd, GIR %, Fairway %), the Lifetime games bar, the leaderboard's #1 row, the "Update required" screen, the splash wordmark, the GPS caddie pill's club name (now yellow in both themes), the "How it works" and "View real scorecard" buttons, and the three admin panels for GPS import, course removal and rating import. The live and final status pills are the known holdout — their text is still low-contrast in dark mode.*

**My Clubs gained two things:** **▲▼ reorder** arrows, and an **in-the-bag checkbox** per club — so a recommendation only ever draws from clubs you're actually carrying today.

**The day-one handicap card is a real card now.** A brand-new account with no rounds used to collapse it to a line of help text with no way forward; it shows the full layout with an explicit **Edit profile** button.

*The Edit profile and Settings buttons were removed from the Home handicap card — both are one tap away here instead.*

### 🎨 Color-blind friendly

**Profile → Additional settings → Color-blind friendly.** Greens' slope reads orange (uphill), blue (downhill) and gray (level), and every money and score tile uses **blue** for up / under par / owed back and **orange** for down / over / owes — never red against green.

### 🌐 Language

**Profile → 🌐 Language** switches the whole app between **English, Español, 한국어 (Korean), 日本語 (Japanese) and 中文 (Chinese)**, or **Automatic (phone)** to follow your phone's language.

- **The switch is instant** — no restart. Pick Español and every screen changes right there, on iPhone, Android and the web.
- New players are asked which language they want the first time they open the app.
- **Game names stay in English** (Skins, Nassau, Wolf, Low Net…) so everyone in a group calls them the same thing. Names you type — players, courses, events — are never translated.

### 🔔 Push Notifications

**📅 Event pushes** (new) switches off every tournament reminder — tee time tomorrow, sign-ups closing, join requests and approvals. It also covers **cancellations** *(new)*: when a tourney, a day of golf or a trip is canceled, every player with the app is told, with the reason, and told again if it's back on. **League notifications** have their own switch *(new)*. **🌐 Show me on public event pages** (Profile) keeps your name and scores off any tournament's shareable event page.

One card covers everything Bad Golf pushes, split into what goes out and what comes in. Turn any of them on or off at any time. *(On iPhone you also need to allow notifications for Bad Golf in your phone's Settings — see below. In-app alerts always show while the app is open.)*

**Turning notifications on (phone app).** The app no longer asks for permission the moment it opens. After you sign in — and never while you're scoring a live round — a card appears:

- **🔔 "Turn on notifications"** — *"You'll hear when you're invited to a round or a tee time, when your group starts, and when a course you asked for is ready."* Tap **"Turn on notifications"** to bring up your phone's permission prompt, or **"Not now"**.
- **🔕 "Notifications are off"** — if you said no before. On iPhone, **"Open settings"** takes you there (turn on **Notifications → Allow Notifications**). On Android the card shows the path: **Settings › Apps › Bad Golf › Notifications**.
- The card comes back **once every 30 days** until notifications are on, and never shows once they are.

**What I send**

| Toggle | What it does |
|--------|--------------|
| **📣 Alert friends when I start a round** | Posts a heads-up to your friends: you're playing a course, with the city and state |
| **🏁 Alert friends when I finish a round** | Posts your finished round to your friends, with the course and your score |
| **🏆 Show my highlights to friends** | On by default; off keeps your rounds out of the Friends highlights feed |

**What I get told about**

| Toggle | What it does |
|--------|--------------|
| **⛳ A friend starts a round** | You're told when a friend tees off |
| **🏁 A friend completes a round** | You're told when a friend finishes |
| **🏅 I earn a badge** | On by default; off = no mid-round badge pop-up and no toast (the badge is still awarded) |
| **👀 Course preview before my tee time** | About 1–2 hours before a tee time you're on, a reminder you can tap to preview the course *(new)* |
| **🗺️ Course re-map requests** | Admins only |

> **The finish toggle only silences the broadcast to your friends.** The **final-summary card** that goes to the players who were actually in the round with you is a different notification and is not affected — that one is the result everybody in the group needs. Turning the finish alert off changes nothing about your round, your stats or your handicap.

**Tournament notifications** live in their own card beside this one, with the same shape.

---

## Stats Tab

The Stats tab (More → Stats) is your personal dashboard — handicap, round history, club setup, tracking history, and account management.

### 🎉 Your Year in Review

From **December 1 to January 31**, a **"Your 2026 in review"** tile shows on **Home** and **Stats** for anyone who played a round that year. Tap **See your year** for a slide show of your golf year.

- **Your golf** — rounds, holes and strokes, your busiest month and day, courses played and your most-played ones, how your handicap moved, scoring average, birdies or better, your best and worst rounds, and your best and toughest holes
- **Your games** — units for the year, month by month, by course and by game, your biggest rounds, and who you did best and worst against. These slides only show if you played games for units
- Slides move by themselves; tap to go forward or back, or pause. **Share** makes a picture of the slide
- In December it's the year so far; in January it's the year that just ended. Simulator rounds aren't counted

### Bad Golf badges — Moved Off Stats

The Badges card is no longer on the Stats tab; your badges live on **Home** and the **Badges** tab (redesigned, with the real medallion icons). See [Bad Golf badges](#bad-golf-badges).

### The Stats Look *(updated)*

- **One bright palette** across the tab
- **Score differential chart** redrawn — modern, colourful, easier to read
- **Handicap rounds** and the "rounds counted" lists behind **Avg score, Putts, GIR, Fairway and Sand** are **round tiles** — tap one for its scorecard and games
- **Handicap tools** (Share, Recalculate, Copy to GHIN) are tile rows

### Compare to a Friend — Picker

The **"Compare to a friend"** dropdown on Stats (and its twin on Friends) is a picker showing each friend's **profile circle and full name**, with a "— none —" row at the top; both tabs stay in sync. The GHIN button reads **"📊 Copy to GHIN"**.

### Handicap Index (WHS)

**Display:**
- Large **handicap number** (to one decimal)
- **Status label:** "Established" (5+ rounds), "Provisional · best round avg" (under 5), or a **TEMP** badge
- **"📤 Share handicap"** — export your index + recent rounds (a placeholder number is marked "(TEMP)")
- **"♻️ Recalculate handicap"** — re-rates your saved history with the current math

**How it's calculated — matched to GHIN/WHS:**
- **Differential** = (Score − Course Rating) × (113 ÷ Slope) — using the **women's** rating/slope for players whose profile gender is Female (when the tee has them)
- The **number of differentials that count** follows the official USGA bands. **The "counting rounds" labels on screen now match the engine** — the ✓ marks on the trend chart and the *"Lowest X of Y rounds count"* subtitle were still printing the old pre-v924 table, so at **11 rounds and again at 13–19 rounds** they contradicted the index the app was actually showing (15 rounds read "Lowest 6 of 15" while the engine used the lowest 5). All three surfaces agree now
- Hole scores are capped at **net double bogey** before the differential is calculated — par + 2 + your strokes on that hole (par + 5 if you have no course handicap yet). **Your real gross score is untouched everywhere else.**
- **9-hole rounds are not simply doubled** — they use the WHS 2024 expected-differential formula
- **Partial rounds count** *(new)*. A round of **10–17 holes** counts the WHS 2024 way, the same as GHIN and TheGrint: a differential for the holes you played plus your **expected score** for the rest (half your index + 1.5 strokes per nine, worked out hole by hole). Fewer than 10 holes on an 18 still doesn't count; a 9-hole round uses the 9-hole rule above. *Example: Steve played 14 holes in 65 at the Gold tees (74.9 / 132) — his differential is 6.2.*
- **No weather adjustment** *(changed)*. Each round has one differential, worked out the same way as GHIN. The old live-weather estimate and its switch are gone, and rounds saved with it now show the plain number. Your index never used it, so it doesn't change
- Rounds without a complete round or a rating/slope are skipped
- **Rounds from a tournament that has since been deleted no longer count** — see below
- Fewer than 5 rounds = **provisional**

> **Support script for a wrong-looking index:** update the app, then **Stats → ♻️ Recalculate handicap.** *(For old rounds the recalculation approximates using the player's current roster handicap and default stroke index, since those weren't archived at the time.)*
>
> **Not implemented:** soft/hard caps against the 365-day Low Handicap Index (Rule 5.8), exceptional score reduction (Rule 5.9), and official PCC. Bad Golf matches GHIN's everyday math, not the full rulebook.

**One handicap everywhere.** Each qualifying account **publishes** its index (plus round count, holes basis and timestamp), and every other device reads that number — so the same golfer can't show 3.1 on one login and 2.6 on another. Guests, and anyone who has never published, fall back to the locally calculated index. *To correct someone's index everywhere, correct it on the account that owns the name.*

**Automatic recalculation:** your handicap recalculates every time you finish a round or add a past round. The differential for each saved round is re-derived from that course's current tee rating/slope, so correcting a course's rating updates your index next time a round is saved.

### 📈 Handicap History

A chart on Stats showing how your index has moved **round by round** — every round counts, **nine-hole rounds included**, all from Bad Golf's own handicap math (no GHIN needed).

- **Range chips:** **20 rounds**, **1 year** or **All time**.
- The line is labelled with your **First index**, **Lowest** and **Current**, so you can see at a glance where you started and your best.
- It redraws whenever your index changes — finish a round or enter a past one and the new point is there.

### Missing Rounds Fix Themselves — and "🔄 Resync my stats"

**The symptom this cures:** a round shows up in your **Rounds** list but is missing from your handicap box, your **Lifetime Games** and your game history — because stats are only written by the phone that taps **Finish round**. If somebody else kept the card and closed it out, your phone could sit for hours with the round missing from every tile.

**Now it heals itself.** A finished round in your Rounds list that's missing from your stats is pulled in automatically the next time the Rounds tab or the Stats page loads, and the page redraws straight away.

- Deliberately limited to **finished** rounds (live rounds stay out of stats), **rounds you're actually a player in**, and **never a round you deleted** — local deletes and shared tombstones are both honoured
- Up to 10 recovered per pass

**Rounds someone else put you on show up by themselves.** Once per session after you sign in, finished rounds where your account is on the card are added to your **Rounds** list and **Stats** — even if you never opened them. Same limits: finished rounds only, up to 10 per pass, never a round you hid or deleted.

**Partial rounds that carried real units now count toward Lifetime Games.** A round used to need to be complete or carry a gross score, so walking in after 14 holes down 42.50 units silently vanished from game history. Genuine ghost rows (0 units, no gross, no holes) are still excluded.

**Manual escape hatch:** **Stats → tools → "🔄 Resync my stats"**, beside Recompute fairways. It rebuilds your stats from every finished round in your Rounds list and reports what it found — e.g. *"Recovered 2 missing rounds ✓ (37 refreshed)"*. It's safe to press twice.

### Differentials & Round History

**"Differentials" section** lists recent rounds with **date**, **course**, **gross score**, **differential**, and **tee played**. Tap any round to view the full scorecard. Tournament rounds carry a **🏆 trophy**.

**"Enter a past round"** — log a round from before you used Bad Golf: date, course, gross score, tee, holes played. It counts toward your handicap if it has a complete round + full rating/slope data.

- The date defaults correctly (it used to pre-fill *tomorrow* when you logged a round in the evening)
- Double-tapping **Save** can't create two handicap rounds
- **Cancel doesn't silently wipe an 18-hole entry** you just typed

**"🗑️ Remove this round from my stats"** on a round card works on iPhone (it used to silently do nothing).

### ⛳ Enter a past round — Entering Rounds You Already Played

**Two ways in:** the **⛳ Enter a past round** button on Stats, and the same button on the **Rounds** tab, under Scheduled rounds. From the Rounds tab it always enters the round for **you**.

The Stats tab's old single-round **"Add a past round"** button is now **"Enter a past round"**, and it opens a bulk entry tool. The point is a golfer arriving from another app: post several rounds at once and get a real Handicap Index straight away instead of waiting out the 54-hole minimum.

**Two modes:**

- **One course** — pick a course once and every row inherits its tee, rating and slope
- **Many courses** — a course picker on each row, with "tap to reuse" chips for ones you've already picked

**Filling it in:**

- **Single game / Many games** tabs across the top: one round, or a batch of rows. A batch fills in dates a week apart to start with — change any of them. Dates only affect sort order
- Score entry uses **quick-tap chips centred on your average**, plus your device's number keypad
- The link at the bottom — **"Enter one round in full detail"** — opens the old hole-by-hole screen for anyone who wants full stat tracking on a past round

**What you get:**

- Rounds entered this way carry an **⤵ IMPORTED** tag on the Rounds list, so you can tell them apart later
- They are **deliberately excluded from tracked-stat averages** (Putts/Rd, GIR%, and so on) because no hole-by-hole detail was entered. **Only your Handicap Index uses them**
- The **"Recent"** course list shows courses *you* recently played. It used to show courses recently *edited* — which meant an admin fixing ratings put strange courses at the top of your list

### Two Statistics That Were Quietly Wrong

Worth knowing, because a tile you used to see may now read **N/A** — that's the fix, not a regression.

- **Putts/Round and GIR% were being extrapolated from partial data.** A round where a single hole of putts was tracked was stretched across all 18, producing impossible numbers like *18.0 Putts/Rd* or *5% GIR*. Both stats now require the full round to have been tracked, and show **N/A** otherwise
- **Some rounds recorded "0 greens hit in 18 fully tracked holes"** — often physically impossible, and it was dragging real GIR averages down. A manually tracked round where the green chip was never tapped now reads as untracked rather than as a hard zero


> **A round marked unranked stays out of your handicap index — but it still counts in your stat tiles.** Rounds, Avg score, GIR % and Fairway % all include it. If your average score looks worse than your index suggests it should, an unranked round is the usual reason. This is a known gap, not a setting you can change.

### Scoring Trend Chart — Removed

**The Scoring Trend chart is gone.** Everything it showed — the last-20-rounds trend, the best-8 differentials, and whether you're improving or declining — is already on the same tab, in the Handicap card, the arrow on the KPI header, and the Rounds tab.

### Detailed Statistics

**Stat tiles (tap any to drill down):** GIR %, Fairways %, Putts / round, Penalties, Sand saves, Avg score, Rounds played. A player with no data yet sees **N/A** rather than a missing box.

*The Hole-by-Hole breakdown used to print nonsense like "(+-0.4 over par on average)" for a player who was under par on a hole. Fixed.*

**Filters:** player select (view another player in the roster), date range.

*Basic tiles are free; the deeper drill-downs carry a PRO badge.*

### Lifetime Games — and Why It Can Disagree With Final Standings

**A round only counts toward Lifetime Games if it was scored to completion or carried real units.** Final standings settles whatever units exist right now. Play nine holes for 20 units and never finish the card and final standings shows 20 units while Lifetime Games shows 0 units — unless units actually changed hands, which now does count.

Two more things worth knowing:
- **Tournament prize pool unit totals count.** Event prize pools (Skins, Nassau, Long Putt, CTP, GIR pool, Fewest Putts, Stroke prize pool) were never included in lifetime units — only your group's own side games were. Every event prize pool in the app's history was missing before this, so older lifetime totals were understated
- **Multi-day event units are counted once.** A two-day event used to record your unit totals on both days and show double; the full event net now lands on one round and the others read 0 units, and older entries repair themselves
- A round deleted on one phone drops out of that phone's Lifetime Games immediately, while a second phone keeps counting it until the deletion syncs
- **"Pending" in Game history** *(new)*: if your group finishes an **event** round while other groups are still out, the event's prize pools can't settle yet. Your line shows **Pending** (and is left out of the Lifetime total) until the last group is in; it then fills in by itself. The server enforces the same rule, so no phone can freeze an early figure.

### Rounds From a Deleted Tournament

When a commissioner deletes a tournament, the rounds played in it used to keep the 🏆 trophy forever, pointing at a screen that could never load — and they kept counting in everybody's numbers.

**What happens now:**
- **No round is ever deleted.** Every score, every card and every unit stays exactly where it is
- The trophy stops being drawn, and the summary's **Tournament results** button hides
- Those rounds drop off the **Rounds** tab, **Home → your rounds**, and friends' stats round lists
- **They stop counting in the numbers** — handicap index, Lifetime Games, average score, best round, round count, hole-by-hole, the differential chart, the you-vs-friend comparison and crew board totals. *(A measured example: 20 rounds became 10 counted, index moved 10.9 → 10.3, lifetime units 200 units → 100 units — with all 20 rounds still stored.)*
- **The deletion syncs to the other players' phones** now — on launch, and at most every 10 minutes while the app is open. Before, only the phone that pressed Delete knew
- The old ambiguous **"Tournament not found"** message is now two distinct ones: **"That tournament was deleted"** vs **"Couldn't reach the tournament — try again."**

> **One known limitation.** Deleting a tournament reliably removes its rounds from **your** view and from every other player's view — every device drops its copy. But a round **owned by another player** still has its row on the server behind that. It's hidden everywhere and it counts for nothing; it just isn't erased. *(Deleting a **league** is different — it genuinely voids the rounds it launched. See the Leagues section.)*

### Round Settings Card

**"⚙️ Settings"** (collapsible):

**Round pop-ups** — 🐦 birdies & eagles · 🍺 sips · 💥 blowups, on **this phone**.

**Auto-advance after the last score** — **GPS** · **Scorecard** · **Off** (see *Auto-Advance After the Last Score* under Scoring).

**Stats visibility** — **Everyone** · **Friends only** · **Just me**. *(When two accounts share a name the app keeps the more restrictive setting of the two. A change that doesn't reach the server now says so — this is a privacy setting and it used to confirm silently either way.)*

**📏 Est. drive distance** — shows the **Est. Drive** bubble on the GPS map after your tee shot on par 4s and 5s. On by default.

**⛳ Track shot button** — shows the **Track shot** button on the GPS map. On by default; switch it off if you never track shots and want a cleaner map.

**📐 Distance units** — **Yards** or **Meters** for what the GPS map shows: Front/Mid/Back, plays-like, arcs and tracked shots. Your bag and saved shots stay in yards.

**🎯 Distance arcs & miss zone** — **off** by default. Turn it on to get the **ARCS** button on the GPS map (yardage arcs, club arcs, To green preview and the miss zone — see the GPS section). Underneath, pick the miss zone width you start with: **±10y · ±15y · ±20y · ±30y**. It's a setting on **this phone**.

**Alert friends** — notify friends when you start a round.

**⌚ Plays-as distance on Apple Watch** — wind/slope-adjusted yardage on the wrist, or plain GPS yardage when off.

**🔔 Push notifications card** — round start, round added, friend requests, and tournament group launches.

### Cloud Backup

If a restore can't reach the cloud, the app says so. It used to report **"No cloud backup found for your account."** on a *failed read*, which invited people to re-enter rounds that were sitting safely in the cloud the whole time.

### My Clubs *(PRO)*

Define your real bag's distance ranges so GPS recommends from **your** clubs instead of amateur averages: one input per club with a **distance range in yards**, custom labels (e.g. "PW 45°"), blanks to skip clubs you don't carry, drag-to-reorder by the ⋮ handle, and a **"Reset to standard bag"** button.

### My Shots *(PRO)*

**"📋 My shots"** logs drive estimates and tracked shots with date, hole, course, distance, wind, temp and club. Searchable and filterable; tap **×** to delete a shot.

---

## Rounds Tab

The Rounds tab holds open rounds, scheduled rounds, your saved round history and round templates. *(This is the tab formerly called Events. Tournaments live on **Tourney**.)*

**Your rounds are yours.** Every account used to read and write one shared list, so everyone saw everyone else's rounds. Rounds are stored **per account**.

### The Three Sections

The tab is laid out top to bottom as:

1. **Scheduled rounds** card — tee times and scheduled rounds you're in (unchanged), then the **⛳ Enter a past round** button — the same one Stats has, here so it's easy to find
2. **Saved rounds** heading + card — a **"Search course or player…"** box, then **Live & unfinished** (only when there is one) and **Completed Rounds**
3. **Completed tournament rounds** heading + card — every cart round you played inside a tournament
4. **Completed league rounds** heading + card — every week you played in a league

Each card shows five rows and has its own **"Show all N rounds / Show fewer"**; the one search box filters all three. The tournament and league sections hide themselves when empty.

Every round is a **tile**: **date · course · players · final score · status**, and the **home / away** badge. The tab uses the same **All / Live / Upcoming / Complete** chips and **"Your rounds"** header as Home. **View** on a completed round opens the **💵 Games sheet**. The list paints from cache immediately and quietly refreshes a moment later.

**Tournament and league cards** on this tab carry an icon strip — **Details · Board · Chat · ✏️ Edit · 🗑️ Delete**. On a league, Edit is for everyone (players get read-only settings) and Delete is creator-only; on a tournament, Edit and Delete show only for a commissioner. The lists show the latest five with **"▾ Show N more" / "▴ Show only the latest 5"**. A finished league card reads **complete** and opens to just **League standings**.

**A live round's card** has the red border all the way round. A scheduled round's card has a **trash** button for whoever created it (or an admin).

### View Round

Tap any past round card to open the **💵 Games sheet** — final scores, units settled, the full scorecard with gross and net, the whole-event block on a tournament round, and **🔓 Reopen round**.

### Tap Any Past Round *(new)*

Tap a past round anywhere — Game history, your Stats lists, Best Round, a badge, a played tee time, a friend's rounds or a Friends highlight — and its full summary opens: games, scorecard and stats. A round still being played opens live.

**A round you were not in is view only.** Texting final standings, reopening and deleting are for the players in that round.

**Friends can open your finished rounds.** From your card, a friend can open any of your finished rounds — scorecard and games, view only.

### Deleting a Round — Who It Affects

Delete lives on the round's Games sheet.

- **Any player: "Remove from my list."** The round leaves your own Rounds and Stats and comes out of your handicap history (your handicap recalculates). Other players keep it. *A personal removal can never become a global delete.*
- **The host or an admin: "Delete for all."** The round is **removed completely, for everyone** — the round itself, its units, every player's score history and stats backup, the shared Rounds and crew feeds, its invites, and **any badges it earned**. It happens in one server-side step, so it no longer depends on your phone finishing a chain of writes, and it reaches rounds other players own. Everyone else's phone closes the round in real time with *"This round was deleted by the host."*
- **Deleted rounds stay deleted.** Deletions are recorded permanently and merged rather than overwritten, so a friend's stale copy can't revive one — and a deleted round drops off **Live now** immediately.
- **Deleting a tournament or a league does the same for every round it launched** — see [Tourney](#deleting-a-tournament) and [Leagues](#running-a-league-commissioner).

**A stranger's round in your list?** If someone in the library shares your name, their round can land in your list. Remove it with **"Just my list"** — **never "Delete for all."**

### Manual / Past Round Entries

**"Enter a past round"**: date picker → course search → gross score → tee → holes played (9 or 18) → **Save**.

**Hole-by-hole goes fast.** In the 18-box grid the number pad opens, and after you type a score the cursor jumps to the next hole by itself (a "1" waits a moment in case a 10–19 is coming; Enter or the keyboard's Next also moves on; Backspace on an empty box goes back one). Type eighteen numbers and you're done — no tapping between boxes.

### Scheduled rounds

- The list is **personalized to you** — only scheduled rounds you're actually in, plus templates you created
- **Tapping a scheduled round opens the same details card from Home and from Rounds** (see [Round and Tournament Details Cards](#round-and-tournament-details-cards-new)), and nothing starts until you tap Start.
- **Tee times save fast** and show on the Rounds list as soon as you save them A tee time opens its details on **Times**; a tournament opens the event (the event hub for the commissioner). Tap a template to load the whole setup into Play
- **"Start round now"** on a scheduled round with a saved setup goes **straight into the round** on the Score tab — no setup screen. The Times card's **"▶ Start round"** does the same. A round with only the basics filled in still opens the setup form
- Phantom **"SCHEDULED"** rows left behind by a duplicate launch clear themselves on the next load

### Invites

- Every invite type — round, tournament, open round — **expires after 14 days**
- Finishing a round, deleting it for everyone, an admin ending it, or deleting a tournament all **retire that round's invites for everyone at once**. No more Join buttons that lead nowhere
- **"Grab a spot"** can't be double-tapped into two seats
- **An invite you accept now tells you if it didn't go through** — accepting used to report success either way

---

## Trips Tab (Trip Expenses)

**More → Trips**. A trip is a group outing — a golf weekend, a buddies trip, a tourney away from home — with its money in one place. A trip can be **tied to a tourney** (its players and dates fill in) or stand on its own.

### Your Trips

- **"+ New trip"** on top, then **Upcoming** and **Past trips** as tiles: date, name, **Tourney** pill, dates · place · players, and your money line — **"You owe $310 · due Mar 1"**, **"Paid in full"** or **"Owed back $X"**
- Only tourneys that have trip money set up show here; weekly one-day tourneys stay off
- **Home shows every trip you're going on** that is under way or coming up, as a card: the trip's logo, dates and place, a **countdown** (*Fun begins in 164 days*), who's going, your money line with **Pay now**, and a small **Video** button when the trip has one. Tap the card to open the trip. A finished trip leaves Home 30 days after it ends. A trip you only run, and aren't going on, stays under **Trips**. There are no alerts or pushes about money owed

### Trip Logo, Countdown and Video *(new)*

- **Logo** — every trip starts with a round badge made from its name, place and year. The commissioner or a co-admin opens the trip and taps **Make a logo** (later **Edit logo**) to change the words, picture and colors, use their own photo, or pick a **ready-made** one (Scottsdale, Myrtle Beach, Pinehurst, Las Vegas, Palm Springs, Orlando, Monterey, Bandon, Hilton Head, St. Andrews). The logo maker has **20 picture backgrounds** *(new)*. It shows on Home, in Trips, on all three trip tabs and on the itinerary picture
- **Countdown** — the days until the trip starts. While it's on, it shows which day you're on
- **Trip video** — the commissioner or a co-admin taps **+ Add a trip video** and picks a file (up to 100 MB) or pastes a link. Only the people on the trip can watch a video you upload. Everyone gets **Watch the trip video** in the trip and a small **Video** button on Home

### Trip Photos and Videos *(new)*

**Trip photos** sits beside **Itinerary** on every trip page. Everyone on the trip can add pictures and clips up to a minute long, and only people on the trip can open the album. It's sorted by day, with **All / Photos / Videos** and **Select** for picking several. Open one to swipe, zoom, **Share** or **Delete** (yours, or any if you're the commissioner). A tourney that belongs to a trip shares the same album. Limits: 500 photos and 60 clips a trip.

### New Trip

- **Trip name** (starts empty), **Tourney** (pick one you run or help run, or **No tourney**), **Starts / Ends**, **Place**
- **Who's going** — **"+ Add players"** opens the same Add players picker as a tourney: search, **Friends / All users**, tick each player, **+ Guest** for someone without an account, **Done**. In a tourney trip the tourney's players are already on it; anyone added by hand is **Trip only** (shares the costs, not on the Board)
- **Co-admins** (trip without a tourney) — tick anyone who should be able to run the money with you; nobody is ticked to start. A tourney trip is run by the tourney's commissioner and admins
- **Cost per player** — what the trip should cost each player. Until the first expense is entered, this is everyone's share (marked *estimate*); after that, the real expenses decide
- **Trip cost** — add expenses right in the form: **+ Add expense** opens a sheet with the amount, what it's for and the **category icons** (tap Housing and the name fills in as *Housing*; type your own to keep it). Each one lists under the box with a **Trip total** and the **cost per player** it works out to, split equally among everyone going
- The commissioner is assumed to have paid everything, so there is no "Who gets paid" question
- **Create tourney** (bottom of the New trip form) — saves the trip and opens tourney setup with the trip's name, first date and number of days filled in. When the tourney is created, everyone on the trip is added to it and the two are linked. Back out of setup and the trip stays as it is
- **Deposit per player** and its due date, then **Balance due** date — the form shows the **Balance** live (cost per player minus the deposit) and stops you if the deposit is more than the cost
- **How players pay you** — your Venmo, Cash App and PayPal names (enter them once; **Use for all my trips** is on to start and saves them to your profile). Players get a big **Pay now** button *(new)* for each person they owe, on the trip and on the Home trip tile. One tap opens Venmo, Cash App or PayPal with the amount already filled in. If you added more than one app, he picks once, and Pay now goes straight to that app after that; the others stay under **Other ways to pay**. Bad Golf never handles the money
- Only the commissioner can delete a trip; deleting a tourney deletes its trip. If the trip is off but money has changed hands, use **Cancel trip** instead (see *Canceling a Trip and Money Back*)

### Linking a Trip and a Tourney

Made the trip first? Tie it to the tourney later — whoever runs both the trip and the tourney can link them:

- **Tourney → Expenses tab → Use an existing trip** (next to *Set up trip money*), or the **Trip** row in the tourney's setup list (*"Part of a trip? Link it or make one"*). Your trips list with the ones whose dates match first (**Dates match**)
- **Edit trip** on a trip with no tourney: pick the tourney and **Save**
- Open a tourney whose days fall during one of your trips and the app asks once: **"Part of a trip?"** — **Link them**
- What happens: players in the tourney are matched to the trip (their payments stay with them), everyone else stays on as **Trip only**, and tourney players who weren't on the trip are added. Expenses already entered keep their splits; the tourney's tee times, vans by group and Tourney entry start coming in
- **Unlink from this tourney** (Edit trip on a linked trip) turns it back into a plain trip — everyone stays, the Tourney entry expense comes off

### Expenses

Open a trip to see:

- **Your box** — **You still owe $X** (or **Paid in full** / **Owed back**), **Deposit $X** and **Balance $Y** rows (each shows **Paid ✓** or what's left and when it's due), a progress bar and **"I paid for something for the group"**; then **Your share** by category and **Your payments**. There is no "tell the commissioner" button — he logs the money when it comes in
- **Paid for something for the group?** Everyone pays you back directly for their share of it (your own share is already covered); the rest of the trip is still paid to the commissioner. Right under **I paid for something for the group** is **How people pay you** (your pay app names). Your box shows **Who you pay** (the commissioner and anyone who fronted something, each with **Pay with Venmo / Cash App / PayPal** buttons that open the app with the amount filled in) and an **Owed to you** card: a grid of player tiles, A to Z, one for everyone who owed you — what he still owes with *"$X paid so far"*, or **Paid ✓** with what he paid. Tap a tile for **what he owes you for** (each expense and his part), **what he's paid you**, a **He paid you** box (type less than the full amount for a part payment: *"Part paid — $X left"*), **Mark paid** and **Text him the breakdown** (with your pay links). **Who's paid** shows each person's *"Pays Zach $100 · Tyler $30"* line and *"Owed to him $X"*, plus a **Pay back directly** list. The texts and the guest page show the same split
- **The hub** — trip total, **$X each** (or **Shares vary**), **Collected vs Still due** bar, **Paid in full / Partly paid / Not paid** counts, the next due date, **+ Add expense**, **Who's paid** and (for the commissioner, when anyone owes) **Text who owes**, a tile per category used, and the **Recent** expenses with **See all**
- Amounts are typed like **65.00**
- **Add expense** — big amount, what for, **16 categories** shown as illustrated icons (the same icons show on the hub tiles, expense rows, the summary bars and Your share) (Housing, Course fee, Tourney fee, Carts, Food, Drinks, Fuel, Car/rental, Air, Parking/tolls, Caddie, Tips, Trophies, Gifts, Range/balls, Misc — the commissioner can rename them or add his own), which day, then **Paid by you · Change** (whoever adds it paid — tap **Change** to pick someone else), and **Who's in**: everyone's bubble, A to Z, all on to start — tap a player to take him out, or use **Clear all / Select all**. Tapping **Split evenly** when it's on clears everyone too, so you can pick just a few. The split is **Split evenly**, **Custom amounts** or **By nights stayed** (once the trip has stays), with a live **"$X each"**. Add a **receipt photo**, mark it **Estimate**, or **Players pay this on their own** (tracked, not owed to anyone — when it's on, Paid by goes away). Who has paid *back* is tracked on **Who's paid**, not here
- **Delete expense** — added one by mistake? Open it and tap **Delete expense** (red, at the bottom). In the New trip / Edit trip form, each saved expense in **Trip cost** has an **✕**. A stay's cost can't be deleted on its own: tapping it opens the stay
- Anyone on the trip can add expenses; whoever added one and the commissioner can edit or delete it
- **Tourney entry** — on a tourney's trip, the tourney's **Tournament entry** shows up by itself as a *Tourney entry* expense (entry × the tourney's players, split among the players — trip-only extras don't pay it), tagged **From the tourney**. Change the entry on the tourney and the expense follows; turn the entry off and it goes away. It is added on top of the cost-per-player estimate
- **Trip total counts everything** *(new)* — when some costs are paid by each player himself, two lines under the total split it into **Split with the group** and **Paid on your own**. Only the group's part shows as collected or due
- Money is whole cents; a leftover penny lands on the commissioner, never lost. Real dollars here are kept completely separate from units

### Player view and Commissioner view

- The commissioner and co-admins get a **Player view | Commissioner view** switch at the top of every trip page (above Expenses · Trip plan · Summary). **Player view** shows the trip exactly as your players see it — your admin buttons step aside; **Commissioner view** brings them back. The app remembers your last choice. Players never see the switch
- Trip pages fill the whole phone screen and hold still while you scroll; the **✕** goes back to wherever **Back** goes

### Who's Paid

- Everyone on the trip sees it. Filter **All / Owes me / Owes Max / Paid** — one chip for each person who is owed money (the commissioner and anyone who fronted something), so each sees exactly who owes *him*. Tap a name's chip and a box shows **his total and how many players owe him**. **You can mark only the players who owe you**; the commissioner and co-admins can log any payment. One tile per person: status chip, what he owes or has paid, a bar, **Deposit paid · Balance $X left**, the last payment (or **Fronted $X**), and **Reminded 2× · last Dec 18** once he's been texted
- A guest's **Log a payment** screen shows his **Guest link** (and when he last opened it) with **Turn off** — the old link stops working and the next text carries a new one
- **Tap any player in Who's going** *(new)* to see every cost he has a part of, his payments and what he still owes. The commissioner and co-admins can log a payment from there
- **Co-admins can log payments too** *(new)*, including money paid to the commissioner. If the amount is less than he owes, the button says **Mark as partly paid**
- **Log who paid who** *(new)* — for the commissioner and co-admins. Pick **who got the money**, tick everyone who paid him, choose **Same amount each** or **All they owe**, and save it in one go. Everything already paid to that person is listed below with an **✕**. **Log a payment** on one player has a **Paid to** box too
- **Pay back whoever paid** trips show a **Settle up** list — the fewest payments that square everybody
- The commissioner taps a tile to **Log a payment** (Full / $100 / Other, Cash · Check · Pay app · Other, date, note — the button reads **"Save · Name is paid in full"** when it covers the rest), confirm or reject **waiting** payments, log a **refund**, or tap **He's out** when a player drops
- **Someone drops out** — Who's paid → tap the player → **He's out**, or **Replace** beside his name in **Edit trip**, or the **×** on the tourney's player list. Three choices:
  - **Replace him** — pick a friend, any user or a guest. The new player takes over the spot: team, groups and matches, room, rides and his share of the costs. If the first player already paid, choose what he gets back (**All of it / Part / Nothing**); whatever he doesn't get back stays paid on the spot. Anything he paid for the group is still owed to him
  - **Hold his spot** — nobody lined up yet. The spot shows as **Open 1** and keeps its share, so nobody else's cost changes. Later tap **Fill this spot** (or **Fill** in Edit trip)
  - **Don't replace** — pick **Refund all / Part / No refund**; his share moves to everyone else as an **Adjustment** expense, so the change is on the record. A linked tourney asks if he comes out of that too
  - If the tourney already started, rounds he played stay his and the new player takes the days that haven't started
- **Short a player at the start?** Add a guest named **Open 1** so costs split the right way from day one, then fill the spot when you find him
- **Someone joins late** — after costs were split, the Expenses tab says so: **Add to N costs** splits them again with him in, or **Leave it**

### Text Who Owes *(updated)*

- **Deadbeats Text** — on Who's paid (tap **Not paid**), one tap makes a single message for the group with everyone who owes and how much. On a phone it opens the share menu so you can send it to your group chat; on a computer it is copied
- **Text who owes** on the Expenses tab goes one by one: his picture, the amount, and when you last texted him. **Text** beside a name opens your phone's Messages with his amount, what's due and links to pay already written. Edit it before you send
- If you saved a player's number it's filled in; otherwise pick him in Messages
- Players with the app are pointed to **Trips**; a **guest** gets his own private link
- An open spot is never on the list
- No automatic reminders — only the texts you send

### Guest Page

- A guest's text carries a link to a page on officialbadgolf.com that opens **without an account**: You still owe, Deposit / Balance with due dates, a bar, who to pay, **Your share** by category and **Your payments**. Nobody else's numbers are on it. A **Pay now** section has **Pay with** buttons with his amount filled in
- **Get the free app**, then **Sign in to keep this trip** — his spot and every payment on it move to his new account
- The commissioner can turn a guest's link off at any time

### Trip Plan

A trip opens on three tabs — **Expenses · Trip plan · Summary**. Once a trip is over it opens on its Summary and moves under **Past trips**. A tourney's Expenses tab has a **Trip plan** button (its **Trip** button opens the plan too).

- **Your stay tonight** — at the top of the plan: where you sleep tonight, your room and **your own door and gate code** (each player sees only the codes for places he is staying)
- **Where we're staying** — a tile per stay with the app's illustrated icons: name, dates and nights, **N stayed · $X each** (or *Hotel*), **View listing** (opens the Airbnb / VRBO / hotel page), **Directions** (opens Maps), codes, and **room tiles** with who is in each room as player bubbles
- **Day cards** — Before the trip, Day 1, Day 2 … with everything in time order, each line with its icon: the tourney's **tee times pull in by themselves** (course, number of groups, first tee, **your group's time and players**, *All tee times*), **Check in / Check out**, vans, and anything added — Travel, Tee time, Lodging, Food or Other, with a time, notes and a link
- The commissioner and trip admins **+ Add to the plan**. Players can add **their own flight**, and what a player enters for his own flight wins over what the commissioner typed
- Tee times show the course's **confirmation number** when the commissioner entered one
- **Cancel this day's golf** (commissioner) calls off a rained-out day — see below
- **Vehicles** — set the trip's vehicles once: **How many vehicles?**, then each one's name, **Van (8) / Car (4) / Bus (12)**, seats and its **driver** (tap the driver bubble, **Change** or **Pick a driver**). Each vehicle has an **✕** to remove it (its saved rides go with it; the last vehicle can't be removed). The screen keeps its place as you tap
- **Rides** — a board per day: **Auto-fill by tee time** (groups stay together when they fit), a seats-used pill on every vehicle, the time it **leaves for the course** (first tee − 1 h to start) and one **Ride back** time. Tap a vehicle to edit it: pick the vehicle from the **dropdown of the trip's vehicles**, one highlighted **driver** with a **Change driver** button, **Groups in this van** shows only the groups riding in it (**+ Add a group** for more — picking a group fills in exactly those riders), and **Deselect all** clears the riders
- **Changing a driver** — admins tap a van's driver line (**Change**) and pick anyone on the trip, or **No driver**. It changes that van's driver for the whole trip; if the new driver was riding, he leaves the rider lists and the old driver takes his seat. A driver is never counted as a rider too
- **Rides for every outing** — tabs for **Golf / Breakfast / Dinner / Night out / Airport / Other**. Breakfast, Dinner and Other have a **Where** box (venue) and start from that day's golf riders; Night out starts empty; Airport builds **Pickups** (landings within an hour share a pickup 20 minutes after the last one lands) and **Drop-offs** (2 hours before the first flight) from the flights. A ride back defaults to 6 hours after it leaves until you change it
- **Flights** *(new)* — every player on one list with his **arriving** and **leaving** flight. Open it from **Flights** on the Trip plan, or **Add flights** when you set up or edit the trip. Tap a player and fill in **airline, flight number, day and time** both ways, then **Save flights**. The commissioner can fill in anybody's; a player fills in his own. Players who type the same flight share it, so they get one airport pickup. **Several players on one flight** adds a whole carload at once. The plan reads *"Arriving · American 1234 · Lands 3:10 PM"* with a **Track flight** button
- **Show rides on the itinerary** *(new)* — turn it off and rides stay under Rides but leave the day list and the itinerary picture. For trips where everyone just hops in whichever car is free
- Player bubbles everywhere on a trip are in **A to Z** order
- The old tourney **Trip** sheet (where you're staying, rooms, itinerary, notes) moves into the plan by itself the first time

### Lodging

Commissioner and trip admins: **+ Add a stay**. A trip can have **any mix of stays** — one house for everyone one night, two condos another, hotel rooms the last night. Each stay is split only among the people staying there that night.

- **What kind of place?** — **House or condo**, **Hotel rooms** or **Book your own**
- **Every stay:** name, address, **listing link** (Airbnb, VRBO or hotel page), check in / check out
- **House or condo** — **cost of the stay**, **door code** and **gate code** (only the people staying there see them), room tiles and an optional floor plan. **Everyone stays every night** is on to start; turn it off and each night lists everyone as bubbles — tap anyone who wasn't there that night (he greys out in place). Someone already placed at another stay that night shows as *staying elsewhere*; putting him here moves him (the line under the nights says who moves from where)
- **Anyone pay more or less?** — e.g. the king room costing $200 more. Tap **+ Add someone**: **1 Who?** (tap his bubble), **2 What for?** (*King room*), **3 How much?** — **Pays more** or **Pays less** and the amount — then **Add charge**. He pays that much more (or less) and everyone else who stayed evens it out, so the total stays the same. Each charge shows as a tile with an ✕
- **Hotel rooms** — **How many rooms?** (− / +), a **Standard rate a night** that fills every room (change any one room's rate), and **who is in each room** as bubbles. Each room's rate is split by its own roommates for the nights they're there; the total comes from the rooms. No door or gate code
- **Rooms** — one card per room with its name, how many are in it and an **+ Add** button (opens everyone on the trip; tap to put him in or take him out). **Not in a room yet** lists anyone without a room. **Tap a person** to move him: a sheet slides up with **Move to** every room (and how many are in it), **A new room** or **Take out of the room**. One room per person, so moving him takes him out of the old one
- **Book your own** — just the recommendation: name, address, link, dates and a **Note** (group rate, booking code, who to call). Nothing is added to the trip cost
- The stay's cost becomes a **Housing** expense split by nights stayed (tagged **Lodging**; tapping it opens the stay). The **Lodging** screen shows every stay and a **Housing per player** table (nights and dollars). **Paid by you · Change** under the cost picks who paid for it *(new)*; everyone then owes that person

### Canceling a Trip and Money Back

**Cancel trip** (commissioner, at the bottom of the trip or on **Summary**) is not the same as Delete. The trip stays on everyone's list marked **Canceled**, with every cost and payment on record, so you can track who gets what back.

1. **Cancel trip.** Pick why (**Weather**, **Not enough players** or **Other**). If it has a tourney, choose **Cancel it too** or **Keep the tourney**.
2. **Enter what came back.** **Money back** lists each expense: **All back**, **Some** (type the amount) or **None**. The person who paid for it, or a trip admin, can fill it in.
3. **Pick who covers the rest.** If some didn't come back, split it the same way the expense was split, let the payer cover it, or type **Custom amounts**.
4. **Send it back.** The app works out what each player is owed after what he already paid. Whoever collected the money sees **You send back** with each player's amount and his pay links; tap **Mark sent** as you go. **Text everyone** has the message ready.

Players with the app get a notification that the trip is off *(new)*, and see **Canceled** and **You're owed $X** on the trip and on Home. The app never moves money or sends a text by itself.

**Turn the trip back on** puts every cost back the way it was.

**Just one day rained out?** Trip plan → that day → **Cancel this day's golf**, pick **Weather**, **Course closed** or **Other**, then enter what came back for that day's costs. **Show all expenses** brings in anything filed under another day.

**One refund on a trip that's still on?** Open the expense and tap **Money back**.

*Example: green fees were $1,280 for 8 players ($160 each) and the course gave it all back. Casey paid for it, so his list says to send $160 to each player who had already paid him. Anyone who hadn't paid simply owes $160 less.*

### Trip Summary *(updated)*

- **Total** in its own tile, **Collected / Open** side by side, a bar per category, and a tile per player: his picture, **Paid $200 of $525**, a bar and his status. A player who fronted more than his share shows *"gets back $X"*
- **Tap a player or a category** for the costs behind it. The commissioner can edit a cost, add one for that player or log a payment, then **Back** returns to the summary
- **Itinerary** — a button at the top of every trip page and on the trip's Home card. It makes one picture of the whole trip: the logo, where you're staying with **who is in each room** and the floor plan, each day's tee times, rides and plans, and who's in. It fills the screen; **pinch, double-tap or − / +** to zoom, and turn the phone sideways for the wide version. **Text it or save it** opens the share menu; on a computer, **Save picture** or **Copy picture**. Door and gate codes, flights and money are left off, so it's safe to pass around


---

## Tourney Tab (Events & Tournaments)

**More → 🏆 Tourney.** A tournament is a group event for more than one cart — one field, several groups, one leaderboard — over one or several days. Everything about it lives here: building it, starting each day, the Event leaderboard, awards and standings. Its cart rounds also show under **Completed tournament rounds** on the Rounds tab, and its days appear on the **Times** calendar with your group's tee time.

### Course Logos, Vans by Group & Rooms

- **2v2 Quota** and **2v2 Vegas** match types on a Two-teams day. 2v2 Vegas plays fixed partners for 18; the side ahead on Vegas points wins the match point, a tie is ½ each. A group's own Vegas side game never counts as the cup match
- **Course logo** row under each day's Course in setup: upload one and it shows in your tourney right away. It also goes to Bad Golf for approval; once approved it shows for everyone at that course
- **Vans pick their groups**: on a trip tied to a tourney, the van editor shows that day's groups (tee time + players); tap a group and its players fill the riders. **Driver nickname** (D-Tile, Boo) shows instead of the name. The plan and event page say "Groups 1–3"
- **Room tiles** on a stay: name each room and tap who sleeps there (one room per player), plus an optional **floor-plan picture** (private to the trip)
- Match results read from the winner's side ("Team Rats wins · 8–1 holes")

### Team Cup — Score, Results & Schedule

- **Cup standings are tiles**: with two teams it reads head to head — Team A's logo and name on the left, the score (*19 – 22*) in the middle, Team B on the right; each team's logo, name and big total, with a **Day 1 / Day 2 …** tile under it showing that team's points that day (the day's winner is highlighted). Tap a day for every group's **game tiles**
- **Game tiles** — one per match: both sides' player bubbles, the result (**won 3&2**, **1 up**, **Halved · ½ pt each**, Live *"Team Coach 2 up thru 12"*) and the point. Tap it for the **team scorecard**: the result banner, a nine-hole tile grid with each side's team row, every player's net row and the running **Up** row, and player tiles that open each full card. Works for scramble, four-ball, singles, 2v2 Quota, 2v2 Vegas, 2v2 Team 11's and 2v2 Stableford
- **Match type** for each day of a Two-teams event (Four-ball, Foursomes, Singles, Ryder Cup mix, Scramble, 2v2 Quota, 2v2 Vegas, 2v2 Team 11's, 2v2 Stableford) — then **Matches**: tap players into match tiles, **Auto-pair by handicap** or **Shuffle**; **Done** builds the groups and keeps their tee times. Configure Day's game list leaves Ryder Cup off on these events because the Match type covers it
- **Teams, names & logos** — each team's roster as bubble tiles with HCPs and a *"12 players · HCP 144 · avg 12"* line; tap a player to move him; **Balance by handicap** / **Random teams**. The Carts screen just shows *"Team A 12 · Team B 12 · Edit teams ›"*
- **Leaderboard**: **Units** as a tile per player (tap for each day and game), team **Quota** as a team tile with player rows, and the Games sheet's **Units by day** as day tiles with an **Event total**

- **Team score bar** at the top of a team event's Days list: both team logos (or the Bad Golf circle when a team has none), big running points, a **Live** pill and the **projected** finish while matches are still open
- **Each day's header** shows that day's points for both teams
- **Each group** says who won its match and the points it earned: "Team Coach wins · 1 pt · 6–3 holes", "Halved · ½ pt each", or Live
- **Player tiles in every group**: picture, full name, net to par, Net · Gross · HCP. Tap one to open that player's full scorecard in its own sheet (every player in the group is in the sheet; tap any of them to open theirs). Scramble and Ryder Cup groups show one tile per team with the team score and holes won
- **Day games** tile at the bottom of each day: who won every game that day — closest to the pin on each hole with the distance, skins, long putt, side pools and each group's own games — in the same prize-pool tiles as the rest of the app
- **Roster cards** use the team logo, or the Bad Golf circle when there isn't one
- **Team logo** — tap a team's logo to pick one of **ten team logos** (Gator Haters, The Shankfathers, Skunked Again, Gnome Sayin', Tanked, When Pigs Fly, Royal Flushers, Moose Knuckleballs, Yellow Jackasses, Cock & Load) or **From my photos**. **Picking one of ours fills in its name** *(new)* unless you've typed your own. The logo shows everywhere the team does
- **Event page**: the Leaderboard tab opens with the cup card (team totals, points by day, every match result by day, player records W-L-H). The Tee times tab becomes **Schedule**: course, format, tee-time range and CTP holes for each day, the vans (time, to the course / ride back, van driver, seats, riders) and every group with players in team colors and results
- **Rides** *(new look)*: on the Schedule and on the trip plan, each outing (golf, dinner, night out, airport) has its picture, and each van is one tile with the time it leaves, the time it returns and a bubble for everyone in it, driver first. Your own van has a blue edge. If different people ride back, they show under **Riding back**. On the trip plan, tap a time to change that ride

### Creating a Tournament — Five Quick Questions

Tap **"+ New tourney"**. Setup is five simple questions, one per screen, with a progress bar and **‹ Back** on every step:

1. **What kind of tournament?** — **Everyone for themselves** (one leaderboard for the whole field), **Two teams** (Ryder Cup style), **2-man teams**, **Teams of 3** *(new)* or **Teams of 4**. *Bracket or another format? Use the full setup* opens the full create screen (see below).
2. **What's it called?** — the name players see on the leaderboard and their invite. Add a logo later: **Name & logo** has ready-made group and golf-destination pictures, ones you and your friends saved, **Make a logo**, and **Request a logo** to ask us for one. Tapping into the name puts the cursor where you tapped (it is not highlighted), and **Next** works with the keyboard still up.
3. **How many days?** — tap 1 to 5, then the date. On a multi-day event the other days follow on, one a day.
4. **Where are you playing?** — search the course list; **Same course every day** on a multi-day event. You can skip this and pick it later.
5. **How will players get in?** — **Select the players** (pick from your friends and roster, or add guests — the picker opens as soon as you create) or **Send a join link**, and **I'm playing too** (on by default — off runs the event without you in the field).

**Create tournament** builds it and takes you straight to the setup checklist. Whoever creates the tournament is its **commissioner**.

### The Setup Checklist

After the questions you land on one list of settings — tap a row to set it, and it gets a **green ✓** when it's done.

- **A progress bar** at the top counts what's needed: *"5 of 8 needed"*.
- **Needed** (yellow tag): the **name**, **players** (at least 2), each day's **date** and **course**, and **Day 1's groups and games**. That's all **Start tourney** needs.
- **Everything else is optional** — trip, team names and logos, handicap rules, tees, tee times, shotgun, scorekeepers, who's paid, trip, admins, printables. Side games and prize pools are set on each day's **Games** row. Tees default to the course's tee until you set them.
- **Players:** with fewer than 2 players, tapping **Players** goes straight to the picker. **Every tick saves on the spot** — tick to add, untick to take someone off. Players already in the event show ticked, a **👥 N players** count sits top right, and the only buttons are **+ Guest** and **Done**.
- **Groups:** each group is a card with its time. Tap a player to make them the **scorekeeper** (green check and a *SCOREKEEPER* label). Fill the groups **By handicap**, **Random** or **One group**.
- **Tee times** gets its green check once every group has a time, and the row shows when the first group goes off.
- **Team names & logos** sits right under **Groups** when each group is a team *(new)*, because it needs the groups first. Give each group its own name and logo; leave one blank and it stays *Group 3*. Once a team is named, its name takes the place of *Group 1* on every screen, the event page included.
- **Trip** sits above **Handicap rules**: link a trip or make one. Airline flights live on the trip, not here.
- **Group stats page** *(new)* — see below.
- **One section per day** on a multi-day event. Later days' groups and games show **"Before Day 2"** — they don't block Start.
- **Start tourney** stays dimmed until everything needed is done, and says exactly what's left: *"Still needed: Players, Groups (Day 1), Games (Day 1)"*.
- **Copy tourney link** — one button at the top of the list, under the progress bar. One tap copies a ready-to-paste text: the event name, **every pool and side game** (see *Invites* below), a **To PLAY** link (open it, sign in, tap your name) and a **To FOLLOW ALONG** link to the event web page (no app needed). Paste it into your group text. Players who already have an account are in automatically; the link is for everyone else. On a brand-new event the button says **"Tap Save first"** until your first **💾 Save**; that first Save then offers **"Copy the link"**.
- Finish a screen (course, groups, games) and you're back on the list with the checks updated.
- **Save** takes you to the Tourneys page with your tourney's card in view *(new)*.
- **Start** asks first when a group has no scorekeeper *(new)*.

*Tournaments created before this keep the older step-by-step setup below.*

### Teams of 3 *(new)*

Pick **Teams of 3** when you create the tourney and every group of three is one team. **Team Quota, Scramble, Shamble, Team low ball** and **Team 11's** all play that way.

- The field has to split evenly into threes. If it doesn't, the checklist says so and Start waits.
- **Making the teams:** **Even teams by handicap** or **Shuffle**, or do it by hand. Tap a player, then tap **Move here** on the team he goes to.
- Combo Score, Ryder Cup, Vegas, High & Low and Umbrella need two-against-two, so they aren't offered.

> **Example:** 9 players, Team Quota, 5 units each. Three teams of three, a 45-unit pool. Your team finishes +10 over its quota, the others +4 and +2. Your team takes the 45: +10 for each of you, −5 for everyone else.

### Group Stats Page *(new)*

If the same crew plays every week, give it one web page that keeps itself up to date. **Tourney setup → Extras → Group stats page** (or **League settings → Group stats page**).

- Pick or make the group, choose which games count and which tourneys are on it, and share the link. No app or account needed to open it. Next week's tourney with the same name joins the same group.
- It shows every tourney's winners, each player's rounds and averages, units by game, and **all-time leaders** for each game, with Closest ever and Longest putt.
- A league's page has the season table, matches, weekly games and leaders.
- Only the organizer can make it, change the link or turn it off.

### The Full Setup (Brackets and Older Events)

Brackets, and tournaments created before the quick setup, use the full create screen and the step-by-step setup. The create screen asks for a name, the **tournament type** (above Days / Players), the number of days and players, and the start date, which fills Day 1.

| Type | What it is |
|------|-----------|
| **Team** | Two or more sides (up to 8) scoring cup points against each other, with an optional tournament prize pool |
| **Individual** | Everybody on one combined leaderboard |
| **Bracket play** | A knockout — pick an **Elimination** style; the Days box becomes a line such as *"8 players → 3 rounds, one per day…"* |

**"Commissioner is a player"** is on by default. Switch it off to run the event without being in the field — you keep every control and never appear in a pool or the standings. Every on/off switch in the app is iPhone-style: white knob, green when on.

The form starts empty every time, the create button disables itself while it works, and two commissioners tapping **Start Day 1** at once can't produce two sets of rounds.

#### The step-by-step setup

Setup runs one step at a time and **saves as it goes** — a green *"✓ Everything is saved"* line sits on the Review step, and the Close button reads **Save tourney** (it returns you to the Tourney tab with *"‹name›" saved ✓*). Every step has a working **Back**.

1. **Team names & logos** *(team events)* — name each side, add a logo, and change the team count with the **"N teams … Change"** card. A ✕ removes a team when there are more than two.
2. **Add players** — pick Bad Golf users (with a ⭐ Friends filter) or **"Add a player (guest)"**: First name, Last name, HCP. Adding sixteen players takes about three seconds.
3. **🤝 Pick the teams** *(team events)* — one column per side; tap a name to move it (with three or more teams: tap a name, then a team). **⚖️ Balance by handicap** or **🔀 Shuffle** does it for you; the status line reads *"✓ 2 v 2 — tap Next…"*.
4. **📊 Handicap rules** — set **once for the whole event**: handicap basis, percentage, strokes on par 3s, max score (defaults: own handicap, 100%, strokes on par 3s, no max). The step auto-saves ("Saving… / Saved ✓"). Handicaps are entered as xx.x (−9 to 54).
5. **💰 Tournament prize pool** *(team events)* — a checkbox and a **buy-in per player**, with a live sum ("8 players × 20 = 160 in the prize pool"). The side with the most cup points across every day takes the prize pool, split among its players; a tie splits it. A **fee reserve** — a percent or a flat amount per player, with a label — can be held back off the top, and the summary then reads *"… held back for X · N to the winners"*.
6. **Then, for each day:** **Pick the course** (titled "Pick the course — Day 2" on later days) → **Set the date** (Day 2+ defaults to the day after Day 1) → **Configure games** → **Assign tees** → **Carts & teams** → **Add scorekeepers** → **Review & start**.

**Carts & teams** builds the carts from the matchups you made on Configure games — two matches per cart, unmatched pairs seated team-vs-team as four-man carts — and each group header carries a **Time** field (AM/PM shown in full on the phone). **Groups hold up to 5** (*"Cart is full (5 max)"*); **"👥 One group"** seats a field of up to 5 together. Older events with bigger carts are rebuilt when you open them. The add-player picker opens one at a time, shows *"Loading players…"* on a slow connection, and the button reads **"Adding…"** while it saves. **A blocked step tells you why** — Next stays greyed but names what's missing: *"2 groups still need a scorekeeper: Group 2 and Group 4."*

**Exactly four players, two a side?** The Configure Day match pairing is made automatically and shown as *"Tyler O. + Tar B. vs Gregory J. + Steve M."* with a **Change teams** button.

### Configure Games — Tournament games vs. Group games

Two clearly separate ideas:

- **Tournament games** are set by the commissioner on **Configure games** and settle across the **whole field**. The main format — **Stroke play, Stableford, Quota, Match play, Team match play (2v2), Team Quota, Team low ball, Shamble, Scramble** or **Ryder Cup** — is **one at a time**: ticking one greys the others with *"Already playing ‹X› — one format at a time."* Team formats offer **2-man teams (2 v 2 in each cart)**, **3-man teams** *(new)* or **4-man teams (each cart is a team)**. Individual and Bracket events hide the team formats. **A bracket sets the format for you:** whatever you picked for *Matches are* (Match play or Stroke play) is ticked on Configure games, and the other formats are greyed out with *"Set by the bracket — Match play."*
- **The field prize pools** — **Tournament Skins, Low Net, Most GIRs, Fewest Putts, Long Putt, Closest to the Pin, Long Drive** — sit under **Extras**. With Ryder Cup or Scramble on, the individual pools grey out: a shared ball leaves no individual scores or stats to settle them on. Stroke play and the Low Net pool grey each other out — *"Stroke play already runs the Low Net prize pool."*
- **Main formats carry no units of their own** — they're settled from the tournament entry; the pools and extras keep units.
- **Group games** are each cart's own action — Nassau, Banker, Wolf, junk and the rest — set on the cart's round exactly like an ordinary round and settled inside that cart. A pool switched on for the whole event is what settles; the same game inside a cart is suppressed so nothing settles twice. A cart's group games never pre-tick Long Putt when the event runs the Long Putt pool.

**Tap-to-pair matchups.** For team games, tap a player, then a teammate → a pair; tap a pair, then a pair on the other side → a match. **⚖️ Auto-pair by handicap** / **🔀 Shuffle** do it for you. Ryder Cup uses the same builder. **Match play** in an event has one **"Units per match — every match"** and one **"Net or gross — every match"** header instead of per-match fields.

Configure Day starts clean for every new event and every new day — no carried-over ticks, hole chips or units — and keeps your work until you tap **Save Day**. The CTP hole picker shows par 3s only.

**Three-player games in a bigger group.** **Splix 6's** and **Niners** are three-player games. A group of 3, 4 or 5 can switch either one on under *your group's games* and tap the three who are playing; the fourth (or fifth) simply is not in that game. It saves only with exactly three picked.

### Whole-Field 11's and Team 11's *(new)*

Pick **11's** or **Team 11's** on **Configure games** and a row appears: **"Who plays for the pool"**.

- **Whole field — every group, one pool** *(the default)*. Every player (or every cart team) in the event plays for a single pool. Each cart still does its own **Keep / Toss** on its own score screen; the event ranks every card.
- **Each group plays its own** — every cart settles its own 11's, like a group game.
- **Net or gross**, the **entry**, and the **split** (winner takes all, 80/20 or 70/30) are set once for the whole field. **Ties share the places they cover.**
- **Team 11's across the field:** every cart's two teams are ranked against every other team in the event. The entry is per player, and a winning team's share is divided among its players.
- **Nothing is paid until every group is in.** The event leaderboard shows **11's** and **Team 11's** as their own columns (marked pending while a group is still out) and the awards list shows the winner, the split and the totals.
- **A cart can still add its own 11's** as a group game on top of the field pool. One Keep / Toss answer per hole serves both, and the GPS bubble shows the tournament pool.
- **Flights:** individual 11's follows your flights setting. Team 11's is always whole field, because a cart team can have a player in each flight.

### Cross Games — Between Players in Different Groups *(new)*

A **Cross games** step in tournament setup takes **Match play, Nassau, Stroke play** and **Quota** between players who are not in the same group, all in one place.

The screen goes in the order you set a game: **Game** first, then **Players**, then **Units**, then the game's other details. **Match play is a two-player game** — with three or more players ticked it is greyed out (*two players only*) and the screen will not turn it into a set of pair matches; pick Nassau, Stroke play or Quota for three or more, or untick down to two. Removing a game takes it off the list at once. The bottom-left button is **Done**.

**Stroke play or Quota with three or more players is one game.** Tick three to eight players and it is a single game: the low total (Stroke play) or the most points over quota (Quota) wins the units from **every other player** in it. Players who tie for first split what the others pay; if everyone ties, nobody pays. It is always a flat amount (the *Pays* choice only applies to a two-player game). It is scored on the holes every player has finished and shows as in progress until those are all in. The same applies to the **Cross game with other groups** sheet inside a round. *Everyone in the game needs build 2098 or later for their totals to include it.*

- Tick two players for a head-to-head. Tick three or more for everyone against everyone, or one 3-way Nassau.
- **Net or gross**, any units — including **0 units**, just for bragging rights.
- **You do not need the commissioner.** Set a game you are in from inside your own group, or from your card during the round, and remove it until your round is finished.
- **Change who's in it** *(new)*: tap the pencil on a game that's already set to add or take out players.
- Two players who end up in the **same** group: the game simply becomes that group's own game at the start.
- **The screen.** Every player is a tile with his photo or initials — tap to tick him, tap again to untick. The game is four tiles (**Match play, Nassau, Stroke play, Quota**) and each option under it (sides, carry overs, net / gross, how it pays) is a pair of tap tiles — no dropdowns. Units have a **− / +** stepper. Games already set show as cards with who is in, the game and the terms, and an **✕** to remove. A line above the buttons always says what you are about to add — *3 games: Tyler v Britt, Tyler v Kevin, Britt v Kevin* — and the button reads **Add 3 games**. The full rules sit behind **How it works**.
- **Players & handicaps** (tournament setup): the list moves up and down only — it no longer slides sideways under your thumb — and when the controls are too wide for the row the stepper drops under the name instead of cutting the name off.
- The event page's **Matches** tab lists every cross game with the game and the units, plus each group's own games, before and after the start. **Cross-group Quota games have their own Quota tab** — on the event page and on the event's whole-field scorecard as **Cross quota (N)**, in the same row as Scores and the other games; a tab only shows when the event has that kind of game. Payouts list each cross game on its own line, by opponent and result.

### Joining a Round Already Under Way

Joining or reopening a live round puts you on **the hole in play**: the hole your phone was last on, or — once the starting hole is scored — the first hole still to be scored. A fresh round, a back-nine start and a shotgun start still open on their starting hole.

### Adding a Player After the Start *(new)*

The commissioner can add a player once the tournament is under way: pick the group and the player joins from the next hole. If every group is full, the app opens a **new group** instead of squeezing a fifth into a full cart.

### Live Alerts During an Event *(new)*

Players get an alert when someone **takes or takes over closest to the pin**, and when a **new player takes first place**.

### Net and Gross, Side by Side *(new)*

The event leaderboard, each group's card and the shared round page show **Net and Gross** together, with each group's **tee time** and, on the shared page, the **total round time**.

### Cross Games in the Payouts *(updated)*

Each cross game is its own line and its own column in the per-game breakdown, named for the game it is: **Quota: Kevin v Rolo**, **Stroke play: …**, **Match: …** or **Nassau: …**. A game played for **0 units** is listed too and shows **W**, **L** or **AS** instead of an amount.

### Split Pools Show the Math *(new)*

A Quota, Stableford or 11's pool that is split spells it out — the pool, the split, any ties and what each player took — on the leaderboard, in Unit totals and on the event page.

### Tournament Updates — December 2026 *(new)*

- **Group games on the setup screen.** The tournament setup checklist has a **Group games** step, so each cart's own games can be set before the day.
- **Change groups after the start**, add a **+ New group**, and ties read in plain words.
- **Round complete** on a tournament runs **Pools → Scorecard (whole field) → Games → Unit totals → Who pays who → Per-game breakdown**.
- **Leaderboard tiles.** The tournament leaderboard, Event leaderboard (with the **Quota board** and group tabs) and Game history are tiles; the leaderboard's scorecard tiles have a **Day 1 / Day 2** switch.
- **Pools first.** The leaderboard and Games sheet lead with the event pools for the whole field, your own quota always shows, and Games sit above the Scorecard. Group games appear on both tabs of the Games sheet, above cross games.
- **TV board** shows the event pools and the Quota standings beside the scores.
- **Head-to-head group Quota** reads **"Quota: Tyler vs Kevin"** (with "vs Kevin −6" on the GPS); a group game with no stakes says so, and still names who won.
- **$0 games** (Banker, Nassau, Stableford, group Quota) play for 0 and reopen as 0.
- **Start tourney / Start group** from the tournament's details card — see [Round and Tournament Details Cards](#round-and-tournament-details-cards-new).
- **Profile photos and the event logo** show on scheduled tournament tiles.

### Splitting the Field by Handicap

Flights by handicap (the low handicaps play each other, the high ones play each other) are **no longer on the setup list** *(updated)*. An event that already had them keeps its **Flights** row, and **Ask the commissioner** can still set them (*"2 flights"*). Looking for **airline flights**? They're on the trip.

- Pick how many flights, then **⚖️ Split by handicap (even groups)** — Flight 1 is the lowest handicaps. Tap a number beside anyone to move them.
- **One switch for every prize pool:** **Per flight** or **Whole field**. It covers Skins, Low Net, Most GIRs, Fewest Putts, Long Putt, Closest to the Pin, the Birdie pool, Nassau and the points pools.
- **Long Drive** gets a winner per flight when flights are on.
- The Event leaderboard gets a **🏳️ Standings by flight** button, and pool rows name the flight (*"Skins — Flight 2"*).

### Shotgun Starts

**Settings → 📣 Shotgun start** (per day) sends every group off at once, each from its own hole. **Auto-assign** spreads the groups around the course, or tap to set each group's hole.

- Each group's scorecard and GPS open **on its starting hole**, and the card wraps from 18 back to 1.
- Games score as normal; **the final settle waits until every hole is in**.
- A player joining a shotgun round is told which hole they start on.

### Join Requests and Who's Paid

- **Getting players in** — use **Copy tourney link** on the setup checklist (above) or **📨 Invite all players** on the event card. Accepting a link needs a Bad Golf account; a name you typed in stays a guest, scored by his group, until he signs in and taps his name. The old *Join link / Join requests* row and the *Sign-ups close* date are gone. Requests still waiting from older links show on the event card until you approve or decline them.
- **💵 Who's paid** — a tick per player (*"6 of 10 paid"*). It's a **reminder only**: it never blocks starting a day or a pool, and nothing moves through the app.

### 🧳 Trip — Lodging, Rooms & Itinerary

**Settings → 🧳 Trip** turns a multi-day event into a trip: **where you're staying** (name, address, check-in/out), **rooms** — each room number and who's in it — the **itinerary** (date, time, what) and **notes** (gate codes and the like). Players get a **🧳 Trip** button on the event, with **Your room** shown at the top.

### Whole-Event Pools

On a multi-day event, **Whole-event pools** in setup run across every day: **Event Low Net, Quota, Stableford, Most GIRs** and **Fewest Putts**. Each has its own entry and goes to one winner or splits 80/20.

- A player has to play **every day that counts** to win
- **Scramble days are skipped**, because everyone shares one score
- They settle when the last day is finished. Until then the leaderboard shows live standings under **Event pools · all days**. A **Quota pool · Day N** tile is that day's pool only

### Tee Time Confirmation Numbers

On a multi-day event the commissioner can type the course's **Confirmation #** on each tee time (optional). The first one you type fills every tee time at that course; change one and it's just for that tee time, or tap **Use for all tee times**. Players see it in Groups, the round details and the trip plan. It never shows on the public event page or the TV.

### Canceling a Day or the Whole Tourney

Rain, a closed course, a weekend that fell apart — the commissioner can call it off without deleting anything.

- **Tourney settings → Cancel Day N** (or **Trip plan → Cancel this day's golf** on a linked trip). Pick **Weather**, **Course closed** or **Other**
- Nothing from that day counts in the event: leaderboard, pools, cup points, TV board and event page all skip it. A round already started stays on each player's own card
- **Cancel the tourney** calls off everything still to play. It stays on everyone's list marked **Canceled**, and days already played still count
- **Every player with the app gets a notification** with the reason *(new)*. **Text everyone** then comes up for guests
- Changed your mind, or the sun came out? **Turn it back on**, and the same players are told
- On a trip, the next screen is **Money back** for that day's costs (see Trips)

### 📸 Photos

Every tournament has a shared **📸 Photos** album (leagues too — see Leagues).

- **Add photos** from the album (pick several at once) or tap the **camera** beside GPS on the scorecard — that photo is tagged with the hole.
- Everyone in the event sees photos as they come in. Tap one to view it full screen, swipe between them, and **⬆︎ Share** it.
- **Up to 100 photos per tournament.** Photos are shrunk on your phone before upload. If the tourney belongs to a trip, it uses the **trip's album** instead (500 photos, plus video clips).
- **🗑️ Delete** (two taps) — the person who added it or the commissioner.
- Multi-day events filter by **Day**.

### 📺 TV Leaderboard *(updated)*

**Event leaderboard → 📺 TV board** fills the screen with a big, auto-updating leaderboard for a TV in the clubhouse: place (T for ties), name, **total net to par**, **today** on multi-day events, and **thru** (holes or F). **A big field rolls by itself** *(new)*: the top three stay pinned at the top while everyone else moves up slowly and starts over, about a minute for 24 players. It refreshes every 30 seconds and keeps the screen awake.

- On a wide screen the day's **live scorecard fills the TV**, and a side window takes turns showing **who won what each day** and then the **all-days pools** — nothing to tap
- On a phone held upright it's scrolling tiles; turn the phone sideways for the TV view
- On a multi-day event, a player who missed a day sits below those who played it

- **🔗 TV link** (commissioner) makes a private link — open it in any TV or smart-display browser and the board shows with **no login**. It shows scores and names only.
- **🚫 Turn off TV link** (two taps) kills that link; any TV using it stops within 30 seconds. Tap TV link again for a fresh one.

### 🖨️ Printables

**Settings → 🖨️ Printables** makes **letter-size PDFs** that you save, share or print from your phone. Pick the day on a multi-day event. They carry **your tourney's own logo** *(new)*: the picture you set under **Name & logo**, or the logo of the trip it belongs to. With neither, the Bad Golf logo is used.

- **📝 Scorecards** — **one page per group**: par, stroke index, each player's playing handicap and **dots on the holes where they get strokes**, boxes to write scores, Out / In / Total / Net. When the day has **Closest to the Pin, Long Drive or Long Putt**, the card adds **write-in boxes** for each one — the hole, who has it and how far.
- **🛺 Cart signs** — two per page: **Group N**, the **tee time** (or **starting hole** on a shotgun day) and every name, big.
- **📋 Pairings & tee times** — the day's tee sheet: every group, its time or hole, players with handicaps (and team and tee).
- **🏆 Results** — the event leaderboard: net to par, gross and thru, by flight when flights are on.

*Names in Korean, Japanese or Chinese characters don't print yet — the PDF font covers Western European letters.*

### 🌐 Event page

**Settings → 🌐 Event page** makes an **unlisted web page** for the tournament that anyone with the link can open — **no account, no app**. Great for family, sponsors and the group chat.

- **Leaderboard** (net to par, today, thru — by flight when flights are on; refreshes every minute), **Tee times** for every day (or each group's starting hole on a shotgun day) and **Photos** from the album.
- **Team and quota standings** *(new)*. On a team day the Leaderboard opens with a tile per team: name, logo, points against quota and a progress bar. On a Quota day every player's quota is listed under it. Tap a team or player for the scorecard.
- **Units** has everyone's total and **Final standings** (who gives whom) with player bubbles.
- **Full names.** A player who switches off **Profile → 🌐 Show me on public event pages** isn't named anywhere on it, and his photos stay off. Where a team or a match needs him, he shows as **Private player**, so the scores still add up *(updated)*.
- **🔗 Share the page link**, **👀 Open the page** (preview it yourself), **🚫 Turn off the link** (two taps — the old link stops working; make a new one any time).
- On a quick-setup event the page link opens after your first **💾 Save**, like the join link.
- **Right on the event card:** every event card shows **Event web page · No app needed** with two buttons — **Open** (opens the page in your browser) and **Share**. A commissioner whose event has no page yet gets **Make the web link** there instead. Players only see it once a link exists.
- **🧳 Trip** also has a **🌐 Event page** button, so the trip and the event page are one tap apart.
- **Tap any player on the leaderboard** to see **all his scorecards**, Day 1 first: his bubble, totals (days, gross, net, to par), a tile per day with the course, and the front and back nine hole by hole (birdie circle, eagle double circle, bogey square, double-or-worse red square, a dot on each stroke hole). The in-app **Event Leaderboard** does the same.
- **Prize pools** — Skins, Quota and Stableford pools show which day they're for (*Day 2 · Cedar Ridge*), and each skins winner has chips under his name for the holes he won (*Day 2 · H7*).
- **Group games** — one tile per day and group: each game with its icon and terms, and the players as bubbles.

### 🤝 Sponsors

**Settings → 🤝 Sponsors** — the commissioner adds each sponsor's **name**, **logo** (pick a picture; it's resized on your phone) and an optional **website**, and can give a sponsor **holes**. Sponsor arrangements happen outside the app.

- Logos show on the **event page**, along the bottom of the **📺 TV board**, and on every **printable** (*"Thank you to our sponsors"*).
- A **sponsored hole** shows *"Sponsored by Acme Golf"* under the hole number on every scorecard in the event, and the printed scorecard lists the hole sponsors.
- A hole belongs to one sponsor — picking a hole another sponsor has moves it.
- **Your work is safe while you type.** Tapping outside the Sponsors window no longer closes it — only **Done**, **Cancel** or **Save** do. **Cancel** with unsaved changes asks *"Discard this sponsor?"* (**Discard** / **Keep editing**). And if you do get kicked out, reopening Sponsors brings back the sponsor you were working on: *"Restored your unsaved sponsor — tap Save to keep it."*

### 📅 Event Reminders

Pushes that go to **everyone in the event** (commissioner included):

- **Tee time tomorrow** — about 6 pm the evening before each day: *"Day 2 is tomorrow at Waterview Golf Club — your group tees off at 8:10 AM."* (or your starting hole on a shotgun day).
- **Join requests and approvals** — the commissioner hears when someone asks to join; the player hears when they're approved.
- **Tapping a tournament push opens that event** (a join request opens the Join requests sheet).
- Turn them all off with **Profile → 🔔 Push notifications → 📅 Event pushes**.

### 🤖 Ask the Commissioner *(trial)*

**Settings → 🤖 Ask the commissioner** (top row, commissioners only) lets you make changes by typing — or saying — them in plain English.

- **Examples:** *"swap Mike and Steve on day 2"* · *"Dave subs for Tom (12)"* · *"Kevin's handicap is 12.4"* · *"move group 3 to 8:40"* · *"group 2 starts on hole 10"* · *"add Jane Smith 14"* · *"Tom paid"* · *"skins 5 units"* · *"2 flights"* · *"Kevin keeps score for group 1"* · *"90% handicaps"*. Several at once on separate lines.
- **Questions work too:** *"who hasn't paid?"*, *"who isn't in a group?"*, *"show day 1 groups"*.
- **Nothing changes until you confirm.** You see a preview — *Will change ✓ …* and any problems — then **Confirm N changes**.
- **Guard rails:** a group whose round has started is never changed; prize pools, flights and the handicap allowance lock once the event starts; groups max out at 5; a name that matches two players asks for the full name.
- **🎤 Talk** works in a web browser. In the iPhone and Android apps, use the microphone on your keyboard.
- *This is a trial — it may change or go away.*

### Ties — the Card-Off

When players tie for **Low Net** in a tournament, the prize goes to a **USGA card-off**: lowest **back 9**, then **back 6**, then **back 3**, then the **18th hole** — handicap-adjusted for net. Nine-hole events use the last 6, last 3 and last hole. Only a tie that survives all of that splits. Rounds played before this change keep their old result.

### Invites

**Add his email** *(new)*. When you add someone who isn't in the app, the **Email** box is optional and private to you. If he signs in with that address, the spot is his right away, whatever name he uses. Without an email, he's asked *"Is this you?"* and the organizer approves it, so the wrong Mike can't take Mike's spot.

**Guests who were added by name** *(new)*. When a commissioner adds someone by name without knowing their number, that player can still land in the right spot:

- **Any player in the event can send the invite**, not only the commissioner. The text now carries a **tap-your-name link** that opens the app on that exact spot.
- **"Is this you?" on Home.** When a player signs in and an event has an open spot with their first name (or a nickname the crew uses for them), Home shows a card: *"Is this you? — [event], [name]"*. One tap claims the spot and links the round they are already being scored in.
- The same link works from the invite text and from the Home card.

**Quick-setup events:** invites and the join link open after your first **💾 Save** (see the checklist above). **Full-setup events:** invites are sent from the **Review & start** step. The first time you reach it with every step done, the app asks once: *"Your event is set. Send the invites now? Players with the app get a notification; everyone else gets the link by text."* → **📨 Send invites** / Later. **✉️ Personal invites** on the Review step resends any single one; the invite icon is 📨 everywhere. The text invite opens your own Messages app, and it says what you're playing (*"We're playing Skins and Low Net Pool"*).

**The invite lists every pool and side game.** Both **Copy tourney link** and **📨 Invite all players** spell out what the day is playing, in two blocks:

- **Everyone** — each pool the whole field is in, with the units, one per line: *Skins 5*, *CTP 1 (hole 17)*, *Long Putt 1*, *Low Net 1*, *Most GIRs 1*, *Fewest Putts 1*.
- **Side games** — every match, Nassau, Wolf, group game and cross game, with the players’ **first names** and the units: *Match 40 - Tyler v Britt*, *Nassau 10 net - Tyler v Tommy*, *Wolf 5 - Tommy, Britt, Jeremy, Kylan*. A net game says **net**; a gross game shows no label.
- Untick someone from a pool and that pool moves to Side games with the names of who is in. Two players who share a first name get a last initial (*Chris C. v Chris D.*).

**📨 Invite all players** on the event card (commissioner) sends one message with two clear ways in:

- **To PLAY** — tap to join the game in the app (iPhone and Android links).
- **To FOLLOW ALONG** — tap the event web page link, no app needed. If the event has no web page yet, one is made for you.

A guest added by name sees an **"Is this you?"** card the moment they sign in and takes their own spot. Invites for a finished event retire themselves.

### The Event Card

Each event on the Tourney tab is one card: the name, date and tee time, then a strip of **Details · Board · Chat** (plus **Edit · Delete** for the commissioner). **Edit** opens the event's settings — the old full-width *Edit settings* button is gone to save space. Below that: **📨 Invite all players** (commissioner), the **Event web page** box with **Open** and **Share**, and the groups.

### Starting and Playing a Day

- **▶ Start Day N** sits on the event card, one per day, grouped as **📅 Day N · date · status · N groups**. A live event opens on the Review step with the next day's Start button and "· scheduled / in play / finished" per day.
- **Each cart has to fit the day's games** — Vegas and Ryder Cup need exactly 4, a 2-man scramble needs 4. If some carts don't fit, you're asked *"Launch the others anyway?"* and those carts stay unstarted until they're re-paired. If none fit, **"Nothing launched"** tells you which to fix. Moving a player into a cart whose round has already opened is blocked — swap instead.
- **Games a cart set up for itself** (its own Nassau, Skins, Greenie, Birdie Bump…) get their own cards on the Games screen, tagged **(your group)**, alongside the field games.
- Starting a day lands the commissioner in their own group's round. Each group is its own round; its **scorekeeper** keeps the card the way any round is scored. The Score tab's **"· left the round?"** works here too.
- **The Event leaderboard** — the 🏆 icon on the card — tabs by **Day N · Group M** (a sideways-scrolling pill strip on phones) with one row of tabs: **Scores**, a tab for each game, and **Matches**. **Quota, Stableford** and **11's** rank the **whole field**, best first; tap a player for his holes. A game each group plays on its own shows a tile per group *(updated)*. The Long Drive prize pool row names the winner and the day.
- **Cup standings** (team events) are kept per real side; at three or more teams the cup card becomes a ranked table.
- **💰 Awards** on the leaderboard shows what every pool awarded. **📲 Text final standings** and the summary share attach the **whole field's scorecard**, not just your cart's. All units figures print as whole numbers.
- Closing a finished tournament round lands you on the Tourney tab (no leaderboard pop-up); **"🏆 Full standings & awards"** on the summary opens it on demand.
- **Every tournament card has a "▴ Collapse" bar**; your own group's fold opens by default. The Review step shows the real game count — *"🏆 Prize pools: Skins 5 · Long Putt 1 · Low Net 1 · Most GIRs 1 · Fewest Putts 1"* and per day *"🎮 Games: CTP 1 (hole 17)"*.

### 🙋 Who's In the Side games — Late Changes on a Live Event *(new)*

**Somebody turns up late?** The commissioner can add him to a group that's already playing, even if the commissioner isn't on that card *(new)*. A player who was replaced and has no scores comes off the card by himself.

Plans change on the first tee. The **commissioner and event admins** can add or remove players from the day's **side games** after the event has started — **Birdie Bump, Closest to the Pin / Par-3 Greenie, Long Putt**, and the **Low Net / Most GIRs / Fewest Putts** pools — from a **"🙋 Who's in the side games"** sheet on the event home (under *Day started*). A change counts for **all 18 holes**, as if it had been set up that way; every group's round picks it up on its next save, finished groups included. Skins and the main games are not on this sheet, and a game can't be saved with nobody in it. Days that are already complete can't be changed.

### Brackets

A Bracket play event has a real **Carts** screen — rows labelled **Group N**, two matches per tee time. Day 1's carts build themselves from the bracket; **Build next day** unlocks only when the previous day is complete, and bye players ride along in a match cart. The prize split drops the ".00".

### Officials, Opt-Outs and Guests

- **Official (not playing)** — a co-commissioner who tracks the games but isn't in the field: full manage rights, never in a pool or the standings. Everyone sees a *"📋 Officials (not playing): [name]"* line on the event home screen.
- **Sitting a player out of one game** — untick him in that game's own setup. He isn't charged and doesn't grow the pool. Closest to the Pin and Long Putt never charge a no-show.
- **Removing a player** who already has scores clears them from every launched card and prize pool, after a warning.

### Finished Events

> **The leaderboard stays where you are** *(fixed)*. The event leaderboard refreshes itself every 15 seconds. It used to jump back to the top each time, so reading the Full scorecard meant scrolling down again. It now keeps your place; only tapping a different group goes back to the top.

**Every cross game has its own line in the payout.** The per-game table gives each game its own column (*Match: Britt v Tyler*, *Nassau: Tyler v Tommy*) instead of one *Cross-group games* figure, and on the event page’s **Units** tab, tapping a player lists each of his games by opponent with the result: *Match v Britt (lost 4&3)*, *Nassau v Tommy (Front W, Back L, Total L)*. Each player’s lines still add up to his total.

**Keep the group on a current build.** A phone on an older App Store build settles an event the way that build knew how, so a game added since then can be left out of the payout it publishes. The **Update required** floor (Admin tab) is what closes that gap: once Apple has the new build live, phones below the floor must update before they can play.

A finished event collapses to a single **Finished** row on the Tourney tab with **results & details**; its rounds file under **Completed tournament rounds** on the Rounds tab and count toward Stats and Badges like any other round. Lists show the latest five, with **▾ Show N more** and **▾ Show N past events**.

### Deleting a Tournament

Only the commissioner (or an admin) can delete a tournament — **🗑️ Delete** on the event card or in Tournament settings. The confirmation reads *"This removes the tournament AND the rounds it launched (scores and games) for everyone."* and it means it: the event, its days, groups and roster, **every cart round it launched (whoever owns it)**, those rounds' units, every player's score history and stats backup, the shared Rounds and crew feeds, its invites and chat, and **any badges those rounds earned** are removed in one server-side step. Everyone else's app drops it the next time it syncs. It cannot be undone.

---

## Leagues

**More → League.** A league is a season-long competition — a group of golfers who play a scheduled series of weeks against each other or against the field, with running standings, league handicaps and units tracked automatically. Leagues live in their own tab, separate from casual rounds and tournaments.

**The Leagues page opens with every league collapsed** — tap one to open it for this visit. Each league card is a stack of tiles.

**Leagues are out of beta and open to every signed-in user.** There is no invite list, no access request and no BETA pill — sign in and the **League** tile is in the **More** sheet. It is the one thing on the More sheet that needs an account: a league seat is tied to a user, so a guest has nothing to attach to. Sign in and it appears.

**Two places explain leagues without leaving the app:**

- **More → Info** has its own **Leagues** section — seven drop-down explainers covering what a league is, joining one, weeks and missed weeks, scoring and handicaps, side games, how the units work, and running one. It sits right after the two handicap explainers on purpose, because a league week is scored net and the handicap sections come first.
- **The welcome tour** has a **"Leagues — play a season"** card, fifth of six, after Side games and before the closing help card. It points at the **More** tab, the same place the card after it points, so the two read as one thought: here's the feature, and here's where it lives.

### What a League Is

- A league runs one **season** at a time, made of weekly **fixtures**. The season is **6–12 weeks**, set with a slider at creation.
- Every league is one of two **formats**, picked by the commissioner (the wording is "format" everywhere — **🔀 League format**, **Pick the format**, **Save the format**):
  - **Individual — against the field** *(default)* — no opponents; everyone posts a score each week and the standings rank the whole roster. A field league has **no schedule to build**, and with **"Accept rounds from any course"** switched on it needs no course or tees either — rounds score net-to-par against whatever course they were played on.
  - **Team league** — *"Two man teams paired against another team each week."* A new team league lands on **Scramble**; team match play is one tap away.
  - *(The old "Individual — head to head" format is retired for new leagues; a season already built on it keeps working.)*
- The commissioner also picks **"This Week's Game"**: **Stroke play** or **Stableford** for a field league, **Scramble** or **Team match play** for a team league. In a scramble league the handicap is set **per team** — one HCP box and one tee for the pair.
- Every league has a **logo** — a monogram by default, or a badge or photo the commissioner picks.

### Joining a League

Leagues are **invite only**. There is no join code to type.

- **The commissioner adds you** to the roster using the same player picker as tournaments and rounds — search Bad Golf users, filter to **⭐ Friends**, or **"➕ Add a player"** for someone who isn't on the app yet.
- **One link, texted to the group.** Whoever taps it signs in, sees **"Which one are you?"** — a list of roster names nobody has claimed — and taps their own name to claim their seat.
- **"👋 Is this you?"** — if your account name matches an unclaimed seat, the League tab offers it to you directly, no link needed. **"That's me"** claims it; **"Not me"** dismisses the card and it won't ask again on that device.
- A name that doesn't quite match the account claiming it — a nickname, a shortened name — is still allowed. The commissioner sees a flag on the roster rather than the claim being refused.
- Once every seat is claimed the shared link stops offering anything.

**Tapping the link while signed out works.** The app holds on to the invite, opens the sign-in box and tells you why — *"Sign in to accept your league invite"* — then finishes claiming your seat for you once you're in and your name is set. You don't have to find the text again.

### The Week Screen

- **Your current fixture** sits at the top, with a **Standings** button — the one solid-colour button on the screen — and administrative actions like **Update players** as outlined buttons.
- **Each fixture card** shows its own status — **not started / in progress / complete** — and a **Start** button marked **"· yours"** on the fixture you're actually in. Other people's fixtures are still open to view, and to join if their round has already begun. Looking isn't starting.
- **Rules** — a member-facing **"How this league works"** screen listing the game, the points system, the handicap method and the distribution structure, and which week's settings each came from.

### League Night

- A week **auto-opens about 48 hours before its date**, the first time any member opens the app after that point. The commissioner can open a week early.
- **No tee times are collected.** Setup and the week screen ask only for the **day** — the card reads "Tue, Sep 1", not a time. Tee times are between you and the pro shop.
- **Nine-hole leagues rotate front and back nine automatically**, and a week card shows a front/back picker. **Eighteen-hole leagues** don't show that picker at all.
- Rainouts use **"Change the day"** on the Schedule screen, which moves a week's date without touching its pairings or numbering.

### If You Miss a Week

When the league counts your best weeks (the standings say so: *"Best 5 of 6 weeks count"*), **a missed week is the one that gets dropped**. In a net-to-par race the standings tell you how many weeks you can miss; miss more than that and you're out of the season race.

### Entering Your Card

Two ways a week's score reaches your league card:

- **"Start this week's round"** — launches the round from inside the league, so your card posts itself when the round finishes. In a field league you're placed in a **foursome** for the week; in a head-to-head or team league each fixture is its own round.
- **"Pick a round I already played"** — attach a casual round from this week as your league card. Only offered if the commissioner turned on self-scheduled rounds.

**The witness rule.** A card settles the moment at least one other active league member was in the round with you — normally your opponent, but a groupmate counts. If nobody else from the league was there, your card takes the **solo path**: it sits **pending approval** until an opponent or the commissioner approves it, or auto-approves after a set number of hours if nobody objects.

- In a **head-to-head league**, if your opponent has an account, you both need to have been in the round together — or they approve your card — for it to settle. If your opponent has no account, that match has to run from **"Start this week's round"** so one phone can score both sides.
- If the league requires rounds be played in the app, the commissioner **cannot** hand-key a missing score; the week screen simply reads **"not played"**. Turning self-scheduled rounds on for that week restores the manual **Enter card** option.

### 📸 League Photos

Every league has a **📸 Photos** button on its card — **one album for the season**, filtered **by week**, with up to **100 photos per week**. Add from the album or with the **camera** on the scorecard during a league round (tagged with the week and the hole). The uploader or the commissioner can delete.

### Self-Scheduled rounds

A league setting, **off by default**, that lets a round you played on your own count as that week's card.

- **It must be the week's course** — net scoring compares everyone against that course's rating and slope.
- **You pick which round**, from your qualifying rounds (right course, right hole count, played within the week's window — 6 days by default), and can change your pick until the week finalizes.
- **Finish any round** that fits an open week and the app asks right there: **"Post this round to ‹League› — week 4?"**

### Handicaps in a League

A league handicap is the **exact number of strokes** the commissioner gives a player — **not** an index converted per tee, rating or slope. Type 12 and that player gets 12 strokes, every week, on any course the league plays.

- **Set once for the season, not weekly.** The handicaps screen has an **"Apply from"** week selector: save a number and it applies to that week and every later week that hasn't opened. Weeks already played keep the number they were played under.
- **"⛳ Use Bad Golf handicaps"** fills every player's number from their own index, behind a confirmation showing exactly what will change. Players with no index are named and left blank.
- **On the roster screen**, each player's row carries its own **HCP** box the commissioner can edit directly.
- Handicaps **lock the moment a week opens**.

### Match Play and Head to Head

- **Match play** — 1 point per hole won, ½ for a halve, plus a **3-point bonus** for winning the match. A 9-hole week is worth **12 points**; an 18-hole week is worth **21 points**.
- **Stroke play head to head** and **Stableford head to head** — the low net total (or higher Stableford total) takes the match outright, worth 1 point, ½ for a tie.
- The week screen and the standings show the running match state — score, holes remaining, and which side is up.

### Team Leagues and Team Scoring

Teams are 2-man. The commissioner picks **one team scoring rule for the whole league**:

| Rule | How a team's score is built |
|------|------------------------------|
| **Best ball** | Each hole, the **lower** of the two partners' net scores |
| **Aggregate** | Each hole, the **sum** of both partners' net scores |
| **Scramble** | One ball, one card — a single shared score, nothing to combine |

If only one partner posts a card, **the team plays that one card** under either rule, so nobody is penalized for a missing partner.

**Worked example — two holes:**

| | Hole 1 | Hole 2 |
|---|---|---|
| Team A, Player 1 | 3 | 5 |
| Team A, Player 2 | 7 | 5 |
| **Team A — best ball** | **3** | **5** |
| **Team A — aggregate** | **10** | **10** |
| Team B, both players | 4 / 4 | 4 / 4 |
| **Team B — best ball / aggregate** | **4 / 8** | **4 / 8** |

Under **best ball** the match is halved — each side takes a hole. Under **aggregate**, **Team B wins both**. Same two scorecards, opposite results, which is exactly why the commissioner picks the rule rather than the app guessing.

### Substitutes

If a player can't make a week, the seat is filled directly — there's no invite-and-wait queue.

- **"➕ Add a sub"** opens the standard player picker: pick an existing user or add a guest (First name, Last name, HCP), done.
- **"Update players"** sits on the Schedule screen next to "Change the day", on any unplayed week. **Sit out** on a player opens the sub picker immediately, and the seat then reads **"Out · ‹sub› is in"**. **Back in** reverses it.
- The scoring rules for a sub are fixed, and worth knowing before an argument starts:
  - **League points go to the side being subbed for** — the match and the standings credit the absent player's seat, not the sub
  - **Weekly pools charge the sub** — whoever actually posted the card puts into, and can win, that week's skins, low net and the rest
  - **Stats save under the sub** — their own handicap and round history record the round, because they played it
- A designated sub never counts toward the pairing math, never appears in the standings or field weeks, and **never puts in the season entry** — but does put into the weekly pools on nights they play.
- **In a team league** a missing player's seat is settled by a **sub** or a **forfeit** only — the "Out this week" card doesn't offer a blind draw or "play the course" for teams.
- **A member removed mid-season:** their remaining one-on-one matches become **byes** for their opponents instead of forfeits.

### Side games and Season Pools

**Two separate systems, and they are easy to mix up.**

**Side games** *(Settings → 🎲 Side games)* — the ordinary round side games (skins, closest to the pin, fewest putts, GIR, low net, longest putt) stamped onto the round when the night is played. These settle **inside the group**, player to player, exactly like a casual round. Set once at league level; every week inherits it unless a week is overridden.

**Dues and pools** *(💵 Dues and pools)* — the league's own units ledger. It holds the **season entry (in units)**, the **distribution structure**, and the **weekly pools**, tracked across the whole season. **There are seven of them:**

| Weekly pool | Where the winner comes from |
|-------------|------------------------------|
| **Skins** | worked out from the posted cards |
| **Low Net** | worked out from the posted cards |
| **Most GIRs** | worked out from the posted cards |
| **Fewest Putts** | worked out from the posted cards |
| **Closest to the Pin** | claimed on the round card, one row per hole |
| **Longest Putt** | claimed on the round card |
| **Longest Drive** | the commissioner picks the winner by hand |

**Ties for the week's lowest net go to a card-off** (back 9, back 6, back 3, then the 18th hole, handicap-adjusted) — only a tie that survives all of that splits. Weeks finalized before this change keep their old result.

**Most GIRs** and **Fewest Putts** are the two newest. Like the other computed pools they tie-split evenly, and **only players whose card can actually be ranked are charged into them** — if your card has no putts recorded, you're not in the putts pool and you aren't charged into it.

*Wolf, Banker and Nassau are deliberately not offered as league pools — they're built around a group of four negotiating hole by hole, which doesn't survive being scored across a whole league night.*

> **This is the one to check when weekly pools don't show up in the season ledger.** Pools set up under *Side games* settle inside the group's round and never reach the league's units screen. Only pools set under *Dues and pools* appear in the season totals.

- **Claimed pools** are asserted by someone tapping "I've got it"; a later claim on the same hole displaces an earlier one, and any member can challenge before the week finalizes. **Computed pools** come straight from the cards.
- **Everyone on the roster is in every pool that's switched on** by default. The commissioner can uncheck players for a specific week; an opted-out player isn't charged and the pool shrinks by exactly their share.
- **A pool with no winner recorded charges nobody.** A closest-to-the-pin nobody claimed, a longest drive the commissioner never picked, a skins week where every hole tied, a low net where no card qualified — all of those used to collect everyone's entry and award nothing, permanently. Record the winner later and the charge and the award appear together.
- **A manual pool splits across the winners actually recorded**, not across the number of holes it was set up for. Four CTP holes with two winners recorded gives those two half each, instead of giving a quarter twice and stranding the rest.

**How the pools read on the awards and units screens:**

- **Closest to the pin gets one row per hole**, each with its own winner — *"Closest to the pin · hole 5"*, *"· hole 12"* — rather than four holes merged into a single row carrying three names and one arbitrary hole number.
- **Skins shows each winner's own skin count and the week's true total** — *"12 skins · 2.50 a skin"* — instead of borrowing the first winner's "1 skin" as everybody's label.

> **What an ordinary member sees vs. what the commissioner sees.** On the standings and units screens a **non-commissioner's** prize-pool cards are titled **"…what you won"** and carry the line *"Only your own winnings are shown here — the commissioner sees the whole field."* The card only ever listed the viewer's own ledger lines; without that title it read like the whole field's results, so a member who won one pool looked to himself like he'd won every pool. **Commissioners see the wording unchanged.**

**Worked example — a scramble team's weekly pool.** A 5-unit skins pool, 8 players, 4 scramble teams. A scramble side plays one ball, so it enters **once**: the pool collects **4 × 5 = 20 units** that week, not 40. The units screen says so out loud — *"5 units each team, each week · 4 teams — a scramble side plays one ball, so it enters once."*

### Season Standings

- **Head-to-head and team leagues** rank on points: weeks played, wins/losses/ties, with a countback tiebreak (back 9, then 6, then 3, then 1).
- **Playoff weeks don't count** toward the regular-season table or the season prize pool, and the season prize pool settles only once every regular-season week is final.
- **Individual field leagues** run a **to-par season race**: every posted card's net score, converted to strokes against the par of the holes actually played, adds to a running total. **Lowest total wins.**

> **A field league is strict about attendance.** Miss a week with no card posted and you're marked **OUT** for the season. There is no "best N of M" cushion. The only way back in is the commissioner entering your card by hand — which brings its own real strokes with it, not a free pass.

**Worked example:**

| Player | Rounds | To par | Status |
|--------|--------|--------|--------|
| Alpha | 2 | +2 | — |
| Bravo | 2 | +10 | — |
| Charlie | 1 | +8 | **OUT** — no card week 2 |

After the commissioner enters Charlie's missing card — a real +9 round — Charlie sits at **+17 over 2 rounds** and re-enters the race *below* Bravo, not above him.

### Foursomes

**Field leagues** don't pair one-on-one. The week is split into balanced foursomes automatically.

- Groups of up to 4 (adjustable, default 4), drawn in balanced sizes — 9 players become 3/3/3, never 4/4/1.
- **Any active league member can start any group's round**, not just players inside that group. Most leagues have members with no Bad Golf account, and a foursome made entirely of those players would otherwise have nobody able to tap Start.
- Each card shows its player count, the names, **"· yours"** on your own group, and a status.
- **Head-to-head and team leagues don't use foursomes** — each pairing is its own round.

### League Dues, in Units

Bad Golf tracks and reports league units. It does not collect or hold anything.

- **One season entry, in units**, put into the season pool and distributed at the end. Set on the create screen.
- **Distribution structures:** **All to first**, **80/20**, or **70/30** — all three save correctly now. A tie for a prize place **splits that place evenly** — never a coin flip.
- **Weekly pools settle every week; the season pool settles at the end of the season.**
- The units screen shows a card per week naming that week's pools, a season card, and a running season total, with **Unit Totals** as the live who-trails-who summary.

**Worked example.** 8 entered players (of 9 on the roster — one is a designated sub) × 75 units = a **600-unit season pool**. Two teams tie for first under **All to first**: the 600 units split evenly across those 4 players — **150 units each**.

### Running a League (Commissioner)

Tap **"+ Create a league"** under **More → ⛳ League**. **The create screen asks for:** league name · start date (with a **start week** field) · league fee (the season entry, in units) · **"What do you play?"** (the format) · holes each week · **"How many weeks?"** (the 6–12 slider) · **"Playoffs at the end?"** · **"Commissioner is a player"** (on by default — off, you run the league without playing; you still get **▶ Start Week N** on the league card each week, and tapping your own row in Add players reminds you to flip the switch) · **"Let players post rounds they played on their own"** with a nested **"Accept rounds from any course"** switch · and the **fee reserve** — a percent or flat amount per player with a label, held back off the top of the fees. Tapping **Next** replaces the form with *"League created — opening the setup…"*.

- **Playoffs size themselves** once the roster is real — **top 2** for 8 or fewer players, **top 4** for 9 or more. Off, the line reads *"Whoever tops the season table at the end of week N wins the league."*
- Creating a league takes you **straight into setup**, never back to a list.
- **Split seasons and flights were both removed** from setup deliberately, to keep the create screen simple.

**The setup wizard**, in order: **Game → Players → Teams\* → Course → Schedule → Handicaps → Handicap rules → Dues and prize pools → Side games** (last). *(\*Teams only appears for a team league. A field league skips Schedule; an any-course league also skips Course and tees.)* Every **Back** is red and retraces the screen you were actually on, and a red **"Cancel setup"** sits under it on every step. The last button reads **Create league**.

- **Add players** — the pill reads "N players" and updates on every tap; a non-playing commissioner isn't ticked or counted.
- **Teams** — fun default names (Shank Redemption, Bogey Nights, Fairway to Heaven, Putt Pirates, Bunker Mentality, Mulligan Militia, Grip It & Rip It, Turf Surfers, Sultans of Slice, Divot Dynasty, Driving Ambition, Par Bandits); pick both players without the list closing; a full team folds to a green ✓ **Ready** row.
- **Handicaps** — a scramble league allows blank = 0.0; the "Apply from · Week N" picker is hidden until the season has started.
- **Side games** — a scramble league shows only **Long Putt, Long Drive and CTP**. The note reads: *"Side games are settled on the night between the players in the round. The league fee and prize pools are set separately on Dues and prize pools."*

- **Game** — changing to a game with a different fixture shape **clears any pairings already generated**. You're warned first, then routed into rebuilding the schedule.
- **Course** — required before the schedule can be built; picking one stamps every week that hasn't opened.
- **Handicaps** is the last required step before a league is playable, and finishing it routes into **Side games**, then **Dues and pools** — both used to be easy to skip.
- Every step is reachable later from **⚙️ Edit settings**, which carries full-width buttons for **Schedule**, **Course details**, **⛳ The game**, **🔀 League format**, **🎲 Side games**, **League fees**, **🔁 Update players** (with a Done button), **🛺 Configure carts** (tee times and a scorekeeper dot per group), **📨 Text everyone the link** and a **"Players submit their own card each week"** switch (on, the week screen shows only *Your card → Pick a round*), plus **Teams** on a team league. "Local rules" and "How rounds get posted" fold closed on entry.

**Schedule actions:**

- **Rebuild the schedule** regenerates the whole round-robin pairing set. There is no "reshuffle just this week."
- **Change the day** moves one week's date without touching pairings or numbering.
- The Schedule screen prints a round-robin **fit verdict** computed off the actual roster — e.g. *"8 players need 7 weeks to play everyone once. Over 6 you play 6 of the 7 rounds, so each player misses 1 opponent."*
- **Update players** and a sub flag (**🔁 name in for name** / **⚠ name is out, no sub yet**) appear on each week's card.

**Entering somebody's card by hand.** The commissioner's **"Save their card"** screen carries an optional **per-hole putts** box, shown whenever a putts or GIR pool is switched on. League cards now record per-hole **putts, GIRs and fairways**, so a hand-entered league round produces real statistics for that player instead of a bare score.

**The week, for the commissioner.** **Start Week / Open the week** on the week card, and **Start this round** on a match you aren't playing in, such as the final *(new)*. Cards post when the round finishes; if somebody closed the app too soon, they post when a player from that round, or the commissioner, opens the week; **[Pick a round] [Enter card]** beside every "No card yet" row (you can pick a round for any member); **Finalize** names anyone still missing a score — *"Dana Griffin and Marcus Deleon are missing a score for week 3. Finalize anyway?"* → **Finalize without them** / Wait. A finalized week reads *"This week is finished…"* with **Week N results**. Leagues where players post their own rounds get a **daily 9 am reminder** until the card is in and **close the week automatically** once every card is posted; everyone gets *"Week N is final. Tap to see the standings."* The last week flips the season to **complete**: the league card collapses to **League standings**, and **Full schedule** shows the read-only season.

**The standings screen** shows **Final standings** with a green "final · N weeks" pill on a complete season; a **Playoffs** card with three states (not built / built with "▶ Open week N — start it there" / 🏆 Champions) and the prize pool as fee × entrants − reserve; the units card as *League fees → Held back — ‹label› → Season prize pool (net)*; the **Matches** card with team names, net, 🏆 and a hole-by-hole **Scorecard**; and **Scorecards by week** — a team picker for team leagues, or per-week leaderboards with a player picker, "T5" ties, **Card** and **View all N cards — Week N** for field leagues.

**Deleting a league voids every round it launched — completely.** Those rounds come out of everyone's **Rounds** list, out of the shared recent-games and crew feed, out of every player's **Stats** and score history, and any **badges** they earned go with them. The confirmation says so: *"The rounds it launched are voided too, so nothing from this league is left in anyone's Rounds or Stats."*

> This is a **change from how it used to behave**. Deleting a league previously left every round it launched in place, and the old confirmation promised exactly that — *"The rounds people played stay in their own Rounds and Stats."* If you deleted a league expecting the rounds to survive, they no longer do.

### Known Limitations — Leagues

- **"Start next season" is not reachable from the app.** The rollover exists on the back end but nothing in the current interface calls it, so a commissioner cannot start next season today.
- **Side games vs. Dues and pools** is the most common source of confusion — see the box above.
- **Self-scheduled rounds are off by default** on every new league.
- **Longest drive can never be measured automatically** — the commissioner always picks that winner by hand.
- **No flights and no split season.** Standings run as one undivided table for the whole roster.
- **Playoff bracket size is automatic** and can't be set by hand.
- **There is no ringer card and no printable standings sheet.** The **"The season so far"** card that carried both — a **"Ringer card"** button and a **"Print a sheet"** button — was removed from the standings screen, and the ringer view itself has since been deleted.
- **There is no in-app switch for the public standings board.** The **"Share the table"** card and its **"Send the link"** button were removed, so a season can no longer be published to a link anyone can open — and a season that was already switched on before the card went away stays readable at its link. League members always see the standings inside the app either way; that was never what this switch controlled.

---

## Friends Tab

The Friends tab is your player roster and your friend network. It's free — the whole social layer is. *(The **Live now** list is on Home.)*

**Order on the tab:** Find a friend → Bad Golf users → **Player stats** (with the picked player's badges row) → Compare to a friend. The Player stats picker shows each player's profile circle and full name, with you pinned first as "(me)".

### Adding Players Anywhere *(new)*

Typing a name works the same way in rounds, tee times, tourneys, leagues and trips:

- **Accounts that match come first**, with picture, handicap, when they last used the app, friends in common and your own private note, so you pick the right person. Adding someone new is the last choice.
- **Two players with the same name?** The second one needs a one-word **nickname**, which shows instead of his name in that round, trip or event. His account, stats and profile name don't change. A player can set his own nickname under **Edit profile**; then nobody has to type one.
- **A new player** on a trip or tourney can be texted a personal link right away, or later from **Invite guests**. If a guest already has an account, tap **Check** to connect the two.
- Notes and phone numbers you add are only visible to you.

### Friend Requests and Invites

A friend request pops up with both players' pictures, his name and how many more are waiting; answer one and the next comes up. **✕** means *not now*: it stays in the **Friends** tab, where each request is a tile. A request waits if you have another screen open or are typing. A round invite shows who sent it, the course and everybody on the card.

### Friends List

- Shows all **accepted friends**
- Tap a friend's photo for their **profile card**: a **bigger profile photo**, handicap index & status, **recent rounds as round tiles** (tap one for its scorecard and games), a **close ✕ that stays in the top-right corner** as you scroll, **"View all rounds"**, **"Invite to next round"**, and (for guests with no email) **"📤 Invite ‹name› to claim these rounds"**
- **Add a friend:** the **"+ Add"** button opens **"Add a friend"** with a searchable crew list. Tap a player to send a request
  - Search is smooth — debounced, no strobing, results only repaint when they change, and the box has autocorrect/autocapitalise off with a search key on the keyboard
  - Where two accounts share an identical name, an unused duplicate (no rounds played and no sign-in for 60+ days) is **hidden**, so you only see the real person. A unique name is never hidden
  - The button disables on tap so you can't send two requests and two pushes
- **Accepting and removing a friend now tell you the truth.** Accepting used to say **"Friend added"** even when the write failed, and removing a friend could silently fail and the person would reappear on the next load

**Bad Golf users** (Friends and Everyone) is a board of player tiles.

### Find a friend

- **"Find a friend"** (the card at the top of the tab) shows pending requests from other players
- **A red pill on the Friends header** reads **"1 request ▾"** / **"N requests ▾"** when you have pending requests. Tap the header to expand to Accept / ✕
- An in-app **friend-request pop-up** appears when someone sends one, and a badge appears on the Friends tab
- Accept and they appear in your Friends list; you can then invite each other to rounds, see each other on Home's Live now card, and read each other's posts on the crew message board

### 👀 Live Now

The **Live now** card on **Home** (directly above Your rounds) is where you watch a friend play — one row per live round, with a **👀 Spectate** button. A round you're playing in shows **▶ Join** instead. *(It moved from this tab to Home.)*

### Player Stats — All Eight Tiles Tap Through

Open a player's card → **Player stats** (this also works from the leaderboard player popup). **All 8 tiles are tappable**, including **Rounds** (their rounds list) and **Lifetime Games** (their game history), plus GIR %, Fairways %, Putts, Avg score and the rest. A player with no data shows **N/A**.

**Game history is complete for friends.** Tapping a friend's units on the leaderboard, or **Lifetime Games** on their card, now lists **every** round they've played with games — including rounds you weren't in. It used to show only the rounds your own phone had seen, so a friend's Sunday round with another group was missing and the total under it disagreed with the leaderboard row. Both now read the same place.

### Crew Management

- The **"Crew"** section lists all players ever in a round with you (your shared roster), sorted **A–Z**
- Tap a player's row for their profile card
- **The Crew leaderboard never shows a self-reported handicap** — a player with no computed index reads **"N/A"**, not their TEMP number
- Leaderboard rows fall back to the person's account profile photo when their roster entry has no avatar
- **Removing a player from the roster is an admin function** — see [Admin → User Management](#user-management)
- **View** on a completed round in a player's rounds list opens the **💵 Games sheet**
- **Merged players show as one person.** When two spellings of the same player are merged, every phone shows one row with combined totals — in Friends, Bad Golf users, Friends & foes and every round, tournament, league and tee-time picker — on the next refresh, no force-close needed

---

## Courses Tab

**More → 🗺️ Courses.** Two things that used to live elsewhere:

### Find a course

Search any course in the library and open its **course page**: **👀 Preview course**, **⛳ Start round**, **▶ Flyover** and **🗂 Scorecard**, with holes · par · tees on one line (see *Course Preview* under GPS). A club with several courses asks which one you mean. A course's website and maps links open in a **new page** rather than replacing the app — on the phone, an in-app browser sheet with **Done**.

**Greens:** green outlines and slope colours are live on **10,900+ courses** across all 50 states. A course shows them only once every green is mapped with slope.

### Canada

**Ontario is in the course library** — over 600 courses, most with full GPS, scorecards, tees and ratings, shown with the province name (*Ontario*) in the pickers. More provinces are coming. A handful of Ontario courses near the Quebec border are listed under Quebec.

### Live holes across America

Fifty live course cameras — 45 across the lower 48 plus 5 in Hawaii behind **"Show Hawaii"** — each with a weather chip. The section starts collapsed and remembers whether you opened it. A cam's **🗂** button opens the real Course Preview when the cam matches a library course. Cams open in a new page.

---

## Admin Side Features

Admin features are accessed via the **Admin tab** (More → Admin; it appears only to admins). This section covers course setup, GPS mapping, the code-review queue, user management, and analytics.

*The Admin and Friends pages load about 10× lighter than they used to, and Admin no longer blocks on a stack of sequential cloud reads before drawing anything — the big course-library rebuild happens after first paint and the worklist and state dropdown refresh themselves when it lands.*

### How a User Becomes Admin

- An existing admin (or system operator) grants the **admin role** via the **User Management** dashboard
- The user must sign in to see the Admin tab
- **"Rename course"** and the other admin controls appear immediately for an admin who signs in mid-session — no app reload needed

**Admin permissions:** map courses (GPS) · edit pars and tee ratings/slopes · mark a course complete · delete duplicate courses · lock and unlock a state · work the code-review queue · manage user accounts · view analytics · see every group's card inside a tournament · manage tournaments they don't own · log a past round onto another account.

### 🌎 Where We Stand — the Whole-Library Snapshot

Directly under the **📊 Admin dashboard** button there's a card headed **"🌎 Where we stand — whole library"**. It is **button-triggered, never automatic** — it shows **"📈 Load global snapshot"**, reports live progress while it runs (*"Reading every mapped hole… 6,500 rows"*), then caches for the session with an **↻ Refresh**.

Once loaded:
- A **fairway-to-pin progress graph** with ticks at 25/50/75, the percentage centred, 🏌️ at your current position and 🏳️ at the goal, and a line reading *"8,732 done · 5,042 to go out of 13,774. Finish 5,042 more and we're holing out."*
- Four tappable tiles: **🚧 Incomplete · ✅ Complete · ❌ Code Review Reject · 🔎 In code review**
- **"📊 Most work left — tap a state"** — the top 12 states as mini progress bars sorted by work remaining; tapping one opens the Incomplete queue pre-filtered to that state

**The queues** open full-screen and are:
- **Searchable** — name, city, state code, state name or course id, multi-word AND
- **Filterable by state** — the dropdown is built from what's actually in that queue
- **Sortable** — **🗺️ By state** (sticky per-state group headers with counts) / **🔤 A–Z** / **⚡ Closest to done**

Every row opens the course detail screen and closing it drops you back where you were; the detail screen's Next/Skip sweeps the queue in order. Rows carry the same badges as the worklist — what's missing, `7/18 mapped`, **❌ Sent back** with the reject note inline, **🔎 In review**, **☑️ Signed off**, **⏭ Skipped**. Paged at 60 with **"Show N more"**; an empty queue reads **"This queue is empty 🎉"**.

> If any page of the scan fails you get a **⚠️ partial read** warning rather than mapped courses being silently reported as unmapped. **The admin dashboard's own course tiles are still state-scoped** and will not match the global snapshot.

### Course Library Management

**"Courses" card (Admin tab):**

**Search:** **"Search by course name or state…"** — searches all courses in the library, A–Z sorted.

#### The Four Status Chips

| Chip | Meaning |
|------|---------|
| **🚧 Incomplete** | everything that isn't complete |
| **✅ Complete** | passes the gates **OR** an admin has signed it off — **and** has no live code-review rejection |
| **🏁 Code Review Complete** | reviewed and closed |
| **❌ Code Review Reject** | reviewed and sent back for more work |

"Verified" is no longer a visible state. The underlying admin sign-off flag still exists and still protects a hand-checked course from automated sweeps — it just isn't a chip.

**Sort row:** **⚑ Incomplete first** / **🔤 A–Z (find duplicates)**.

#### What "Complete" Actually Checks

There is **one shared completeness rule** used by the list, the tally, the sort, the chips, the dashboard, the map pins and the detail modal.

A course is complete when it has greens mapped, rating and tee data, and a fairway target on every par 4/5. Beyond that, **seven gates** now apply:

- **Duplicate pins fail.** A course whose back nine carries the front nine's greens is flagged `duppins`
- **A mapping centroid more than 5 km from the course's own coordinates** is flagged `misplaced`
- **A placeholder scorecard fails.** Pars running strictly downhill — six 5s, six 4s, six 3s — are a card generated to hit a total, not a real one. *(A genuine all-par-3 card is not caught by this.)*
- **Pars that disagree with the mapping fail.** Under two-thirds agreement across at least nine holes where both a mapped par and a card par exist
- **A nine played twice passes.** A course passes if distinct greens ≥ holes, **or** every hole *h* and *h+9* share a green, **or** it's short by at most 2. "Same green" is measured in **metres** (a 30 m haversine threshold), not rounded coordinates
- **A live Code Review Reject outranks everything** — both the automated gates and an earlier admin sign-off. A rejection is the most recent human judgement, so a rejected-but-technically-complete course stays in the working list
- Either scorecard-trust gate leaves the course **Incomplete** until an admin signs it off

> **⚠️ Reading old incomplete counts.** The duplicate-pin, misplaced-mapping and par-disagreement gates were computed and then **dropped on the floor at both call sites — they had never once fired.** They're wired through now, which is also why the admin list and the course-detail modal used to disagree. **No rule or threshold changed**; the counts jumped because the honest number was finally being shown.

> **⚠️ Known bug — a whole small state can suddenly read Incomplete.** The worklist fetches GPS data in **chunks of 40 course ids.** If a chunk errors or comes back empty it's left uncached so it retries next load — but the *current* render reads 0 greens for every id in that chunk. Alaska has 17 courses (one chunk), which is exactly how "AK shows 14 incomplete" appeared when the truth was 17 of 17 complete. **Reloading the Admin tab clears it.**

> **A course can be in code review AND on the Incomplete list at the same time.** That's intended — code-review status and completeness are independent flags, and a queued course still fails the completeness test.

**Admin-verified courses are excluded** from the placeholder and par-disagreement lists as well as the Incomplete count, so reviewers aren't shown courses they've already signed off.

**"Mark complete" also closes the open review entry.** Before, a rejected course that a reviewer fixed and marked complete stayed in the reject list and was read straight back as Incomplete — press the button, nothing happens. It now resolves the open review entry with a note recording who closed it. *(Unverify is deliberately left alone — reopening a review is a separate decision.)*

**Duplicate detection & cleanup:**
- Automated duplicate finder flags courses with identical/similar names
- **"Hide duplicates"** temporarily hides suspected dupes
- **"Show map view"** puts courses on a map
- Distance triggers are tuned at **2 / 5 / 15 km**, and par-mismatch and distance checks are **skipped entirely for wired multi-nine / multi-course ids**, where a mismatch is guaranteed and meaningless

**On every course card:** **"🕘 Review history ›"** (an orange link on any course with a code-review entry) and **📎 Attach**.

**A separate "orphan scorecards" tab** holds the ~184 scorecard rows with no matching course library entry — the app can never display them. They're **excluded from the Incomplete counts** because they aren't work in the ordinary sense; each needs either its library row restored or the card deleted.

### 🔒 State Lock — Freezing a Completed State

**Where:** Admin tab → Course worklist, directly under the state picker.

- **"🔒 Lock <State> — mark complete & freeze"** — locks it, with a note
- A locked state shows a red banner **"🔒 <State> is LOCKED"** with **who** locked it, **when**, and their **note**, plus **"🔓 Unlock"**
- Locked states carry a **🔒 prefix in the state dropdown**

**What the lock stops** — *all admin data writes for that state*: course edits, GPS mapping, deletes, renames, the tees and pars editors, complete/skip toggles, three-nine wiring, and imports/sweeps. A **nationwide import skips locked states and processes the rest**, and the import log lists what it skipped.

**What the lock does NOT stop** — **scoring, side games, and final standings are completely unaffected.** Players use a locked state's courses exactly as normal. Code-review flags and missing-course reports are still accepted.

**Unlocking** requires **typing the state name**. Both the lock and the unlock are written to the audit log.

> ⚠️ The lock is an **app-UI marker, not a database constraint** — a direct database write bypasses it. Treat it as policy, not enforcement. The lock table can also lag your toggles in the UI, so **re-check the lock screen after a bulk toggle.**

### 🔎 Code Review Queue (with Full Audit Trail)

Every review entry carries a permanent, **append-only** history.

**The four states, and exactly what each means:**

| State | Meaning |
|-------|---------|
| **Incomplete** | courses we're certain we can't fix from what's left |
| **Code Review** | Kevin fixed something and submitted it to us to review |
| **Code Review Reject** | we reviewed Kevin's submission and sent it back for more work |
| **Complete** | every complete course |

> **A course's bucket follows its LATEST entry.** It used to be decided by "does any entry ever carry this status", so once a course had ever been rejected it was pinned to the Reject chip permanently — Kevin marks it Complete, a new entry is appended, and the chip never moves. Measured live: **111** courses whose latest entry was a rejection versus **129** showing as rejected — **18 stuck**. The same fault in the pending set was worse: one stale `new` entry dropped a course out of the working list entirely. **No data was migrated — the filing history was always intact, it's just read correctly now.**

> **Re-submitting a rejected course moves it out of Reject immediately.** All three write paths — the one-tap flag, the full review form, and the **🆕 / 🔍 / ✅ / ❌** status buttons — re-derive every chip bucket at the moment of writing. The quick-file path used to add a course to Code Review **without removing it from Code Review Reject**, so Kevin watched it sit in both. Closing the queue modal repaints the worklist.

> **A Code Review count of 0 is correct, not a bug** — it means nothing is currently awaiting our review.

**On each card:**
- **"🕘 History (n)"** — a full-width button on every card
- **"📝 Log work"** — on open items
- **"📎 Attach"** — attach a scorecard photo, on the admin worklist row and on each queue row. *(You still can't attach from inside the code-review **submission** form itself.)*
- **"last update <when> by <who>"**

**The history sheet** opens with a red **"⏭️ Still needed"** panel showing the most recent outstanding ask, then the full timeline. Footer buttons: **"💬 Add a note"**, **"📝 Log work"** (three fields — *what I fixed* / *what I couldn't do and why* / *what's still needed*), and **"📋 Copy full history"**.

**Rules:**
- **A note is REQUIRED** to both **"✅ Mark complete"** and **"❌ Send back."** The status taps stay one tap
- Kevin has full visibility and **can reply in the same thread**
- Events log automatically when a review is filed, on status changes, on notes, and when a **photo is attached to a course**
- Queue items carry a **proposed correction**, not just a finding, so the reviewer's job is a decision rather than an investigation
- Categories in use include `scorecard`, `wrong-course`, `wrong-course-mapped`, `nine-hole`, `gps`, `possible-duplicate`, `duplicate` + `data-integrity` ("merge, do not delete") and `pars conflict`. Some entries carry explicit **"DO NOT DELETE"** corrections and **"WARNING: one of these two courses HAS BEEN PLAYED"** flags

### 📥 Course Request Queue — New Courses and Re-Maps

Players can ask for a missing course or report one mapped wrong. Requests move through three steps, and the inbox on **Home** shows each admin only the step that is theirs:

1. **NEW (open)** — Tyler maps or fixes the course, then taps **Mapped → Kevin**. Re-map requests come to the mapper too.
2. **REVIEW (mapped)** — Kevin checks it and taps **Approve** (the golfer gets the in-app notice) or **Send back**.
3. **DONE (resolved)** — **Email ‹name›** opens Kevin's own mail app with the thank-you written; tapping it stamps *emailed*. Apple "Hide My Email" addresses can't be emailed and say so.

Each card shows the requester's name and sign-in email with a Copy button. The queue has **Open / Resolved** tabs and a resolution note on every item. Only open items and items waiting on review appear in the inbox.

#### 🔢 Card Fixes — Par and Hole HCP *(new)*

When a player fixes a par or a hole handicap on the Score screen (**Fix the card**), the request skips step 1 and lands straight in **Kevin's Review** tab. Kevin gets a push (**"Par fix to review"**, **"Hole HCP fix to review"** or **"Par + HCP fix to review"**) and an inbox item.

- **The card shows:** the course, who sent it, the round code, the tee, their note, then a block for **Pars** (each change as a chip, e.g. **5: 4 → 5**, the total, e.g. *par 71 → 72*, and the new card with the changed holes highlighted) and/or **Hole handicaps** (e.g. **5: 13 → 7 · 7: 7 → 13**, plus the new 1–18 card).
- **Approve** writes the new pars and/or handicaps to the course's card **for everyone** — a deliberate save, the same as the Pars Editor. If the tee the player was on has its own handicap card, that tee is updated too; for pars, any tee card that showed the same wrong number is updated and a tee that legitimately differs is left alone. The player gets **"Par fix approved ✅"** (or the matching title) and a thank-you message.
- **Reject / Send back** leaves the course alone; the player is told, and his round keeps his fix.
- **No thank-you email** step for card fixes.
- **Check before approving:** if the course card has a different number of holes than the fix (a 9-hole round on an 18-hole card, for example), Approve stops and asks you to use the **Pars Editor** instead.
- **Who can send one:** anyone in a casual round; in tournaments and leagues, only the commissioner (and event admins / co-commissioners).

### ⛳ Green Mapping Queue — Tracing Greens (Kevin) *(new)*

Green outlines come from map data and lidar; where a course is missing **1–3 greens** it lands in **Admin → ⛳ Green mapping queue (N)**. Tap a course and each missing hole opens straight into **Green view with the trace tool**:

- **Tap around the edge of the green** (at least 5 points) → **Save green**. **Undo** steps back a point, **Cancel** drops the trace. The hole is removed from the queue as soon as it's saved and the next missing hole opens; after the last one, the app offers the **next course in the queue**.
- **Saving a trace also fixes the hole's GPS:** the hole's green centre moves to the middle of your outline, and Front / Back become the outline's nearest and farthest points from the tee, so the yardages match what you drew. A toast says how far it moved when it mattered.
- **🛠️ Re-map hole** (beside Trace / Re-trace) runs the tee → target → front → back taps on the current hole without leaving the tool, then brings you straight back to Green view. If the green moved, the hole opens into tracing again; if your outline still sits on it, it's kept.
- **🚩 Mapped wrong** sends the hole to the **Re-map requests** queue (with a note) when the whole hole is wrong — tee on the wrong hole, a nine-hole course mapped as 18, a course that no longer exists.
- Tracing and Re-map hole **write through a State Lock** — they are deliberate one-hole admin edits. Everything else the lock covers stays locked.
- A missing green never makes a course incomplete; a course missing **4 or more** greens is simply off for greens until it's mapped.

### ⛰️ Slope Needed Queue *(new)*

Every traced green waits here until slope is added from lidar — **Admin → ⛰️ Slope needed queue (N)** lists the courses and holes. Ask Claude to **"pull the slope queue"**: greens get their slope grid, and a course goes live the moment every hole has an outline and slope. Greens where the lidar reads over 10% across the green (bad data) or where there is no lidar at all are marked *Slope unavailable* and that course stays off. Nothing runs by itself.

### ✍️ Feedback Inbox

Player feedback from **"✍️ Share feedback"** — message, topic and any attached screenshots — lands in the **Feedback inbox** card on the Admin tab. *(Email/SMS alerts for new feedback are on hold.)*

### Guided Verify Hub

The **Guided Verify Hub** is the step-by-step interface for mapping and completing a course.

**Opening a course:** tap a course card in the library. **🗑 Delete course** removes a bad/duplicate course straight from the hub (with confirmation).

**Five steps:**

1. **Details** ✓ — course name (editable), city & state, optional phone & website, ✏️ **Rename course (admin)**
2. **Rating & Tees** ✓ — **Edit tees**; requires at least 1 tee with a valid name, rating (40–90), slope (55–155)
3. **Pars** ✓ — **Edit pars**; par for each hole (1–18), must be 3, 4, or 5
4. **GPS (Tees, Greens, Targets)** ✓ — **Map course**, the **4-step wizard**: **Tee box** → **Target** → **Front of green** → **Back of green** (mid-green computed). Auto-advances to the next unmapped hole; **🗑 Clear hole** wipes a hole's mapping
5. **Fairway Targets** ✓ — every par 4/5 needs a **target**; **🎯 Set / Update the fairway center (target)** adds or moves one on any hole

**Complete gate** — the course reads complete only when ALL of: greens mapped and passing the pin/placement/scorecard-trust gates · rating & tee data filled · a fairway target on **every par 4/5** · no live code-review rejection.

**Force-verify** deliberately allows signing off an incomplete course. The banner tells you which: **"🔒 Verified — locked (still incomplete)"** in amber when the course isn't actually complete, instead of claiming "Saved & complete."

### Mapping a 27- or 36-Hole Facility (Nine by Nine)

- The facility shows its **true expected total (27 or 36, not 18)**
- The mapping picker is **nine-first** — one full-width row per nine with its own live progress, e.g. **"Champions · 4/9 · 5 greens left"**, with a green dot when a nine is done
- The old 18-hole loop buttons live behind **"⚙️ Or map a full 18-hole loop ›"**
- The worklist card gains **per-nine chips** (grey / amber / green) that tap straight through to mapping that nine

> **Do not rebuild nines from scratch.** Map each nine **once** and the app assembles every 18-hole combination itself. A three-nine **round** is still 18 holes.
>
> **Same greens ≠ same holes.** A course with 9 greens but different pars per loop is a real 18 and must not be trimmed to a nine.

**⚠️ Per-nine GPS rows are mandatory.** Admin rolls a wired 27-hole facility up from **per-nine `<id>#<nine>` rows**. When wiring a facility, the config key must be the library id and the nine keys must match the existing `<id>#<nine>` rows exactly.

> **A wired multi-nine reading "Not mapped · 0/27" was a display bug.** The completeness number came from a blank per-nine rollup while the map preview drew a stale 18-hole base row — so a course read "not mapped" on the list and looked fully mapped when you opened it. The list re-fetches per-nine records now instead of trusting placeholder cache entries, and the detail modal fetches the per-nine rows it's missing. **101 wired facilities were reachable by this; only 2 were genuinely unmapped.** Those 101 still carry stale 18-hole base rows — harmless, but don't let a future audit mistake a base row for a real mapping.

> **⚠️ The multi-nine builder can persist a config that overrides a good scorecard.** A config saved with placeholder pars (every hole a 4) and zero yardages **silently outranks a correct 18-hole card**, because three-nine courses take their ratings from the config rather than the card. The bad configs found so far were deleted by hand; **a validity gate rejecting uniform pars or all-zero yardages is an open follow-up, not shipped.** Check any config you save.

**Multi-course facilities are different.** A club with several full 18s (Bethpage Black / Red / Blue / Green / Yellow) is **not** rolled up the way a three-nine is — each course needs its own GPS rows, its own mapping and its own scorecard. Consolidate the facility to **one library entry with a picker**, and retire the generic catch-all entry. Facility-course GPS rows key as `base:key` with a colon; per-nine rows as `id#nine`. Wiring a facility without moving the existing mapping to the colon key orphans it.

**Courses sharing pins may be an unwired multi-course facility, not a mapping error.** The fix is to wire the facility, not to "repair" the map.

### Rating & Tees Editor (adminEditTees)

**List of tee boxes**, each with **tee name**, **rating** (decimal), **slope** (integer 55–155), and **reorder** arrows.

**Actions:** add new tee · edit any tee · remove tee (×) · **Save tee boxes**. Error checking: names required, rating 40–90, slope 55–155.

**Women's rating/slope per tee:** tap **"+ Add women's rating/slope"** on a tee row to reveal **W Rating** and **W Slope**. Tees that already have them show a **"♀ Women's"** marker. These feed the gender-aware handicap math.

**Auto-fill from BlueGolf:** **"🟦 Auto-fill from BlueGolf (paste link)"** — tap **"🔎 Research course"** first (it opens BlueGolf), find the course, copy the web address, paste it here. The app fills every tee's label plus **men's and women's** rating/slope. Only accepts a real `bluegolf.com` link.

**Reverse nines:** **"🔄 Reverse nines (flip front ↔ back)"** swaps front and back for courses that play the nines in the opposite order.

**Your typing is saved** — reopening the editor refills what you had typed with **"↩️ Restored what you were typing."**

> **Two admins editing different courses don't overwrite each other.** Course cards are stored in shards of ~90 courses and each save used to rebuild the whole shard from memory, so two admins editing *different* courses in the same shard silently lost one edit. Saves are read-merge-write now.
>
> **Edit course data while online.** An offline edit can report "saved" and be lost on restart.

### Pars Editor (adminEditPars)

- **Holes 1–18** as two 9-hole rows with running **Out / In / Total** par
- **PAR** — **tap a hole to cycle its par** (3 → 4 → 5 → 3); no keyboard needed
- **HANDICAP / stroke index** — a typeable number box per hole (1 = hardest … 18); a **"duplicate values!"** warning shows if two holes share the same SI
- **Save pars** persists changes and keeps existing tees
- **Card fixes from players** arrive in the Course Request Queue's Review tab and are applied with **Approve** — see [Card Fixes](#card-fixes-par-and-hole-hcp-new)

> **House convention: a nine-hole course stores stroke index 1–9, not the odd 18-hole values.** Some sources publish a nine's SI as 1,3,5…17. Imported values must be rank-compressed; writing raw values breaks handicap stroke allocation. (134 courses were carrying 18-hole values on a nine, which handed a 9-handicap 5 strokes over the nine instead of 9.)

### Per-Tee Par / Stroke Index — Importing It

Per-tee par and stroke index (the ladies'/senior par feature described in the player section) arrives through the course importer at **`?courseimport=1`**. There is **no in-app per-tee editor.**

**Two rules that must not be broken:**

1. **Every course must lead with its men's/card row.** The importer takes the course card from the first row it sees and only attaches an override when a later row differs — so leading with a ladies' row silently makes the ladies' card the course card for everybody.
2. **A par spread of 4 or more strokes across tees is not a ladies'/senior par difference.** It's a separate short or executive layout being listed as a "tee", and it must never be imported. Real per-tee differences are **1–3 strokes**.

### GPS Green Mapper (4-Step Wizard)

**4-tap workflow per hole** (the banner tells you what to tap next):

1. **Tap the TEE BOX** — "Pinch to zoom in close first"
2. **Tap the TARGET** — the middle of the fairway / ideal landing point (also saved as the hole's fairway center)
3. **Tap the FRONT of the green**
4. **Tap the BACK of the green** — mid-green computed automatically

**After the 4 taps** the hole is marked mapped and the system auto-advances. The **hole picker** (◀ select hole ▶) jumps to any hole to remap it; **↩ Undo** steps back one tap; **🗑 Clear hole** wipes that hole's saved GPS.

> **⚠️ Mapping no longer risks another admin's holes.** Every hole you map does a read-merge-write against the cloud row — but a **failed read used to be indistinguishable from "there's no cloud row yet"**, so the app would write your local holes over a row that might hold 18 holes somebody else had just mapped. It ran unattended on a 15-second timer, on boot, and on every reconnect — exactly the flaky course wifi that caused the failure in the first place. **If the cloud row can't be read, nothing is written**; the course stays parked in the dirty queue and retries. Mapping the *first* hole on a course with no cloud row still writes normally.
>
> **Clearing a hole while offline now fails loudly** instead of being quietly undone by the next sync, and the **"Hole N GPS cleared — re-map it with the 3 taps."** toast doesn't fire when the server never heard about it.

**🧭 The compass** *(admin mapping sessions only):* a 46px translucent dial in the **bottom-right**. **Red needle = north**; a **gold tick on the rim = your device's own heading**. **Tap the dial to snap the map back to north-up** — that tap is also what grants heading access on iOS, so no permission prompt fires just from opening the map.

**On-hole setup panel:** per-hole nav (◀ ▶) · **🎯 Set / Update the fairway center (target)** on **every** mapped hole including par 3s · **🗑 Clear this hole** · **▾ Minimize** / **⤢ Show options** · **Done mapping**.

> **No phantom lock-screen card.** Admin mapping, fairway-target mapping and Course Preview don't raise an Apple Live Activity as if a round had started.

**Admin overlays fit a phone** — the four admin overlays that had no safe-area inset (title row and **✕ Close** clipped by the notch) are fixed, the dashboard's sticky header no longer sticks under the notch, the admin grid is pinned to two columns, and there's a 360px breakpoint for the par/SI editor.

**"🛰️ Open GPS admin map" works from the admin screens.** The map used to open *behind* the admin modals, so the button looked completely dead. It now stacks above every admin dialog but below toasts. Normal gameplay stacking is untouched.

> **Four taps also fix a hole from the green-tracing tool** — see *Green Mapping Queue* above for **🛠️ Re-map hole**.

### Fairway Center / Target Mapping (adminFwcCourse)

Two ways to set a target: **during mapping** (the wizard's 2nd tap) or **from the GPS admin map** via **🎯 Set / Update the fairway center (target)**, which appears on every mapped hole including par 3s (a par-3 target is harmless — the rangefinder always aims a par 3 at the green).

Tap the ideal landing zone and a **draggable target marker** drops; the auto-advance flow steps through only the holes still missing one. Players see it as a green dot. **Only par-4/5 targets count toward "complete."**

*Bulk target fills are additive — an existing target is never replaced.*

### GPS Map Pins (Admin View)

**Numbered hole pins** (drawn during a map session — a gap in the numbers is the missing hole): **blue square** = tee, **green circle** = green. On the library map view, complete courses pin 🟢, mapped/needs-targets 🟣, partial 🟠, no GPS ⚪, possible duplicate 🔴.

**Admin-only map controls:** **"🗺 Show/Hide map view"** · spectate any round · GPS override buttons.

**"🛰️ Open GPS admin map — fix a hole"** opens the course map with hole pins, fairway-center dots, status colours and the 🧭 compass. In the `.map-only` admin layout the live FRONT/MID/BACK bar is hidden, the current hole's **PAR** shows upper-right, the options box is bottom-centered, and a **Done mapping** button exits and saves.

### "Research Course" Button (adminPrepCourse)

**"🔎 Research course — USGA · 18Birdies · BlueGolf"** opens three reference tabs so you can find a course's real rating, slope and scorecard.

#### Source Hierarchy — Which Witness Wins

This is a deliberate asymmetry, recorded so nobody "corrects" it:

- **Ratings and slope: the USGA is the issuing body, so it wins alone**, even when a publisher disagrees. Pull nine-hole splits from the USGA NCRDB (`ncrdb.usga.org/courseTeeInfo?CourseID=<id>`) — it publishes per-nine numbers, which is exactly what a three-nine needs, no factoring required
- **Pars: GolfPass is only a publisher and needs corroboration.** On 138 courses where independent sources could judge, GolfPass was wrong about **1 time in 6**. Its scorecard page and its course-layout geometry never once disagreed with each other, proving they're a single source, not two
- **stymie.golf and freegolftracker.com are re-publishers** — they agreed with GolfPass 100% of the time in testing and **cannot count as one of the two independent witnesses** needed to overrule it
- **Provenance rule:** a third source only counts if it's genuinely independent. If our GPS data itself came from that source, the two agreeing is circular and is not evidence
- **A card is rewritten only when two GolfPass-independent sources agree on the entire par list**

**Two traps to watch:**
- GolfPass labels each page of a 27-hole facility a "9-hole course" but attaches the **18-hole combination** rating — importing that roughly doubles every rating
- Some clubs publish their **women's** ratings on their own site without labelling them; importing blindly silently corrupts men's handicaps

**Check the arithmetic before trusting a scanned scorecard.** Each tee's 9 holes must sum to the printed 9-hole total, and two nines must sum to the printed 18-hole total. One club's own published card image turned out to be spliced — **and GolfPass carries the same corrupted layout**, so importing from GolfPass inherits the error.

### Scorecard Image Links & Viewer (adminSetScorecardImg)

**Add / replace:** on the course card tap **"🖼 Scorecard image — view / add link"** and paste a **URL** to a scorecard photo/scan. There's also a **"🖼 Scorecard images ›"** Google Images link to go find one.

**View:** **"🖼 View real scorecard"** opens the saved image **full-screen** while you key in pars/ratings. Attaching a photo to a course is **logged into that course's code-review history** automatically.

*Scorecard images and event images now actually sync to the cloud — they, and the course skip list, were flagged as shared but never registered as shared, so saves reported success while writing nothing.*

### Admin Analytics Dashboard

**Every tile is clickable — 26 drill-downs.** Tapping a tile opens a searchable list of the underlying records (a filter box appears over 12 items, capped at 400 with an honest "showing the first 400 of N"). Course rows deep-link into the course detail screen, so "326 needs GPS" is a working worklist.

> **⚠️ Re-read any dashboard figures you recorded before v965.** "Rounds played," "Rounds completed," "Holes played," "Avg score," "Active players" and "Live rounds now" used to be built from **the signed-in admin's own personal roster and recent list** — two admins saw different numbers for the same app. They all scan real game rows app-wide now.

Other corrections worth knowing:
- Round completeness is **round-level** (a four-ball where one person quit at hole 6 used to log as unfinished)
- **Avg score counts only full 18-hole cards**, and the tile says "over N full 18-hole cards"
- Period-over-period deltas used to compare a partial current month against a complete previous one — fixed, and the header says **"(so far)"**
- Course tiles count only the **scoped** courses and the header names the scope (e.g. "· Michigan only")
- **"Duplicates flagged"** counts extra copies rather than originals too
- **"↻ Refresh"** actually refreshes the course section

**Three real sections replaced the old "Coming soon" block:**
- **Platform & adoption** — iOS accounts, Android accounts, builds in the wild, platform split, with an honest denominator in the header ("N of 102 accounts reporting") because only builds carrying telemetry write those fields
- **Retention** — D1 / D7 / D30 computed in-app; accounts not linked to a player are excluded from the denominator rather than counted as churned
- **Needs an outside connection** — the genuinely unavailable metrics with the precise reason each: App Store downloads need a server-held App Store Connect key; revenue/MRR doesn't exist because nothing is gated; crashes-by-version needs a crash SDK that isn't installed

### User Management

**"Users & players" section:**

**Search:** **"Search by name or email…"** — searching by **email** works. The Users list shows email, avatar, signup date and Pro status.

**User actions (per row):**
- **Reset password** — send a password reset email
- **Make Admin** / **Revoke Admin**
- **⭐ Pro: ON / ☆ Pro: off** — per-account Pro entitlement, recording who granted it and when. **Nothing in the app is gated today.** Admins are always treated as Pro, and a failed read never downgrades someone
- **🔗 Relink player** — re-point this user's `my_player` at the correct surviving roster name
- **📝 Log a past round onto this account** — **admin role only; commissioners cannot use it.** This control was live in the UI for a long time with no backing function behind it, so it had **never worked** (it did fail loudly, naming what was missing). It's installed now. Repeating the same round code is a no-op, so a double-tap can't write the round twice
- **Delete** — remove the user account entirely (confirms)

**Account linking:** users who sign in are auto-linked to a player by name match; **Unlink** and **Link to player** let you correct it by hand.

**Duplicate player detection & merge:** the **Merge duplicate players** modal combines two player records — choose which keeps the name/handicap/photo, the other's rounds and scores transfer to the survivor, any user pointing at the merged-away player is **auto-repointed**, and the merged player is removed. **The merge preview lists the accounts it's about to rename.**

> #### The identity rule: verify by EMAIL, never by name
>
> Email is the only key that reliably identifies the same person across rosters — measured, an email reaches **22 rosters on average**, a roster-entry ID reaches **1** (one person carries ~11.5 different roster IDs). So:
> - Stamp the surviving **email** onto that person's roster entries
> - Never rely on the roster ID for cross-roster matching
> - Never infer identity from an OAuth profile name — confirm with the person
>
> The merge tool used to repoint by name, which meant one admin merging two same-named strangers could reassign an unrelated person's account. It repoints by stable identifier only now.

> #### Why "I already deleted that player and he's still there"
>
> - **A name-only delete cannot remove a player who has an id.** Tombstones match on `pid:<id>` for any entry that carries one, and only fall back to the name for legacy id-less entries
> - **The player-upsert runs on every round start and un-tombstones players**, so cleaning rosters alone brings the name straight back. The old round that seeded the name has to be dealt with too
>
> There is **no self-serve merge in the app** — every nickname split has required a hand-written database merge by an admin.

**Roster Cleanup** merges duplicate-name entries — run it when players report a stranger's round showing up in their list. (Tell the player to remove the row with **"×" → "Just my list"**, never "Delete for all.")

*After a merge or a roster cleanup, a phone still showing the retired name is holding a cached roster — a force-close and reopen clears it on the next sync.*

**Crew board moderation:** admins can edit or delete any message. Deleting a message that has replies removes the whole thread.

### Profile Privacy — What Changed and What It Breaks

- A normal signed-in user sees **only their own profile row** (their own phone, clubs and handicap still show in Settings)
- Names for friend search, leaderboards and round participants come from a **restricted directory** exposing name, avatar and handicap fields and **no phone, role, clubs, shots or email**
- Anonymous callers get nothing
- **Admin screens are unaffected** — user management and player merge still list all accounts and phone numbers

> **Failure mode to watch:** a denied read returns an **empty list, not an error**. If friend search or player names ever come back blank for a non-admin, that's the symptom. **Four accounts still on builds older than v991** will lose cross-user name lookup until they update — one on iOS and three on Android. All four can update now.

> ⚠️ **The repo file `Tournament_read_access.sql` must never be run.** Its own header claims it's safe to re-run. Running it today would make **every tournament, roster, group, pairing and standing readable by every signed-in user**, silently and with no error. Treat it as HISTORICAL — DO NOT RUN.

### Commissioner Actions That Used to Misfire on a Bad Connection

A whole class of admin and commissioner actions treated a **failed database read as an empty result**, which is the worst possible default on course wifi. All of these now refuse the action and say so:

| Action | What it used to do |
|--------|--------------------|
| **Launch a day's rounds** | If the group-members read failed, **every group was skipped** — no rounds, no group codes, no message. The commissioner tapped launch and nothing happened. It now refuses outright: **"Couldn't reach the groups — nothing was launched"** |
| **Notify all players** | A failed read **re-invited the entire field**. It now sends none |
| **Move a player into a slot** | A failed read collapsed the next slot to **1**, colliding tee order. The move is refused |
| **Persist standings** | A failed read inserted **duplicate match rows**. The persist aborts |
| **Remove a player** | The post-delete verify read could fail and the function still reported **"removed"** |

The same class of bug is why a number of player-facing toasts used to lie about saving — accepting a friend, removing a friend, posting a comment, accepting an invite, bragging to the crew feed, joining a round, and changing stats visibility. They tell the truth now.

### Deleting Courses, Rounds and Data

**Course deletes:**
- **Removals only stick via the tombstone overlay.** Removing an entry from the library additions blob does *not* stick, because clients union the cloud copy with their local cache. **Always write both the deletes list and the locked list.**
- **A tombstone alone does not stop a course surfacing** — its **contact and GPS rows must be removed too**
- Renaming a **seed** course that isn't in the additions blob requires the **name-override map**. A database-side rename deliberately doesn't touch the GPS mapping table
- Deleting more than **25 course cards in a single save** is refused as a suspected partial read
- **A course's visibility comes from the library plus the delete overlay** — not from whether a scorecard exists. A deleted course keeps its pars and tees so it can be restored, which means **any audit counting "courses with missing data" must exclude the delete overlay first**, or it counts the graveyard
- **A mapped course can be invisible to search.** The searchable library is `seed + additions − deletes`, but GPS mapping lives in a separate table the delete filter never touches. Courses with **no state on record** also vanish whenever a state filter is set; a text search brings them back

**Round deletes:**
- **A tombstone is what actually hides a round on every device** — the row delete is just cleanup
- Round deletion is **owner- or admin-only**. Rounds created before v991 have no recorded owner, so **only an admin can delete those rows**
- **Bulk writes from a non-admin account are capped at 25 rows per request.** Legitimate app behaviour never exceeds it; admin and server-side operations are exempt
- **The course delete/verified lists are admin-write only.** The code-review queue and state locks are deliberately excluded so Kevin can keep writing them without an admin role
- The admin **Delete round** dialog doesn't destroy the round when you dismiss it — Cancel, backdrop tap and Escape all used to resolve to the "Just my list" branch *after* the round had already been discarded

### Rules for Data Audits and Bulk Operations

These are the standing rules learned the hard way. They belong in any sweep, import or audit.

- **`userEdited: true` protects hand-entered course cards from a state re-import.** Kevin's 17 minutes of Bethpage par/tee edits were destroyed by an override-mode sweep with no backup covering the window — the third documented instance of that failure class
- **Take a GPS snapshot BEFORE any destructive sweep.** One sweep cleared 401 pins and the only backup was taken *after* the clear
- **A database write that times out may still have committed.** Treat a timeout as *unknown*, not *failed* — verify every effect by counting residue before retrying anything non-idempotent
- **Resolve a course card as shard-then-monolith, never whichever copy the query returned.** Reading the legacy monolith produced a phantom "65 courses lost their pars across 19 states" finding that nearly triggered a 679-course "restore". Correct precedence showed **0 pars lost**
- **A cloud read that fails must not be blind-written over.** The guard is symmetric now across the course map, name overrides, detail overrides, queue attachments, state locks, import progress **and per-course GPS mapping**
- **Never batch-clear on a heuristic alone.** Individual verification flipped 5 of 81 wrong-map calls, which would have destroyed 5 correct maps
- **Log what a sweep skipped.** A silent cap reads as "we covered everything" when it didn't

**How to prove a GPS map is on the wrong course:**
- Comparing GPS centroids for proximity produces false positives (Winged Foot and Quaker Ridge genuinely sit 1 km apart)
- The reliable test is whether two courses **share actual hole coordinates** — any hole whose green centroid matches another course's to 6 decimals means one map was copied from the other
- **Geocode the course's library pin, not just its map.** In 9 of 13 checked cases the pin was correct and the map was the copy
- Evidence bar for calling a pin wrong: **more than 500 m** from the nearest mapped green
- **A course with no coordinates can never be distance-checked**, so a wrong mapping on it is invisible forever — backfilling coordinates from the centroid of its own green pins is what makes the check work at all

**Re-mapping requires three gates, and no pin is ever forced:**
1. A **qualifier match** — an East/West/North/South/colour/designer token in the library name must appear in the source slug
2. A **2 km geo check** against the library coordinate
3. A **sibling-duplicate check** rejecting any centroid within 250 m of an already-mapped course

Anything that fails goes to the code-review queue **with its actual reason** rather than being pinned anyway.

**Duplicates: what is and isn't evidence**
- **Matching name + yardage + rating is a SCREEN, not proof.** Bobby Jones GC exists in Sarasota FL *and* Atlanta GA, 745 km apart; Tam O'Shanter CC exists in NY and MI, 848 km apart. A `-2` id suffix means nothing — 8 of 9 such pairs were different courses in different states
- The reliable test is **GPS centroid distance cross-checked against the course's own contact address.** If the map drifts from the address, it's a **mis-map to re-map, not a duplicate to delete**
- **Before merging same-named entries, check the scorecards, not the names.** Of 138 "same course twice" groups, 16 were pairs of 9-hole cards and 33 had different par arrays. Only 82 were true duplicates — name-based dedupe would have destroyed 49 groups of real courses and real nines
- Some pairs must be **merged, not deleted** — a doubled-nine re-import with exactly halved ratings, or a men's/ladies' tee split where the second card holds tee rows the survivor lacks

**Junk entries: what is and isn't evidence**
- **"Having a scorecard" is the only reliable junk signal — not the name.** Filters on "Golf Center", "Golf Club & Fitness" and similar wrongly flagged 19 real courses. Reese Golf Center was deleted on exactly that heuristic and had to be restored — it's a full 18-hole regulation par-72 course
- Delete on the **absence of a scorecard/GPS holes**, not on the name

**Nine-hole courses**
- **Courses manually set to 9 holes stay at 9 holes**, and cards flagged user-edited are left alone even when they look truncated
- **The doubled-nine test:** before "restoring" a 9-hole course to 18 because its GPS map shows 18 holes, compare the GPS front nine against the GPS back nine. If they're identical, it's a genuine 9-hole course whose map was doubled
- **The greens are the evidence, not the pars.** 270 cards had identical front and back nine pars but only 10 had 9 distinct greens
- **Any completeness check that hardcodes 18 holes will keep manufacturing false tickets**

**Do not bulk-correct GPS pars from scorecards.** 1,891 courses have at least one par disagreement between their GPS row and their scorecard, and for ~866 the two sources appear to describe **different golf courses**. Overwriting them would make those courses *pass* the completeness check while their greens and targets still point at the wrong course — converting a visible problem into an invisible one. Correct only unambiguous single-hole typos.

### Dormant By Design — Do Not Report As Broken

Four admin tools are complete in code but deliberately have **no buttons**: **Re-Map Hole**, **admin delete-a-player**, the **roster-cleanup/merge entry buttons**, and **reset-all-stats**. This is a deliberate decision, written into the source as a named block so audits stop re-filing them.

### Newer Admin Work Worth Knowing

**Canada — Ontario imported (2026-10-02).** 627 new library entries (622 Ontario, 5 Quebec border courses), 451 of them complete and verified. The other **176 are in the Code Review Queue** with *Submitted by: Cowork Canada import 2026-10-02* and a reason on each — mostly no GPS layout found (105), three-nine facilities that need per-nine wiring (34) and combo pages (14). The state pickers and Live Holes now show all 13 Canadian provinces and territories by name.

**The multi-nine editor is reachable again.** The editor for a 27- or 36-hole facility existed for a long time with **no button anywhere in the app**. Two were added:

- **"🧩 Edit the nines — cards, tees & ratings"** on any wired multi-nine facility's course screen
- **"🧩 Wire this as a multi-nine facility"** under **More tools** on any un-wired course

> **⚠️ This one nearly cost real data.** Opening that editor on an already-wired facility used to show a completely blank form — every hole a par 4, no ratings, no yardages — instead of loading what was there. Saving from that screen would have overwritten a correctly mapped facility with placeholders. It now loads the facility's real pars, stroke index, tees and ratings before you touch anything.

**The two general editors now route correctly.** On a wired multi-nine facility, the separate **"Rating, slope & tees"** and **"Pars & stroke index"** editors were silently editing data the app doesn't read — changes there had no effect on how the course actually played. Both now open the correct per-nine editor.

**Four safeguards in the nine editor**, each from a specific report: it preserves each nine's internal key so GPS mapping can't silently detach · editing a wired facility no longer re-files it into the Code Review queue · a partial edit can be saved and resumed rather than lost · and fields the editor can't display, such as printed combo stroke-index rows, are preserved rather than wiped on save.

**The "other courses at this facility" picker was fixed.** It scoped candidates too broadly, left them unsorted and cut the list at 50, so real sibling nines never appeared for some facilities. It's now ranked by name similarity, capped at 300, and always prints **"Showing N of M — type to narrow."**

**The worklist pages 25 courses per state** instead of 5, matching the search view.

> **⚠️ A code-review queue read failure used to erase the local queue.** A signed-out or expired session reading the shared queue could be taken for "the queue is empty", and that emptiness was then cached over the real thing. Only a genuinely successful read is trusted now.

**Admin reach over tournaments was corrected.** An app-level admin could previously modify or even delete a tournament they were not allowed to *read*. Admins can now see and manage every tournament properly, and the permissions behind **Assign admins** actually match what that screen always implied.

**"Seat filled ✓" only appears when the seat is actually filled.** Filling a tournament seat used to toast success even when the write was refused, so a commissioner walked away believing a seat was taken when it was not.

**Three admin panels follow dark mode now** — **GPS import**, **course removal** and **rating import**. All three were light text on a hard-coded white panel, so they were unreadable for any admin working in dark mode.

**The Admin tile in the More sheet is the right size.** It was being sized to a fifth of the sheet width and pinned to the left edge; it is now the same 111px tile as every other one and lines up under the first tile in the grid above.

**The wager block is gone from the admin dashboard**, along with the wager branch in the Inbox invite list and the wager icon. The `wagers` table was dropped server-side. If an old admin note refers to wager rows, there are none.

### December 2026 Admin Changes *(new)*

- **Delete any league.** App admins get **Delete** on every league card, not just their own.
- **Card fixes** from players (par / hole handicap) — see the Course Request Queue above.
- **Slimmer player lists.** Saved player lists no longer carry copies of account holders' profile pictures, and other players' history is trimmed to their newest 20 rounds (your own entry is untouched); pictures are filled from profiles for display. The server trims history the same way.
- **Admin overlays are locked sideways** — Course requests and the other full-screen admin screens no longer drift left and right on a phone.

### 11's — What an Admin Can Do *(new)*

- **Unlock a Keep / Toss.** A choice locks once the next hole is scored. An app admin tapping a locked button gets a confirm and can change it — use this to fix a mis-tap, not to rethink a hole.
- **Whole-field pools settle on the event.** A tournament 11's or Team 11's set to *Whole field* is paid from the event leaderboard once every group is in; the carts' own Units show nothing for it. That is by design, not a missing award.
- **Test events.** A finished practice event can be deleted by its commissioner from the Tourney tab like any other; its rounds and badges go with it.

### Home Loads Only Your Own Events *(new)*

Home used to download every event in the app for an admin. It now downloads only the events you are in or run, which makes Home and joining a round faster at the course. Admin screens look up any other event when you open it — nothing was removed.

### Two Controls That Were Removed

- **"Assign to account (admin)"** is gone from the detailed past-round entry screen. There is no longer any in-app way to log a round onto somebody else's account. This was dropped deliberately, not hidden.
- **Roster deletions are personal by default.** An ordinary user removing a player from their own roster used to delete that player from **every** user's roster — a confirmed data-loss bug that nearly took out an actively playing crew member with real history. Ordinary removals are now private to that user's own devices. Only an explicit administrator delete is global.

> **A rule for anyone auditing roster data:** roster entries are duplicated per device — the same player appears once per person they've played with — so rounds must be counted by **distinct round code**, never by row. A naive count looks wildly inflated, and can make a real player look deletable when they aren't.

### Known Limitations

- **There is no in-app per-tee par editor.** Per-tee par and stroke index can only arrive by CSV import
- **The 4-man (one-team) scramble handicap allowance is not implemented** — the checkbox is hidden in 4-man mode and that format plays gross
- **Junk auto-fill doesn't fire when junk is a tournament group game** — the chips render and are tappable, but GIR / Arnie / Sandy must be tapped by hand
- **Field skin circles don't paint on the Event leaderboard's full scorecard**
- **There is no event-wide N-team Ryder Cup or Scramble format** — no bracket, no round-robin, no fixture list. They settle per cart and feed the per-team cup table
- **A round record still stores only two team keys at launch.** Cosmetic now that team sides are read from the event roster, but worth knowing
- **Deleted scheduled rounds can come back** — they have no deletion tombstones (rounds, rosters and tournaments do), so a sync from a device that still has one can resurrect it. The same applies to round templates, multi-nine wiring and course GPS
- **A partial round doesn't archive to handicap history** — a round played to 15 of 18 holes doesn't count toward the handicap
- **Archiving truncates a player's score history to 200 rounds**
- **The shared roster snapshot is not an authoritative record of a finished round** — it holds truncated mid-round snapshots. It feeds no units and carries no handicap differential, so it's harmless, but don't audit against it
- **The scheduled-rounds list is global with ownership checked by name, not account** — two users named "Mike Smith" can edit and delete each other's scheduled rounds
- **The legacy roster tombstone list is one global row**, so one user deleting a legacy roster entry can tombstone the same *name* in another user's roster

---

## Common Workflows

### Starting Your First Round

1. **Home tab** → **"⛳ Play now"** (or the middle **Play** button in the bottom bar)
2. **Search and select a course** — or accept the home course it already picked for you
3. **Pick your tees** — the dropdown shows rating/slope and yardage, and your handicap auto-sets
4. **"Select a player"** to add your crew (up to 8) — team games balance themselves as you go
5. **Toggle the games** you want
6. **Configure rules:** Gross/Net, and Round Tracking (Putts, GIRs, Fairways, Penalties, Sand saves)
7. **"▶ Start round now"**
8. **Score tab** appears — enter scores hole-by-hole, or tap **"🎤 Say the scores"**
9. **GPS** opens when you tap the "Score" button
10. **💵 Games** shows the live leaderboard, the units and the final standings
11. **"Save & return home"** when you're done — tap **"🔓 Reopen round"** later if something needs fixing

### Watching a Friend's Round

1. **Home** → the **Live now** card (above Your rounds)
2. Tap **👀 Spectate** on a friend's live round *(your own round shows ▶ Join)*
3. **GPS opens in spectator mode** (read-only)
4. See their live location if they've shared it; scores update in real time
5. Tap the **player dropdown** to switch between players
6. The **✕** puts you back on your own round, on the hole and tab you left

### Checking What a Round Cost You

1. **Home tab**, **Rounds tab**, **Friends tab** or **Tourney tab** → find the completed round
2. Tap **View** — the **💵 Games sheet** opens
3. Read the group units, then **Final standings — this group**
4. Scroll for the full scorecard — gross with net underneath, **blue circles** are your group's skins, **gold** are tournament field skins
5. On a tournament round keep scrolling to the **🏆 event block** — the whole-event final standings, the other groups' games and **Tournament results**

### Reading an Award Screen

1. Open the **💵 Games** screen, or **💰 Awards** on an event
2. Pick a scope: **🏆 Tournament total** or **👥 Group total** — the chip governs everything below it
3. Each row is **PRIZE POOL / WINNER / WINS** — WINS is what the winner *collects*, not the prize pool size; the prize pool size is in the grey detail line
4. A column reading **still live / not settled** means that prize pool can't decide until every group finishes — it does **not** mean nobody won it
5. **"Running totals — not final"** over the final standings means the round isn't finished yet
6. Tap **"📋 Every game — who won what"** for the one-screen document version, or **"🖼️ Share this as an image"** (tap the image to zoom with the **−  +  Fit** buttons)

### Settling Up

1. On the **💵 Games** screen, the final standings card is the first thing you see
2. Tap **📲 Text final standings** — it always attaches the scorecard image and the games card, and the message carries the who-trails-who lines
3. Each who-trails-who line names both players and the units
4. If groups are still out, the app warns you and the message carries a **⚠️ PROVISIONAL** banner
5. On a tournament round the text sends the combined event total no matter which scope is on screen

### Adding Friends & Inviting to Rounds

1. **Friends tab** → **"+ Add"**
2. **Search** for a player
3. Tap their name → **friend request sent**
4. They see the request (and the red **"N requests ▾"** pill on their Friends header) and tap **Accept**
5. Once accepted, **"Invite to next round"** appears on their profile
6. When creating a round, tap their name in the player picker

**Inviting to a live round:** from the invite list, tap a friend to send a game invite. The button changes to **"✓ Invited — tap to resend."** When you **start a round**, anyone already added whose account is linked is **auto-invited**. The invited player sees an **"⛳ Game invite"** pop-up with **"Join now"** / **"Ignore."** Inviting from inside a tournament sends an **event link** — the joiner lands on the claim page and picks their own group.

### Getting a Name-Only Player Into Their Own Tournament

1. Open the event → **Invite**
2. Send that player **their own link** (not a general share)
3. They sign in and tap their name
4. The spot, the handicap and every round already played on it stay attached — and the event now shows up on their phone and in their stats
5. **Don't rebuild the carts** — that only works at cart-build time, it needs you, and it does nothing if they have no account yet

### Tracking Your Handicap

1. **Stats tab** → your handicap section
2. View your **index**, **status** (Established / Provisional / TEMP) and **recent differentials**
3. Tap **"Enter a past round"** to log rounds you played before using the app
4. Tap **"📤 Share handicap"** to export your index + recent rounds
5. It updates automatically each time you finish or add a round
6. **Round missing?** Open the Rounds tab or Stats and it usually heals itself. If not, tap **"🔄 Resync my stats"**. If the number still looks wrong after an app update, tap **"♻️ Recalculate handicap"**

### Using the GPS Rangefinder

1. During a round, tap the **"Score"** button on the Score tab
2. **GPS opens** with a satellite view, auto-fit so the green is always in frame
3. **FRONT / MID / BACK** distances show center-top
4. **Drag the target marker** to your intended target — the map re-frames to keep both your ball and the target on screen
5. **Wind panel** (⊙ icon) shows direction and speed
6. **Club suggestion** (Plays-Like mode) — tap to switch from Plays-As
7. Check the right-hand bubbles for this hole's **🪙 Pot of Gold** value, **📏 Long Putt**, the **LEADER** net bubble, the **🏹 Team Quota** standing and your match status
8. Tap **"Track shot"** to log a drive distance — aim the target first, and save it with a club to build your miss zone
9. **Optional — Distance arcs:** tap **ARCS** for yardage arcs, again for club arcs; on par 4s and 5s tap **TO GREEN** to preview your next shot (turn it on first in More › ⚙️ Additional settings)
10. Tap **"Score"** to close GPS and enter the score

### Marking Junk Games on Scorecard

1. On the scorecard, scroll to the **Junk row**
2. Toggles for GIR, Sandy, Rolo, Barkie, Polie, Snake, Arnie, Chip-In
3. **Tap a player's name** to toggle them for that junk on that hole
4. Multiple players can score the same junk
5. **GIR, Sandy, Rolo and Chip-In fill themselves in** when the round tracks GIRs, Sand saves, Penalties and Putts — and a manual tap always overrides
6. At round end it **auto-settles**

### Running a Multi-Team Event

1. **Tourney tab** → **"+ New tourney"** → pick **Two teams**, **2-man teams**, **Teams of 3** or **Teams of 4**
2. **Add players** — one flat roster; they auto-balance onto the smallest team
3. **Team names & logos** → set **"How many teams?"** (2–12), then name them or keep the defaults
4. **Groups** — fill them **By handicap** or **Random**, or tap players in by hand
5. **Tee times** — set the first group and tap **Fill times**
6. **Configure Day → Games** — set the day's games; a greyed game tells you why it can't run
7. **Configure Day → Team Quota** — set the entry and the award shape (winner takes all / 70-30 / 50-30-20)
8. **Event Prize pools** for anything field-wide
9. **Start event**
10. Watch **Team Quota standings** on the Event leaderboard, and **💰 Awards → 🏆 Tournament total** for the units

### Managing Your Club Distances

1. **Stats tab** → **"🏌️ My clubs"**
2. One input per club — enter a **distance range** in yards, customize the label, leave blanks for clubs you don't carry
3. **Drag ⋮ to reorder**
4. **"Reset to standard bag"** restores defaults
5. Next round, GPS club recommendations use your distances

### Mapping a New Course (Admin)

1. **Admin tab** → **Courses card**
2. Check the state isn't **🔒 locked**
3. **Search for the course** (if not in the library, create it)
4. Tap the course card → **Guided Verify Hub**
5. **Step 1: Details** — name, city, state (optional phone/website)
6. **Step 2: Rating & Tees** → **Edit tees** — add tee boxes with men's and women's rating/slope, or paste a BlueGolf link into **"🟦 Auto-fill from BlueGolf"**. For ratings, the USGA is the authority
7. **Step 3: Pars** → **Edit pars** — tap to cycle par, type the stroke index (**a nine stores SI 1–9**)
8. **Step 4: GPS** → **Map course** — **4 taps per hole**: tee → target → front green → back green. On a 27- or 36-hole facility, map **one nine at a time** from the nine-first picker. **Map online** — if the cloud row can't be read, nothing is saved and the course parks in the retry queue
9. **Step 5: Fairway targets** — confirm every par 4/5 has one; add or move any with **🎯 Set / Update the fairway center**
10. Mark the course **complete** → it reads ✅ **Complete** in the library
11. When the whole state is finished, **"🔒 Lock <State> — mark complete & freeze"** with a note

### Working the Code Review Queue (Admin)

1. **Admin tab** → the queue (or **🌎 Where we stand** → the **❌ Code Review Reject** / **🔎 In code review** tile)
2. Read the card's **"⏭️ Still needed"** panel, then **"🕘 History (n)"** for the full timeline
3. Fix what you can; **📎 Attach** a scorecard photo if it helps the next person
4. **"📝 Log work"** — what you fixed / what you couldn't do and why / what's still needed
5. **"✅ Mark complete"** or **"❌ Send back"** — **a note is required for both**. Marking complete also closes the open review entry
6. Remember what each state means: **Code Review** = Kevin submitted it to us; **Code Review Reject** = we sent it back to Kevin

---

## Glossary

- **(0) beside a name** — that player is playing off zero. When strokes come off the low handicap, the low player in the group shows **(0)** and everyone else shows the difference.
- **11's** — a pool where only your best 11 holes count and you choose Keep or Toss after every hole.
- **Toss** — a hole you chose not to count in 11's. You get 7.
- **Whole-field pool** — one prize pool that every group in a tournament plays for.
- **Cross game** — a game between players in different groups of the same tournament.

*New since the last edition: **🟢 Green view** (green outlines, slope colours and a shared today's pin on 10,900+ courses); **👀 Course Preview** front and centre (course page, flyover, the at-the-course card on Home, signed-out preview, and a tee-time reminder); **Holes to play** for every game and every tournament day, including **Pick a starting hole**; the **Apple Watch** scoring the whole group with hole stats, units, a satellite hole map, green view, arcs and shot tracking; **🙋 Who's in the side games** on a live event; **Pending** event lines in Game history; settings that follow your account; and, for admins, the **Green mapping** and **Slope needed** queues, **🛠️ Re-map hole**, **🚩 Mapped wrong** and the three-step course request flow. Earlier: **🎯 Distance arcs & miss zone** on the GPS map (yardage arcs with plays-like labels, club arcs, the TO GREEN preview, and a miss zone that learns from your tracked shots); Track shot remembering your aim; **Auto-advance after the last score** (the next hole opens by itself once every field on the hole is in — a setting: → GPS, → Scorecard or Off); the **Mulligans** tracker (do-over counter, per-player cap, scorecard marks, "Most mulligans", Do-Over and Breakfast Ball badges — and a mulligan round doesn't post to your handicap); **"Enter a past round"** (the Stats button and form were called "Add a Round"); a friend's **Game history** showing every round they played, not just the ones you were in; spectating a group keeps every player on the same hole; the Bad Golf team can reply to your Contact us messages in the app; Vegas's "Net — only natural birdies/eagles flip or double" (the previous edition's new default); the 📣 Huckle available banner; the Skins leftover carry going to low total; blank putts counting as 0 after Finish; tournament carts of up to 5 and the launch fit check; "(your group)" game cards; Live now on Home with ▶ Join for your own round; the notifications card; and "That's you?" seat claims.*

| Term | Definition |
|------|-----------|
| **Green view** | The GPS screen's green outline, slope colours (red up / blue down / green level) and today's pin; shows only on a course where every green is mapped with slope |
| **Today's pin** | The group's shared pin position on the green — tap the flag, then the green, to move it for everyone |
| **Pick a starting hole** | A Holes-to-play option: all 18 in order from the hole you choose, wrapping around |
| **Slope needed queue** | Admin list of hand-traced greens waiting for lidar slope before their course goes live |
| **Handicap Index** | Your WHS rating (one decimal); based on the official USGA count of your best differentials from the last 20 rounds, capped at net double bogey |
| **Differential** | (Score − Course Rating) × (113 ÷ Slope); measures difficulty of a specific round |
| **Course Handicap** | Index × (Slope ÷ 113) + (Rating − Par); your handicap adjusted to a specific tee. **Skins and the prize pools measure off this, not the raw index** |
| **Published handicap** | The index your account publishes so every device shows the same number for you |
| **Provisional** | Status when < 5 rounds played; the calculation is valid but temporary |
| **TEMP** | A handicap you typed at sign-up rather than one the app computed. Marked everywhere — and never shown on the Crew leaderboard |
| **Distance arcs** | Optional GPS lines showing yardages from where you stand (Yards) or where each of your clubs lands today (Clubs). Turned on in Additional settings |
| **Miss zone** | The gold band or oval at your target showing how far you typically miss — a width you choose until a club has 5 aimed shots, then built from them |
| **To green preview** | Redraws the distance arcs from your target spot toward the green, so you can plan the next shot before you hit |
| **PRO badge** | A gold pill marking a future Bad Golf Pro feature. **Nothing is locked today**, and early members keep 90 days of Pro free after plans launch |
| **Handicap allowance** | A per-game percentage of your course handicap. On **Skins** and **Low Net Pool** it **replaces** the round's percentage; on the **stroke prize pool** it still stacks |
| **Per-tee par** | Where a club publishes different pars for different tees, each player is scored against **their own tee's** par and stroke index. The hole header shows e.g. `4 / 5` |
| **Home course** | The course you normally play. New rounds default to it, and every round is stamped **home** or **away** |
| **GIR** | Greens in regulation; ball on the putting surface in par − 2 shots |
| **Stroke Index (SI)** | 1–18 ranking of holes by difficulty (1–9 on a nine); used to allocate handicap strokes |
| **Net / Gross** | Score with / without handicap strokes. Every scorecard shows both on Out, In and Total |
| **Natural birdie** | A birdie on your real (gross) score, with no handicap stroke. In Vegas's default net mode — and in Banker, High & Low, Birdie Pool, Animals and Marks by default — only a natural birdie or eagle triggers a flip or double |
| **Pop** | Slang for a handicap stroke on a hole — a 4 with a pop on a par 4 is a net 3 |
| **Mulligan** | A do-over off the tee that your group lets slide. Track it with the Mulligans toggle: it never changes the score, but a round with one doesn't post to that player's handicap |
| **Breakfast ball** | A mulligan on the first hole — and the name of the badge you get for it |
| **Games screen (💵)** | The units surface — final standings, standings, per-game breakdown, scorecard, game results. **This is the tab that used to be called Board** |
| **Games sheet (💵)** | The same layout opened from a finished round via **View** |
| **Running totals — not final** | The stamp on final standings while a round is unfinished; the numbers can still move |
| **Best Ball** | Team format; each player plays their own ball, the team takes the lower score per hole |
| **Scramble** | Team format; everyone hits, the team picks the best, repeat (one team score per hole). Scored against the **card** par |
| **Shamble** | Team format; everyone drives, the team picks the best drive, then each player plays their own ball in. The team counts its best 1 or 2 net scores per hole, with a reduced **Shamble allowance** on handicaps |
| **Scramble Prize Pool** | The field-wide scramble prize pool, set under Event Prize pools — every player puts in the entry and cart groups are the teams |
| **Best Ball Pool** | A field-wide best ball for any number of teams, set under Event Prize pools — every player on a team puts in the buy-in and the lowest better-ball team total takes the pool |
| **Nassau** | Three separate games (front, back, overall). **Ties carry** to the next segment |
| **Huckle** | The Nassau press — available when you're down 2+ in a segment, in stroke play or match play |
| **Skins** | Lowest score on each hole wins that hole's prize pool. A fixed value per skin, or the **Play a pool** switch |
| **Badges** | The 50 Bad Golf badges, earned automatically from posted rounds; ×N for repeats, levels on a few. Deleted rounds take theirs with them |
| **Commissioner** | Whoever created a tournament or league; can run it without playing ("Commissioner is a player" off) |
| **Fee reserve** | A share of a tournament prize pool or league fee held back off the top, with a label, before the prize pool is awarded |
| **Field league** | An "Individual — against the field" league: everyone posts a score, no schedule, optionally any course |
| **Delete for all** | The host / commissioner / admin delete: removes a round (or every round an event launched) from everyone — units, stats, badges and feeds included |
| **Field skin** | A tournament-wide skin — circled **gold** on the scorecard (a group's own skin circles blue) |
| **Vegas** | 2v2 format; scores paired (low digit first) not added; tie-doubling is capped. Teams can rotate every 6, stay fixed, or **switch at the turn** |
| **Hammer** | Match play with a doubling cube — throw the hammer to double; accept or fold. Team (2v2) or Individual |
| **High & Low** | 2v2; a point for the better low ball and a point for the better high ball each hole. Needs an even field |
| **Animals** | Penalty animals (Gorilla, Snake, Shark, Camel, Jackal, Dolphin, Crab) pass to the last offender; only the final holder gives units |
| **Marks** | Highlight-reel game — most marks wins (GIRs, sandies, chip-ins, fishies, darts, muscles, birdies) |
| **Hot Potato** | One token that doubles each time it changes hands, **capped at 64×**; whoever holds it after 18 gives units |
| **Umbrella** | 2v2 points game; five points a hole, each worth the hole number; sweeping all five doubles the hole |
| **Pot of Gold** | A prize pool on every hole, `base × (19 − stroke index)`. **A 1-unit base totals 171 units per opponent over 18** |
| **Team Quota** | Teams play (points − quota); an **entry prize pool**, not a per-point game. In a tournament it settles once across the whole field |
| **Round pool** | A whole-group prize pool — **Low Net Pool**, **GIR Pool**, or **Fewest Putts Pool**. Everyone puts in the entry; best result takes it; ties split |
| **Junk** | Side games triggered by specific outcomes (GIR, Sandy, Rolo, Barkie, Polie, Snake, Arnie, Chip-In) |
| **Rolo** | Par or better after taking a penalty stroke. Auto-fills when the round tracks Penalties |
| **Chip-In** | Holing out from off the green for par or better. Auto-fills when putts = 0 and the score is par or better (an ace doesn't count) |
| **Par 3 Greenie** | Closest to pin on par 3s; optional **Hero Tax**, or the **"3-putts still win"** mode that removes both |
| **Hero Tax** | Penalty: if the Greenie winner 3-putts, they forfeit the award AND give each player |
| **Birdie Bump** | Automatic award for birdie/eagle/ace from each player. A **group-level game only** — there's no field-wide version |
| **Closest to the Pin** | Mark the winner on qualifying holes; log distance in feet & inches. Optional **pool mode** |
| **Long Putt / Long Drive** | Everyone puts in the entry; the longest putt of the round / longest drive on the designated hole takes the prize pool |
| **PRIZE POOL / WINNER / WINS** | The award row format. **WINS is what the winner collects**, not the prize pool size |
| **Still live / not settled** | A prize pool that can't decide until every group in the event finishes — not "nobody won it" |
| **Provisional** *(awards)* | An event total shown before every group has finished; Skins, CTP and Long Putt are withheld, so it won't sum to zero |
| **Fairway Center** | Ideal landing zone (green dot on GPS) for par 4s/5s |
| **Complete** *(course)* | Pars set, tee ratings/slopes filled, GPS mapped, par-4/5 targets placed, passing the duplicate-pin, misplaced-mapping and scorecard-trust gates, and carrying no live code-review rejection |
| **Code Review / Code Review Reject** | Kevin submitted a fix for us to review / we sent it back for more work. A course's bucket follows its **latest** entry |
| **State Lock** | An admin freeze on a completed state — blocks all admin data writes, never affects play |
| **Guest claim** | A host-initiated link that moves a guest player's rounds, handicap and units onto that person's new account |
| **Bound invite** | A join link tied to a specific player slot — the joiner confirms once and is in, with no typing |
| **Tee time** | A calendar reservation on the Times tab: a course + date + time + a group size |
| **Niners** | The 9-point game for exactly 3 players — 9 points per hole (low 5, mid 3, high 1) |
| **Blitz** | Niners option: win a hole outright by 2+ strokes and sweep all 9 points |

---

## Tips & Tricks

### Make the Most of GPS

- **Before your round:** set up My Clubs with your real distances
- **On each hole:** drag the target marker to your intended shot to see club recommendations — the map re-frames so you never lose it off-screen
- **Wind mode:** turn on wind visualization to see how direction and speed affect the ball
- **Watch the bubbles:** the 🪙 Pot of Gold bubble tells you what this hole is worth before you tee off — the No. 1 handicap hole is the big one. In a tournament, long-press the 🏹 Team Quota bubble to see every team
- **Track drives:** tap "Track shot" after big drives to refine your club setup over time
- **Distance arcs:** turn on **🎯 Distance arcs & miss zone** in Additional settings. Use **Clubs** on the tee to see which club reaches the fat part of the fairway, and **TO GREEN** to check what's left before you commit
- **Build a real miss zone:** drag the target to your real aim, then Track shot and save it with the club. Five saves per club and the gold oval shows how *you* miss — plan around it
- **Pinch to zoom** works everywhere, which helps a lot in bright sun

### Turn On the Right Tracking

- **Putts** unlocks Chip-In auto-fill — and **Arnie won't award at all without it**
- **Penalties** unlocks Rolo auto-fill
- **Sand saves** unlocks Sandy auto-fill
- **GIRs** unlocks the GIR junk game and the two Umbrella GIR points
- Adding the **GIR Pool** or **Fewest Putts Pool** switches the matching tracker on for you — you'll see a toast saying so

### Set the Handicap You Actually Meant

- **Skins and Low Net Pool each have their own allowance slider**, and it **replaces** the round percentage. 90% round + 80% skins = 80% skins, not 72%
- **0%** on either slider means that game plays **straight gross**
- **The stroke prize pool is the exception** — its allowance still stacks on the round percentage
- The **stroke dots on the scorecard** show the round-level pops, so they can legitimately disagree with a Skins result. That's expected
- **Set your gender in Edit profile** if you play the women's tees — it's what makes the rating/slope and per-tee par work in your favour

### Run Smooth Rounds

- **Set your home course** — every new round starts on the right course and every round gets stamped home or away
- **Your setup is saved for 30 minutes** — back out to check something and your course, players and options are still there. Your *game selections* deliberately aren't, so a new round always starts clean
- **Save your setup as a template** — tick "⭐ Save as reusable template"; "Use" spins up a fresh copy. Templates are private to you
- **Create a friends list** (Friends tab) so invites are one-tap and your Home feed is just your crew
- **Removing a player is a confirmed action** — the dialog names them and tells you exactly what gets deleted. Read it
- **Watch for the amber sync bar.** If it appears, your scores are safe on the phone and the round just hasn't reached the cloud yet — tap Retry now when you have signal
- **Made a mistake?** Tap "🔓 Reopen round", fix it, and finish again — every award recalculates and the corrected card reaches your stats. Just make sure only one person edits at a time
- **Re-check per-hole winners** (greenies, junk, CTP, long putt) if you edited a live round's games

### Settle Units Fairly

- **The 💵 Games screen leads with final standings** — it's the first thing on the page now
- **The scope chips drive the whole screen** (🏆 Tournament total / 👥 Group total), not just the unit rows
- **Tap "📋 Every game — who won what"** when someone disputes a number — it's exactly what the texted final standings sends, and it respects the chip you're on
- **One share button.** **📲 Text final standings** always attaches the scorecard and the games card
- **Tap an image to zoom it** — use the **−  +  Fit** buttons; a normal pinch won't work
- **Don't compare a PROVISIONAL total to a final one** — Skins, CTP and Long Putt are deliberately withheld until every group finishes
- **Junk auto-settles** — don't calculate greenies, sandies and Rolos by hand

### Run a Big Event

- **Pick the right event type first** — 2-man teams, Teams of 3 and Teams of 4 each set the groups up for you
- **Let the app balance the teams** — auto-assign deals a serpentine draft so the sides are level, and the cart builder pairs teams so every cart is a real head-to-head
- **Name your teams** under Team names & logos — and **if your event predates 18 August 2026, check them**, because team names used to overwrite each other
- **A greyed-out game tells you why** — read the line underneath rather than assuming it's broken
- **Team Quota needs an even field** (8 v 8, not 9 v 7), and the standings are on the Event leaderboard
- **Send name-only players their own invite link** so the event shows up on their phone
- **The event prize pool is what settles** when a prize pool is on as both a day game and an event prize pool — the day game is suppressed so it can't settle twice

### Be an Admin

- **Load the 🌎 global snapshot** at the start of a session — the four tiles and the state bars tell you where the work actually is
- **Check the state isn't locked** before you start — a 🔒 state blocks every admin write
- **Research course first** — or paste the BlueGolf link straight into "🟦 Auto-fill from BlueGolf". For ratings the USGA wins outright; for pars you need two GolfPass-independent sources to agree
- **Map courses online.** If the cloud row can't be read, nothing is written and the course retries — that guard is what stops you wiping another admin's holes on course wifi
- **On a 27- or 36-hole facility, map one nine at a time** from the nine-first picker, and make sure the per-nine `<id>#<nine>` rows exist — otherwise admin reads 0 of 27 no matter how much you map
- **Never save a multi-nine config with placeholder pars or zero yardages** — it silently overrides a perfectly good scorecard, and there's no validity gate yet
- **A multi-course club is not a three-nine** — each course needs its own rows and its own mapping
- **Lead every per-tee import file with the men's card row**, and never import a "tee" whose par differs by 4 or more strokes — that's a different course
- **Tap the 🧭 compass** to snap the map back to north-up
- **Confirm every par 4/5 has a target** before marking a course complete
- **Log your work in the code-review queue** — a note is required to mark complete or send back, and marking complete closes the open entry
- **Verify by email, never by name** when you're merging accounts or chasing a duplicate player
- **Snapshot before you sweep**, treat a timed-out write as *unknown*, and never batch-clear on a heuristic alone
- **If a whole small state suddenly reads Incomplete, reload the Admin tab** — that's the 40-id chunk bug, not your data
- **Never run `Tournament_read_access.sql`** — it would open every tournament, roster and standing to every signed-in user
- **Lock the state when it's done** and leave a note saying what "done" meant

---

**End of Documentation — v2026.11.2464**

**For support or questions, contact support@officialbadgolf.com**
