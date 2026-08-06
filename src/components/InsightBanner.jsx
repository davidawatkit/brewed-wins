// src/components/InsightBanner.jsx

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

// Surfaces one live-computed storyline instead of static recap text: how
// the team's actual record compares to what its run differential predicts.
export default function InsightBanner({ data }) {
  const { team, luck } = data;
  const diff = luck.winsAboveExpected;
  const magnitude = Math.abs(diff);

  let luckLine;
  if (magnitude < 1) {
    luckLine = "Their record is almost exactly what their run differential predicts — no hidden luck either way.";
  } else if (diff > 0) {
    luckLine = `They've won about ${magnitude.toFixed(1)} more games than their run differential predicts — a common sign of stretches like one-run/bullpen luck that tends to regress toward the mean.`;
  } else {
    luckLine = `They've won about ${magnitude.toFixed(1)} fewer games than their run differential predicts — their underlying performance may be better than the record shows.`;
  }

  return (
    <div className="insight-banner">
      <div className="insight-headline">
        <span className="insight-rank">{ordinal(team.sportRank)}</span> best record in MLB
        <span className="insight-record">
          {" "}
          ({team.wins}-{team.losses}, {team.runDifferential >= 0 ? "+" : ""}
          {team.runDifferential} run differential)
        </span>
      </div>
      <p className="insight-detail">{luckLine}</p>
    </div>
  );
}
