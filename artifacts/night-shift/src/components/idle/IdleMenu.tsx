import { IdleActivity } from "../../types";

interface IdleMenuProps {
  onSelect: (activity: IdleActivity) => void;
  catOnCounter: boolean;
  onPetCat: () => void;
  arrivalSoon: boolean;
}

type MenuItem = { id: IdleActivity; icon: string; label: string };

const ACTIVITIES: MenuItem[] = [
  { id: "radio",     icon: "📻", label: "Radio" },
  { id: "crossword", icon: "📰", label: "Crossword" },
  { id: "doodle",    icon: "✏",  label: "Doodle" },
  { id: "plant",     icon: "🌵", label: "Plant" },
  { id: "restock",   icon: "📦", label: "Restock" },
  { id: "book",      icon: "📖", label: "Read" },
  { id: "window",    icon: "🌧", label: "Window" },
  { id: "till",      icon: "🗃",  label: "Till" },
];

export function IdleMenu({ onSelect, catOnCounter, onPetCat, arrivalSoon }: IdleMenuProps) {
  return (
    <div className={`idle-menu ${arrivalSoon ? "arrival-warning" : ""}`}>
      {arrivalSoon && (
        <div className="arrival-cue">
          <span className="arrival-bell">🔔</span>
          <span className="arrival-text">Someone's on their way...</span>
        </div>
      )}

      {catOnCounter && (
        <div className="cat-counter-row" onClick={onPetCat}>
          <div className="cat-counter-icon">🐱</div>
          <div className="cat-counter-label">The cat is on the counter. Click to pet.</div>
        </div>
      )}

      <div className="idle-menu-label">What do you want to do?</div>
      <div className="idle-menu-items">
        {ACTIVITIES.map((a) => (
          <button
            key={a.id}
            className="idle-menu-btn"
            onClick={() => onSelect(a.id)}
          >
            <span className="idle-menu-icon">{a.icon}</span>
            <span className="idle-menu-text">{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
