#!/usr/bin/env python3
"""06 — offline (phone reports no network) database reads fail at once instead of after ~7 s.

Bug: the bundled supabase-js (2.112, postgrest retryEnabled) retries a failed GET 3 times with
1 s / 2 s / 4 s backoff. On a phone with no signal every cloud read therefore took ~7 s to give
up, and screens that await several in a row sat on false empty states: the Rounds tab showed
"No saved rounds yet" for ~15 s (tourneyRoundCodes then leagueRoundCodes, 7 s each) before the
finished round appeared; a guest's first "Save player" sat on "Saving..." 6-12 s; "Prepping your
round" ~8 s. postgrest skips the retry for an AbortError, so when navigator.onLine === false a
REST read is rejected straight away as an AbortError (postgrest turns it into its normal
{ error } result, so every caller's existing error path runs). Online behaviour is unchanged —
retries still help on a weak-but-present signal. Only /rest/v1/ requests are touched.
Usage: python3 06_offline_reads_fail_fast.py <repo root>
"""
import sys, os
root = sys.argv[1]
OLD = """    supa = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { fetch: bgDedupeFetch },"""
NEW = """    // v2179 overnight QA: no network -> fail a REST call now as an AbortError (postgrest does not retry those),
    // instead of 3 retries / ~7 s per read that left Rounds on "No saved rounds yet" for ~15 s offline.
    const bgOfflineFastFetch = function (input, init) {
      try {
        const url = (typeof input === 'string') ? input : ((input && input.url) || '');
        if (url.indexOf('/rest/v1/') >= 0 && typeof navigator !== 'undefined' && navigator.onLine === false) {
          const ab = new Error('offline'); ab.name = 'AbortError'; return Promise.reject(ab);
        }
      } catch (e) {}
      return bgDedupeFetch(input, init);
    };
    supa = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { fetch: bgOfflineFastFetch },"""
for f in ('golf-app.html', 'www/index.html'):
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    if NEW in src: print('already', f); continue
    assert src.count(OLD) == 1, (f, src.count(OLD))
    open(p, 'w', encoding='utf-8').write(src.replace(OLD, NEW)); print('patched', f)
