// Tile text for /leagues/, /tournaments/ and /handicaps/. Facts come from the in-app "Games explained"
// reference (games.json); keep the two in step. Every line also needs its translation in site/i18n/{es,ko,ja,zh}.json, or it shows in English.
// section: [id, icon, heading, tiles]; tile: [icon, title, text]; 4th value 'sm' = small value tile.
export const GUIDES = {
  leagues: [
    ['what-a-league-is', 'lgWhat', 'What a league is', [
      ['lgWeeks', 'A season, not a Saturday', 'The same group plays one round a week for 6 to 12 weeks. The table keeps itself up to date.'],
      ['stroke', 'Individual', 'Everyone posts a score and the week ranks the cards. Any number of players, and rounds can come from any course.'],
      ['teamMatch', 'Team', 'Two-man teams, paired against another team each week. A scramble by default, or team match play.'],
      ['t2What', 'Playoffs', 'Add playoff weeks at the end. They are extra weeks on top of the season.']]],
    ['joining-one', 'lgJoin', 'Joining one', [
      ['t2Invite', 'One link for everyone', 'Leagues are invite only. The commissioner adds the players and sends one league link.'],
      ['lgJoin', 'Tap and pick your spot', 'Players with the app get a notification. Everyone else gets the link by text.'],
      ['hcpStored', 'Your seat follows your account', 'Tap the link before you have signed in and the app holds your spot until you do.']]],
    ['weeks-and-missing-one', 'lgWeeks', 'Every week', [
      ['lgScoring', 'Post it like any round', 'Play the league round as usual. The league picks up the card on its own.'],
      ['t2PlayDay', 'A 9 am nudge', 'When players post their own rounds, a daily reminder goes out until your card is in.'],
      ['gtkEndEarly', 'The week closes itself', 'Once every card is posted the standings are final. If one is missing, the commissioner can wait or finalize without it.'],
      ['gtkLeaves', 'Miss a week, miss that week', 'No card means you are out of the running for it. Nobody gets an average for staying home.'],
      ['gtkParticipants', 'Send a sub', 'In a team league you can hand your spot to a sub for the week.']]],
    ['scoring-and-handicaps', 'lgScoring', 'Scoring and handicaps', [
      ['hcpBasis', 'Net by default', 'Weeks score off each league handicap, so a 20 and a 4 play the same season.'],
      ['stableford', 'Pick this week’s game', 'Stroke play or Stableford for a field league. Scramble or team match play for teams. Change it until the first week is scored.'],
      ['scramble', 'One number per team', 'In a scramble league the pair shares one handicap and one tee.'],
      ['hcpTees', 'Play another course', 'Rounds from somewhere else score net to par against that course.'],
      ['hcpStored', 'Every card is kept', 'Open any week’s leaderboard, or one player’s or team’s cards, from the standings.']]],
    ['side-games-in-a-league', 'lgSideGames', 'Side games', [
      ['skins', 'Skins', 'Across the whole league night.', 'sm'], ['lowNetPool', 'Low Net', 'Best net round takes it.', 'sm'],
      ['girPool', 'Most GIRs', 'Greens in regulation.', 'sm'], ['puttsPool', 'Fewest Putts', 'For the good putters.', 'sm'],
      ['ctp', 'Closest to the Pin', 'On the par 3s you pick.', 'sm'], ['longPutt', 'Long Putt', 'Longest one made.', 'sm'],
      ['longDrive', 'Long Drive', 'In the fairway, on the marked hole.', 'sm'],
      ['t2GroupBets', 'Why only these?', 'They settle off the whole field. Wolf, Banker and Nassau belong to one foursome, so they stay in ordinary rounds. A scramble league keeps Long Putt, Long Drive and Closest to the Pin.']]],
    ['league-fees-and-prize-pools', 'lgFees', 'League fees and prize pools', [
      ['hcpMath', 'It only does the math', 'Everything is counted in units. The app never holds or moves anything.'],
      ['lgFees', 'Set a fee per player', 'Or set it to 0 and play for nothing. Everything else works the same.'],
      ['p3greenie', 'Hold a share back', 'Take a flat amount or a percent off the top for the trophy. The standings show it plainly.'],
      ['lgWhat', 'Season prize pool', 'Given out once every regular-season week is final.']]],
    ['running-one', 'lgRunning', 'Running one', [
      ['lgRunning', 'You are the commissioner', 'Add players, build teams, set the game, handicaps, fees and side games. Hand the job over whenever you like.'],
      ['gtkParticipants', 'You do not have to play', 'Switch “Commissioner is a player” off and run it from the bar.'],
      ['t2Setup', 'Carts and tee times', 'Set groups, tee times and a scorekeeper for each cart, then text everyone the link.'],
      ['gtkLeaves', 'Someone drops out', 'Their remaining one-on-one matches become byes. In a team league a sub fills in, or it is a forfeit.'],
      ['t2What', 'Crown a champion', 'Playoff weeks stay out of the regular-season table. When the last week is final, the app shows the champions.']]]
  ],
  tournaments: [
    ['what-a-tournament-is', 't2What', 'Three kinds of event', [
      ['ryderCup', 'Team', 'Two to eight sides playing for cup points, with an optional tournament prize pool.'],
      ['stroke', 'Individual', 'Everybody on one combined leaderboard.'],
      ['match', 'Bracket play', 'A knockout. Eight players is three rounds, one a day, and each day’s matches build from the last.'],
      ['lgRunning', 'You are the commissioner', 'Play in it, or switch yourself out and just run the event.']]],
    ['setting-one-up', 't2Setup', 'Setting one up', [
      ['gtkParticipants', 'Add the players', 'Pick Bad Golf users, or add a guest with a first name, last name and handicap.'],
      ['teamMatch', 'Pick the teams', 'Tap a name to move it, or let the app balance by handicap or shuffle.'],
      ['hcpBasis', 'Set the handicap rules once', 'Basis, percentage, strokes on par 3s and max score for the whole event.'],
      ['t2Setup', 'Build each day', 'Course, date, games, tees, carts and tee times, then a scorekeeper per group.'],
      ['lgFees', 'Tournament prize pool', 'For team events: an entry per player, split by the side with the most cup points. You can hold a share back first.'],
      ['hcpStored', 'It saves as you go', 'Close it halfway and pick it up later from your Tourney tab.']]],
    ['field-pools', 't2FieldPools', 'Field pools', [
      ['skins', 'Skins', 'Per skin or as a pool. Ties carry, split or die.'],
      ['quota', 'Quota and Stableford', 'Most over quota, or most points. Winner takes all or 80/20.'],
      ['lowNetPool', 'Low Net', 'Best net round. Ties go to a card-off.'],
      ['girPool', 'Most GIRs', 'Most greens in regulation in the field.'],
      ['puttsPool', 'Fewest Putts', 'Fewest putts in the field takes the pool.'],
      ['longPutt', 'Long Putt', 'Longest putt made, across every group.'],
      ['ctp', 'Closest to the Pin', 'Shortest logged distance on each hole you pick.'],
      ['p3greenie', 'Par 3 Greenie', 'Closest with par or better. Make worse and the Hero Tax is yours.'],
      ['longDrive', 'Long Drive', 'Longest in the fairway on the marked hole.'],
      ['birdiePool', 'Birdie Bump', 'Every birdie, eagle and ace takes units from the rest of the field.'],
      ['elevens', '11’s and Team 11’s', 'The whole field in one pool.'],
      ['scramble', 'Team formats', 'Scramble, Shamble, Team low ball and Team Quota, with every cart against the field.']]],
    ['tournament-games-vs-group-games', 't2GamesVsGroup', 'Who plays what', [
      ['t2FieldPools', 'Tournament games', 'Set by the commissioner and settled across the whole field: one main format a day, plus the pools.'],
      ['t2GroupBets', 'Group games', 'Each cart’s own Nassau, Banker, Wolf or junk, settled inside that cart only.'],
      ['t2GamesVsGroup', 'Nothing counts twice', 'A game the whole field already plays is not repeated inside a cart.'],
      ['gtkEndEarly', 'Fair when someone leaves', 'A player who leaves mid-round still puts in his entry but can’t win the pool.']]],
    ['cross-games', 't2CrossBets', 'Cross games', [
      ['match', 'Match play', 'One on one with a player in another cart, on the holes you both play.'],
      ['nassau', 'Nassau', 'Front, back and overall against another cart. Three or more players makes it group stroke play.'],
      ['stroke', 'Stroke play', 'Lower total, net or gross, over the holes you both finish.'],
      ['quota', 'Quota', 'Most points over quota, scaled to the holes played.'],
      ['gtkParticipants', 'Up to eight in one game', 'Two players go head to head. Three to eight play one game together.'],
      ['t2CrossBets', 'It waits for the other cart', 'If the other cart has not teed off yet, the game waits for it. Play for 0 units and it still shows who won.']]],
    ['inviting-the-field', 't2Invite', 'Inviting the field', [
      ['t2Invite', 'Send them all at once', 'Players with the app get a notification. Everyone else gets the join link by text.'],
      ['hcpTemp', '“Is this you?”', 'A guest you added by name sees a card when they sign in, and takes their own spot.'],
      ['lgWeeks', 'On everyone’s calendar', 'The event shows on the Times calendar with each group’s tee time.']]],
    ['playing-a-day', 't2PlayDay', 'Playing a day', [
      ['t2PlayDay', 'Tap Start Day 1', 'Each group gets its own round, and every score lands on the Event leaderboard as it goes in.'],
      ['gtkParticipants', 'Carts of up to five', 'The app checks that every cart fits the day’s games before it starts.'],
      ['ryderCup', 'Cup points, live', 'Team events keep the points for each side on the cup card.'],
      ['lgScoring', 'Final standings by text', 'Send the whole field’s scorecard when the last group is in.'],
      ['hcpStored', 'It counts', 'Every round goes into your stats and badges like any other.'],
      ['t2Delete', 'Deleting an event', 'Only the commissioner can. It removes the event and its rounds for everyone, and can’t be undone.']]]
  ],
  handicaps: [
    ['the-basics', 'hcpBasics', 'The basics', [
      ['hcpBasics', 'World Handicap System math', 'Your index follows the WHS calculation, worked out from the rounds you post.'],
      ['lgWeeks', '54 holes to get one', 'Three 18-hole rounds, or any mix of 9s and 18s that adds up to 54, on rated tees.'],
      ['hcpStored', 'See how close you are', 'Before 54 holes the app shows your progress, such as 27/54.'],
      ['t2Setup', 'Then it fills itself in', 'Pick a player when you set up a round and the index is already there.']]],
    ['the-handicap-math', 'hcpMath', 'How many rounds count', [
      ['', '3 rounds', 'Lowest 1, minus 2.0', 'sm'], ['', '4 rounds', 'Lowest 1, minus 1.0', 'sm'], ['', '5 rounds', 'Lowest 1', 'sm'], ['', '6 rounds', 'Average of lowest 2, minus 1.0', 'sm'],
      ['', '7–8 rounds', 'Average of lowest 2', 'sm'], ['', '9–11 rounds', 'Average of lowest 3', 'sm'], ['', '12–14 rounds', 'Average of lowest 4', 'sm'], ['', '15–16 rounds', 'Average of lowest 5', 'sm'],
      ['', '17–18 rounds', 'Average of lowest 6', 'sm'], ['', '19 rounds', 'Average of lowest 7', 'sm'], ['', '20+ rounds', 'Average of lowest 8 of your last 20', 'sm']]],
    ['what-gets-stored', 'hcpStored', 'What gets stored', [
      ['lgWeeks', 'Date and course', 'When and where you played.', 'sm'],
      ['hcpTees', 'Tee, rating and slope', 'The numbers for the tee you played.', 'sm'],
      ['lgScoring', 'Gross score', 'Your total strokes.', 'sm'],
      ['hcpMath', 'Differential', '(113 ÷ slope) × (gross − rating)', 'sm'],
      ['gtkEndEarly', 'What gets skipped', 'Rounds with no rating or slope, and rounds you did not finish, do not count.']]],
    ['tee-selection-per-player', 'hcpTees', 'Tees', [
      ['hcpTees', 'Everyone picks their own tee', 'Each tee has its own rating and slope, so forward and back tees can play a fair game together.'],
      ['hcpMath', 'Your handicap moves with the tee', 'Index × (slope ÷ 113) + (rating − par). A 10 can play as a 12 or 13 from a hard tee.'],
      ['gtkParticipants', 'No tee, no handicap round', 'The round still works for games. It just won’t count toward your index.']]],
    ['handicap-basis', 'hcpBasis', 'Settings for your group', [
      ['hcpBasis', 'Full handicaps', 'A 12 gets 12 strokes and an 8 gets 8.'],
      ['match', 'Play off the lowest', 'The lowest handicap plays at scratch and everyone else gets the difference. Common in match play.'],
      ['noPar3', 'No strokes on par 3s', 'Optional, for groups that think short holes are short enough.']]],
    ['handicap-percentage', 'hcpPct', 'Handicap percentage', [
      ['', '100%', 'Full handicap, the default', 'sm'], ['', '90%', 'Stroke play with mixed groups', 'sm'], ['', '80–85%', 'Fourball and better ball', 'sm'], ['', '75%', 'Singles match play in some leagues', 'sm'], ['', '50%', 'Only the high handicaps get strokes', 'sm']]],
    ['the-temp-badge', 'hcpTemp', 'The TEMP badge', [
      ['hcpTemp', 'A stand-in number', 'New players use the handicap they typed in until they have a real index. A TEMP tag marks it.'],
      ['lgWeeks', 'It goes away on its own', 'Post enough rounds and the calculated index takes over everywhere.'],
      ['t2What', 'Never on the leaderboard', 'The Friends ranking only shows real indexes, so it stays fair.']]],
    ['weather-adjustment', 'hcpWeather', 'Weather adjustment', [
      ['hcpWeather', 'Bad weather gets noticed', 'The app watches wind, temperature and rain while you play and works out 0 to 3 strokes.'],
      ['hcpStored', 'For information only', 'Both numbers are saved, but your Handicap Index always uses the one without weather.'],
      ['gtkDelete', 'Turn it off', 'It is an estimate from live weather, not the official GHIN adjustment. Switch it off in Additional settings.']]]
  ]
};
