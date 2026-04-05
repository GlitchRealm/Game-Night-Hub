import { GameState } from "../types";

interface EndOfNightProps {
  gameState: GameState;
  visitedNPCs: string[];
  onNextNight: () => void;
  onReset: () => void;
}

export function EndOfNight({ gameState, visitedNPCs, onNextNight, onReset }: EndOfNightProps) {
  return (
    <div className="end-screen">
      <div className="end-box">
        <div className="end-title">6:00 AM</div>
        <div className="end-subtitle">The sun's coming up. Another night done.</div>

        <div className="end-section">
          <div className="end-label">TIPS EARNED</div>
          <div className="end-value">${gameState.tips.toFixed(2)}</div>
        </div>

        <div className="end-section">
          <div className="end-label">TONIGHT'S REGULARS</div>
          {visitedNPCs.length === 0 ? (
            <div className="end-recap-line">Nobody came in tonight.</div>
          ) : (
            visitedNPCs.map((name, i) => (
              <div key={i} className="end-recap-line">• {name} came by</div>
            ))
          )}
        </div>

        {gameState.recapLog.length > 0 && (
          <div className="end-section">
            <div className="end-label">WHAT HAPPENED</div>
            {gameState.recapLog.map((line, i) => (
              <div key={i} className="end-recap-line">• {line}</div>
            ))}
          </div>
        )}

        <div className="end-buttons">
          <button className="end-btn" onClick={onNextNight}>
            Next Night →
          </button>
          <button className="end-btn end-btn-secondary" onClick={onReset}>
            Start Over
          </button>
        </div>
      </div>
    </div>
  );
}
