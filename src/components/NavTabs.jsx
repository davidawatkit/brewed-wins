// src/components/NavTabs.jsx
import { classNames } from "../lib/classNames";
import { TABS } from "../lib/tabs";

export default function NavTabs({ active, onChange }) {
  return (
    <div className="nav-tabs">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={classNames("nav-tab", active === tab.id && "nav-tab--active")}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
