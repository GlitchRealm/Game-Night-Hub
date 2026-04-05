import { useState, useCallback } from "react";

interface CleanupItem {
  id: number;
  x: number;
  y: number;
  type: "mug" | "plate" | "napkin" | "fork";
  cleared: boolean;
}

interface LastCallCleanupProps {
  onFinish: (score: number) => void;
}

const ITEM_ICONS: Record<string, string> = {
  mug: "☕",
  plate: "🍽",
  napkin: "🧻",
  fork: "🍴",
};

function generateItems(): CleanupItem[] {
  const spots = [
    { x: 15, y: 20 }, { x: 40, y: 20 }, { x: 65, y: 20 }, // booth row
    { x: 20, y: 55 }, { x: 50, y: 55 }, { x: 75, y: 55 }, // counter
    { x: 30, y: 75 }, { x: 60, y: 75 },                    // floor
  ];
  const types: CleanupItem["type"][] = ["mug", "plate", "napkin", "fork", "mug", "napkin", "plate", "fork"];
  return spots.map((s, i) => ({
    id: i,
    x: s.x,
    y: s.y,
    type: types[i % types.length],
    cleared: false,
  }));
}

export function LastCallCleanup({ onFinish }: LastCallCleanupProps) {
  const [items, setItems] = useState<CleanupItem[]>(generateItems);
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);

  const handleClear = useCallback((id: number) => {
    setItems((prev) => {
      const next = prev.map((i) => i.id === id ? { ...i, cleared: true } : i);
      const allDone = next.every((i) => i.cleared);
      if (allDone && !finished) {
        setFinished(true);
        // Score: max 100 for few moves, degrades
        const m = moves + 1;
        const score = Math.max(10, 100 - (m - next.length) * 8);
        setTimeout(() => onFinish(score), 800);
      }
      return next;
    });
    setMoves((m) => m + 1);
  }, [moves, finished, onFinish]);

  const remaining = items.filter((i) => !i.cleared).length;

  return (
    <div className="cooking-overlay">
      <div className="cooking-box cleanup-box">
        <div className="cooking-title">6:00 AM — Last call cleanup</div>
        <div className="cooking-subtitle">Clear everything before sunrise · {remaining} left</div>

        <div className="cleanup-diner">
          {/* Diner floor plan outline */}
          <div className="cleanup-floor">
            {/* Table zones */}
            <div className="cleanup-zone" style={{ left: "8%", top: "12%", width: "80%", height: "28%" }}>
              <span className="zone-label">Booths</span>
            </div>
            <div className="cleanup-zone" style={{ left: "8%", top: "48%", width: "80%", height: "20%" }}>
              <span className="zone-label">Counter</span>
            </div>
            {/* Bus bin */}
            <div className="bus-bin">
              <span>BIN</span>
            </div>

            {/* Items */}
            {items.map((item) => !item.cleared && (
              <div
                key={item.id}
                className="cleanup-item"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                onClick={() => handleClear(item.id)}
                title="Click to clear"
              >
                {ITEM_ICONS[item.type]}
              </div>
            ))}

            {/* Cleared flash */}
            {items.filter((i) => i.cleared).map((item) => (
              <div
                key={`cleared-${item.id}`}
                className="cleared-flash"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
              >✓</div>
            ))}
          </div>
        </div>

        <div className="cleanup-stats">
          Moves: {moves} · {finished ? "Done!" : "Click items to clear"}
        </div>
      </div>
    </div>
  );
}
