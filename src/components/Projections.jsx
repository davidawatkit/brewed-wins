// src/components/Projections.jsx
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import StatCard from "./StatCard";
import { BREWERS_TEAM_ID } from "../lib/mlbApi";

export default function Projections({ data }) {
  const { team, projection, pace, divisionRace, isComplete } = data;

  return (
    <section>
      <h2>Rest-of-Season Projection</h2>
      <p className="section-intro">
        Projected using the Pythagorean expectation formula (
        <code>RS^1.83 / (RS^1.83 + RA^1.83)</code>) applied to the Brewers&apos;
        current run differential across their {projection.gamesRemaining}{" "}
        remaining games{isComplete ? " (season complete — shown retrospectively)" : ""}.
      </p>

      <div className="stats-grid">
        <StatCard
          label="Projected Final Record"
          value={`${projection.projectedWins}-${projection.projectedLosses}`}
          sub={`${team.wins}-${team.losses} so far`}
        />
        <StatCard
          label="Pythagorean Win%"
          value={projection.pythagoreanWinPct.toFixed(3).replace(/^0/, "")}
          sub="Expected win rate from run differential"
        />
        <StatCard
          label="Games Remaining"
          value={projection.gamesRemaining}
          sub={isComplete ? "Season complete" : "Left on the schedule"}
        />
      </div>

      <div className="chart-card">
        <h3>Win Pace: Actual vs. Pythagorean-Expected</h3>
        <p className="chart-subtitle">
          Cumulative wins across the season vs. what the run-differential model expected at each point.
        </p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={pace} margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="game" label={{ value: "Game #", position: "insideBottom", dy: 10 }} />
              <YAxis label={{ value: "Cumulative Wins", angle: -90, position: "insideLeft" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="actualWins" name="Actual Wins" stroke="#2563eb" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="expectedWins" name="Pythagorean Expected" stroke="#f97316" dot={false} strokeWidth={2} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card">
        <h3>NL Central Projected Order</h3>
        <p className="chart-subtitle">Every division team, projected the same way.</p>
        <table className="division-table">
          <thead>
            <tr>
              <th>Team</th>
              <th>Record</th>
              <th>Run Diff</th>
              <th>Projected Final</th>
            </tr>
          </thead>
          <tbody>
            {divisionRace.map((t) => (
              <tr key={t.teamId} className={t.teamId === BREWERS_TEAM_ID ? "division-row--highlight" : ""}>
                <td>{t.name}</td>
                <td>{t.wins}-{t.losses}</td>
                <td>{t.runDifferential >= 0 ? "+" : ""}{t.runDifferential}</td>
                <td>{t.projection.projectedWins}-{t.projection.projectedLosses}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
