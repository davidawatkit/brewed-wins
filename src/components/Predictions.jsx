// src/components/Predictions.jsx
import { log5WinProbability, pythagoreanWinPct } from "../lib/sabermetrics";

export default function Predictions({ data }) {
  const { team, upcoming, isComplete } = data;

  if (isComplete || upcoming.length === 0) {
    return (
      <section>
        <h2>Game Predictions</h2>
        <p className="section-intro">
          The {data.season} season is complete — no upcoming games to predict.
          Check the 2026 tab for live win-probability predictions.
        </p>
      </section>
    );
  }

  const brewersPyth = pythagoreanWinPct(team.runsScored, team.runsAllowed);

  const predictions = upcoming.map((g) => {
    const oppPyth = g.opponentRecord
      ? pythagoreanWinPct(g.opponentRecord.runsScored, g.opponentRecord.runsAllowed)
      : 0.5;
    const winProb = log5WinProbability(brewersPyth, oppPyth, { aIsHome: g.isHome });
    return { ...g, oppPyth, winProb };
  });

  return (
    <section>
      <h2>Upcoming Game Predictions</h2>
      <p className="section-intro">
        Win probability via the log5 method — a standard sabermetric formula
        (Bill James) that compares each team&apos;s Pythagorean win% and applies a
        ~4-point home-field adjustment. Based on real, live standings.
      </p>

      <div className="predictions-list">
        {predictions.map((g) => (
          <div key={g.gamePk} className="prediction-row">
            <div className="prediction-meta">
              <span className="prediction-date">{g.date}</span>
              <span className="prediction-matchup">
                {g.isHome ? "vs" : "@"} {g.opponentName}
              </span>
              {g.opponentRecord && (
                <span className="prediction-opp-record">
                  ({g.opponentRecord.wins}-{g.opponentRecord.losses})
                </span>
              )}
            </div>
            <div className="prediction-bar-wrapper">
              <div className="prediction-bar-track">
                <div
                  className="prediction-bar-fill"
                  style={{ width: `${(g.winProb * 100).toFixed(1)}%` }}
                />
              </div>
              <span className="prediction-percent">{Math.round(g.winProb * 100)}%</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
