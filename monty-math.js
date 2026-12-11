// monty-math.js — generalized Monty Hall: exact math and simulation.
// Load in the browser with <script src="monty-math.js"></script>.
//
// Rules: n doors (n >= 2), prize and contestant's pick uniformly at random.
// The host opens k empty doors (0 <= k <= n - 2), never the pick, chosen
// uniformly at random. A switcher picks uniformly among the other unopened doors.
//
//   P(stay wins)   = 1 / n
//   P(switch wins) = (n - 1) / (n * (n - k - 1))

"use strict";

// ---- Input checks ----------------------------------------------------------

function validateN(n) {
  if (typeof n !== "number" || !Number.isInteger(n)) {
    throw new TypeError(`n must be an integer, got ${String(n)}`);
  }
  if (n < 2) {
    throw new RangeError(`n must be at least 2 (there must be at least 2 doors), got n = ${n}`);
  }
  if (!Number.isSafeInteger(n)) {
    throw new RangeError(`n is too large to handle exactly, got n = ${n}`);
  }
}

function validateK(n, k) {
  if (typeof k !== "number" || !Number.isInteger(k)) {
    throw new TypeError(`k must be an integer, got ${String(k)}`);
  }
  if (k < 0) {
    throw new RangeError(`k must be at least 0 (the host can't open a negative number of doors), got k = ${k}`);
  }
  if (k > n - 2) {
    throw new RangeError(
      `k must be at most n - 2 = ${n - 2} (the host must leave the contestant's door ` +
      `and at least one other door closed), got k = ${k}`
    );
  }
}

// ---- Exact probabilities ---------------------------------------------------

// Greatest common divisor of two non-negative BigInts.
function gcd(a, b) {
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
}

// Reduces a BigInt fraction; returns { numerator, denominator, decimal } as Numbers.
// Throws rather than return an inexact answer if the denominator is too large.
function makeFraction(num, den) {
  const g = gcd(num, den);
  num /= g;
  den /= g;
  if (den > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(
      `The exact answer's denominator (${den}) is too large to return as a Number; use a smaller n`
    );
  }
  const numerator = Number(num);
  const denominator = Number(den);
  return { numerator, denominator, decimal: numerator / denominator };
}

// P(staying wins) = 1/n.
function pStay(n) {
  validateN(n);
  return makeFraction(1n, BigInt(n));
}

// P(switching wins) = (n-1)/n · 1/(n-1-k).
function pSwitch(n, k) {
  validateN(n);
  validateK(n, k);
  const N = BigInt(n);
  const K = BigInt(k);
  return makeFraction(N - 1n, N * (N - K - 1n));
}

// ---- One game (doors are numbered 0 .. n-1) --------------------------------

// Uniform random integer in 0 .. m-1.
function randInt(m) {
  return Math.floor(Math.random() * m);
}

// `count` distinct items chosen uniformly from `arr` (partial Fisher–Yates on a copy).
function sample(arr, count) {
  const a = arr.slice();
  for (let i = 0; i < count; i++) {
    const j = i + randInt(a.length - i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, count);
}

// The k doors the host opens: chosen uniformly from doors that are neither
// the pick nor the prize. Used by both the interactive game and the simulation.
function hostOpens(n, k, prize, pick) {
  validateN(n);
  validateK(n, k);
  for (const [name, d] of [["prize", prize], ["pick", pick]]) {
    if (!Number.isInteger(d) || d < 0 || d >= n) {
      throw new RangeError(`${name} must be a door number from 0 to ${n - 1}, got ${String(d)}`);
    }
  }
  const hostChoices = [];
  for (let d = 0; d < n; d++) {
    if (d !== pick && d !== prize) hostChoices.push(d);
  }
  return sample(hostChoices, k);
}

// Plays one random game and returns every detail.
function playGameDetailed(n, k) {
  validateN(n);
  validateK(n, k);

  const prize = randInt(n);
  const pick = randInt(n);
  const opened = hostOpens(n, k, prize, pick);

  // Switcher: uniformly among the other unopened doors (at least one exists).
  const openedSet = new Set(opened);
  const switchChoices = [];
  for (let d = 0; d < n; d++) {
    if (d !== pick && !openedSet.has(d)) switchChoices.push(d);
  }
  const switchPick = switchChoices[randInt(switchChoices.length)];

  return {
    prize,
    pick,
    opened,
    switchPick,
    stayWins: pick === prize,
    switchWins: switchPick === prize,
  };
}

// Plays one random game; returns { stayWins, switchWins }.
function playGame(n, k) {
  const { stayWins, switchWins } = playGameDetailed(n, k);
  return { stayWins, switchWins };
}

// ---- Many games ------------------------------------------------------------

// Plays T games. `history` holds the running switch win rate every 100 games,
// plus a final point at T if T isn't a multiple of 100.
function runTrials(n, k, T) {
  validateN(n);
  validateK(n, k);
  if (typeof T !== "number" || !Number.isInteger(T) || T < 1) {
    throw new RangeError(`T must be a positive integer number of games, got ${String(T)}`);
  }

  let stayWins = 0;
  let switchWins = 0;
  const history = [];

  for (let g = 1; g <= T; g++) {
    const r = playGame(n, k);
    if (r.stayWins) stayWins++;
    if (r.switchWins) switchWins++;
    if (g % 100 === 0 || g === T) {
      history.push({ games: g, switchRate: switchWins / g });
    }
  }

  return {
    games: T,
    stayWins,
    switchWins,
    stayRate: stayWins / T,
    switchRate: switchWins / T,
    history,
  };
}
