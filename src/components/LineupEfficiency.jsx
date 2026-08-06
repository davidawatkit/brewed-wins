// src/components/LineupEfficiency.jsx
import { useState } from "react";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { classNames } from "../lib/classNames";

const LEAGUE_AVG_OPS = 0.72; // rough modern-era MLB reference line

export default function LineupEfficiency({ data }) {
  const [minPa, setMinPa] = useState(0);

  const hitters = data.hitters.filter((h) => h.pa >= minPa);

  return (
    <section>
      <h2>Lineup Efficiency: OPS vs. Playing Time</h2>
      <p className="section-intro">
        OPS (On-base + Slugging) vs. plate appearances, pulled live from each
        hitter&apos;s real {data.season} season stats. Points above the dashed
        line are outproducing a league-average bat (~.720 OPS); further right
        means more everyday playing time.
      </p>

      <div className="pill-toggle">
        {[0, 100, 250].map((threshold) => (
          <button
            key={threshold}
            className={classNames("pill", minPa === threshold && "pill--active")}
            onClick={() => setMinPa(threshold)}
          >
            {threshold === 0 ? "All hitters" : `${threshold}+ PA`}
          </button>
        ))}
      </div>

      <div className="chart-card">
        <h3>Plate Appearances vs. OPS</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="pa"
                name="Plate Appearances"
                label={{ value: "PA", position: "insideBottom", dy: 20 }}
              />
              <YAxis
                dataKey="ops"
                name="OPS"
                domain={["dataMin - 0.05", "dataMax + 0.05"]}
                label={{ value: "OPS", angle: -90, position: "insideLeft" }}
              />
              <ReferenceLine y={LEAGUE_AVG_OPS} strokeDasharray="4 4" label="League avg" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(value, key) => (key === "pa" ? `${value} PA` : `${value} OPS`)}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.name || ""}
              />
              <Scatter name="Hitters" data={hitters} fill="#2563eb" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
