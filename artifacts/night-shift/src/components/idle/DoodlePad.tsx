import { useRef, useEffect, useState, useCallback } from "react";

interface DoodlePadProps {
  night: number;
  savedDataUrl: string | undefined;
  onSave: (dataUrl: string) => void;
  onClose: () => void;
}

const COLORS = [
  { name: "black", hex: "#1a1a1a" },
  { name: "blue",  hex: "#2060c0" },
  { name: "red",   hex: "#c02020" },
];

export function DoodlePad({ night, savedDataUrl, onSave, onClose }: DoodlePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState("#1a1a1a");
  const [drawing, setDrawing] = useState(false);
  const lastPt = useRef<{ x: number; y: number } | null>(null);
  const hasDrawn = useRef(false);

  // Load saved drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f5f0e8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (savedDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = savedDataUrl;
    }
  }, [savedDataUrl]);

  function getPos(e: React.MouseEvent | React.TouchEvent) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  const startDraw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const pt = getPos(e);
    if (!pt) return;
    setDrawing(true);
    lastPt.current = pt;
    hasDrawn.current = true;
  }, []);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!drawing) return;
    e.preventDefault();
    const pt = getPos(e);
    if (!pt || !lastPt.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(lastPt.current.x, lastPt.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPt.current = pt;
  }, [drawing, color]);

  const endDraw = useCallback(() => {
    setDrawing(false);
    lastPt.current = null;
  }, []);

  function handleClear() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f5f0e8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    hasDrawn.current = false;
  }

  function handleClose() {
    const canvas = canvasRef.current;
    if (canvas && hasDrawn.current) {
      onSave(canvas.toDataURL());
    }
    onClose();
  }

  return (
    <div className="idle-overlay">
      <div className="idle-panel doodle-panel">
        <div className="idle-title">✏ Doodle Pad</div>
        <div className="doodle-meta">Night {night} — just scribbling</div>

        <div className="doodle-colors">
          {COLORS.map((c) => (
            <div
              key={c.name}
              className={`doodle-swatch ${color === c.hex ? "active-swatch" : ""}`}
              style={{ background: c.hex }}
              onClick={() => setColor(c.hex)}
            />
          ))}
          <button className="doodle-clear" onClick={handleClear}>✕ clear</button>
        </div>

        <canvas
          ref={canvasRef}
          width={200}
          height={150}
          className="doodle-canvas"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          style={{ cursor: "crosshair", touchAction: "none" }}
        />

        <button className="idle-close" onClick={handleClose}>Put it away</button>
      </div>
    </div>
  );
}
