// src/components/WinStreakExplorer.jsx
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceArea,
} from "recharts";

export default function WinStreakExplorer({ data }) {
  const streak = data.streaks.longestWin;

  if (!streak) {
    return (
      <section>
        <h2>Win Streak Explorer</h2>
        <p className="section-intro">No completed games yet this season.</p>
      </section>
    );
  }

  const streakGameNumbers = streak.window
    .filter((g) => g.inStreak)
    .map((g) => g.game);
  const streakStart = Math.min(...streakGameNumbers);
  const streakEnd = Math.max(...streakGameNumbers);

  return (
    <section>
      <h2>Longest Win Streak: {streak.length} Games</h2>
      <p className="section-intro">
        Auto-detected from the real {data.season} game log
        {streak.startDate ? ` (${streak.startDate} to ${streak.endDate})` : ""}.
        Each point is the run differential in a single game, with the streak
        shaded.
      </p>

      <div className="chart-card">
        <h3>Game-by-Game Run Differential</h3>
        <p className="chart-subtitle">Positive values = wins. The shaded band marks the streak.</p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={streak.window} margin={{ top: 20, right: 20, bottom: 40, left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="game"
                label={{ value: "Game in streak window", position: "insideBottom", dy: 20 }}
              />
              <YAxis
                label={{ value: "Run Differential", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                labelFormatter={(game) => `Game ${game}`}
                formatter={(value, key, payload) => {
                  if (key === "runDiff") {
                    const { result, runsFor, runsAgainst, opponent } = payload.payload;
                    return [`${value} (${result} ${runsFor}-${runsAgainst} vs ${opponent})`, "Run Diff"];
                  }
                  return value;
                }}
              />
              <Legend />
              <ReferenceArea x1={streakStart} x2={streakEnd} label={`${streak.length}-game win streak`} />
              <Line
                type="monotone"
                dataKey="runDiff"
                name="Run Diff"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
