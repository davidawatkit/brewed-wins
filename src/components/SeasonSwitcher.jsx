// src/components/SeasonSwitcher.jsx
import { classNames } from "../lib/classNames";
import { SEASONS } from "../lib/seasons";

export default function SeasonSwitcher({ active, onChange }) {
  return (
    <div className="season-switcher">
      {SEASONS.map((season) => (
        <button
          key={season.id}
          className={classNames(
            "season-pill",
            active === season.id && "season-pill--active"
          )}
          onClick={() => onChange(season.id)}
        >
          {season.label}
          <span className="season-pill-tag">{season.tag}</span>
        </button>
      ))}
    </div>
  );
}
