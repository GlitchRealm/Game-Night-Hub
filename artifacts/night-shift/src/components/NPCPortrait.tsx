import { useEffect, useRef } from "react";

interface NPCPortraitProps {
  npcId: string;
  size?: number;
}

// All portraits drawn with colored rectangles on canvas — no external assets
function drawRay(ctx: CanvasRenderingContext2D, s: number) {
  const p = (x: number) => Math.round(x * s);
  // Background
  ctx.fillStyle = "#1a1020";
  ctx.fillRect(0, 0, p(32), p(32));
  // Flat-top hair / head shadow
  ctx.fillStyle = "#5a3020";
  ctx.fillRect(p(6), p(4), p(20), p(4));
  // Face
  ctx.fillStyle = "#c8845a";
  ctx.fillRect(p(8), p(8), p(16), p(12));
  // Eyes
  ctx.fillStyle = "#2a1010";
  ctx.fillRect(p(10), p(11), p(3), p(2));
  ctx.fillRect(p(19), p(11), p(3), p(2));
  // Jaw/stubble
  ctx.fillStyle = "#8a5030";
  ctx.fillRect(p(8), p(17), p(16), p(3));
  // Nose
  ctx.fillStyle = "#b06840";
  ctx.fillRect(p(14), p(14), p(3), p(3));
  // Broad shoulders
  ctx.fillStyle = "#8a1818";
  ctx.fillRect(p(4), p(22), p(24), p(10));
  // Collar / shirt detail
  ctx.fillStyle = "#6a1010";
  ctx.fillRect(p(10), p(22), p(12), p(4));
  // Neck
  ctx.fillStyle = "#c8845a";
  ctx.fillRect(p(12), p(20), p(8), p(4));
  // Mustache (flat-top implies no-nonsense)
  ctx.fillStyle = "#3a1808";
  ctx.fillRect(p(11), p(15), p(10), p(2));
}

function drawMara(ctx: CanvasRenderingContext2D, s: number) {
  const p = (x: number) => Math.round(x * s);
  ctx.fillStyle = "#101828";
  ctx.fillRect(0, 0, p(32), p(32));
  // Hair bun
  ctx.fillStyle = "#2a1a0a";
  ctx.fillRect(p(10), p(3), p(12), p(5));
  ctx.fillRect(p(13), p(1), p(6), p(4));
  // Face
  ctx.fillStyle = "#d4a070";
  ctx.fillRect(p(8), p(8), p(16), p(12));
  // Eyes - tired, kind
  ctx.fillStyle = "#1a2840";
  ctx.fillRect(p(10), p(11), p(4), p(2));
  ctx.fillRect(p(18), p(11), p(4), p(2));
  // Under-eye shadows
  ctx.fillStyle = "#b08050";
  ctx.fillRect(p(10), p(13), p(4), p(1));
  ctx.fillRect(p(18), p(13), p(4), p(1));
  // Nose
  ctx.fillStyle = "#b87a48";
  ctx.fillRect(p(14), p(14), p(3), p(2));
  // Mouth — slight worry line
  ctx.fillStyle = "#8a4428";
  ctx.fillRect(p(12), p(17), p(8), p(2));
  // Scrubs top (blue)
  ctx.fillStyle = "#1a5080";
  ctx.fillRect(p(6), p(22), p(20), p(10));
  // Scrubs collar
  ctx.fillStyle = "#2a70a0";
  ctx.fillRect(p(10), p(22), p(12), p(3));
  // Neck
  ctx.fillStyle = "#d4a070";
  ctx.fillRect(p(12), p(20), p(8), p(4));
  // Stethoscope hint
  ctx.fillStyle = "#7ab0d8";
  ctx.fillRect(p(11), p(24), p(2), p(4));
  ctx.fillRect(p(19), p(24), p(2), p(4));
  ctx.fillRect(p(13), p(27), p(6), p(1));
}

function drawJamie(ctx: CanvasRenderingContext2D, s: number) {
  const p = (x: number) => Math.round(x * s);
  ctx.fillStyle = "#0a1218";
  ctx.fillRect(0, 0, p(32), p(32));
  // Messy hair — lanky kid
  ctx.fillStyle = "#3a2808";
  ctx.fillRect(p(7), p(4), p(18), p(6));
  ctx.fillRect(p(5), p(6), p(4), p(4));
  ctx.fillRect(p(23), p(6), p(4), p(4));
  // Face (narrow)
  ctx.fillStyle = "#e0b888";
  ctx.fillRect(p(9), p(9), p(14), p(12));
  // Eyes — young, uncertain
  ctx.fillStyle = "#2a3818";
  ctx.fillRect(p(11), p(12), p(3), p(2));
  ctx.fillRect(p(18), p(12), p(3), p(2));
  // Headphones around neck
  ctx.fillStyle = "#1a1a2a";
  ctx.fillRect(p(7), p(22), p(2), p(5));
  ctx.fillRect(p(23), p(22), p(2), p(5));
  ctx.fillRect(p(7), p(26), p(18), p(2));
  // Hoodie (simple, slightly worn)
  ctx.fillStyle = "#2a4020";
  ctx.fillRect(p(7), p(23), p(18), p(9));
  // Neck
  ctx.fillStyle = "#e0b888";
  ctx.fillRect(p(12), p(21), p(8), p(4));
  // Hoodie strings
  ctx.fillStyle = "#1a2a18";
  ctx.fillRect(p(13), p(23), p(2), p(4));
  ctx.fillRect(p(17), p(23), p(2), p(4));
  // Nose
  ctx.fillStyle = "#c09050";
  ctx.fillRect(p(14), p(15), p(3), p(2));
  // Slight worry/tired brow
  ctx.fillStyle = "#3a2808";
  ctx.fillRect(p(11), p(11), p(5), p(1));
  ctx.fillRect(p(18), p(11), p(5), p(1));
}

function drawBev(ctx: CanvasRenderingContext2D, s: number) {
  const p = (x: number) => Math.round(x * s);
  ctx.fillStyle = "#0a0818";
  ctx.fillRect(0, 0, p(32), p(32));
  // Large coat dominates — small figure
  ctx.fillStyle = "#2a1a38";
  ctx.fillRect(p(4), p(20), p(24), p(12));
  // Coat collar raised — obscures face partially
  ctx.fillStyle = "#3a2a48";
  ctx.fillRect(p(6), p(18), p(8), p(8));
  ctx.fillRect(p(18), p(18), p(8), p(8));
  ctx.fillRect(p(6), p(17), p(20), p(4));
  // Face — small, partially in shadow
  ctx.fillStyle = "#c8907a";
  ctx.fillRect(p(10), p(8), p(12), p(10));
  // Visible eye only — other half in shadow
  ctx.fillStyle = "#f0e8d0";
  ctx.fillRect(p(12), p(11), p(3), p(2));
  ctx.fillStyle = "#7a40a0";
  ctx.fillRect(p(13), p(11), p(2), p(2));
  // Shadow half of face
  ctx.fillStyle = "rgba(10,8,24,0.5)";
  ctx.fillRect(p(16), p(8), p(6), p(10));
  // Hair — silver/grey, tucked into coat
  ctx.fillStyle = "#a0a0b0";
  ctx.fillRect(p(8), p(6), p(16), p(4));
  ctx.fillRect(p(7), p(8), p(3), p(6));
  // Coat buttons
  ctx.fillStyle = "#5a3a70";
  ctx.fillRect(p(15), p(21), p(2), p(2));
  ctx.fillRect(p(15), p(25), p(2), p(2));
  ctx.fillRect(p(15), p(29), p(2), p(2));
  // Slight smile visible
  ctx.fillStyle = "#8a5040";
  ctx.fillRect(p(11), p(16), p(5), p(1));
}

const portraitDrawers: Record<string, (ctx: CanvasRenderingContext2D, s: number) => void> = {
  ray: drawRay,
  mara: drawMara,
  jamie: drawJamie,
  bev: drawBev,
};

export function NPCPortrait({ npcId, size = 64 }: NPCPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scale = size / 32;
    ctx.clearRect(0, 0, size, size);
    const drawer = portraitDrawers[npcId];
    if (drawer) drawer(ctx, scale);
  }, [npcId, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ imageRendering: "pixelated", display: "block" }}
    />
  );
}
