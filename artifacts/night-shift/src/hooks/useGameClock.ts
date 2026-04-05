import { useState, useEffect, useRef } from "react";

// 1 real second = 1 game minute
// 6 hours = 360 game minutes = 360 real seconds for full night
// We compress to ~5 real minutes per night (each minute = 72 game minutes... but let's do 1s = 1 game minute)
// Midnight = 0, 6am = 360 minutes

export function useGameClock(running: boolean) {
  const [gameMinutes, setGameMinutes] = useState(0); // 0 = midnight, 360 = 6am
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    // Tick every 1.5 seconds = 1 game minute
    intervalRef.current = setInterval(() => {
      setGameMinutes((m) => Math.min(m + 1, 360));
    }, 1500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const resetClock = () => setGameMinutes(0);

  const displayTime = (): string => {
    const totalMins = gameMinutes;
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const h = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const ampm = hours < 12 ? "AM" : "PM";
    return `${h}:${mins.toString().padStart(2, "0")} ${ampm}`;
  };

  return { gameMinutes, displayTime, resetClock };
}
