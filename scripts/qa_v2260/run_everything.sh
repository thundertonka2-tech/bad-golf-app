#!/usr/bin/env bash
# run_everything.sh <golf-app.html> <www-index.html>
#
# Runs the WHOLE Bad Golf regression set against the two given files and prints one
# PASS/FAIL line per suite plus a total.  Run it from the repo root (or set BG_REPO).
#
#   bash /home/claude/qa2260/code/run_everything.sh golf-app.html www/index.html
#
# What it runs
#   1. build      qa/check_build.js on both files (truncation, parse, web == iOS script)
#   2. npm-test   the exact `npm test` chain (qa_all / qa_tourney_setup on both files, scramble24, v2012)
#   3. guards     scripts/guard_stale_base.sh, guard_button_inline.py, guard_i18n.py,
#                 guard_merge_registry.py, guard_units_registry.py
#   4. suites     every qa/qa_*.js, qa/tests_*.js and qa/test_*.js (helper libs skipped)
#   5. extra      any qa_v2260_*.js found in EXTRA_TESTS dirs (default: /home/claude/qa2260/*/tests)
#   6. www        if the www app script is NOT identical to the web one, the node-only suites again on www
#
# How it stays safe
#   * Nothing in the repo is written.  It builds a throw-away mirror (real copies of qa/, scripts/, i18n/,
#     symlinks for the rest) with the two given files dropped in as golf-app.html and www/index.html, and
#     runs every suite from there -- so suites that hard-code "../golf-app.html" test the files you gave.
#   * Stale corrected test files in TEST_FIXES (default /home/claude/qa2260/code/test_fixes) replace the
#     same-named file in the mirror's qa/ (set TEST_FIXES= to run the repo's originals).
#   * Each suite has its own timeout (SUITE_TIMEOUT seconds, default 420) and a failed/timed-out suite is
#     run once more (RETRY=0 turns that off) because the box is shared and browser suites can starve.
#   * One suite at a time: never more than one headless browser.
#
# Env knobs:  SUITE_TIMEOUT=420  RETRY=1  ONLY='regex'  SKIP='regex'  TEST_FIXES=dir  EXTRA_TESTS='dir dir'
#             FROM='regex' (resume: skip every suite before the first whose name matches)
#             QUICK=1 (a 2-minute pass: build, npm test, guards and only the suites that need no browser)
#             KEEP=1 (keep the mirror + logs)   LOGDIR=dir   BG_REPO=dir   WWW_FULL=1 (force step 6)
# Exit code: 0 when every suite passed, 1 otherwise.

set -u
if [ $# -lt 2 ]; then echo "usage: $0 <golf-app.html> <www-index.html>" >&2; exit 2; fi
abspath() { case "$1" in /*) printf '%s\n' "$1";; *) printf '%s\n' "$PWD/$1";; esac; }
GOLF="$(abspath "$1")"; WWW="$(abspath "$2")"
[ -f "$GOLF" ] || { echo "not a file: $GOLF" >&2; exit 2; }
[ -f "$WWW" ]  || { echo "not a file: $WWW" >&2; exit 2; }

REPO="${BG_REPO:-$PWD}"
if [ ! -d "$REPO/qa" ] || [ ! -d "$REPO/scripts" ]; then
  for c in "$(dirname "$GOLF")" /home/claude/bad-golf-app; do
    if [ -d "$c/qa" ] && [ -d "$c/scripts" ]; then REPO="$c"; break; fi
  done
fi
[ -d "$REPO/qa" ] || { echo "cannot find the repo (run from the repo root or set BG_REPO)" >&2; exit 2; }
REPO="$(cd "$REPO" && pwd)"

SUITE_TIMEOUT="${SUITE_TIMEOUT:-420}"
RETRY="${RETRY:-1}"
ONLY="${ONLY:-}"; SKIP="${SKIP:-}"
TEST_FIXES="${TEST_FIXES-/home/claude/qa2260/code/test_fixes}"
EXTRA_TESTS="${EXTRA_TESTS-$(ls -d /home/claude/qa2260/*/tests 2>/dev/null | tr '\n' ' ')}"
STAMP="$(date +%Y%m%d_%H%M%S)_$$"
MIRROR="${TMPDIR:-/tmp}/bg_runall_$STAMP"
LOGDIR="${LOGDIR:-$MIRROR/_logs}"

# test-only node modules (jsdom, puppeteer-core) live outside the repo
for d in /home/claude/qa2260/code/deps/node_modules "$REPO/node_modules" /opt/npm-tools/node_modules; do
  [ -d "$d" ] && NODE_PATH="${NODE_PATH:+$NODE_PATH:}$d"
done
export NODE_PATH

cleanup() { if [ "${KEEP:-0}" != "1" ]; then rm -rf "$MIRROR"; else echo "mirror + logs kept: $MIRROR"; fi; }
trap cleanup EXIT
trap 'echo; echo "interrupted"; exit 130' INT TERM

# ---- build the mirror ---------------------------------------------------------------
mkdir -p "$MIRROR/www" "$LOGDIR" || exit 2
( cd "$REPO" && for e in * .[!.]*; do
    [ -e "$e" ] || continue
    case "$e" in
      golf-app.html|www|node_modules) ;;
      qa|scripts|i18n) cp -R "$e" "$MIRROR/$e" ;;
      *) ln -s "$REPO/$e" "$MIRROR/$e" ;;
    esac
  done
  if [ -d www ]; then for e in www/* www/.[!.]*; do
    [ -e "$e" ] || continue
    [ "$e" = "www/index.html" ] && continue
    ln -s "$REPO/$e" "$MIRROR/$e"
  done; fi )
cp "$GOLF" "$MIRROR/golf-app.html"; cp "$WWW" "$MIRROR/www/index.html"
FIXED=""
if [ -n "$TEST_FIXES" ] && [ -d "$TEST_FIXES" ]; then
  for f in "$TEST_FIXES"/*.js "$TEST_FIXES"/*.json "$TEST_FIXES"/*.py; do
    [ -f "$f" ] || continue
    cp "$f" "$MIRROR/qa/$(basename "$f")"; FIXED="$FIXED $(basename "$f")"
  done
fi
cd "$MIRROR" || exit 2

BUILD="$(grep -o "const BG_BUILD = '[^']*'" golf-app.html | head -1 | sed "s/.*'\(.*\)'/\1/")"
echo "Bad Golf full regression  --  build ${BUILD:-?}"
echo "  web : $GOLF"
echo "  iOS : $WWW"
echo "  repo: $REPO   (suites run in a throw-away mirror, nothing in the repo is written)"
[ -n "$FIXED" ] && echo "  corrected test files used:$FIXED"
echo "  per-suite timeout ${SUITE_TIMEOUT}s, retry ${RETRY}"
echo

PASS=0; FAIL=0; TOTAL=0; FAILED_NAMES=""; T0=$(date +%s)
FROM="${FROM:-}"; STARTED=0

run_suite() {   # run_suite <display name> <cmd...>
  local name="$1"; shift
  if [ -n "$FROM" ] && [ "$STARTED" = "0" ]; then
    if printf '%s' "$name" | grep -Eq -- "$FROM"; then STARTED=1; else return 0; fi
  fi
  if [ -n "$ONLY" ] && ! printf '%s' "$name" | grep -Eq -- "$ONLY"; then return 0; fi
  if [ -n "$SKIP" ] && printf '%s' "$name" | grep -Eq -- "$SKIP"; then return 0; fi
  local log="$LOGDIR/$(printf '%s' "$name" | tr -c 'A-Za-z0-9._-' '_').log"
  local t0 rc try=0 note=""
  TOTAL=$((TOTAL+1))
  while :; do
    t0=$(date +%s)
    timeout -k 15 "$SUITE_TIMEOUT" "$@" >"$log" 2>&1 </dev/null
    rc=$?
    if [ $rc -eq 0 ] || [ $try -ge "$RETRY" ]; then break; fi
    try=$((try+1)); note=" (2nd try)"; cp "$log" "$log.first"
  done
  local dt=$(( $(date +%s) - t0 ))
  if [ $rc -eq 0 ]; then
    PASS=$((PASS+1)); printf 'PASS  %-62s %4ss%s\n' "$name" "$dt" "$note"
  else
    FAIL=$((FAIL+1)); FAILED_NAMES="$FAILED_NAMES
  $name"
    local why="exit $rc"; [ $rc -eq 124 ] || [ $rc -eq 137 ] && why="TIMEOUT after ${SUITE_TIMEOUT}s"
    local last; last="$(grep -v '^[[:space:]]*$' "$log" | grep -Ei 'fail|error|✗|assert|not ok|timeout' | tail -1 | cut -c1-150)"
    [ -z "$last" ] && last="$(grep -v '^[[:space:]]*$' "$log" | tail -1 | cut -c1-150)"
    printf 'FAIL  %-62s %4ss  [%s]%s  %s\n' "$name" "$dt" "$why" "$note" "$last"
  fi
}

# ---- 1. build + 2. npm test chain --------------------------------------------------
run_suite "build/check_build (web + iOS)"            node qa/check_build.js golf-app.html www/index.html
run_suite "npm-test/qa_all [web]"                    node qa/qa_all.js golf-app.html
run_suite "npm-test/qa_all [iOS]"                    node qa/qa_all.js www/index.html
run_suite "npm-test/qa_tourney_setup [web]"          node qa/qa_tourney_setup.js golf-app.html
run_suite "npm-test/qa_tourney_setup [iOS]"          node qa/qa_tourney_setup.js www/index.html
run_suite "npm-test/qa_scramble24 [web]"             node qa/qa_scramble24.js golf-app.html
run_suite "npm-test/qa_v2012_event_settles [web]"    node qa/qa_v2012_event_settles_everything.js golf-app.html

# ---- 3. guards --------------------------------------------------------------------
if [ -d .git ] || [ -L .git ]; then
  run_suite "guard/guard_stale_base.sh"              sh scripts/guard_stale_base.sh
else
  echo "SKIP  guard/guard_stale_base.sh  (no .git in $REPO -- it compares against HEAD)"
fi
run_suite "guard/guard_button_inline.py"             python3 scripts/guard_button_inline.py
run_suite "guard/guard_i18n.py"                      python3 scripts/guard_i18n.py
run_suite "guard/guard_merge_registry.py"            python3 scripts/guard_merge_registry.py
run_suite "guard/guard_units_registry.py"            python3 scripts/guard_units_registry.py

# ---- 4. every suite in qa/ --------------------------------------------------------
NPM_DONE='^(qa_all|qa_tourney_setup|qa_scramble24|qa_v2012_event_settles_everything)\.js$'
for f in $(ls qa/qa_*.js qa/tests_*.js qa/test_*.js 2>/dev/null | sort -V); do
  b="$(basename "$f")"
  case "$b" in *_lib.js|*_specs.js) continue;; esac          # helper libraries, not suites
  printf '%s' "$b" | grep -Eq "$NPM_DONE" && continue         # already run above
  if [ "${QUICK:-0}" = "1" ] && grep -Eq "playwright|puppeteer" "$f"; then continue; fi   # QUICK=1: no-browser suites only
  run_suite "qa/$b" node "$f" golf-app.html
done
for f in $(ls qa/test_*.py 2>/dev/null); do run_suite "qa/$(basename "$f")" python3 "$f"; done

# ---- 5. the new v2260 tests written by this QA pass ----------------------------
for d in $EXTRA_TESTS; do
  [ -d "$d" ] || continue
  area="$(basename "$(dirname "$d")")"
  for f in $(ls "$d"/qa_v2260_*.js 2>/dev/null | sort); do
    if [ "${QUICK:-0}" = "1" ] && grep -Eq "playwright|puppeteer" "$f"; then continue; fi
    cp "$f" "qa/__x_${area}_$(basename "$f")"
    for dep in "$d"/*.json "$d"/*_lib.js; do [ -f "$dep" ] && cp -n "$dep" qa/ 2>/dev/null; done
    run_suite "v2260/$area/$(basename "$f")" node "qa/__x_${area}_$(basename "$f")" golf-app.html
  done
done

# ---- 6. iOS copy ------------------------------------------------------------------
SAME="$(node -e '
const fs=require("fs");function ms(s){const b=[];const re=/<script(?![^>]*\bsrc=)[^>]*>/g;let m;while((m=re.exec(s))){const a=m.index+m[0].length;const e=s.indexOf("</script>",a);if(e>-1)b.push(s.slice(a,e));}b.sort((x,y)=>y.length-x.length);return b[0]||"";}
console.log(ms(fs.readFileSync("golf-app.html","utf8"))===ms(fs.readFileSync("www/index.html","utf8"))?"same":"differ");' 2>/dev/null)"
if [ "$SAME" != "same" ] || [ "${WWW_FULL:-0}" = "1" ]; then
  echo; echo "-- iOS copy: app script is not identical to the web one (or WWW_FULL=1): node-only suites again on www/index.html"
  for f in $(ls qa/qa_*.js qa/tests_*.js 2>/dev/null | sort -V); do
    b="$(basename "$f")"
    case "$b" in *_lib.js|*_specs.js|__x_*) continue;; esac
    grep -Eq "playwright|puppeteer" "$f" && continue
    printf '%s' "$b" | grep -Eq "$NPM_DONE" && continue
    run_suite "www/$b" node "$f" www/index.html
  done
else
  echo; echo "-- iOS copy: app script IDENTICAL to the web one, so every result above holds for www/index.html too"
fi

DT=$(( $(date +%s) - T0 ))
echo
echo "================================================================"
if [ "$FAIL" -eq 0 ]; then
  echo "TOTAL: $PASS/$TOTAL suites passed  --  ALL GREEN   (build ${BUILD:-?}, ${DT}s)"
else
  echo "TOTAL: $PASS/$TOTAL suites passed, $FAIL FAILED   (build ${BUILD:-?}, ${DT}s)"
  echo "failed:$FAILED_NAMES"
  [ "${KEEP:-0}" = "1" ] && echo "logs: $LOGDIR"
fi
[ "$FAIL" -eq 0 ]
