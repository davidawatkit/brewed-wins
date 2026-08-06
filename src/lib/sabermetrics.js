// src/lib/sabermetrics.js
//
// Small, transparent sabermetric formulas. The MLB Stats API only exposes
// raw box-score stats (no park-adjusted, replacement-level value like real
// fWAR/wRC+), so the "value" numbers here are documented approximations,
// not official stats. Every formula is named for what it actually computes.

const PYTHAGOREAN_EXPONENT = 1.83; // standard Bill James / Baseball Reference exponent
const HOME_FIELD_ADVANTAGE = 0.04; // ~4 percentage points, commonly cited MLB home-field edge
export const TOTAL_SEASON_GAMES = 162;

// Fixed reference points rather than fetched league-wide aggregates - kept
// simple on purpose. Roughly representative of a modern-era MLB season.
export const LEAGUE_AVERAGES = {
  woba: 0.32,
  era: 4.1,
};

// wOBA linear weights (Tom Tango / "The Book"), held ~stable year to year.
const WOBA_WEIGHTS = {
  uBB: 0.69,
  hbp: 0.72,
  single: 0.89,
  double: 1.27,
  triple: 1.62,
  homeRun: 2.1,
};
const WOBA_SCALE = 1.2; // converts wOBA points to runs per PA

export function pythagoreanWinPct(runsScored, runsAllowed) {
  if (!runsScored && !runsAllowed) return 0.5;
  const rsExp = runsScored ** PYTHAGOREAN_EXPONENT;
  const raExp = runsAllowed ** PYTHAGOREAN_EXPONENT;
  return rsExp / (rsExp + raExp);
}

// Games "earned" beyond what the run differential alone would predict.
// A large positive number is a classic regression-candidate storyline.
export function pythagoreanLuck({ wins, losses, runsScored, runsAllowed }) {
  const gamesPlayed = wins + losses;
  const expectedWinPct = pythagoreanWinPct(runsScored, runsAllowed);
  const expectedWins = expectedWinPct * gamesPlayed;
  return {
    expectedWinPct,
    expectedWins,
    winsAboveExpected: wins - expectedWins,
  };
}

export function projectFinalRecord({ wins, losses, runsScored, runsAllowed }) {
  const gamesPlayed = wins + losses;
  const gamesRemaining = Math.max(TOTAL_SEASON_GAMES - gamesPlayed, 0);
  const winPct = pythagoreanWinPct(runsScored, runsAllowed);
  const projectedAdditionalWins = Math.round(winPct * gamesRemaining);
  const projectedWins = wins + projectedAdditionalWins;
  return {
    gamesRemaining,
    pythagoreanWinPct: winPct,
    projectedWins,
    projectedLosses: TOTAL_SEASON_GAMES - projectedWins,
  };
}

// Bill James' log5 method: win probability for team A vs team B given each
// team's underlying win percentage, plus a standard home-field bump.
export function log5WinProbability(pctA, pctB, { aIsHome = false } = {}) {
  const denominator = pctA + pctB - 2 * pctA * pctB;
  let prob = denominator <= 0 ? 0.5 : (pctA - pctA * pctB) / denominator;
  prob += aIsHome ? HOME_FIELD_ADVANTAGE : -HOME_FIELD_ADVANTAGE;
  return Math.min(0.99, Math.max(0.01, prob));
}

// Baseball innings-pitched notation: ".1" / ".2" mean thirds of an inning,
// not tenths (62.2 IP = 62 and 2/3 innings). Must convert before any math.
export function inningsPitchedToDecimal(ipString) {
  if (!ipString) return 0;
  const [wholePart, thirdPart] = String(ipString).split(".");
  const whole = parseInt(wholePart, 10) || 0;
  const thirds = thirdPart ? parseInt(thirdPart, 10) : 0;
  return whole + thirds / 3;
}

function calculateWoba(hitting) {
  const {
    baseOnBalls = 0,
    intentionalWalks = 0,
    hitByPitch = 0,
    hits = 0,
    doubles = 0,
    triples = 0,
    homeRuns = 0,
    atBats = 0,
    sacFlies = 0,
  } = hitting;

  const singles = hits - doubles - triples - homeRuns;
  const unintentionalWalks = baseOnBalls - intentionalWalks;

  const numerator =
    WOBA_WEIGHTS.uBB * unintentionalWalks +
    WOBA_WEIGHTS.hbp * hitByPitch +
    WOBA_WEIGHTS.single * singles +
    WOBA_WEIGHTS.double * doubles +
    WOBA_WEIGHTS.triple * triples +
    WOBA_WEIGHTS.homeRun * homeRuns;

  const denominator = atBats + baseOnBalls - intentionalWalks + sacFlies + hitByPitch;
  return denominator > 0 ? numerator / denominator : 0;
}

// "Batting runs above average" - the actual wRAA formula, just missing the
// park-factor adjustment real wRC+ applies. wOBA itself uses real linear
// weights, so this is closer to real sabermetrics than a plain OPS diff.
export function battingRunsAboveAverage(hitting) {
  if (!hitting || !hitting.atBats) return null;
  const woba = calculateWoba(hitting);
  const plateAppearances =
    hitting.plateAppearances ??
    hitting.atBats + hitting.baseOnBalls + hitting.hitByPitch + (hitting.sacFlies || 0);
  const runs = ((woba - LEAGUE_AVERAGES.woba) / WOBA_SCALE) * plateAppearances;
  return { woba, plateAppearances, runsAboveAverage: runs };
}

// "Runs saved above average": how many fewer runs this pitcher allowed than
// a league-average pitcher would have, across the same number of innings.
export function pitchingRunsSavedAboveAverage(pitching) {
  if (!pitching || !pitching.inningsPitched) return null;
  const innings = inningsPitchedToDecimal(pitching.inningsPitched);
  const era = parseFloat(pitching.era);
  if (!innings || Number.isNaN(era)) return null;
  const runs = (LEAGUE_AVERAGES.era - era) * (innings / 9);
  return { innings, era, runsSavedAboveAverage: runs };
}
