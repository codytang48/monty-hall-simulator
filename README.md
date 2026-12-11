# Generalized Monty Hall

An interactive web page for a discrete math course project. It compares the
exact win probabilities of the generalized Monty Hall game with simulated and
hand-played results.

The page has two halves:

- **Simulation:** play up to 100,000 games at once and watch the running
  switch win rate settle onto the exact probability.
- **Play it yourself:** pick a door, watch the host open empty doors, then stay
  or switch. A scoreboard tracks your win rates.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: layout, styles, the simulation chart and the game. |
| `monty-math.js` | The exact math and the game simulation, in plain JavaScript. The page loads it with a `<script>` tag. |
| `README.md` | This file. |

## Running it

Keep `index.html` and `monty-math.js` in the same folder and open
`index.html` in a web browser. There's no build step or server.

The page loads two things from the internet:

- **Chart.js 4.4.1** from jsDelivr. Without it, the chart is replaced by a
  message, and the results table and the game still work.
- **The Archivo font** from Google Fonts. Without it, the page falls back to the
  system font.

## The game

The math depends on these rules:

1. There are *n* doors (*n* ≥ 2). One hides a prize, and the rest are empty.
   The prize is equally likely to be behind any door.
2. The contestant picks one door uniformly at random.
3. The host knows where the prize is. He opens exactly *k* doors
   (0 ≤ *k* ≤ *n* − 2), all of them empty, and never the contestant's door.
   When more than *k* empty doors are available, he chooses uniformly at random
   among them.
4. The contestant either stays with their door, or switches to one of the
   *n* − 1 − *k* other unopened doors, chosen uniformly at random.

## The math

**Staying.** You win only if your first pick was the prize, so

P(stay wins) = 1/*n*

The host's doors don't change this, because he can always open *k* empty doors
whatever you picked.

**Switching.** Your first pick is wrong with probability (*n* − 1)/*n*. Then the
prize is behind one of the *n* − 1 − *k* other unopened doors, since the host
never opens it, and you pick one of those at random:

P(switch wins) = (*n* − 1)/*n* · 1/(*n* − 1 − *k*) = (*n* − 1) / (*n*(*n* − *k* − 1))

**Checks:**

- **Classic game** (*n* = 3, *k* = 1): switching wins 2/3.
- **No doors opened** (*k* = 0): switching wins 1/*n*, the same as staying.
- **Only one other door left** (*k* = *n* − 2): switching wins (*n* − 1)/*n*.
- **Everything adds up to 1:** your door has 1/*n*, and each of the
  *n* − 1 − *k* other closed doors has (*n* − 1)/(*n*(*n* − *k* − 1)).
- **Switching never hurts:** switch ÷ stay = (*n* − 1)/(*n* − *k* − 1) ≥ 1,
  with equality only when *k* = 0.

## `monty-math.js`

Doors are numbered 0 to *n* − 1 in the code; the page shows them as 1 to *n*.

### Exact probabilities

| Function | Returns |
|---|---|
| `pStay(n)` | `{ numerator, denominator, decimal }` for 1/*n* |
| `pSwitch(n, k)` | `{ numerator, denominator, decimal }` for (*n* − 1)/(*n*(*n* − *k* − 1)) |

The fraction is always fully reduced; for example, `pSwitch(7, 3)` gives 2/7,
not 6/21. The arithmetic uses BigInt, so the fraction is exact. If the reduced
denominator is too large to be an ordinary JavaScript number, the function
throws a `RangeError` instead of returning a rounded answer.

Supporting functions:

- `validateN(n)` and `validateK(n, k)` throw a `TypeError` for a non-integer and
  a `RangeError` for *n* < 2, *k* < 0 or *k* > *n* − 2. The message says which
  rule was broken.
- `gcd(a, b)` and `makeFraction(num, den)` reduce BigInt fractions.

### Simulation

| Function | What it does |
|---|---|
| `randInt(m)` | Uniform random integer from 0 to *m* − 1. |
| `sample(arr, count)` | `count` distinct items chosen uniformly from `arr` (partial Fisher–Yates shuffle). |
| `hostOpens(n, k, prize, pick)` | The *k* doors the host opens, chosen uniformly from the doors that are neither the pick nor the prize. Throws a `RangeError` if `prize` or `pick` isn't a valid door. |
| `playGameDetailed(n, k)` | Plays one random game. Returns `{ prize, pick, opened, switchPick, stayWins, switchWins }`. |
| `playGame(n, k)` | Plays one random game. Returns `{ stayWins, switchWins }`. |
| `runTrials(n, k, T)` | Plays *T* games. Returns `{ games, stayWins, switchWins, stayRate, switchRate, history }`. |

`history` is a list of `{ games, switchRate }` points: the running switch win
rate after every 100 games, plus a final point at *T* if *T* isn't a multiple
of 100. The page uses it for the chart.

The simulation and the interactive game both use `hostOpens`, so the host
follows the same logic in both.

## The page

### Simulation

- **Inputs:** *n* (2 to 100), *k* (0 to *n* − 2, and its maximum follows *n*) and
  the number of games *T* (0 to 100,000). Each has a slider and a number box.
- **Errors:** invalid input disables Run and shows a message. With *T* = 0 the
  message is "Choose at least 1 game", because `runTrials` needs *T* ≥ 1 and a
  win rate after 0 games would divide by zero.
- **Run:** calls `runTrials(n, k, T)` once, then draws the history over about
  2 seconds so the line grows from left to right. A dashed line marks the exact
  `pSwitch(n, k)`.
- **Results table:** for staying and switching, the simulated wins with their
  proportion, next to the exact expected wins for the same *T* with the exact
  proportion and fraction. Expected wins are shown exactly when they're a whole
  number; otherwise they're rounded to one decimal and marked ≈.
- **Changing an input** clears the last result, so the chart and table always
  match the current inputs.

### Play it yourself

1. Choose *n* and *k* (same limits as the simulation). The prize is placed with
   `randInt(n)` and isn't added to the page until the reveal.
2. Click a door to pick it.
3. The page calls `hostOpens(n, k, prize, pick)` and opens those doors.
4. Click "Stay with door …", or click one of the other closed doors to switch.
5. Every door opens, the prize door shows a star, and a message says whether you
   won.

The scoreboard shows the total games played and, for staying and switching,
your wins out of the games you played that way, next to the exact expected wins
for the same number of games. "Play again" keeps the scoreboard, and "Reset
scoreboard" clears it. Changing *n* or *k* starts a new game and clears the
scoreboard, because the exact odds change.

### Limits

- ***n* is capped at 100.** `playGameDetailed` builds lists of all *n* doors in
  every game, so the time grows with *n* × *T*. At *n* = 100 and *T* = 100,000,
  `runTrials` takes about 0.7 seconds in a desktop browser.
- **The chart's y-axis is fixed from 0 to 1.** That shows the true scale of the
  swings rather than zooming in on them.
- **Fewer than 100 games** gives a single history point, so the chart shows a
  dot instead of a line.
- **Reduced motion:** if the viewer has "reduce motion" turned on, the chart is
  drawn all at once.

## Testing

`monty-math.js` was tested in Node before the test code was removed for the
web version:

- `pStay` and `pSwitch` against known values; on every *n* ≤ 60 and every
  allowed *k*, a check that the closed doors' probabilities add up to exactly 1,
  that switching is never worse than staying, and that the two tie exactly when
  *k* = 0; and every kind of invalid input.
- 10,000 simulated games with random *n* and *k*, each checked against the
  rules: the host opens exactly *k* distinct doors, never the prize or the
  contestant's door, and the switcher never picks an opened door or their own.
- `runTrials` for consistent counts, rates and history points, and for errors
  on an invalid *T*.
- Simulated win rates over 200,000 games for several (*n*, *k*) pairs, all
  within about 0.001 of the exact values.

The page was tested in headless Chrome at desktop and phone widths, in light and
dark mode. The tests covered the input checks, the chart animation, the results
table, and 240 played games across six (*n*, *k*) setups, with the host's doors,
the clickable doors, the reveal, the message and the scoreboard checked on
every game.
