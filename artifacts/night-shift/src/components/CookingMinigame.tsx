import { useState, useEffect, useRef, useCallback } from "react";

interface CookingMinigameProps {
  orderItem: string;
  npcName: string;
  onSuccess: () => void;
  onFail: () => void;
}

export function CookingMinigame({ orderItem, npcName, onSuccess, onFail }: CookingMinigameProps) {
  const [progress, setProgress] = useState(0); // 0-100
  const [zone] = useState({ start: 35, end: 65 }); // sweet spot
  const [direction, setDirection] = useState(1);
  const [done, setDone] = useState(false);
  const [resultText, setResultText] = useState("");
  const animRef = useRef<ReturnType<typeof requestAnimationFrame>>();

  // Oscillating needle
  useEffect(() => {
    if (done) return;
    let p = 0;
    let dir = 1;
    const speed = 0.8;
    let lastTime = performance.now();

    function tick(now: number) {
      const dt = now - lastTime;
      lastTime = now;
      p += dir * speed * (dt / 16);
      if (p >= 100) { p = 100; dir = -1; }
      if (p <= 0) { p = 0; dir = 1; }
      setProgress(p);
      setDirection(dir);
      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [done]);

  const handleAction = useCallback(() => {
    if (done) return;
    setDone(true);
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (progress >= zone.start && progress <= zone.end) {
      setResultText("Perfect!");
      setTimeout(onSuccess, 1000);
    } else {
      setResultText("A little off... but edible.");
      setTimeout(onFail, 1000);
    }
  }, [done, progress, zone, onSuccess, onFail]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space") handleAction();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleAction]);

  const orderLabel: Record<string, string> = {
    coffee: "Pouring coffee...",
    pie: "Plating the pie...",
    eggs: "Flipping the eggs...",
    pancakes: "Flipping the pancakes...",
  };

  const actionLabel: Record<string, string> = {
    coffee: "STOP POUR",
    pie: "SLICE NOW",
    eggs: "FLIP!",
    pancakes: "FLIP!",
  };

  const inZone = progress >= zone.start && progress <= zone.end;

  return (
    <div className="cooking-overlay" onClick={handleAction}>
      <div className="cooking-box">
        <div className="cooking-title">{orderLabel[orderItem] ?? "Cooking..."}</div>
        <div className="cooking-subtitle">for {npcName}</div>

        <div className="meter-container">
          <div
            className={`meter-zone ${inZone ? "zone-active" : ""}`}
            style={{
              left: `${zone.start}%`,
              width: `${zone.end - zone.start}%`,
            }}
          />
          <div
            className="meter-needle"
            style={{ left: `${progress}%` }}
          />
          <div className="meter-label-good" style={{ left: `${(zone.start + zone.end) / 2}%` }}>
            GOOD
          </div>
        </div>

        {resultText ? (
          <div className={`cooking-result ${resultText === "Perfect!" ? "result-good" : "result-ok"}`}>
            {resultText}
          </div>
        ) : (
          <button className="cook-action-btn" onClick={(e) => { e.stopPropagation(); handleAction(); }}>
            {actionLabel[orderItem] ?? "NOW!"} [SPACE]
          </button>
        )}
      </div>
    </div>
  );
}
