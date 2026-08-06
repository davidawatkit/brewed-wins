// src/hooks/useSeasonData.js
import { useEffect, useState, useCallback, useRef } from "react";
import { BREWERS_TEAM_ID, fetchRosterStats, fetchSchedule, fetchStandings } from "../lib/mlbApi";
import { pythagoreanLuck, projectFinalRecord, TOTAL_SEASON_GAMES } from "../lib/sabermetrics";
import {
  detectStreaks,
  divisionProjection,
  lineupHitters,
  monthlyRuns,
  pacePoints,
  playersWithValue,
  upcomingGames,
} from "../lib/transform";

// In-memory cache so flipping between the 2025/2026 tabs doesn't re-fetch
// data that was already loaded this session.
const cache = new Map();

async function loadSeason(season) {
  const [standings, games, roster] = await Promise.all([
    fetchStandings(season),
    fetchSchedule(BREWERS_TEAM_ID, season),
    fetchRosterStats(BREWERS_TEAM_ID, season),
  ]);

  const team = standings[BREWERS_TEAM_ID];
  if (!team) {
    throw new Error(`No standings found for Brewers in ${season}`);
  }

  return {
    season,
    team,
    standings,
    games,
    isComplete: team.gamesPlayed >= TOTAL_SEASON_GAMES,
    monthlyRuns: monthlyRuns(games),
    streaks: detectStreaks(games),
    upcoming: upcomingGames(games, standings),
    playerValues: playersWithValue(roster),
    hitters: lineupHitters(roster),
    pace: pacePoints(games),
    projection: projectFinalRecord(team),
    luck: pythagoreanLuck(team),
    divisionRace: divisionProjection(standings, team.divisionId),
  };
}

export function useSeasonData(season) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const requestId = useRef(0);

  const load = useCallback(() => {
    const thisRequest = ++requestId.current;

    if (cache.has(season)) {
      setState({ data: cache.get(season), loading: false, error: null });
      return;
    }

    setState({ data: null, loading: true, error: null });
    loadSeason(season)
      .then((data) => {
        if (requestId.current !== thisRequest) return;
        cache.set(season, data);
        setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (requestId.current !== thisRequest) return;
        setState({ data: null, loading: false, error });
      });
  }, [season]);

  useEffect(() => {
    // load() short-circuits synchronously on a cache hit; the requestId ref
    // guards against races if `season` changes again before a fetch resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return { ...state, retry: load };
}
