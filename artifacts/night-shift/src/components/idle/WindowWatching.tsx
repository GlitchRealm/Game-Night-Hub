import { useEffect, useRef, useState } from "react";

interface WindowWatchingProps {
  night: number;
  storyFlags: Record<string, boolean>;
  onClose: () => void;
}

type Vignette = {
  id: string;
  frame: number;
  totalFrames: number;
  draw: (ctx: CanvasRenderingContext2D, t: number) => void;
  caption: string;
};

function makeVignettes(night: number, storyFlags: Record<string, boolean>): Vignette[] {
  const base: Vignette[] = [
    {
      id: "walker",
      frame: 0, totalFrames: 80,
      caption: "Someone walks by without looking up.",
      draw(ctx, t) {
        ctx.fillStyle = "#1a2838";
        ctx.fillRect(0, 0, 260, 120);
        // Street
        ctx.fillStyle = "#0d141e";
        ctx.fillRect(0, 80, 260, 40);
        // Street light
        ctx.fillStyle = "#4a3a28";
        ctx.fillRect(60, 30, 3, 55);
        ctx.fillStyle = "#f5d060";
        ctx.fillRect(55, 28, 12, 4);
        // Walker
        const wx = t * 280 - 20;
        ctx.fillStyle = "#3a3040";
        ctx.fillRect(wx, 58, 8, 20);
        ctx.fillStyle = "#c8906a";
        ctx.fillRect(wx + 1, 53, 6, 7);
      }
    },
    {
      id: "car",
      frame: 0, totalFrames: 100,
      caption: "A car passes slowly. The headlights sweep the wall.",
      draw(ctx, t) {
        ctx.fillStyle = "#0d1018";
        ctx.fillRect(0, 0, 260, 120);
        ctx.fillStyle = "#1a1e28";
        ctx.fillRect(0, 75, 260, 45);
        // Headlight sweep on wall
        const sweepX = t * 320 - 80;
        const grad = ctx.createRadialGradient(sweepX, 70, 0, sweepX, 70, 120);
        grad.addColorStop(0, "rgba(255,240,180,0.15)");
        grad.addColorStop(1, "rgba(255,240,180,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 260, 120);
        // Car body
        const cx = t * 340 - 80;
        ctx.fillStyle = "#2a2a3a";
        ctx.fillRect(cx, 68, 48, 14);
        ctx.fillStyle = "#3a3a4a";
        ctx.fillRect(cx + 8, 62, 28, 8);
        // Headlights
        ctx.fillStyle = "#f5e080";
        ctx.fillRect(cx + 44, 70, 4, 6);
        ctx.fillRect(cx, 70, 4, 6);
        // Taillights
        ctx.fillStyle = "#c03020";
        ctx.fillRect(cx, 72, 3, 4);
      }
    },
    {
      id: "light_on",
      frame: 0, totalFrames: 120,
      caption: "A light turns on in an apartment across the street.",
      draw(ctx, t) {
        ctx.fillStyle = "#0a0c14";
        ctx.fillRect(0, 0, 260, 120);
        // Building
        ctx.fillStyle = "#1a1e28";
        ctx.fillRect(120, 5, 90, 100);
        // Windows
        const windows = [
          [130, 15, 18, 14], [155, 15, 18, 14], [180, 15, 18, 14],
          [130, 38, 18, 14], [155, 38, 18, 14], [180, 38, 18, 14],
          [130, 61, 18, 14], [155, 61, 18, 14], [180, 61, 18, 14],
        ];
        for (const [x, y, w, h] of windows) {
          ctx.fillStyle = "#0d1018";
          ctx.fillRect(x, y, w, h);
        }
        // One window turns on
        if (t > 0.3) {
          const alpha = Math.min(1, (t - 0.3) * 5);
          ctx.fillStyle = `rgba(255, 220, 140, ${alpha * 0.8})`;
          ctx.fillRect(155, 38, 18, 14);
          // Glow
          const glow = ctx.createRadialGradient(164, 45, 0, 164, 45, 30);
          glow.addColorStop(0, `rgba(255,220,140,${alpha * 0.2})`);
          glow.addColorStop(1, "rgba(255,220,140,0)");
          ctx.fillStyle = glow;
          ctx.fillRect(130, 20, 60, 50);
        }
      }
    },
  ];

  // Night-specific vignettes
  if (night === 3) {
    base.unshift({
      id: "ray_truck",
      frame: 0, totalFrames: 140,
      caption: "A battered pickup is parked across the street. It doesn't move.",
      draw(ctx, t) {
        ctx.fillStyle = "#080c10";
        ctx.fillRect(0, 0, 260, 120);
        ctx.fillStyle = "#101420";
        ctx.fillRect(0, 75, 260, 45);
        // Truck
        ctx.fillStyle = "#2a1818";
        ctx.fillRect(80, 65, 70, 22);
        ctx.fillStyle = "#3a2020";
        ctx.fillRect(100, 58, 40, 10);
        ctx.fillStyle = "#201010";
        ctx.fillRect(82, 78, 12, 8);
        ctx.fillRect(136, 78, 12, 8);
        // Interior: dim glow, silhouette
        if (t > 0.2) {
          ctx.fillStyle = "rgba(40,30,20,0.7)";
          ctx.fillRect(105, 60, 30, 7);
          ctx.fillStyle = "#c8906a";
          ctx.fillRect(114, 61, 7, 5);
        }
        // Rain on truck
        ctx.fillStyle = "rgba(100,140,200,0.3)";
        for (let i = 0; i < 10; i++) {
          ctx.fillRect(75 + i * 7, 55 + (t * 100 + i * 13) % 25, 1, 4);
        }
        if (t > 0.7) {
          ctx.fillStyle = "rgba(180,160,120,0.5)";
          ctx.font = "4px monospace";
          ctx.fillText("He's been sitting there a while.", 50, 55);
        }
      }
    });
  }

  if (night === 5) {
    base.push({
      id: "hospital_shuttle",
      frame: 0, totalFrames: 160,
      caption: "A hospital shuttle stops at the corner. Nobody gets out.",
      draw(ctx, t) {
        ctx.fillStyle = "#060810";
        ctx.fillRect(0, 0, 260, 120);
        ctx.fillStyle = "#0d1018";
        ctx.fillRect(0, 72, 260, 48);
        if (t > 0.1 && t < 0.85) {
          // Van
          const vx = t < 0.3 ? (t - 0.1) * 300 - 30 : t > 0.7 ? (t - 0.7) * 400 + 60 : 60;
          ctx.fillStyle = "#e8e8f0";
          ctx.fillRect(vx, 58, 60, 20);
          ctx.fillStyle = "#4060a0";
          ctx.fillRect(vx + 2, 60, 56, 4);
          // Medical cross
          ctx.fillStyle = "#e05050";
          ctx.fillRect(vx + 24, 62, 4, 12);
          ctx.fillRect(vx + 20, 66, 12, 4);
          // Windows
          ctx.fillStyle = "#a0b8d0";
          ctx.fillRect(vx + 8, 61, 12, 6);
          ctx.fillRect(vx + 24, 61, 12, 6);
          // Wheels
          ctx.fillStyle = "#1a1a20";
          ctx.fillRect(vx + 6, 75, 12, 8);
          ctx.fillRect(vx + 42, 75, 12, 8);
          // Stop: interior light
          if (t > 0.3 && t < 0.7) {
            ctx.fillStyle = "rgba(200,240,200,0.3)";
            ctx.fillRect(vx, 56, 60, 22);
          }
        }
        if (t > 0.5 && t < 0.78) {
          ctx.fillStyle = "rgba(200,220,255,0.4)";
          ctx.font = "4px monospace";
          ctx.fillText("MT SINAI REGIONAL", 52, 52);
        }
      }
    });
  }

  return base;
}

export function WindowWatching({ night, storyFlags, onClose }: WindowWatchingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [vignettes, setVignettes] = useState<Vignette[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [caption, setCaption] = useState("Watch the street...");
  const frameRef = useRef<number>();

  useEffect(() => {
    setVignettes(makeVignettes(night, storyFlags));
  }, [night, storyFlags]);

  useEffect(() => {
    if (vignettes.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let idx = currentIdx;
    let frame = 0;

    function tick() {
      if (!ctx) return;
      const vig = vignettes[idx];
      if (!vig) return;
      const t = frame / vig.totalFrames;
      vig.draw(ctx, Math.min(t, 1));
      frame++;

      if (frame === 1) setCaption(vig.caption);

      if (frame >= vig.totalFrames) {
        frame = 0;
        idx = (idx + 1) % vignettes.length;
        setCurrentIdx(idx);
        // Blank between
        ctx.fillStyle = "#080c14";
        ctx.fillRect(0, 0, 260, 120);
        setCaption("...");
        frameRef.current = requestAnimationFrame(() => {
          setTimeout(() => { frameRef.current = requestAnimationFrame(tick); }, 600);
        });
        return;
      }

      frameRef.current = requestAnimationFrame(tick);
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [vignettes, currentIdx]);

  return (
    <div className="idle-overlay">
      <div className="idle-panel window-panel">
        <div className="idle-title">🌧 Window</div>
        <canvas
          ref={canvasRef}
          width={260}
          height={120}
          className="window-canvas"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="window-caption">{caption}</div>
        <button className="idle-close" onClick={onClose}>Step back</button>
      </div>
    </div>
  );
}
