#!/usr/bin/env python3
"""v2182 Tyler 12/03 (extras #4): the Info tab (Games explained) has an entry for every game the app offers and each
   one says what the engine actually does. Low Net Pool, Wolf and Vegas are left to games2 (decision Q9); the Umbrella
   birdie bullet is games2's Q3. Text only -- no engine change.
   ADDED (were missing): 11's, Team 11's (setup checkboxes game-elevens / game-team-elevens); Tournaments > Field pools
   (every Configure Day / Event Prize pool), Group bets, Cross bets (Match, Nassau, Stroke play, Quota).
   CORRECTED (wording vs calc*): Stroke play, 6's, Bingo Bango Bongo example, Hammer (Individual mode), Team match play
   (tied-hole option), Team low ball (tie-break option, 4-man), Scramble (one-team, team handicap), Quota (a nine),
   Team Quota (stale per-point paragraph), Par 3 Greenie (always-pays option), Closest to the Pin (pay each hole /
   one pool, par-or-better, Hero Tax, ties), Birdie Bump (gross/net, No birdie not in, blank HIO), Snake (default 1,
   unknown hole-out order splits), High & Low (birdie counts on).
Usage: python3 04_info_tab_every_game.py <repo root>"""
import sys, os
root = sys.argv[1]
C = "<!-- v2182 Tyler 12/03: Info tab says what the engine does -->"
EDITS = [
 # ---- Stroke play
 ("""            <p><strong>How it works:</strong> Everyone puts a fixed amount in the prize pool. Lowest 18-hole total takes it all.</p>
            <p><strong>Example:</strong> 4 players, 20 entry = 80 prize pool. Whoever shoots the lowest gross (or net, your choice) wins the whole prize pool.</p>
            <p><strong>Setup options:</strong> entry amount, net or gross scoring.</p>""",
  """            """ + C + """
            <p><strong>How it works:</strong> Everyone puts a fixed amount in the prize pool. Lowest total for the round (all 18, or the nine on a 9-hole round) takes it all; a tie for low splits it.</p>
            <p><strong>Example:</strong> 4 players, 20 entry = 80 prize pool. Whoever shoots the lowest gross (or net, your choice) wins the whole prize pool.</p>
            <p><strong>When it gives:</strong> once every player has every hole in. A round finished early settles among the players who played the most holes. A player who leaves the round still pays his entry but can't win it.</p>
            <p><strong>Setup options:</strong> entry amount, net or gross scoring, and a handicap % for the net pool (off each player's full course handicap; it replaces the round's percentage for this game).</p>"""),
 # ---- 6's
 ("""            <p><strong>How it works:</strong> Four players, partnerships rotate every 6 holes so everyone is partnered with everyone else for one segment. Best ball per team wins or loses each hole's game.</p>
            <p><strong>Example:</strong> Holes 1–6: A+B vs C+D. Holes 7–12: A+C vs B+D. Holes 13–18: A+D vs B+C. Total each segment separately, Final standings at the end.</p>
            <p><strong>Setup options:</strong> Units per hole won, net or gross.</p>""",
  """            """ + C + """
            <p><strong>How it works:</strong> Four players, partnerships rotate every 6 holes so everyone is partnered with everyone else for one segment. Each segment is its own game: add up each team's best ball over the segment's six holes, and the lower total wins it. Each winner takes the segment value; each loser gives it. A tied segment pays nothing.</p>
            <p><strong>Example:</strong> Holes 1–6: A+B vs C+D. Holes 7–12: A+C vs B+D. Holes 13–18: A+D vs B+C. 5 a segment: A+B's best balls total 24, C+D's 26 → A and B +5 each, C and D −5 each. Three segments, three results.</p>
            <p><strong>On a nine:</strong> three segments of 3 holes. Stop early and each segment settles on the holes it played.</p>
            <p><strong>Setup options:</strong> Units per 6-hole segment, net or gross.</p>"""),
 # ---- BBB example
 ("""You win Bingo and Bongo on a hole — you take 1 from each of the 3 other players twice = +6. The Bango winner also takes 3. Players who won nothing that hole: −1 for each of the 3 points = −3.</p>""",
  """You win Bingo and Bongo on a hole — you take 1 from each of the 3 other players twice (+6) and give 1 to the Bango winner: +5 for the hole. The Bango winner takes 3 and gives 2: +1. Players who won nothing that hole: −1 for each of the 3 points = −3.</p>"""),
 # ---- Hammer
 ("""            <p><strong>How it works:</strong> A match-play game (1v1 or 2v2) built around a doubling "hammer." You play each hole for a base value, but at any point a player can <strong>throw the hammer</strong> to double the game value.</p>""",
  """            """ + C + """
            <p><strong>How it works:</strong> A hole-by-hole game built around a doubling "hammer." You play each hole for a base value, but at any point a player can <strong>throw the hammer</strong> to double the game value.</p>
            <p><strong>Two ways to play:</strong> <em>Team</em> — 1v1 or 2v2 (2 or 4 players): each player on the losing side gives the hole value and the winners split what is taken. <em>Individual</em> — every player for himself, any number: a player who declines the hammer gives the current value right away, split among those still in; the low score among the rest takes the value from each of them.</p>"""),
 ("""            <p><strong>Setup options:</strong> Units per hole (the base value), use handicaps (net match) on/off, and halved holes carry the prize pool on/off.</p>""",
  """            <p><strong>Setup options:</strong> Team or Individual, Units per hole (the base value), use handicaps (net match) on/off, and halved holes carry the prize pool on/off.</p>"""),
 # ---- Team match play
 ("""            <p><strong>Setup options:</strong> Units per player, net or gross, team picker for any even-sized team (2v2, 3v3, 4v4, etc.).</p>
            <p class="bet-note">Requires an even number of players (2+).</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🏌️ Team low ball</summary>""",
  """            <p><strong>Tied hole:</strong> halved (the default), or <em>Next lowest score wins the hole</em> — when the best balls tie, the next ball on each team decides it.</p>
            <p><strong>Who pays:</strong> each player on the losing team gives the match value; each winner takes it. A halved match pays nothing.</p>
            <p><strong>Setup options:</strong> Units per player, net or gross, tied hole (halved / next lowest), team picker for any even-sized team (2v2, 3v3, 4v4, etc.).</p>
            <p class="bet-note">Requires an even number of players (2+).</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🏌️ Team low ball</summary>"""),
 # ---- Team low ball
 ("""            <p><strong>Setup options:</strong> Units per player, net or gross, team picker.</p>
            <p class="bet-note">Requires an even number of players (2+).</p>""",
  """            <p><strong>Tied totals:</strong> a tie (no units), or <em>Next lowest scores break the tie</em> — the teams' next balls decide it.</p>
            <p><strong>In a tournament:</strong> pick <em>4-man</em> and each cart is one team playing the whole field on the Event Leaderboard.</p>
            <p><strong>Setup options:</strong> Units per player, net or gross, tied totals (tie / next lowest), team format, team picker.</p>
            <p class="bet-note">Requires an even number of players (2+).</p>"""),
 # ---- Scramble
 ("""            <p><strong>Setup options:</strong> Match play or stroke play, Units per player/stroke, team picker.</p>
            <p class="bet-note">Requires exactly 4 players (2v2).</p>""",
  """            <p><strong>One team:</strong> everyone on the same team, one team score a hole. With 2–3 players it just keeps your scramble round (no opponent, no units). In a tournament each foursome is a team and its total plays the other groups.</p>
            <p><strong>Team handicap (optional):</strong> off, both teams play straight gross. On, each team gets the USGA allowance — 35% of the lower handicap + 15% of the higher for a 2-man team (one-team scramble 25/20/15/10, low to high); the lower team plays off scratch and the higher team gets the difference by stroke index. Custom percentages are allowed.</p>
            <p><strong>Setup options:</strong> Match play or stroke play, Units per player/stroke, 2-man or one team, team handicap allowance, team picker.</p>
            <p class="bet-note">2-man needs exactly 4 players (2v2).</p>"""),
 # ---- Quota: the nine
 ("""<strong>Auto</strong> = 36 − handicap (a 15-handicap → 21), or <strong>Manual</strong>""",
  """<strong>Auto</strong> = 36 − handicap (a 15-handicap → 21; on a 9-hole round 18 − the nine's handicap), or <strong>Manual</strong>"""),
 # ---- Team Quota: drop the retired per-point paragraph
 ("""            <p><strong>Settlement:</strong> <em>Per point</em> — (Team A total − Team B total) × u/point, scored per player (zero-sum on even teams). <em>Fixed prize pool</em> — everyone puts in; the higher-total team splits the prize pool; ties refund.</p>
            <p><strong>Settlement:</strong> Team Quota is a <strong>prize pool game</strong>""",
  """            """ + C + """
            <p><strong>Settlement:</strong> Team Quota is a <strong>prize pool game</strong>"""),
 # ---- High & Low birdie basis
 ("""            <p><strong>Optional birdie-double:</strong> a birdie that wins its point doubles that point.</p>""",
  """            <p><strong>Optional birdie-double:</strong> a birdie that wins its point doubles that point. <em>Counts on</em> decides what a birdie is: Gross (the default — a natural birdie only) or Net (a handicap-stroke birdie counts too).</p>"""),
 ("""            <p><strong>Setup options:</strong> Units per point, net or gross, birdie-double on/off, team picker.</p>""",
  """            <p><strong>Setup options:</strong> Units per point, net or gross, birdie-double on/off and what it counts on, team picker.</p>"""),
 # ---- Par 3 Greenie: always-pays option
 ("""            <p><strong>Setup options:</strong> Units per other player for the greenie, Hero Tax on/off, Birdie Override on/off.</p>""",
  """            <p><strong>Greenie always pays (optional):</strong> the closest-to-pin winner keeps the greenie even after a 3-putt or missing par — no Hero Tax.</p>
            <p><strong>Setup options:</strong> Units per other player for the greenie, Hero Tax on/off and its amount, Greenie always pays, Birdie Override on/off.</p>"""),
 # ---- Closest to the Pin
 ("""closest — <em>ball must be on the green</em> — and logs the distance in feet and inches. Closest takes the whole prize pool.</p>""",
  """closest — <em>ball must be on the green</em> — and logs the distance in feet and inches. Closest takes the whole prize pool; an exact tie splits it.</p>
            """ + C + """
            <p><strong>Two ways to pay:</strong> <em>Pay each hole</em> (the default) — every qualifying hole is its own prize pool, as above. <em>One pool for the round</em> — everyone puts in once and whoever wins the most CTPs takes the lot (ties split); it settles when the round is done.</p>
            <p><strong>Par or better to collect (optional, Pay each hole):</strong> the closest ball only wins the hole with par or better; bogey or worse and the hole pays nothing. <strong>Hero Tax (optional):</strong> the closest ball that makes bogey or worse pays every other player the hole amount instead. Par is the player's own tee par.</p>"""),
 ("""He takes 5 from each of the other three: +15.</p>
          </div>""",
  """He takes 5 from each of the other three: +15.</p>
            <p><strong>Setup options:</strong> Pay each hole or one pool, units per player, the qualifying holes, Par or better to collect, Hero Tax.</p>
          </div>"""),
 # ---- Birdie Bump
 ("""Eagles and aces score their own (bigger) amounts.</p>
          </div>""",
  """Eagles and aces score their own (bigger) amounts.</p>
            """ + C + """
            <p><strong>Birdies count on:</strong> Gross (the default — natural birdies and eagles only) or Net (a handicap-stroke birdie or eagle counts too). An albatross scores at the eagle rate; an ace with no hole-in-one amount set scores as an eagle.</p>
            <p><strong>No birdie, not in (optional):</strong> only players who make at least one birdie or better are in — anyone who goes birdie-less gives nothing and collects nothing.</p>
            <p><strong>Setup options:</strong> birdie, eagle and hole-in-one amounts, gross or net, No birdie not in.</p>
          </div>"""),
 # ---- Snake
 ("  const GG_INFO_POOL = /^(closest to the pin|low net pool|gir pool|fewest putts pool|long putt|long drive)\\b/;",
  "  const GG_INFO_POOL = /^(closest to the pin|low net pool|gir pool|fewest putts pool|long putt|long drive|11's|team 11's)\\b/;   // v2182 Tyler 12/03: 11's and Team 11's sit with the pools (Extras)"),
 ("""If two people 3-putt the same hole, whoever holed out last holds it.""",
  """If two people 3-putt the same hole, whoever holed out last holds it (when the app can't tell who that was, they share it)."""),
 ("""            <p class="bet-note">Defaults to 0.50 because it tends to land on the same person.</p>""",
  """            <p class="bet-note">Defaults to 1 a snake — keep it small, it tends to land on the same person. Snake has its own player list, separate from the other junk.</p>"""),
]

# ---- 11's and Team 11's: new explainers, right after Fewest Putts Pool (Extras group with the other pools)
ELEVENS_ANCHOR = """          <summary>🐦 Birdie Bump</summary>"""
ELEVENS_NEW = """          <summary>🔢 11's</summary>
          <div class="bet-body">
            """ + C + """
            <p><strong>How it works:</strong> only your best 11 holes count (6 on a nine). After every hole you choose <em>keep</em> or <em>toss</em> — the next hole can't be scored until you do, and the choice locks once the next hole has a score. You get 7 tosses (3 on a nine); when they are gone every hole counts, and once you have kept 11 the rest are tossed for you. Each kept hole is scored against its par, net or gross, and the lowest total to par wins.</p>
            <p><strong>Who wins:</strong> an entry pool — everyone puts in, and it pays winner-takes-all, or 80/20 or 70/30 between 1st and 2nd (with three or more players). Ties share the places they cover. Nothing moves until every card is in; a hole you never answered on a finished round counts as kept. A player who leaves pays his entry but can't win; if everyone ends level the entries go back.</p>
            <p><strong>Example:</strong> 5 entry, 4 players = 20. You keep 11 holes at 2 under, the next best is 1 over — the 20 is yours (+15).</p>
            <p><strong>In a tournament:</strong> the director can make it one pool for the <em>whole field</em> (every group plays for it, the split applies) or let each group play its own.</p>
            <p><strong>Setup options:</strong> entry, split (winner / 80-20 / 70-30), net or gross, handicap % for 11's.</p>
            <p class="bet-note">Any number of players (2+).</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🔢 Team 11's</summary>
          <div class="bet-body">
            <p><strong>How it works:</strong> 11's for even teams. The team's score on a hole is its low ball (once every player still in has scored); after the hole the team chooses keep or toss, and the best 11 team holes count (7 tosses). Lowest total to par over the kept holes wins.</p>
            <p><strong>Who pays:</strong> each player on the losing team gives the units per player to the winners; a tie pays nothing. In a tournament set to whole field, every team in every group plays for one pool and the split applies.</p>
            <p><strong>Setup options:</strong> Units per player, net or gross, split (whole-field pool), team picker.</p>
            <p class="bet-note">Even teams only.</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🐦 Birdie Bump</summary>"""

# ---- Tournaments: field pools, group bets, cross bets -- after "Tournament games vs. group games"
TOURN_ANCHOR = """          <summary>📨 Inviting the field</summary>"""
TOURN_NEW = """          <summary>💰 Field pools</summary>
          <div class="bet-body">
            """ + C + """
            <p>Set on Configure games for each day. Every pool is <strong>one game for the whole field</strong> (or for each flight, when the field is flighted), settles on the Event Leaderboard, and pays only when every group of that day is in. Only players who teed off are charged; a player who leaves mid-round pays his entry but can't win; a player the director leaves out of a pool's list sits it out.</p>
            <p>• <strong>Quota pool / Stableford pool</strong> — each player puts in the entry; most over quota (most points) wins, winner takes all or 80/20; ties split their place.<br>
            • <strong>Skins</strong> — tournament skins across every card: per skin or a pool, ties carry / split / none, any score or net/gross par to win, its own handicap %.<br>
            • <strong>Low Net, Most GIRs, Fewest Putts, Long Putt</strong> — one entry each; the best in the field takes the pool. Low Net ties go to a card-off (back 9, 6, 3, last hole).<br>
            • <strong>Closest to the Pin / Par 3 Greenie</strong> — the shortest logged distance across every group wins each hole (Greenie: par or better, Hero Tax on worse).<br>
            • <strong>Long Drive</strong> — the longest drive in the fairway on the marked hole, across the field.<br>
            • <strong>Birdie Bump</strong> — every birdie, eagle and ace takes the award from every other player in the field.<br>
            • <strong>11's / Team 11's</strong> — whole field, one pool, the split applies.<br>
            • <strong>Team formats</strong> (Scramble, Shamble, Team low ball 4-man, Team Quota, team cup) — each cart or side plays the field; the pool or cup points settle once.</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🎲 Group bets</summary>
          <div class="bet-body">
            <p>A group's own games inside a tournament — Nassau, Banker, Wolf, Skins, Quota between two players, junk and the rest. Set them on the event's <em>Group bets</em> (before the day) or on the cart's round like any ordinary game. They are played and settled <strong>inside that cart only</strong> and show as their own tiles under the field pools ("Quota: Tyler vs Kevin · group bet"). A game the field already plays as a pool is not repeated inside a cart, so nothing settles twice. Every group bet can be played for 0 units — it still shows who won.</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>🤝 Cross bets</summary>
          <div class="bet-body">
            <p>Bets with players in <strong>other groups</strong> of the same day, settled on the Event Leaderboard (separate from your group games). Set them on the tournament's Cross bets step, or from your own round with <em>Cross bet with other groups</em>.</p>
            <p>• <strong>Match play</strong> and <strong>Nassau</strong> — 1v1 between two players in different carts, scored hole by hole on the holes both play; Nassau pays front, back and overall (a 3+ player Nassau is group stroke play).<br>
            • <strong>Stroke play</strong> — lower total (net or gross) over the holes both players finished. <strong>Quota</strong> — most points over quota, each quota scaled to the holes played.<br>
            • Two players: a flat amount to the winner, or so much per stroke (point) of the gap. Three to eight players: one game — each loser gives the stake, the winner takes it from each (a tie for first splits; everyone tied, no winner).</p>
            <p>One bet per pair per game per day — the first one saved stands. A bet waits while a cart hasn't started, and says why if it can't settle (a name not on any card, no holes in common). 0 units is fine — it still shows the result.</p>
          </div>
        </details>

        <details class="bet-explainer">
          <summary>📨 Inviting the field</summary>"""

for f in ['golf-app.html', 'www/index.html']:
    p = os.path.join(root, f); src = open(p, encoding='utf-8').read()
    for old, new in EDITS + [(ELEVENS_ANCHOR, ELEVENS_NEW), (TOURN_ANCHOR, TOURN_NEW)]:
        assert src.count(old) == 1, (f, old[:90], src.count(old))
        src = src.replace(old, new)
    open(p, 'w', encoding='utf-8').write(src)
    print('patched', f)
