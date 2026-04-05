import { useState } from "react";

interface RestockingShelvesProps {
  coffee: number;
  pie: number;
  eggs: number;
  napkins: number;
  onRestock: (item: string, amount: number) => void;
  onClose: () => void;
}

const MAX: Record<string, number> = { coffee: 12, pie: 8, eggs: 14, napkins: 16 };
const ICONS: Record<string, string> = { coffee: "☕", pie: "🥧", eggs: "🍳", napkins: "🧻" };
const LABELS: Record<string, string> = { coffee: "Coffee", pie: "Pie Slices", eggs: "Eggs", napkins: "Napkins" };

function levelClass(val: number, max: number): string {
  const pct = val / max;
  if (pct <= 0.25) return "stock-low";
  if (pct <= 0.5)  return "stock-mid";
  return "stock-ok";
}

export function RestockingShelves({ coffee, pie, eggs, napkins, onRestock, onClose }: RestockingShelvesProps) {
  const items = { coffee, pie, eggs, napkins };
  const [added, setAdded] = useState<Record<string, number>>({});

  function handleAdd(item: string) {
    const current = items[item as keyof typeof items] + (added[item] ?? 0);
    const max = MAX[item];
    if (current >= max) return;
    const amount = Math.min(2, max - current);
    setAdded((a) => ({ ...a, [item]: (a[item] ?? 0) + amount }));
    onRestock(item, amount);
  }

  return (
    <div className="idle-overlay">
      <div className="idle-panel restock-panel">
        <div className="idle-title">📦 Back Room</div>
        <div className="plant-meta">Restock before the rush.</div>

        <div className="restock-shelves">
          {Object.entries(items).map(([key, val]) => {
            const total = val + (added[key] ?? 0);
            const max = MAX[key];
            const cls = levelClass(total, max);
            return (
              <div key={key} className={`shelf-item ${cls}`}>
                <span className="shelf-icon">{ICONS[key]}</span>
                <div className="shelf-info">
                  <div className="shelf-label">{LABELS[key]}</div>
                  <div className="shelf-bar-wrap">
                    <div className="shelf-bar">
                      <div className="shelf-bar-fill" style={{ width: `${(total / max) * 100}%` }} />
                    </div>
                    <span className="shelf-count">{total}/{max}</span>
                  </div>
                </div>
                <button
                  className="shelf-add-btn"
                  onClick={() => handleAdd(key)}
                  disabled={total >= max}
                >
                  {total >= max ? "full" : "+ restock"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="restock-note">
          {Object.values(added).some((v) => v > 0)
            ? "Shelves restocked. Feels right."
            : "Everything looks okay. Just checking."}
        </div>

        <button className="idle-close" onClick={onClose}>Close up the back</button>
      </div>
    </div>
  );
}
