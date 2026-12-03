#!/usr/bin/env python3
"""v2182 Tyler decision Q9 (games2): rewrite the Low Net Pool, Wolf and Vegas help (the setup "?" sheet and the Info
tab's game explainers) so they say exactly what the app does. Text only -- no engine change.
  Low Net Pool: its own handicap slider (off the FULL course handicap, replaces the round %, 0% = gross), the round's
    holes (18, or the nine), ties split / an all-way tie hands entries back, finished-early and leaver rules.
  Wolf: 3+ players, rotation in playing order, best ball, Lone 2x / Blind 3x against each other player, tied hole pays
    nothing, a 2 v 2 (or bigger) hole pays per man (each loser the value, winners split), Net (default) or Gross.
  Vegas: the point swing is split between the two partners (Q1: keep split) -- each winner +half, each loser -half;
    both teams birdie = no flip, no double on that hole and the next hole doubles; tie carry capped at 64x.
Usage: python3 07_q9_help_lownet_wolf_vegas.py <repo root>
"""
import sys, os
root = sys.argv[1]
LOWNET_BLURB_OLD = "    body: 'Everyone puts in the same entry. The lowest NET score over 18 — at FULL handicap, whatever the round\\'s handicap percentage is set to — wins the whole prize pool. Ties split it evenly. The units only moves once every player has all 18 holes entered, so a mid-round leader never looks like they have already won. Same game as the tournament Low Net Pool, scoped to your round — except a tournament breaks ties with a card-off (back 9, 6, 3, last hole) before splitting.'"
LOWNET_BLURB_NEW = "    body: 'Everyone puts in the same entry. The lowest NET score for the round (all 18 holes, or the nine on a 9-hole round) wins the whole prize pool. Ties split it; if everyone ties, the entries simply go back. The pool has its own handicap slider (Handicap for Low Net Pool, 100% unless you move it): it is taken off each player\\'s FULL course handicap and replaces the round\\'s percentage for this pool only, so it never stacks with it; 0% plays the pool gross. Nothing moves until every player has every hole entered, so a mid-round leader never looks like he has already won; a round finished early settles on the holes everyone played. A player who leaves the round still pays his entry but cannot win. Same game as the tournament Low Net Pool, scoped to your round, except a tournament breaks ties with a card-off (back 9, 6, 3, last hole) before splitting.'   // v2182 Tyler decision Q9"
WOLF_BLURB_OLD = "    body: 'Captain rotates each hole. The captain watches each player\\'s tee shot, then picks a partner (or goes \"Lone Wolf\" for 2x game values, or \"Blind Lone Wolf\" before tees for 3x). Best ball between teams.'"
WOLF_BLURB_NEW = "    body: '3 or more players (best with 4). The Wolf rotates each hole in playing order. He watches the tee shots, then picks a partner: the two of them play best ball against the rest. Or he goes Lone Wolf, alone against everyone, for 2x the hole value, or calls Blind Lone Wolf before anyone tees off, for 3x. Low ball wins the hole; a tied hole pays nothing. A Lone Wolf wins the value from each other player, or gives it to each of them. With a partner, when both sides have two or more players (2 v 2) the hole pays per man: each loser gives the hole value and the winners split it. When one player is left on his own (2 v 1), each winner takes the value from him. Setup: units per hole, and Net (the default, full handicap strokes) or Gross.'   // v2182 Tyler decision Q9"
EDITS = [
 (LOWNET_BLURB_OLD, LOWNET_BLURB_NEW),
 (WOLF_BLURB_OLD, WOLF_BLURB_NEW),
 # Vegas "?" sheet
 ("Lower team score wins the difference × u/point. BOOSTS:",
  "Lower team score wins the difference × u/point, split between the two partners: each winner gets half, each loser gives half. BOOSTS:"),
 ("If both teams boost, they cancel — but next hole still doubles. Plain tie also doubles the next hole.",
  "If both teams boost (say both make a birdie), nothing flips or doubles on that hole and it plays on straight scores, but the next hole doubles. A plain tie also doubles the next hole (the tie carry tops out at 64x)."),
 # Info tab: Low Net Pool
 ("""            <p><strong>How it works:</strong> everyone puts in the same entry. The lowest NET score over 18 — at <strong>full</strong> handicap, whatever the round's handicap percentage is set to — wins the whole prize pool. In a round, ties split it evenly. <strong>In a tournament</strong>, a tie goes to a card-off — lowest back 9, then back 6, back 3 and the last hole (handicap-adjusted) — and only a tie that survives all of that splits.</p>
            <p><strong>When it gives:</strong> once every player in the pool has all 18 holes entered, so a mid-round leader never looks like they've already won.</p>""",
  """            <!-- v2182 Tyler decision Q9: says exactly what the app does -->
            <p><strong>How it works:</strong> everyone puts in the same entry. The lowest NET score for the round (all 18 holes, or the nine on a 9-hole round) wins the whole prize pool. In a round, ties split it evenly, and if everyone ties the entries just go back. <strong>In a tournament</strong>, a tie goes to a card-off — lowest back 9, then back 6, back 3 and the last hole (handicap-adjusted) — and only a tie that survives all of that splits.</p>
            <p><strong>Handicap:</strong> the pool has its own slider, <em>Handicap for Low Net Pool</em> (100% unless you move it). It is taken off each player's <strong>full</strong> course handicap and replaces the round's percentage for this pool only, so it never stacks: round at 90% and pool at 80% plays at 80%. 0% plays the pool gross.</p>
            <p><strong>When it gives:</strong> once every player in the pool has every hole entered, so a mid-round leader never looks like they've already won. A round finished early settles on the holes everyone played. A player who leaves the round still pays his entry but cannot win.</p>"""),
 # Info tab: Wolf
 ("""            <p><strong>How it works:</strong> The "Wolf" rotates each hole. After watching the others tee off, the Wolf either picks a partner for that hole (1v1 against the other two) or goes <em>Lone Wolf</em> against all three (2x game). Brave Wolves can call <em>Blind Lone Wolf</em> before anyone tees off (3x game).</p>
            <p><strong>Example:</strong> 2 Wolf game. You're Wolf, you go Lone Wolf — that's 4. You win → each opponent is behind you by 4 (total 12 for the hole). You lose → you trail 4 to each.</p>
            <p><strong>Setup options:</strong> Units per hole.</p>
            <p class="bet-note">Best with 3–4 players.</p>""",
  """            <!-- v2182 Tyler decision Q9: says exactly what the app does -->
            <p><strong>How it works:</strong> The "Wolf" rotates each hole in playing order. After watching the others tee off, the Wolf either picks a partner for that hole (the two of you play best ball against the rest — 2 v 2 with four players) or goes <em>Lone Wolf</em> against everyone else (2x the hole value). Brave Wolves can call <em>Blind Lone Wolf</em> before anyone tees off (3x). Low ball wins the hole; a tied hole pays nothing.</p>
            <p><strong>Who pays:</strong> a Lone Wolf wins the value from each other player, or gives it to each of them. With a partner on a 2 v 2 hole the hole pays <strong>per man</strong>: each loser gives the hole value and the two winners split it. When one player is left on his own (2 v 1, three players), each winner takes the value from him.</p>
            <p><strong>Example:</strong> 2 Wolf game, four players. You're Wolf and go Lone Wolf — that's 4. You win → you take 4 from each of the other three (+12). You lose → you give 4 to each (−12). On a 2 v 2 hole the losers give 2 each and the winners take 2 each.</p>
            <p><strong>Setup options:</strong> Units per hole; Net (the default, full handicap strokes) or Gross.</p>
            <p class="bet-note">Needs 3 or more players; best with 4.</p>"""),
 # Info tab: Vegas
 ("""            <p><strong>Eagle:</strong> flips the opponent AND doubles the point swing on that hole. Two birdies on one team also flip and double; two eagles make it 4x.</p>""",
  """            <p><strong>Eagle:</strong> flips the opponent AND doubles the point swing on that hole. Two birdies on one team also flip and double; two eagles make it 4x.</p>
            <p><strong>Both teams birdie:</strong> the boosts cancel — nothing flips or doubles, the hole is played on straight scores, and the next hole doubles anyway.</p>"""),
 ("""Team A wins 11 points × 0.25 = 2.75. If hole 2 ties""",
  """Team A wins 11 points × 0.25 = 2.75, split between the partners: each Team A player +1.375, each Team B player −1.375. If hole 2 ties"""),
]
for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
