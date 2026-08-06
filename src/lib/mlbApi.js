// src/lib/mlbApi.js
// Thin wrappers around the free, unauthenticated MLB Stats API.
// https://statsapi.mlb.com/api/v1 sends Access-Control-Allow-Origin: *,
// so these run directly from the browser - no backend needed.

const BASE = "https://statsapi.mlb.com/api/v1";

export const BREWERS_TEAM_ID = 158;
export const LEAGUE_IDS = { AL: 103, NL: 104 };

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`MLB API request failed (${res.status}): ${url}`);
  }
  return res.json();
}

// Every team's record, run differential, and rank for a season, across both
// leagues. One call per league; flattened into a single teamId -> record map.
export async function fetchStandings(season) {
  const urls = [LEAGUE_IDS.AL, LEAGUE_IDS.NL].map(
    (leagueId) =>
      `${BASE}/standings?leagueId=${leagueId}&season=${season}&standingsTypes=regularSeason`
  );

  const results = await Promise.all(urls.map(getJson));

  const byTeamId = {};
  for (const payload of results) {
    for (const record of payload.records ?? []) {
      for (const team of record.teamRecords ?? []) {
        byTeamId[team.team.id] = {
          teamId: team.team.id,
          name: team.team.name,
          wins: team.wins,
          losses: team.losses,
          winningPercentage: parseFloat(team.winningPercentage),
          runsScored: team.runsScored,
          runsAllowed: team.runsAllowed,
          runDifferential: team.runDifferential,
          gamesPlayed: team.wins + team.losses,
          divisionRank: parseInt(team.divisionRank, 10),
          sportRank: parseInt(team.sportRank, 10),
          streakCode: team.streak?.streakCode ?? null,
          divisionId: record.division?.id ?? null,
        };
      }
    }
  }
  return byTeamId;
}

// Full regular-season schedule for a team: played games (with scores) and
// scheduled/upcoming games, in a single call.
export async function fetchSchedule(teamId, season) {
  const url = `${BASE}/schedule?sportId=1&teamId=${teamId}&season=${season}&gameType=R`;
  const payload = await getJson(url);

  const games = [];
  for (const date of payload.dates ?? []) {
    for (const game of date.games ?? []) {
      const isHome = game.teams.home.team.id === teamId;
      const mine = isHome ? game.teams.home : game.teams.away;
      const opponent = isHome ? game.teams.away : game.teams.home;
      const isFinal = game.status.abstractGameState === "Final";

      games.push({
        gamePk: game.gamePk,
        date: game.officialDate,
        isHome,
        opponentId: opponent.team.id,
        opponentName: opponent.team.name,
        status: game.status.abstractGameState,
        runsFor: isFinal ? mine.score : null,
        runsAgainst: isFinal ? opponent.score : null,
        won: isFinal ? mine.isWinner === true : null,
      });
    }
  }

  games.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return games;
}

// Active roster with real season stats (hitting + pitching), 2 hydrated
// roster calls covering every player in one shot each.
export async function fetchRosterStats(teamId, season) {
  const hittingUrl = `${BASE}/teams/${teamId}/roster?rosterType=active&hydrate=person(stats(group=hitting,type=season,season=${season}))`;
  const pitchingUrl = `${BASE}/teams/${teamId}/roster?rosterType=active&hydrate=person(stats(group=pitching,type=season,season=${season}))`;

  const [hittingPayload, pitchingPayload] = await Promise.all([
    getJson(hittingUrl),
    getJson(pitchingUrl),
  ]);

  const pitchingStatsById = {};
  for (const entry of pitchingPayload.roster ?? []) {
    const split = entry.person.stats?.[0]?.splits?.[0];
    if (split) pitchingStatsById[entry.person.id] = split.stat;
  }

  const players = (hittingPayload.roster ?? []).map((entry) => {
    const hittingSplit = entry.person.stats?.[0]?.splits?.[0];
    return {
      id: entry.person.id,
      name: entry.person.fullName,
      position: entry.position.abbreviation,
      positionType: entry.position.type,
      hitting: hittingSplit ? hittingSplit.stat : null,
      pitching: pitchingStatsById[entry.person.id] ?? null,
    };
  });

  return players;
}
