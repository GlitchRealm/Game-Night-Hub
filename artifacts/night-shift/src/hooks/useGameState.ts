import { useState, useCallback } from "react";
import { GameState } from "../types";

const STORAGE_KEY = "night-shift-save";

function loadSave(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as GameState;
  } catch {
    // ignore
  }
  return {
    currentNight: 1,
    storyFlags: {},
    tips: 0,
    recapLog: [],
  };
}

function save(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(loadSave);

  const setFlag = useCallback((flag: string) => {
    setGameState((prev) => {
      const next = { ...prev, storyFlags: { ...prev.storyFlags, [flag]: true } };
      save(next);
      return next;
    });
  }, []);

  const addTip = useCallback((amount: number) => {
    setGameState((prev) => {
      const next = { ...prev, tips: prev.tips + amount };
      save(next);
      return next;
    });
  }, []);

  const addRecap = useCallback((line: string) => {
    setGameState((prev) => {
      const next = { ...prev, recapLog: [...prev.recapLog, line] };
      save(next);
      return next;
    });
  }, []);

  const advanceNight = useCallback(() => {
    setGameState((prev) => {
      const next = { ...prev, currentNight: prev.currentNight + 1, recapLog: [] };
      save(next);
      return next;
    });
  }, []);

  const resetGame = useCallback(() => {
    const fresh: GameState = {
      currentNight: 1,
      storyFlags: {},
      tips: 0,
      recapLog: [],
    };
    save(fresh);
    setGameState(fresh);
  }, []);

  return { gameState, setFlag, addTip, addRecap, advanceNight, resetGame };
}
