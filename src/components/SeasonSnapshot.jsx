// src/components/SeasonSnapshot.jsx
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import StatCard from "./StatCard";
import InsightBanner from "./InsightBanner";

export default function SeasonSnapshot({ data }) {
  const { season, team, monthlyRuns, isComplete } = data;

  return (
    <section>
      <h2>Season Snapshot</h2>
      <p className="section-intro">
        The {season} Milwaukee Brewers are {team.wins}-{team.losses}
        {isComplete ? ", finishing" : ", currently"} {ordinalDivision(team.divisionRank)} in
        their division. Live from the MLB Stats API — {team.gamesPlayed} games played.
      </p>

      <InsightBanner data={data} />

      <div className="stats-grid">
        <StatCard
          label="Record"
          value={`${team.wins}-${team.losses}`}
          sub={`${isComplete ? "Final" : "Through " + team.gamesPlayed + " games"}`}
        />
        <StatCard
          label="Run Differential"
          value={`${team.runDifferential >= 0 ? "+" : ""}${team.runDifferential}`}
          sub={`${team.runsScored} RS / ${team.runsAllowed} RA`}
        />
        <StatCard
          label="Winning Percentage"
          value={team.winningPercentage.toFixed(3).replace(/^0/, "")}
          sub={team.streakCode ? `Current streak: ${team.streakCode}` : undefined}
        />
      </div>

      <div className="chart-card">
        <h3>Runs by Month</h3>
        <p className="chart-subtitle">
          Runs scored vs. runs allowed by month, from real game logs.
        </p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRuns}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="runsFor" name="Runs Scored" fill="#2563eb" />
              <Bar dataKey="runsAgainst" name="Runs Allowed" fill="#f97316" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function ordinalDivision(rank) {
  const map = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th" };
  return map[rank] ?? `${rank}th`;
}
