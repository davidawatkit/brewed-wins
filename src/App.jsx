// src/App.jsx
import { useState } from "react";
import SeasonSwitcher from "./components/SeasonSwitcher";
import { SEASONS } from "./lib/seasons";
import NavTabs from "./components/NavTabs";
import LoadingState from "./components/LoadingState";
import ErrorState from "./components/ErrorState";
import SeasonSnapshot from "./components/SeasonSnapshot";
import PlayerValue from "./components/PlayerValue";
import LineupEfficiency from "./components/LineupEfficiency";
import WinStreakExplorer from "./components/WinStreakExplorer";
import Projections from "./components/Projections";
import Predictions from "./components/Predictions";
import { useSeasonData } from "./hooks/useSeasonData";
import "./App.css";

const VIEWS = {
  overview: SeasonSnapshot,
  value: PlayerValue,
  lineup: LineupEfficiency,
  streak: WinStreakExplorer,
  projections: Projections,
  predictions: Predictions,
};

export default function App() {
  const [season, setSeason] = useState(SEASONS[0].id);
  const [tab, setTab] = useState("overview");
  const { data, loading, error, retry } = useSeasonData(season);

  const ActiveView = VIEWS[tab];

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Brewed Wins</h1>
          <p className="app-subtitle">
            A live look at the Milwaukee Brewers, powered by the real MLB Stats API.
          </p>
        </div>
        <div className="badge">Live Data • React • Recharts</div>
      </header>

      <div className="controls-row">
        <SeasonSwitcher active={season} onChange={setSeason} />
        <NavTabs active={tab} onChange={setTab} />
      </div>

      <main className="app-main">
        {loading && <LoadingState />}
        {error && <ErrorState error={error} onRetry={retry} />}
        {data && !loading && !error && <ActiveView data={data} />}
      </main>

      <footer className="app-footer">
        Built with React &amp; Recharts. Data from the official MLB Stats API — refreshed live on every load.
      </footer>
    </div>
  );
}
