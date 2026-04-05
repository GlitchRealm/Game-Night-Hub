import { useState, useCallback } from "react";
import { GameState, NightLogEntry } from "../types";

const STORAGE_KEY = "night-shift-save-v2";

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
    memoryBook: [],
    attentionScores: {},
    lastCloseScore: 0,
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

  const addAttention = useCallback((npcId: string, amount: number) => {
    setGameState((prev) => {
      const current = prev.attentionScores[npcId] ?? 0;
      const next = {
        ...prev,
        attentionScores: {
          ...prev.attentionScores,
          [npcId]: Math.min(10, current + amount),
        },
      };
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

  const addMemoryEntry = useCallback((entry: NightLogEntry) => {
    setGameState((prev) => {
      const next = { ...prev, memoryBook: [...prev.memoryBook, entry] };
      save(next);
      return next;
    });
  }, []);

  const setCloseScore = useCallback((score: number) => {
    setGameState((prev) => {
      const next = { ...prev, lastCloseScore: score };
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
      memoryBook: [],
      attentionScores: {},
      lastCloseScore: 0,
    };
    save(fresh);
    setGameState(fresh);
  }, []);

  return {
    gameState,
    setFlag,
    addTip,
    addRecap,
    addMemoryEntry,
    addAttention,
    setCloseScore,
    advanceNight,
    resetGame,
  };
}
