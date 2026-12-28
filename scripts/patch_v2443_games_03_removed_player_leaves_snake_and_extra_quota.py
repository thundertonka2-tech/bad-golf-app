#!/usr/bin/env python3
"""v2443 overnight QA (games) -- patch 03: a player removed from a round also leaves the Snake list and the extra Quota bets.

bgPurgePlayerFromRound takes a removed player out of every game's participants / participantNames / teams, but Snake keeps its
own list (games.junk.snakeParticipants + snakeParticipantNames) and the extra Quota bets live in an array (games.quotaMore);
neither was cleaned, and a Nassau / Match bet's `pair` (saved as names) kept his name. No units went wrong (his scores and putts are gone, so the engines skip him), but the saved setup still
named him, and in an event Edit settings puts a saved Snake name back in the picker whenever the name is still in the field --
the same "left-behind name" that once kept a removed player in the Birdie Bump. Same two filters the other lists already get.
Usage: python3 scripts/patch_v2443_games_03_removed_player_leaves_snake_and_extra_quota.py   (from the repo root)
"""
EDITS = [
 ("        const cfg = bucket[gk]; if (!cfg || typeof cfg !== 'object') return;",
  "        const cfg = bucket[gk]; if (!cfg || typeof cfg !== 'object') return;\n"
  "        if (Array.isArray(cfg)) { cfg.forEach(x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x.participants)) x.participants = fId(x.participants); if (Array.isArray(x.participantNames)) x.participantNames = fNm(x.participantNames); }); return; }   // v2443: the extra Quota bets (quotaMore) are a list of games",
  "extra quota bets"),
 ("        if (Array.isArray(cfg.fieldNames))       cfg.fieldNames       = fNm(cfg.fieldNames);",
  "        if (Array.isArray(cfg.fieldNames))       cfg.fieldNames       = fNm(cfg.fieldNames);\n"
  "        if (Array.isArray(cfg.snakeParticipants))     cfg.snakeParticipants     = fId(cfg.snakeParticipants);   // v2443: Snake keeps its own list inside Junk\n"
  "        if (Array.isArray(cfg.snakeParticipantNames)) cfg.snakeParticipantNames = fNm(cfg.snakeParticipantNames);",
  "snake list"),
 ("          if (Array.isArray(inst.participantNames)) inst.participantNames = fNm(inst.participantNames);",
  "          if (Array.isArray(inst.participantNames)) inst.participantNames = fNm(inst.participantNames);\n"
  "          if (Array.isArray(inst.pair)) inst.pair = fNm(fId(inst.pair));   // v2443: a Nassau / Match bet's own pair (saved as names)",
  "instance pair"),
 ("        ['pair', 'teamA', 'teamB', 'sides'].forEach(kk => { if (Array.isArray(cfg[kk])) cfg[kk] = fId(cfg[kk]); });",
  "        ['pair', 'teamA', 'teamB', 'sides'].forEach(kk => { if (Array.isArray(cfg[kk])) cfg[kk] = fId(cfg[kk]); });\n"
  "        if (Array.isArray(cfg.pair)) cfg.pair = fNm(cfg.pair);   // v2443: pair is saved as names",
  "pair names"),
]
MARK = "// v2443: Snake keeps its own list inside Junk"
for f in ['golf-app.html', 'www/index.html']:
    src = open(f, encoding='utf-8').read()
    if MARK in src:
        print('already applied:', f); continue
    for old, new, name in EDITS:
        assert src.count(old) == 1, (f, name, src.count(old))
        src = src.replace(old, new)
    open(f, 'w', encoding='utf-8').write(src)
    print('patched', f)
