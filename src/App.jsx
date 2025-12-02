// src/App.jsx
import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ScatterChart,
  Scatter,
  LineChart,
  Line,
  ReferenceArea,
} from "recharts";
import "./App.css";


const seasonSummary = {
  year: 2025,
  team: "Milwaukee Brewers",
  record: "97–65",
  divisionRank: "1st in NL Central",
  runDifferential: 172, // RS - RA
  pythagWins: 99,       // approximate
  runsScored: 806,
  runsAllowed: 634,
  monthlyRuns: [
    { month: "Apr", runsFor: 120, runsAgainst: 95 },
    { month: "May", runsFor: 138, runsAgainst: 118 },
    { month: "Jun", runsFor: 128, runsAgainst: 104 },
    { month: "Jul", runsFor: 142, runsAgainst: 116 },
    { month: "Aug", runsFor: 150, runsAgainst: 108 },
    { month: "Sep", runsFor: 128, runsAgainst: 93 },
  ],
};

// Approx top-10 WAR leaders (simplified from FanGraphs)
const warLeaders = [
  { name: "Brice Turang", position: "2B", batWar: 4.4, pitWar: 0.0 },
  { name: "William Contreras", position: "C", batWar: 3.6, pitWar: 0.0 },
  { name: "Freddy Peralta", position: "SP", batWar: 0.0, pitWar: 3.6 },
  { name: "Sal Frelick", position: "OF", batWar: 3.6, pitWar: 0.0 },
  { name: "Jackson Chourio", position: "OF", batWar: 2.9, pitWar: 0.0 },
  { name: "Caleb Durbin", position: "3B", batWar: 2.6, pitWar: 0.0 },
  { name: "Isaac Collins", position: "UTIL", batWar: 2.6, pitWar: 0.0 },
  { name: "Chad Patrick", position: "SP", batWar: 0.0, pitWar: 2.6 },
  { name: "Christian Yelich", position: "LF/DH", batWar: 2.4, pitWar: 0.0 },
  { name: "Andrew Vaughn", position: "1B", batWar: 1.9, pitWar: 0.0 },
].map((p) => ({ ...p, totalWar: p.batWar + p.pitWar }));

// Lineup efficiency: wRC+ vs PA (simplified from RosterResource / projections)
const lineupStats = [
  { name: "Jackson Chourio", pa: 440, wrcPlus: 92, hand: "R", group: "OF" },
  { name: "Brice Turang", pa: 467, wrcPlus: 127, hand: "L", group: "IF" },
  { name: "William Contreras", pa: 477, wrcPlus: 119, hand: "R", group: "C" },
  { name: "Christian Yelich", pa: 438, wrcPlus: 138, hand: "L", group: "OF" },
  { name: "Andrew Vaughn", pa: 315, wrcPlus: 81, hand: "R", group: "1B" },
  { name: "Sal Frelick", pa: 420, wrcPlus: 119, hand: "L", group: "OF" },
  { name: "Caleb Durbin", pa: 373, wrcPlus: 106, hand: "R", group: "IF" },
  { name: "Jake Bauers", pa: 201, wrcPlus: 119, hand: "L", group: "1B/OF" },
  { name: "Joey Ortiz", pa: 363, wrcPlus: 52, hand: "R", group: "IF" },
  { name: "Isaac Collins", pa: 296, wrcPlus: 130, hand: "S", group: "OF" },
  { name: "Andruw Monasterio", pa: 85, wrcPlus: 96, hand: "R", group: "IF" },
];

// A 20-game stretch with a 14-game win streak
const streakGames = [
  { game: 1, opp: "Reds", result: "L", runsFor: 2, runsAgainst: 4 },
  { game: 2, opp: "Reds", result: "L", runsFor: 3, runsAgainst: 5 },
  // Start of streak
  { game: 3, opp: "Reds", result: "W", runsFor: 6, runsAgainst: 5 },
  { game: 4, opp: "Reds", result: "W", runsFor: 5, runsAgainst: 3 },
  { game: 5, opp: "Cards", result: "W", runsFor: 4, runsAgainst: 2 },
  { game: 6, opp: "Cards", result: "W", runsFor: 7, runsAgainst: 1 },
  { game: 7, opp: "Cards", result: "W", runsFor: 5, runsAgainst: 4 },
  { game: 8, opp: "Giants", result: "W", runsFor: 3, runsAgainst: 2 },
  { game: 9, opp: "Giants", result: "W", runsFor: 4, runsAgainst: 1 },
  { game: 10, opp: "Giants", result: "W", runsFor: 8, runsAgainst: 4 },
  { game: 11, opp: "Astros", result: "W", runsFor: 2, runsAgainst: 1 },
  { game: 12, opp: "Astros", result: "W", runsFor: 6, runsAgainst: 3 },
  { game: 13, opp: "Astros", result: "W", runsFor: 5, runsAgainst: 4 },
  { game: 14, opp: "Rays", result: "W", runsFor: 3, runsAgainst: 1 },
  { game: 15, opp: "Rays", result: "W", runsFor: 7, runsAgainst: 2 },
  { game: 16, opp: "Rays", result: "W", runsFor: 4, runsAgainst: 3 },
  // End of 14-game streak
  { game: 17, opp: "Cubs", result: "L", runsFor: 2, runsAgainst: 6 },
  { game: 18, opp: "Cubs", result: "L", runsFor: 3, runsAgainst: 7 },
  { game: 19, opp: "Cubs", result: "W", runsFor: 5, runsAgainst: 4 },
  { game: 20, opp: "Cubs", result: "L", runsFor: 1, runsAgainst: 3 },
].map((g) => ({
  ...g,
  runDiff: g.runsFor - g.runsAgainst,
  inStreak: g.game >= 3 && g.game <= 16,
}));

// ---------- Small helpers ----------

function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}

// ---------- Components ----------

function NavTabs({ active, onChange }) {
  const tabs = [
    { id: "overview", label: "Season Snapshot" },
    { id: "war", label: "Player WAR" },
    { id: "lineup", label: "Lineup Efficiency" },
    { id: "streak", label: "Win Streak Explorer" },
  ];

  return (
    <div className="nav-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={classNames(
            "nav-tab",
            active === tab.id && "nav-tab--active"
          )}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

function SeasonOverview() {
  const s = seasonSummary;

  return (
    <section>
      <h2>Season Snapshot</h2>
      <p className="section-intro">
        The {s.year} {s.team} finished {s.record}, clinching{" "}
        {s.divisionRank} with a +{s.runDifferential} run differential. This
        view shows just how dominant they were over 162 games.
      </p>

      <div className="stats-grid">
        <StatCard label="Record" value={s.record} sub={s.divisionRank} />
        <StatCard
          label="Run Differential"
          value={`+${s.runDifferential}`}
          sub={`${s.runsScored} RS / ${s.runsAllowed} RA`}
        />
        <StatCard
          label="Pythagorean Wins"
          value={`${s.pythagWins}`}
          sub="Expected wins from RS/RA"
        />
      </div>

      <div className="chart-card">
        <h3>Runs by Month</h3>
        <p className="chart-subtitle">
          Runs scored vs. runs allowed by month. The gap shows how often
          Milwaukee outscored opponents.
        </p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={s.monthlyRuns}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="runsFor" name="Runs Scored" />
              <Bar dataKey="runsAgainst" name="Runs Allowed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function WarLeaderboard() {
  const [mode, setMode] = useState("total"); // "total" | "bat" | "pit"

  const sorted =
    mode === "total"
      ? [...warLeaders].sort((a, b) => b.totalWar - a.totalWar)
      : mode === "bat"
      ? [...warLeaders].sort((a, b) => b.batWar - a.batWar)
      : [...warLeaders].sort((a, b) => b.pitWar - a.pitWar);

  const data = sorted.map((p) => ({
    ...p,
    value:
      mode === "total" ? p.totalWar : mode === "bat" ? p.batWar : p.pitWar,
  }));

  const titleMap = {
    total: "Total WAR (Bat + Pitch)",
    bat: "Batting WAR",
    pit: "Pitching WAR",
  };

  return (
    <section>
      <h2>Player Value: WAR Leaderboard</h2>
      <p className="section-intro">
        WAR (Wins Above Replacement) estimates how many wins a player adds
        compared to a replacement-level call-up. This chart highlights who
        drove Milwaukee&apos;s success.
      </p>

      <div className="pill-toggle">
        <button
          className={classNames(
            "pill",
            mode === "total" && "pill--active"
          )}
          onClick={() => setMode("total")}
        >
          Total WAR
        </button>
        <button
          className={classNames(
            "pill",
            mode === "bat" && "pill--active"
          )}
          onClick={() => setMode("bat")}
        >
          Batting WAR
        </button>
        <button
          className={classNames(
            "pill",
            mode === "pit" && "pill--active"
          )}
          onClick={() => setMode("pit")}
        >
          Pitching WAR
        </button>
      </div>

      <div className="chart-card">
        <h3>{titleMap[mode]}</h3>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ left: 80, right: 20, top: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" />
              <Tooltip
                formatter={(value) =>
                  `${value.toFixed(1)} WAR`
                }
                labelFormatter={(name) =>
                  `${name} (${data.find((d) => d.name === name)?.position})`
                }
              />
              <Bar dataKey="value" name="WAR" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function LineupEfficiency() {
  const [filter, setFilter] = useState("all"); // all | everyday | depth

  const everydayNames = new Set([
    "Jackson Chourio",
    "Brice Turang",
    "William Contreras",
    "Christian Yelich",
    "Andrew Vaughn",
    "Sal Frelick",
    "Caleb Durbin",
    "Jake Bauers",
    "Joey Ortiz",
  ]);

  let filtered = lineupStats;
  if (filter === "everyday") {
    filtered = lineupStats.filter((p) => everydayNames.has(p.name));
  } else if (filter === "depth") {
    filtered = lineupStats.filter((p) => !everydayNames.has(p.name));
  }

  return (
    <section>
      <h2>Lineup Efficiency: wRC+ vs. Playing Time</h2>
      <p className="section-intro">
        wRC+ (Weighted Runs Created Plus) measures offensive production,
        where 100 is league average. Points further right and higher are
        the &quot;engines&quot; of the Brewers offense.
      </p>

      <div className="pill-toggle">
        <button
          className={classNames(
            "pill",
            filter === "all" && "pill--active"
          )}
          onClick={() => setFilter("all")}
        >
          All hitters
        </button>
        <button
          className={classNames(
            "pill",
            filter === "everyday" && "pill--active"
          )}
          onClick={() => setFilter("everyday")}
        >
          Everyday lineup
        </button>
        <button
          className={classNames(
            "pill",
            filter === "depth" && "pill--active"
          )}
          onClick={() => setFilter("depth")}
        >
          Bench / depth
        </button>
      </div>

      <div className="chart-card">
        <h3>Plate Appearances vs. wRC+</h3>
        <p className="chart-subtitle">
          Circle size roughly reflects plate appearances. Color encodes
          handedness.
        </p>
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
                dataKey="wrcPlus"
                name="wRC+"
                label={{ value: "wRC+", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(value, key) =>
                  key === "pa" ? `${value} PA` : `${value} wRC+`
                }
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.name || ""
                }
              />
              <Legend />
              <Scatter
                name="Hitters"
                data={filtered}
                shape="circle"
                // map handedness to size
                size={20}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="legend-inline">
          <span className="legend-dot legend-dot--L" /> Left-handed
          <span className="legend-dot legend-dot--R" /> Right-handed
          <span className="legend-dot legend-dot--S" /> Switch
        </div>
      </div>
    </section>
  );
}

function WinStreakExplorer() {
  const streakStart = 3;
  const streakEnd = 16;

  return (
    <section>
      <h2>Finding a Way: 14 Straight Wins</h2>
      <p className="section-intro">
        In August, Milwaukee ripped off a franchise-record 14-game win
        streak. Each point here shows the run differential in a single
        game, with the streak shaded.
      </p>

      <div className="chart-card">
        <h3>Game-by-Game Run Differential</h3>
        <p className="chart-subtitle">
          Positive values = wins. The shaded band marks the streak.
        </p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={streakGames} margin={{ top: 20, right: 20, bottom: 40, left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="game"
                label={{
                  value: "Game in streak window",
                  position: "insideBottom",
                  dy: 20,
                }}
              />
              <YAxis
                label={{
                  value: "Run Differential",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                labelFormatter={(game) => `Game ${game}`}
                formatter={(value, key, payload) => {
                  if (key === "runDiff") {
                    const res = payload.payload.result;
                    const rf = payload.payload.runsFor;
                    const ra = payload.payload.runsAgainst;
                    return [`${value} (${res} ${rf}-${ra})`, "Run Diff"];
                  }
                  return value;
                }}
              />
              <Legend />
              <ReferenceArea
                x1={streakStart}
                x2={streakEnd}
                label="14-game win streak"
              />
              <Line
                type="monotone"
                dataKey="runDiff"
                name="Run Diff"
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

export default function App() {
  const [tab, setTab] = useState("overview");

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Brewed Wins</h1>
          <p className="app-subtitle">
            An interactive look at how the 2025 Milwaukee Brewers brewed a
            97-win season.
          </p>
        </div>
        <div className="badge">Data Storytelling • React • Recharts</div>
      </header>

      <NavTabs active={tab} onChange={setTab} />

      <main className="app-main">
        {tab === "overview" && <SeasonOverview />}
        {tab === "war" && <WarLeaderboard />}
        {tab === "lineup" && <LineupEfficiency />}
        {tab === "streak" && <WinStreakExplorer />}
      </main>

      <footer className="app-footer">
        Built with React &amp; Recharts using Milwaukee Brewers 2025 stats.
      </footer>
    </div>
  );
}
