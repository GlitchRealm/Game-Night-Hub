import { useState } from "react";

interface PlantWateringProps {
  waterLevel: number;   // 0-4
  night: number;
  isFlowered: boolean;
  onWater: () => void;
  onClose: () => void;
}

export function PlantWatering({ waterLevel, night, isFlowered, onWater, onClose }: PlantWateringProps) {
  const [watering, setWatering] = useState(false);
  const [justWatered, setJustWatered] = useState(false);
  const needsWater = waterLevel <= 1;
  const wilting = waterLevel === 0;

  function handleWater() {
    if (justWatered) return;
    setWatering(true);
    setTimeout(() => {
      setWatering(false);
      setJustWatered(true);
      onWater();
    }, 1200);
  }

  const soilColor = wilting ? "#5a3010" : waterLevel <= 2 ? "#6a4020" : "#3a2010";
  const stemColor = wilting ? "#5a7020" : "#6a9020";
  const leafColor = wilting ? "#708040" : "#5a9018";

  return (
    <div className="idle-overlay">
      <div className="idle-panel plant-panel">
        <div className="idle-title">🌵 Plant</div>
        <div className="plant-meta">
          {isFlowered
            ? "It bloomed. First time in years."
            : wilting
            ? "Bone dry. It's starting to curl."
            : needsWater
            ? "It's looking a little droopy."
            : "It seems fine. Just checking."}
        </div>

        {/* Pixel succulent */}
        <div className="plant-scene">
          <svg viewBox="0 0 80 80" width={120} height={120} style={{ imageRendering: "pixelated" }}>
            {/* Pot */}
            <rect x="22" y="58" width="36" height="18" fill="#c07040" />
            <rect x="18" y="55" width="44" height="6" fill="#d08050" />
            {/* Soil */}
            <rect x="24" y="56" width="32" height="4" fill={soilColor} />
            {/* Stem */}
            <rect x="38" y="30" width="4" height="28" fill={stemColor} />
            {/* Main leaves */}
            <rect x="28" y="30" width="10" height="20" fill={leafColor} rx="0" />
            <rect x="42" y="28" width="10" height="22" fill={leafColor} />
            <rect x="34" y="22" width="12" height="18" fill={leafColor} />
            {/* Flower (if bloomed) */}
            {isFlowered && (
              <>
                <rect x="36" y="14" width="8" height="8" fill="#f06080" />
                <rect x="32" y="16" width="6" height="4" fill="#f08090" />
                <rect x="42" y="16" width="6" height="4" fill="#f08090" />
                <rect x="37" y="12" width="6" height="4" fill="#f0a0b0" />
              </>
            )}
            {/* Wilting indicator */}
            {wilting && (
              <>
                <rect x="28" y="48" width="4" height="2" fill="#c0a060" />
                <rect x="48" y="46" width="4" height="2" fill="#c0a060" />
              </>
            )}
            {/* Water droplets during animation */}
            {watering && (
              <>
                <rect x="36" y="55" width="2" height="6" fill="#4080c0" opacity="0.8" />
                <rect x="40" y="52" width="2" height="6" fill="#4080c0" opacity="0.6" />
                <rect x="44" y="54" width="2" height="5" fill="#4080c0" opacity="0.7" />
              </>
            )}
          </svg>

          {/* Water level indicator */}
          <div className="water-level-bar">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`water-pip ${i < waterLevel ? "pip-full" : "pip-empty"}`}
              />
            ))}
          </div>
        </div>

        {justWatered ? (
          <div className="plant-watered-msg">There you go.</div>
        ) : (
          <button
            className={`idle-action-btn ${needsWater ? "btn-urgent" : ""}`}
            onClick={handleWater}
            disabled={watering}
          >
            {watering ? "Watering..." : needsWater ? "Water it" : "Give it a little water"}
          </button>
        )}

        <button className="idle-close" onClick={onClose}>Step away</button>
      </div>
    </div>
  );
}
