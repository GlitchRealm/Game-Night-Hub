import { useState, useEffect, useRef, useCallback } from "react";

interface CoffeePourGameProps {
  impatient: boolean;
  npcName: string;
  onSuccess: () => void;
  onFail: () => void;
}

export function CoffeePourGame({ impatient, npcName, onSuccess, onFail }: CoffeePourGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ fill: 0, pouring: false, stopped: false, result: "" });
  const frameRef = useRef<number>();
  const [result, setResult] = useState("");
  const [done, setDone] = useState(false);

  // Fill target range — tighter for impatient NPCs
  const target = { min: impatient ? 62 : 55, max: impatient ? 75 : 82 };
  const pourSpeed = 0.4;

  const stop = useCallback(() => {
    if (stateRef.current.stopped) return;
    stateRef.current.stopped = true;
    stateRef.current.pouring = false;
    const fill = stateRef.current.fill;
    let r = "";
    if (fill < target.min) r = "Too cold — not enough.";
    else if (fill > target.max) r = "Overflow! Careful.";
    else r = "Just right.";
    stateRef.current.result = r;
    setResult(r);
    setDone(true);
    setTimeout(() => {
      if (fill >= target.min && fill <= target.max) onSuccess();
      else onFail();
    }, 1100);
  }, [target, onSuccess, onFail]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.code === "Space") stop(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [stop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    stateRef.current.pouring = true;

    function draw() {
      if (!stateRef.current.stopped) {
        stateRef.current.fill = Math.min(100, stateRef.current.fill + pourSpeed);
      }

      ctx.clearRect(0, 0, W, H);

      const fill = stateRef.current.fill;
      const mugX = W / 2 - 28;
      const mugW = 56;
      const mugH = 72;
      const mugY = H - mugH - 20;

      // Tilt mug slightly as it fills
      const tilt = fill / 100 * 4;
      ctx.save();
      ctx.translate(W / 2, mugY + mugH);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.translate(-W / 2, -(mugY + mugH));

      // Mug body
      ctx.fillStyle = "#f0e8d0";
      ctx.fillRect(mugX, mugY, mugW, mugH);
      ctx.fillStyle = "#d0c0a0";
      ctx.fillRect(mugX, mugY, mugW, 4); // rim
      ctx.fillRect(mugX, mugY + mugH - 4, mugW, 4); // base

      // Mug handle
      ctx.fillStyle = "#d0c0a0";
      ctx.fillRect(mugX + mugW, mugY + 16, 10, 4);
      ctx.fillRect(mugX + mugW, mugY + 36, 10, 4);
      ctx.fillRect(mugX + mugW + 6, mugY + 16, 4, 24);

      // Coffee fill
      const fillH = (fill / 100) * (mugH - 8);
      ctx.fillStyle = "#3a1a08";
      ctx.fillRect(mugX + 2, mugY + mugH - 4 - fillH, mugW - 4, fillH);

      // Coffee surface shimmer
      if (fill > 2) {
        ctx.fillStyle = "#5a2a10";
        ctx.fillRect(mugX + 2, mugY + mugH - 4 - fillH, mugW - 4, 3);
      }

      ctx.restore();

      // Target zone markers on mug
      const targetMinY = mugY + mugH - 4 - (target.min / 100) * (mugH - 8);
      const targetMaxY = mugY + mugH - 4 - (target.max / 100) * (mugH - 8);
      ctx.strokeStyle = "#7af0a0";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(mugX - 4, targetMinY);
      ctx.lineTo(mugX, targetMinY);
      ctx.moveTo(mugX - 4, targetMaxY);
      ctx.lineTo(mugX, targetMaxY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pour arc from pot
      if (!stateRef.current.stopped) {
        const potX = mugX - 40;
        const potY = mugY - 30;
        ctx.fillStyle = "#3a1a08";
        // Simple arc of drops
        for (let i = 0; i < 5; i++) {
          const t = (i / 5);
          const px = potX + t * 42;
          const py = potY + t * t * 60;
          ctx.fillRect(px, py, 2, 4);
        }
        // Coffee pot shape
        ctx.fillStyle = "#404040";
        ctx.fillRect(potX - 20, potY - 20, 30, 22);
        ctx.fillStyle = "#303030";
        ctx.fillRect(potX + 8, potY - 10, 8, 10);
      }

      if (!stateRef.current.stopped) {
        frameRef.current = requestAnimationFrame(draw);
      }
    }

    frameRef.current = requestAnimationFrame(draw);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [target, pourSpeed]);

  return (
    <div className="cooking-overlay" onClick={stop}>
      <div className="cooking-box">
        <div className="cooking-title">Pouring coffee...</div>
        <div className="cooking-subtitle">for {npcName}{impatient ? " — they're impatient" : ""}</div>
        <canvas
          ref={canvasRef}
          width={200}
          height={180}
          style={{ imageRendering: "pixelated", border: "2px solid #3a3040" }}
        />
        {result ? (
          <div className={`cooking-result ${result === "Just right." ? "result-good" : "result-ok"}`}>
            {result}
          </div>
        ) : (
          <button className="cook-action-btn" onClick={(e) => { e.stopPropagation(); stop(); }}>
            STOP POUR [SPACE]
          </button>
        )}
      </div>
    </div>
  );
}
