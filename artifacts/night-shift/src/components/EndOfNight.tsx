import { GameState } from "../types";

interface EndOfNightProps {
  gameState: GameState;
  visitedNPCs: string[];
  closeScore: number;
  onNextNight: () => void;
  onReset: () => void;
  onMemoryBook: () => void;
}

function getAmbiance(score: number): string {
  if (score >= 85) return "The diner is spotless. Tomorrow starts clean.";
  if (score >= 60) return "A few things left out, but nothing that can't wait.";
  if (score >= 30) return "The morning crew will have some cleaning to do.";
  return "It's a mess. The morning crew won't be happy.";
}

export function EndOfNight({ gameState, visitedNPCs, closeScore, onNextNight, onReset, onMemoryBook }: EndOfNightProps) {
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

        {closeScore > 0 && (
          <div className="end-section">
            <div className="end-label">CLOSE CONDITION</div>
            <div className="end-recap-line">{getAmbiance(closeScore)}</div>
          </div>
        )}

        {gameState.recapLog.length > 0 && (
          <div className="end-section">
            <div className="end-label">WHAT HAPPENED</div>
            {gameState.recapLog.map((line, i) => (
              <div key={i} className="end-recap-line">• {line}</div>
            ))}
          </div>
        )}

        <div className="end-buttons">
          <button className="end-btn" onClick={onNextNight}>Next Night →</button>
          <button className="end-btn end-btn-memory" onClick={onMemoryBook}>Memory Book</button>
          <button className="end-btn end-btn-secondary" onClick={onReset}>Start Over</button>
        </div>
      </div>
    </div>
  );
}
