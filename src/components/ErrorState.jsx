// src/components/ErrorState.jsx
export default function ErrorState({ error, onRetry }) {
  return (
    <div className="async-state async-state--error">
      <p className="async-state-label">
        Couldn&apos;t load live data from the MLB Stats API.
      </p>
      <p className="async-state-detail">{error?.message ?? "Unknown error"}</p>
      <button className="retry-button" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
