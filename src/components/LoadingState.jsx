// src/components/LoadingState.jsx
export default function LoadingState() {
  return (
    <div className="async-state">
      <div className="skeleton-row">
        <div className="skeleton-block" />
        <div className="skeleton-block" />
        <div className="skeleton-block" />
      </div>
      <div className="skeleton-chart" />
      <p className="async-state-label">Fetching live data from the MLB Stats API...</p>
    </div>
  );
}
