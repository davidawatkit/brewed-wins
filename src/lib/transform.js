// src/lib/transform.js
// Shapes raw MLB API responses (see mlbApi.js) into what the view
// components actually render.

import {
  battingRunsAboveAverage,
  pitchingRunsSavedAboveAverage,
  projectFinalRecord,
  pythagoreanWinPct,
} from "./sabermetrics";

const MONTH_ORDER = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function monthlyRuns(games) {
  const played = games.filter((g) => g.status === "Final");
  const byMonth = new Map();

  for (const g of played) {
    const monthIdx = parseInt(g.date.slice(5, 7), 10) - 1;
    const key = MONTH_ORDER[monthIdx];
    if (!byMonth.has(key)) byMonth.set(key, { month: key, runsFor: 0, runsAgainst: 0 });
    const bucket = byMonth.get(key);
    bucket.runsFor += g.runsFor;
    bucket.runsAgainst += g.runsAgainst;
  }

  return [...byMonth.values()].sort(
    (a, b) => MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month)
  );
}

// Finds the longest win streak and longest loss streak in the season,
// each with a bit of surrounding context for charting.
export function detectStreaks(games) {
  const played = games.filter((g) => g.status === "Final");

  let longestWin = null;
  let longestLoss = null;
  let runStart = 0;

  for (let i = 0; i < played.length; i++) {
    const isStreakBreak = i === 0 || played[i].won !== played[i - 1].won;
    if (isStreakBreak) runStart = i;

    const length = i - runStart + 1;
    const target = played[i].won ? "win" : "loss";
    const current = { length, startIndex: runStart, endIndex: i };

    if (target === "win" && (!longestWin || length > longestWin.length)) {
      longestWin = current;
    }
    if (target === "loss" && (!longestLoss || length > longestLoss.length)) {
      longestLoss = current;
    }
  }

  const withContext = (streak) => {
    if (!streak) return null;
    const padStart = Math.max(streak.startIndex - 2, 0);
    const padEnd = Math.min(streak.endIndex + 2, played.length - 1);
    return {
      ...streak,
      startDate: played[streak.startIndex].date,
      endDate: played[streak.endIndex].date,
      window: played.slice(padStart, padEnd + 1).map((g, idx) => ({
        game: padStart + idx + 1,
        opponent: g.opponentName,
        result: g.won ? "W" : "L",
        runsFor: g.runsFor,
        runsAgainst: g.runsAgainst,
        runDiff: g.runsFor - g.runsAgainst,
        inStreak: padStart + idx >= streak.startIndex && padStart + idx <= streak.endIndex,
      })),
    };
  };

  return { longestWin: withContext(longestWin), longestLoss: withContext(longestLoss) };
}

export function upcomingGames(games, standingsByTeamId, count = 8) {
  return games
    .filter((g) => g.status !== "Final")
    .slice(0, count)
    .map((g) => ({
      ...g,
      opponentRecord: standingsByTeamId[g.opponentId] ?? null,
    }));
}

// Roster + computed approximate value, one entry per player, tagged with
// which formula applied (hitters vs. pitchers).
export function playersWithValue(roster) {
  return roster
    .map((player) => {
      const isPitcher = player.positionType === "Pitcher";
      if (isPitcher && player.pitching) {
        const value = pitchingRunsSavedAboveAverage(player.pitching);
        if (!value) return null;
        return {
          id: player.id,
          name: player.name,
          position: player.position,
          kind: "pitching",
          era: value.era,
          innings: value.innings,
          runsValue: value.runsSavedAboveAverage,
        };
      }
      if (!isPitcher && player.hitting) {
        const value = battingRunsAboveAverage(player.hitting);
        if (!value) return null;
        return {
          id: player.id,
          name: player.name,
          position: player.position,
          kind: "hitting",
          woba: value.woba,
          plateAppearances: value.plateAppearances,
          runsValue: value.runsAboveAverage,
        };
      }
      return null;
    })
    .filter(Boolean);
}

export function lineupHitters(roster) {
  return roster
    .filter((p) => p.positionType !== "Pitcher" && p.hitting && p.hitting.plateAppearances > 0)
    .map((p) => ({
      name: p.name,
      position: p.position,
      pa: p.hitting.plateAppearances,
      ops: parseFloat(p.hitting.ops) || 0,
      avg: p.hitting.avg,
      hand: null,
    }));
}

// Cumulative actual win pace vs. Pythagorean-expected pace, game by game -
// the backbone of the Projections tab's pace chart.
export function pacePoints(games) {
  const played = games.filter((g) => g.status === "Final");
  let cumRS = 0;
  let cumRA = 0;
  let cumWins = 0;

  return played.map((g, idx) => {
    cumRS += g.runsFor;
    cumRA += g.runsAgainst;
    if (g.won) cumWins += 1;
    const gamesPlayed = idx + 1;
    const expectedWinPct = pythagoreanWinPct(cumRS, cumRA);
    return {
      game: gamesPlayed,
      actualWins: cumWins,
      expectedWins: Math.round(expectedWinPct * gamesPlayed * 10) / 10,
    };
  });
}

// Every team in the Brewers' division, sorted by win%, each with its own
// rest-of-season Pythagorean projection - for the division-race view.
export function divisionProjection(standingsByTeamId, divisionId) {
  return Object.values(standingsByTeamId)
    .filter((t) => t.divisionId === divisionId)
    .map((t) => ({ ...t, projection: projectFinalRecord(t) }))
    .sort((a, b) => b.winningPercentage - a.winningPercentage);
}
