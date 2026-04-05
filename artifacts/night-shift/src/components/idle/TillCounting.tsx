import { useState, useCallback } from "react";

interface TillCountingProps {
  tips: number;
  onCorrectCount: () => void;
  onClose: () => void;
}

type DenominationType = { id: number; label: string; value: number; color: string };

const DENOMINATIONS: DenominationType[] = [
  { id: 1, label: "1¢", value: 0.01, color: "#b87040" },
  { id: 2, label: "5¢", value: 0.05, color: "#a0a8b0" },
  { id: 3, label: "10¢", value: 0.10, color: "#a8a8b0" },
  { id: 4, label: "25¢", value: 0.25, color: "#a0a8b0" },
  { id: 5, label: "$1",  value: 1.00, color: "#7ab070" },
  { id: 6, label: "$5",  value: 5.00, color: "#7ab070" },
];

export function TillCounting({ tips, onCorrectCount, onClose }: TillCountingProps) {
  const [piles, setPiles] = useState<Record<number, number>>({});
  const [counted, setCounted] = useState(false);
  const [result, setResult] = useState("");

  const total = Object.entries(piles).reduce((sum, [id, count]) => {
    const denom = DENOMINATIONS.find((d) => d.id === Number(id));
    return sum + (denom ? denom.value * count : 0);
  }, 0);

  const addToPile = useCallback((denomId: number) => {
    setPiles((p) => ({ ...p, [denomId]: (p[denomId] ?? 0) + 1 }));
  }, []);

  const removePile = useCallback((denomId: number) => {
    setPiles((p) => {
      const next = { ...p };
      if ((next[denomId] ?? 0) > 0) next[denomId]--;
      return next;
    });
  }, []);

  function handleCount() {
    const diff = Math.abs(total - tips);
    if (diff <= 0.05) {
      setResult("Exactly right.");
      onCorrectCount();
    } else if (diff <= 0.5) {
      setResult("Close enough.");
    } else if (total < tips) {
      setResult("You're a bit short.");
    } else {
      setResult("A bit over. Recount?");
    }
    setCounted(true);
  }

  return (
    <div className="idle-overlay">
      <div className="idle-panel till-panel">
        <div className="idle-title">🗃 Register</div>
        <div className="plant-meta">Count out tonight's take. Tips: ${tips.toFixed(2)}</div>

        <div className="till-tray">
          {DENOMINATIONS.map((d) => (
            <div key={d.id} className="till-denom">
              <div className="till-pile" style={{ minHeight: `${Math.min(40, (piles[d.id] ?? 0) * 6 + 8)}px` }}>
                {Array.from({ length: Math.min(6, piles[d.id] ?? 0) }).map((_, i) => (
                  <div
                    key={i}
                    className="till-coin"
                    style={{
                      background: d.color,
                      bottom: `${i * 4}px`,
                      width: d.value >= 1 ? 24 : 16,
                      height: d.value >= 1 ? 10 : 8,
                    }}
                  />
                ))}
              </div>
              <div className="till-denom-label">{d.label}</div>
              <div className="till-count">{piles[d.id] ?? 0}</div>
              <div className="till-buttons">
                <button className="till-btn" onClick={() => addToPile(d.id)}>+</button>
                <button className="till-btn" onClick={() => removePile(d.id)}>−</button>
              </div>
            </div>
          ))}
        </div>

        <div className="till-total">
          Running total: <span className={Math.abs(total - tips) <= 0.05 ? "total-match" : ""}>${total.toFixed(2)}</span>
        </div>

        {result ? (
          <div className={`cooking-result ${result === "Exactly right." ? "result-good" : "result-ok"}`}>{result}</div>
        ) : (
          <button className="idle-action-btn" onClick={handleCount}>Count it</button>
        )}

        <button className="idle-close" onClick={onClose}>Close the drawer</button>
      </div>
    </div>
  );
}
