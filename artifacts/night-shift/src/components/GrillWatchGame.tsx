import { useState, useEffect, useRef, useCallback } from "react";

interface GrillWatchGameProps {
  doneness: "light" | "medium" | "well";
  npcName: string;
  orderItem: string;
  onSuccess: () => void;
  onFail: () => void;
}

type ItemState = {
  id: number;
  progress: number; // 0-100
  flipped: boolean;
  done: boolean;
  result: "perfect" | "burnt" | "undercooked" | null;
};

// Doneness preference: at what progress to flip/remove
const DONENESS_TARGETS = {
  light:  { flip: 28, remove: 56 },
  medium: { flip: 40, remove: 72 },
  well:   { flip: 52, remove: 88 },
};

export function GrillWatchGame({ doneness, npcName, orderItem, onSuccess, onFail }: GrillWatchGameProps) {
  const [items, setItems] = useState<ItemState[]>([
    { id: 0, progress: 0, flipped: false, done: false, result: null },
    { id: 1, progress: 0, flipped: false, done: false, result: null },
    { id: 2, progress: 0, flipped: false, done: false, result: null },
  ]);
  const [allDone, setAllDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const targets = DONENESS_TARGETS[doneness];

  // Tick items
  useEffect(() => {
    if (allDone) return;
    intervalRef.current = setInterval(() => {
      setItems((prev) => {
        const next = prev.map((item) => {
          if (item.done) return item;
          return { ...item, progress: Math.min(100, item.progress + 0.7) };
        });
        const done = next.every((i) => i.done || i.progress >= 100);
        if (done) {
          setAllDone(true);
          // Auto-finish unhandled items as burnt
          const final = next.map((i) => {
            if (!i.done) return { ...i, done: true, result: "burnt" as const };
            return i;
          });
          return final;
        }
        return next;
      });
    }, 80);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [allDone]);

  // Check if all resolved
  useEffect(() => {
    if (!allDone || finished) return;
    setFinished(true);
    const perfects = items.filter((i) => i.result === "perfect").length;
    setTimeout(() => {
      if (perfects >= 2) onSuccess();
      else onFail();
    }, 1000);
  }, [allDone, finished, items, onSuccess, onFail]);

  const handleFlip = useCallback((id: number) => {
    setItems((prev) => prev.map((item) => {
      if (item.id !== id || item.done) return item;
      if (!item.flipped) {
        // First flip: check if timing is good
        const inWindow = item.progress >= targets.flip - 10 && item.progress <= targets.flip + 10;
        return { ...item, flipped: true, progress: item.flipped ? item.progress : item.progress * 0.3 };
      } else {
        // Second action: remove (done)
        const inWindow = item.progress >= targets.remove - 12 && item.progress <= targets.remove + 12;
        const r = inWindow ? "perfect" : item.progress > targets.remove + 12 ? "burnt" : "undercooked";
        return { ...item, done: true, result: r };
      }
    }));
  }, [targets]);

  // Color based on cook progress
  function getItemColor(item: ItemState): string {
    if (item.result === "perfect") return "#f5c26b";
    if (item.result === "burnt") return "#2a1008";
    const p = item.progress;
    if (p < 20) return "#d4826a"; // raw pink
    if (p < 50) return "#c06040"; // cooking
    if (p < 75) return "#b04820"; // nicely browned
    if (p < 90) return "#6a2408"; // dark
    return "#2a0a04"; // burnt
  }

  const itemLabel = orderItem === "eggs" ? "Egg" : orderItem === "pancakes" ? "Pancake" : "Item";
  const donenessLabels = { light: "Light", medium: "Medium", well: "Well done" };

  return (
    <div className="cooking-overlay">
      <div className="cooking-box" style={{ minWidth: 360 }}>
        <div className="cooking-title">Watch the grill...</div>
        <div className="cooking-subtitle">{npcName} wants {donenessLabels[doneness]}</div>

        <div className="grill-game-surface">
          {items.map((item) => (
            <div key={item.id} className="grill-item-wrapper">
              <div
                className={`grill-item ${item.flipped ? "flipped" : ""} ${item.done ? "item-done" : ""}`}
                style={{ background: getItemColor(item) }}
                onClick={() => !item.done && handleFlip(item.id)}
              >
                {item.result && (
                  <div className={`item-result-tag ${item.result}`}>
                    {item.result === "perfect" ? "✓" : item.result === "burnt" ? "✗" : "~"}
                  </div>
                )}
              </div>
              {/* Cook indicator bar */}
              <div className="cook-bar">
                <div
                  className="cook-bar-fill"
                  style={{
                    width: `${item.progress}%`,
                    background: item.progress < 60 ? "#7af0a0" : item.progress < 85 ? "#f5c26b" : "#e05050",
                  }}
                />
                {/* Target marker */}
                <div
                  className="cook-target"
                  style={{ left: `${targets.remove}%` }}
                />
              </div>
              <div className="grill-item-label">{itemLabel} {item.id + 1}</div>
              {!item.done && (
                <div className="grill-hint">
                  {!item.flipped ? "FLIP" : "REMOVE"}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grill-instructions">Click each item to flip, then click again to remove</div>
      </div>
    </div>
  );
}
