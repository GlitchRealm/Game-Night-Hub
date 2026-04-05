import { useState, useCallback } from "react";
import { GameState, NightLogEntry, IdleActivityState } from "../types";

const STORAGE_KEY = "night-shift-save-v2";

const defaultIdle: IdleActivityState = {
  plantWaterLevel: 4,
  plantFlowered: false,
  inventoryCoffee: 8,
  inventoryPie: 6,
  inventoryEggs: 10,
  inventoryNapkins: 12,
  radioLoreHeard: [],
  bookPage: 0,
  bookAnnotations: {},
  crosswordProgress: {},
  doodleData: {},
};

function loadSave(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      // Merge defaults for new idle fields
      parsed.idle = { ...defaultIdle, ...(parsed.idle ?? {}) };
      return parsed;
    }
  } catch { /* ignore */ }
  return {
    currentNight: 1,
    storyFlags: {},
    tips: 0,
    recapLog: [],
    memoryBook: [],
    attentionScores: {},
    lastCloseScore: 0,
    idle: { ...defaultIdle },
  };
}

function save(state: GameState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(loadSave);

  const setFlag = useCallback((flag: string) => {
    setGameState((prev) => {
      const next = { ...prev, storyFlags: { ...prev.storyFlags, [flag]: true } };
      save(next); return next;
    });
  }, []);

  const addAttention = useCallback((npcId: string, amount: number) => {
    setGameState((prev) => {
      const current = prev.attentionScores[npcId] ?? 0;
      const next = { ...prev, attentionScores: { ...prev.attentionScores, [npcId]: Math.min(10, current + amount) } };
      save(next); return next;
    });
  }, []);

  const addTip = useCallback((amount: number) => {
    setGameState((prev) => {
      const next = { ...prev, tips: prev.tips + amount };
      save(next); return next;
    });
  }, []);

  const addRecap = useCallback((line: string) => {
    setGameState((prev) => {
      const next = { ...prev, recapLog: [...prev.recapLog, line] };
      save(next); return next;
    });
  }, []);

  const addMemoryEntry = useCallback((entry: NightLogEntry) => {
    setGameState((prev) => {
      const next = { ...prev, memoryBook: [...prev.memoryBook, entry] };
      save(next); return next;
    });
  }, []);

  const setCloseScore = useCallback((score: number) => {
    setGameState((prev) => {
      const next = { ...prev, lastCloseScore: score };
      save(next); return next;
    });
  }, []);

  const advanceNight = useCallback(() => {
    setGameState((prev) => {
      // Drain plant every 2 nights
      const nightsIn = prev.currentNight;
      const drainPlant = nightsIn % 2 === 0;
      const newWater = Math.max(0, (prev.idle.plantWaterLevel ?? 4) - (drainPlant ? 1 : 0));
      const next = {
        ...prev,
        currentNight: prev.currentNight + 1,
        recapLog: [],
        idle: { ...prev.idle, plantWaterLevel: newWater },
      };
      save(next); return next;
    });
  }, []);

  const resetGame = useCallback(() => {
    const fresh: GameState = {
      currentNight: 1, storyFlags: {}, tips: 0, recapLog: [],
      memoryBook: [], attentionScores: {}, lastCloseScore: 0,
      idle: { ...defaultIdle },
    };
    save(fresh); setGameState(fresh);
  }, []);

  const updateIdle = useCallback((patch: Partial<IdleActivityState>) => {
    setGameState((prev) => {
      const next = { ...prev, idle: { ...prev.idle, ...patch } };
      save(next); return next;
    });
  }, []);

  return {
    gameState, setFlag, addTip, addRecap, addMemoryEntry,
    addAttention, setCloseScore, advanceNight, resetGame, updateIdle,
  };
}
