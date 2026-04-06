import React, { useEffect, useRef } from "react";
import { ActiveNPC } from "../types";

interface DinerSceneProps {
  activeNPC: ActiveNPC | null;
  gameMinutes: number;
  plantLevel?: number;   // 0-4
  catOnCounter?: boolean;
  arrivalSoon?: boolean;
}

function getMoodClass(minutes: number): string {
  if (minutes < 120) return "mood-warm";
  if (minutes < 240) return "mood-mid";
  return "mood-late";
}

function RainCanvas({ gameMinutes }: { gameMinutes: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    type Drop = { x: number; y: number; speed: number; opacity: number; layer: number };
    const drops: Drop[] = [];
    for (let i = 0; i < 30; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, speed: 1.2 + Math.random() * 0.8, opacity: 0.3 + Math.random() * 0.4, layer: 0 });
    for (let i = 0; i < 14; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, speed: 0.5 + Math.random() * 0.4, opacity: 0.15 + Math.random() * 0.2, layer: 1 });

    let animating = true;
    function tick() {
      if (!animating) return;
      ctx.clearRect(0, 0, W, H);
      for (const d of drops) {
        ctx.save();
        ctx.globalAlpha = d.opacity;
        ctx.strokeStyle = d.layer === 0 ? "rgba(130,170,230,0.9)" : "rgba(80,120,180,0.6)";
        ctx.lineWidth = d.layer === 0 ? 1 : 0.5;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 0.5, d.y + (d.layer === 0 ? 9 : 5));
        ctx.stroke();
        ctx.restore();
        d.y += d.speed;
        if (d.y > H + 10) { d.y = -12; d.x = Math.random() * W; }
      }
      frameRef.current = requestAnimationFrame(tick);
    }
    tick();
    return () => { animating = false; if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, []);

  return <canvas ref={canvasRef} width={250} height={130} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}

const SONGS_BY_MOOD: Record<string, string[]> = {
  "mood-warm": ["♪ Blue Moon", "♪ Upbeat Swing", "♪ Boogie Woogie"],
  "mood-mid":  ["♪ Misty", "♪ Autumn Leaves", "♪ Summertime"],
  "mood-late": ["♪ Stardust", "♪ In the Wee Hours", "♪ Round Midnight"],
};

export function DinerScene({ activeNPC, gameMinutes, plantLevel = 3, catOnCounter = false, arrivalSoon = false }: DinerSceneProps) {
  const npcVisible = activeNPC && activeNPC.state !== "gone";
  const mood = getMoodClass(gameMinutes);
  const songs = SONGS_BY_MOOD[mood];
  const songIndex = Math.floor(gameMinutes / 60) % songs.length;
  const catStretching = gameMinutes % 90 < 6;
  const plantWilting = plantLevel <= 0;
  const plantDroopy = plantLevel === 1;

  return (
    <div className={`diner-scene ${mood}`}>
      <div className="mood-overlay" />

      {/* Ceiling fan */}
      <div className="ceiling-fan">
        <div className="fan-mount" />
        <div className="fan-hub" />
        <div className="fan-blades">
          <div className="fan-blade" /><div className="fan-blade" />
          <div className="fan-blade" /><div className="fan-blade" />
        </div>
        <div className="fan-rod" />
      </div>

      {/* Rain window */}
      <div className="rain-window">
        <div className="window-frame">
          <RainCanvas gameMinutes={gameMinutes} />
          <div className="neon-sign">
            <span className="neon-text neon-flicker">OPEN</span>
          </div>
          <div className="window-street">
            <div className="street-light" />
            <div className="street-light" style={{ left: "65%" }} />
            <div className="puddle" />
          </div>
        </div>
      </div>

      {/* Plant on windowsill */}
      <div className={`windowsill-plant ${plantWilting ? "plant-wilted" : plantDroopy ? "plant-droopy" : ""}`}>
        <div className="plant-pot" />
        <div className="plant-stem" />
        <div className="plant-leaf plant-leaf-l" />
        <div className="plant-leaf plant-leaf-r" />
        {plantLevel >= 4 && <div className="plant-flower" />}
      </div>

      {/* Diner interior */}
      <div className="diner-interior">
        <div className="booths-row">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`booth ${i === 2 ? "booth-with-cat" : ""}`}>
              <div className="booth-back" />
              <div className="booth-table">
                <div className="coffee-ring" style={{ left: "20%", top: "20%" }} />
                <div className="coffee-ring" style={{ left: "55%", top: "30%", width: "8px", height: "8px" }} />
              </div>
              <div className={`booth-seat ${i === 1 ? "cracked" : ""}`} />
              {i === 2 && (
                <div className={`diner-cat ${catStretching ? "stretching" : ""}`}>
                  <div className="cat-body" /><div className="cat-head" />
                  <div className="cat-tail" />
                  <div className="cat-ear" /><div className="cat-ear" style={{ left: "14px" }} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Counter */}
        <div className="counter-area">
          {/* Radio behind counter */}
          <div className="counter-radio">
            <div className="cr-body">
              <div className="cr-speaker"><div className="cr-slot" /><div className="cr-slot" /><div className="cr-slot" /></div>
              <div className="cr-dial" />
              <div className="cr-antenna" />
            </div>
          </div>

          <div className="counter-bar">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="stool">
                <div className="stool-seat" /><div className="stool-post" />
              </div>
            ))}
          </div>

          {/* Cat on counter */}
          {catOnCounter && (
            <div className="cat-on-counter">
              <div className="cat-counter-body" />
              <div className="cat-counter-head" />
              <div className="cat-counter-tail" />
            </div>
          )}

          {npcVisible && activeNPC && (
            <div className="npc-figure" style={{ "--npc-color": activeNPC.npc.color, "--hat-color": activeNPC.npc.hatColor } as React.CSSProperties}>
              <div className="npc-hat" /><div className="npc-head" />
              <div className="npc-body" />
              <div className="npc-name-tag">{activeNPC.npc.name}</div>
            </div>
          )}

          <div className="player-figure">
            <div className="player-hat" /><div className="player-head" /><div className="player-body" />
          </div>

          <div className="grill">
            <div className="grill-surface" />
            <div className="grill-burner" />
            <div className="grill-burner" style={{ left: "55%" }} />
            <div className="heat-shimmer" />
          </div>
        </div>
      </div>

      {/* Entrance door — glows amber when customer is about to arrive */}
      <div className={`diner-door ${arrivalSoon ? "door-glow" : ""}`}>
        <div className="door-panel" />
        <div className="door-window" />
        <div className="door-handle" />
        {arrivalSoon && <div className="door-arrival-ring" />}
      </div>

      {/* Jukebox */}
      <div className="jukebox">
        <div className="jukebox-top" />
        <div className="jukebox-screen">
          <span className="jukebox-song">{songs[songIndex]}</span>
        </div>
        <div className="jukebox-buttons">{[0,1,2].map((i) => <div key={i} className="jb-button" />)}</div>
        <div className="jukebox-base" />
      </div>
    </div>
  );
}
