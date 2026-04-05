import { useState, useRef, useEffect, useCallback } from "react";

interface RadioTuningProps {
  loreHeard: string[];
  onLoreUnlock: (id: string) => void;
  onClose: () => void;
}

const STATIONS = [
  { pos: 8,  id: "static_a",    label: "— — — —",        text: "...white noise and distant crackle..." },
  { pos: 20, id: "talk_show",   label: "WLKY 1040 AM",   text: '"...and that\'s the thing about small towns — everyone knows the diner, but nobody knows who owns it anymore..."' },
  { pos: 32, id: "weather",     label: "WX REPORT",       text: "...rain continuing through Thursday, overnight lows near 38°. Visibility reduced on county roads..." },
  { pos: 44, id: "static_b",    label: "— — — —",        text: "...a fragment of a violin, then nothing..." },
  { pos: 55, id: "foreign",     label: "Radio Exterior",  text: "...una voz de noche, suave como el humo, habla de personas que nunca regresan..." },
  { pos: 67, id: "country",     label: "KXYZ Country",    text: '"Drove all night to say I\'m sorry — found the lights off and the door ajar..."' },
  { pos: 78, id: "static_c",    label: "— — — —",        text: "...barely anything, then gone..." },
  { pos: 88, id: "diner_lore",  label: "★ LUCKY\'S FM ★",  text: '"This is the late shift. If you\'re listening, you already know why. Stay with us."' },
];

export function RadioTuning({ loreHeard, onLoreUnlock, onClose }: RadioTuningProps) {
  const [dialPos, setDialPos] = useState(50); // 0-100
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, dial: 50 });
  const barRef = useRef<HTMLDivElement>(null);

  // Find closest station within ±4
  const nearStation = STATIONS.find((s) => Math.abs(s.pos - dialPos) <= 4);
  const locked = nearStation && Math.abs(nearStation.pos - dialPos) <= 1.5;

  useEffect(() => {
    if (locked && nearStation && !loreHeard.includes(nearStation.id)) {
      onLoreUnlock(nearStation.id);
    }
  }, [locked, nearStation, loreHeard, onLoreUnlock]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setDragging(true);
    setDragStart({ x: e.clientX, dial: dialPos });
  }, [dialPos]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const bar = barRef.current;
      if (!bar) return;
      const w = bar.getBoundingClientRect().width;
      const delta = e.clientX - dragStart.x;
      const pct = delta / w * 100;
      setDialPos(Math.max(0, Math.min(100, dragStart.dial + pct)));
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [dragging, dragStart]);

  const staticLevel = locked ? 0 : nearStation ? 0.4 : 0.9;

  return (
    <div className="idle-overlay">
      <div className="idle-panel radio-panel">
        <div className="idle-title">🎙 Radio</div>
        <div className="radio-body">
          {/* Speaker grille */}
          <div className="radio-speaker">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="speaker-slot" />)}
          </div>
          {/* Display */}
          <div className="radio-display">
            {locked && nearStation ? (
              <span className="radio-station-label">{nearStation.label}</span>
            ) : nearStation ? (
              <span className="radio-station-label fading">{nearStation.label}</span>
            ) : (
              <span className="radio-static-label">~ ~ ~</span>
            )}
          </div>
          {/* Dial bar */}
          <div className="radio-dial-bar" ref={barRef}>
            {STATIONS.map((s) => (
              <div key={s.id} className="station-tick" style={{ left: `${s.pos}%` }} />
            ))}
            <div
              className={`radio-needle ${locked ? "needle-locked" : ""}`}
              style={{ left: `${dialPos}%` }}
              onMouseDown={onMouseDown}
            />
          </div>
          <div className="radio-dial-hint">← drag slowly →</div>
          {/* Text output */}
          <div className={`radio-text ${staticLevel > 0.6 ? "radio-static-text" : locked ? "radio-clear-text" : "radio-fade-text"}`}>
            {locked && nearStation
              ? nearStation.text
              : nearStation
              ? `...${nearStation.text.slice(0, 30)}...`
              : "...white noise..."}
          </div>
          {/* Heard log */}
          {loreHeard.length > 0 && (
            <div className="radio-heard">
              <span className="radio-heard-label">Heard: </span>
              {loreHeard.map((id) => {
                const s = STATIONS.find((st) => st.id === id);
                return s ? <span key={id} className="radio-heard-tag">{s.label}</span> : null;
              })}
            </div>
          )}
        </div>
        <button className="idle-close" onClick={onClose}>Put it down</button>
      </div>
    </div>
  );
}
