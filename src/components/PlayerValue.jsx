// src/components/PlayerValue.jsx
import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { classNames } from "../lib/classNames";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "hitting", label: "Hitters" },
  { id: "pitching", label: "Pitchers" },
];

export default function PlayerValue({ data }) {
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all"
      ? data.playerValues
      : data.playerValues.filter((p) => p.kind === filter);

  const top10 = [...filtered]
    .sort((a, b) => b.runsValue - a.runsValue)
    .slice(0, 10)
    .map((p) => ({ ...p, value: Math.round(p.runsValue * 10) / 10 }));

  return (
    <section>
      <h2>Player Impact: Runs Above Average</h2>
      <p className="section-intro">
        Real, official WAR (FanGraphs/Baseball-Reference) isn&apos;t available from any
        free API — it requires proprietary park factors and replacement-level
        baselines. This is a transparent approximation instead:{" "}
        <strong>hitters</strong> use the standard wOBA linear-weights formula
        converted to runs above a league-average hitter; <strong>pitchers</strong>{" "}
        use ERA vs. league average, scaled by innings pitched. Same units
        (runs), computed live from real {data.season} stats — formula fully
        visible in <code>src/lib/sabermetrics.js</code>.
      </p>

      <div className="pill-toggle">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={classNames("pill", filter === f.id && "pill--active")}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="chart-card">
        <h3>Top 10 by Runs Above Average</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={340}>
            <BarChart
              data={top10}
              layout="vertical"
              margin={{ left: 90, right: 20, top: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={90} />
              <Tooltip
                formatter={(value) => `${value} runs`}
                labelFormatter={(name) => {
                  const p = top10.find((d) => d.name === name);
                  return `${name} (${p?.position})`;
                }}
              />
              <Bar dataKey="value" name="Runs Above Average" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
