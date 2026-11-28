# FINDING — the slow taps on Tyler's desktop are a browser extension, not the app (2026-11-28)

**Symptom (Tyler, desktop Chrome, 11/28):** Cross bets screen takes 6–10 s to open; taps land seconds to a minute late; removing a bet "takes forever". Still there on v2026.11.2099.

**Cause:** every time the app puts a visible `<button>` on the page, something in that browser spends about 5 seconds on it, and about 2.5–5 seconds again when the button is taken away. After it runs, the button carries an attribute the app never writes: `fdprocessedid="…"`. That attribute is the marker left by a password-manager / autofill extension (it is the one Dashlane uses). The app's source contains no such string.

**How it was pinned down (in Tyler's Chrome, new tab, his sign-in, read-only):**
- The freeze log added in v2097 showed 4–5 s frames blamed on the continuation of a network response, i.e. the moment a screen is drawn.
- `openT2CrossBetsEditor` itself finishes in ~6 ms after its last query; the wait is between the screen being added to the page and the next piece of code running.
- Adding pieces of the screen one at a time: lists, player tiles, selects — ~30 ms. Anything containing a `<button>` — 2.6 to 7.4 s. One bare `<button>` alone: 5.5 s to add, 5.3 s to remove, and it comes back stamped `fdprocessedid`. A hidden button, or a `<span role="button">`: ~30 ms, not stamped.
- The same screen in a clean Chromium (no extensions): 60 ms per tap, no long tasks.
- Hints that extension is documented to respect (`data-form-type="other"`, a wrapping form with the same) made no difference.

**So:** phones and browsers without the extension are not affected. The earlier measurements in HANDOFF v2097 ("no app function accounts for the time") are explained by this.

**What fixes it for Tyler:** turn the extension off for officialbadgolf.com (its own per-site setting), or use a browser profile / window without it.

**Not done:** nothing in the app was changed for this. Why the extension needs 5 s per button on this page (the page is one large document with every screen in it) was not investigated; reducing that from the app side would be a large change with no guarantee.
