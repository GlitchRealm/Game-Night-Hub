import React from "react";
import { ActiveNPC } from "../types";

interface DinerSceneProps {
  activeNPC: ActiveNPC | null;
  gameMinutes: number;
}

// Simple pixel-art diner rendered entirely with CSS/HTML shapes
export function DinerScene({ activeNPC, gameMinutes }: DinerSceneProps) {
  const npcAtCounter = activeNPC && activeNPC.state !== "gone";

  // Jukebox song rotation based on minutes
  const songIndex = Math.floor(gameMinutes / 60) % 4;
  const songs = ["♪ Blue Moon", "♪ Misty", "♪ Stardust", "♪ Moonlight"];

  return (
    <div className="diner-scene">
      {/* Rain on window */}
      <div className="rain-window">
        <div className="window-frame">
          <div className="rain-container">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="raindrop"
                style={{
                  left: `${(i * 5.8) % 100}%`,
                  animationDelay: `${(i * 0.17) % 1.5}s`,
                  animationDuration: `${0.6 + (i % 5) * 0.12}s`,
                }}
              />
            ))}
          </div>
          <div className="window-label">OPEN 24HRS</div>
          <div className="window-street">
            <div className="street-light" />
            <div className="street-light" style={{ left: "65%" }} />
          </div>
        </div>
      </div>

      {/* Diner interior */}
      <div className="diner-interior">
        {/* Booths */}
        <div className="booths-row">
          {[0, 1, 2].map((i) => (
            <div key={i} className="booth">
              <div className="booth-back" />
              <div className="booth-table" />
              <div className="booth-seat" />
            </div>
          ))}
        </div>

        {/* Counter area */}
        <div className="counter-area">
          <div className="counter-bar">
            {/* Stools */}
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="stool">
                <div className="stool-seat" />
                <div className="stool-post" />
              </div>
            ))}
          </div>

          {/* NPC at counter */}
          {npcAtCounter && activeNPC && (
            <div
              className="npc-figure"
              style={{
                "--npc-color": activeNPC.npc.color,
                "--hat-color": activeNPC.npc.hatColor,
              } as React.CSSProperties}
            >
              <div className="npc-hat" />
              <div className="npc-head" />
              <div className="npc-body" />
              <div className="npc-name-tag">{activeNPC.npc.name}</div>
            </div>
          )}

          {/* Cook (player) */}
          <div className="player-figure">
            <div className="player-hat" />
            <div className="player-head" />
            <div className="player-body" />
          </div>

          {/* Grill */}
          <div className="grill">
            <div className="grill-surface" />
            <div className="grill-burner" />
            <div className="grill-burner" style={{ left: "55%" }} />
          </div>
        </div>
      </div>

      {/* Jukebox */}
      <div className="jukebox">
        <div className="jukebox-top" />
        <div className="jukebox-screen">
          <span className="jukebox-song">{songs[songIndex]}</span>
        </div>
        <div className="jukebox-buttons">
          {[0, 1, 2].map((i) => (
            <div key={i} className="jb-button" />
          ))}
        </div>
        <div className="jukebox-base" />
      </div>
    </div>
  );
}
