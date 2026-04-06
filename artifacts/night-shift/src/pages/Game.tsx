import { useState, useEffect, useRef, useCallback } from "react";
import { NPC, ActiveNPC, GamePhase, IdleActivity } from "../types";
import { useGameState } from "../hooks/useGameState";
import { useGameClock } from "../hooks/useGameClock";
import { DinerScene } from "../components/DimerScene";
import { ClockDisplay } from "../components/ClockDisplay";
import { DialogueBox } from "../components/DialogueBox";
import { ResponseBox } from "../components/ResponseBox";
import { CoffeePourGame } from "../components/CoffeePourGame";
import { GrillWatchGame } from "../components/GrillWatchGame";
import { ReceiptGame } from "../components/ReceiptGame";
import { LastCallCleanup } from "../components/LastCallCleanup";
import { EndOfNight } from "../components/EndOfNight";
import { IntroScreen } from "../components/IntroScreen";
import { MemoryBook } from "../components/MemoryBook";
import { IdleMenu } from "../components/idle/IdleMenu";
import { RadioTuning } from "../components/idle/RadioTuning";
import { CrosswordPuzzle } from "../components/idle/CrosswordPuzzle";
import { DoodlePad } from "../components/idle/DoodlePad";
import { PlantWatering } from "../components/idle/PlantWatering";
import { RestockingShelves } from "../components/idle/RestockingShelves";
import { BookReading } from "../components/idle/BookReading";
import { WindowWatching } from "../components/idle/WindowWatching";
import { TillCounting } from "../components/idle/TillCounting";

// --- Web Audio doorbell ------------------------------------------------
function playDoorbell() {
  try {
    const ctx = new AudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
    osc1.frequency.value = 880;
    osc2.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc1.start(ctx.currentTime); osc1.stop(ctx.currentTime + 0.3);
    osc2.start(ctx.currentTime + 0.25); osc2.stop(ctx.currentTime + 0.55);
    setTimeout(() => ctx.close(), 1000);
  } catch { /* ignore */ }
}

type MinigameType = "coffee" | "grill" | null;

export function Game() {
  const {
    gameState, setFlag, addTip, addRecap, addMemoryEntry,
    addAttention, setCloseScore, advanceNight, resetGame, updateIdle,
  } = useGameState();

  const [phase, setPhase] = useState<GamePhase>("intro");
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [activeNPC, setActiveNPC] = useState<ActiveNPC | null>(null);
  const [npcQueue, setNpcQueue] = useState<NPC[]>([]);
  const [visitedNPCs, setVisitedNPCs] = useState<string[]>([]);
  const [responseText, setResponseText] = useState<string>("");
  const [showResponse, setShowResponse] = useState(false);
  const [currentMinigame, setCurrentMinigame] = useState<MinigameType>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showCleanup, setShowCleanup] = useState(false);
  const [nightCloseScore, setNightCloseScore] = useState(0);
  const [nightFlags, setNightFlags] = useState<string[]>([]);

  // Idle state
  const [idleActivity, setIdleActivity] = useState<IdleActivity>(null);
  const [catOnCounter, setCatOnCounter] = useState(false);
  const [arrivalSoon, setArrivalSoon] = useState(false);
  const [catPetted, setCatPetted] = useState(false);
  const [fumbleNotice, setFumbleNotice] = useState("");
  const idleTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const fumbleTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const arrivalCuedRef = useRef(false);

  const clockRunning = phase === "playing" || phase === "dialogue" || phase === "cooking";
  const { gameMinutes, displayTime, resetClock } = useGameClock(clockRunning);

  // Load NPCs
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + "npcs.json")
      .then((r) => r.json())
      .then((data: NPC[]) => setNpcs(data))
      .catch(() => {});
  }, []);

  // End of night
  useEffect(() => {
    if (phase === "playing" && gameMinutes >= 360 && npcQueue.length === 0 && !activeNPC) {
      setIdleActivity(null);
      setShowCleanup(true);
      setPhase("cleanup");
    }
  }, [gameMinutes, phase, npcQueue, activeNPC]);

  // Cat idle timer — after 30s real time with no NPC, cat walks to counter
  useEffect(() => {
    if (phase !== "playing" || activeNPC) {
      clearTimeout(idleTimerRef.current);
      setCatOnCounter(false);
      return;
    }
    idleTimerRef.current = setTimeout(() => setCatOnCounter(true), 30000);
    return () => clearTimeout(idleTimerRef.current);
  }, [phase, activeNPC]);

  // Arrival cue — 10s before NPC arrives
  useEffect(() => {
    if (phase !== "playing" || npcQueue.length === 0) {
      setArrivalSoon(false);
      arrivalCuedRef.current = false;
      return;
    }
    const next = npcQueue[0];
    const timeUntil = next.arrivalTime - gameMinutes;
    if (timeUntil <= 10 && timeUntil > 0 && !arrivalCuedRef.current) {
      arrivalCuedRef.current = true;
      setArrivalSoon(true);
      playDoorbell();
      setTimeout(() => setArrivalSoon(false), 8000);
    }
  }, [gameMinutes, phase, npcQueue]);

  // NPC arrival scheduling
  useEffect(() => {
    if (phase !== "playing" || activeNPC || npcQueue.length === 0) return;
    const next = npcQueue[0];
    if (gameMinutes >= next.arrivalTime) {
      setNpcQueue((q) => q.slice(1));
      const name = next.name;
      setVisitedNPCs((v) => v.includes(name) ? v : [...v, name]);
      setIdleActivity(null);
      setCatOnCounter(false);

      // Crossword bonus: check if player solved a clue about this NPC before they arrived
      const crosswordProgress = gameState.idle.crosswordProgress;
      const nightKey = `${gameState.currentNight}_`;
      const npcClueSolved = Object.keys(crosswordProgress).some(
        (k) => k.startsWith(nightKey) && crosswordProgress[k]
      );
      if (npcClueSolved) {
        addAttention(next.id, 2);
      }

      // Plant flowers on night 7+ if watered (Mara gets a special note)
      const isHighNight = gameState.currentNight >= 7;
      const plantHealthy = gameState.idle.plantWaterLevel >= 3;
      if (isHighNight && plantHealthy && next.id === "mara" && !gameState.storyFlags["plant_flowered_noticed"]) {
        setFlag("plant_flowered_noticed");
        updateIdle({ plantFlowered: true });
        addRecap("Mara noticed the plant had flowered.");
      }

      setActiveNPC({ npc: next, state: "dialogue", dialogueStep: 0, responded: false });
      setPhase("dialogue");
      arrivalCuedRef.current = false;
    }
  }, [gameMinutes, phase, activeNPC, npcQueue, gameState.idle, gameState.currentNight, gameState.storyFlags, addAttention, setFlag, updateIdle, addRecap]);

  function startNight() {
    resetClock();
    setNightFlags([]);
    setNightCloseScore(0);
    const selected = selectNPCsForNight(npcs, gameState.currentNight);
    setNpcQueue(selected);
    setVisitedNPCs([]);
    setActiveNPC(null);
    setShowReceipt(false);
    setShowCleanup(false);
    setCurrentMinigame(null);
    setIdleActivity(null);
    setCatOnCounter(false);
    arrivalCuedRef.current = false;
    setPhase("playing");
  }

  function selectNPCsForNight(allNpcs: NPC[], night: number): NPC[] {
    const count = Math.min(1 + Math.floor(night / 2), 3);
    const sorted = [...allNpcs].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const offset = (night - 1) % sorted.length;
    const rotated = [...sorted.slice(offset), ...sorted.slice(0, offset)];
    // Add ±3 minute arrival variance per NPC
    return rotated.slice(0, count).map((npc) => ({
      ...npc,
      arrivalTime: npc.arrivalTime + Math.floor((Math.random() - 0.5) * 6),
    }));
  }

  function showFumble(msg: string) {
    setFumbleNotice(msg);
    clearTimeout(fumbleTimerRef.current);
    fumbleTimerRef.current = setTimeout(() => setFumbleNotice(""), 2800);
  }

  function depleteInventory(orderItem: string): boolean {
    const idle = gameState.idle;
    let low = false;
    const patch: Partial<typeof idle> = {};
    if (orderItem === "coffee") {
      const next = Math.max(0, idle.inventoryCoffee - 1);
      patch.inventoryCoffee = next;
      if (next <= 2) low = true;
    } else if (orderItem === "pie") {
      const next = Math.max(0, idle.inventoryPie - 1);
      patch.inventoryPie = next;
      if (next <= 1) low = true;
    } else if (orderItem === "eggs") {
      const next = Math.max(0, idle.inventoryEggs - 1);
      patch.inventoryEggs = next;
      if (next <= 2) low = true;
    } else if (orderItem === "pancakes") {
      const next = Math.max(0, idle.inventoryEggs - 1);
      patch.inventoryEggs = next;
      if (next <= 2) low = true;
    }
    updateIdle(patch as any);
    return low;
  }

  function handleDialogueChoice(choiceIndex: number) {
    if (!activeNPC) return;
    const node = activeNPC.npc.dialogueArc[activeNPC.dialogueStep];
    const choice = node.choices[choiceIndex];
    setFlag(choice.flag);
    setNightFlags((f) => [...f, choice.flag]);
    const empathyWords = ["asked", "heard", "wondered", "noticed", "deduced", "listened", "called", "advice"];
    const isEmpathy = empathyWords.some((w) => choice.flag.includes(w));
    addAttention(activeNPC.npc.id, isEmpathy ? 2 : 1);
    setResponseText(choice.response);
    setShowResponse(true);
    if (node.id === "wrapup" || node.id === "goodbye") {
      addRecap(`${activeNPC.npc.name}: "${choice.response.slice(0, 55)}..."`);
    }
  }

  function handleResponseContinue() {
    setShowResponse(false);
    if (!activeNPC) return;
    const currentStep = activeNPC.dialogueStep;
    const nextStep = currentStep + 1;
    const arc = activeNPC.npc.dialogueArc;
    const currentNode = arc[currentStep];

    if (currentNode?.orderTrigger) {
      const mgType = getMinigameType(activeNPC.npc.orderItem);
      setCurrentMinigame(mgType);
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "cooking" } : prev);
      setPhase("cooking");
      return;
    }

    if (currentNode?.id === "order_reminder") {
      setShowReceipt(true);
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep } : prev);
      setPhase("receipt");
      return;
    }

    if (nextStep >= arc.length) {
      const npcName = activeNPC.npc.name;
      const npcId = activeNPC.npc.id;
      addMemoryEntry({
        night: gameState.currentNight, npcName, impression: "",
        flagsTriggered: nightFlags.filter((f) => f.startsWith(npcId)),
      });
      setActiveNPC((prev) => prev ? { ...prev, state: "gone" } : prev);
      addTip(Math.random() * 2 + 1.5);
      setTimeout(() => { setActiveNPC(null); setPhase("playing"); }, 1200);
      return;
    }

    setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "dialogue" } : prev);
  }

  function getMinigameType(orderItem: string): MinigameType {
    return orderItem === "coffee" ? "coffee" : "grill";
  }

  function handleMinigameSuccess() {
    addTip(2.5);
    if (activeNPC) {
      const isLow = depleteInventory(activeNPC.npc.orderItem);
      if (isLow) {
        const itemName = activeNPC.npc.orderItem;
        showFumble(`Running low on ${itemName}. Check the back room.`);
      }
    }
    setCurrentMinigame(null);
    setPhase("dialogue");
    setTimeout(() => setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev), 200);
  }

  function handleMinigameFail() {
    setCurrentMinigame(null);
    setPhase("dialogue");
    addRecap("Order came out rough.");
    setTimeout(() => setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev), 200);
  }

  function handleReceiptCorrect() {
    addTip(1.5);
    setShowReceipt(false);
    setPhase("dialogue");
    setTimeout(() => setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev), 200);
  }

  function handleReceiptWrong() {
    setShowReceipt(false);
    setPhase("dialogue");
    addRecap("Made an error on the receipt.");
    setTimeout(() => setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev), 200);
  }

  function handleCleanupFinish(score: number) {
    setCloseScore(score);
    setNightCloseScore(score);
    setShowCleanup(false);
    setPhase("end_of_night");
  }

  function handleNextNight() { advanceNight(); setPhase("intro"); }
  function handleReset() { resetGame(); setVisitedNPCs([]); setNightFlags([]); setPhase("intro"); }

  // Idle activity handlers
  const handleIdleSelect = useCallback((activity: IdleActivity) => {
    setIdleActivity(activity);
    setCatOnCounter(false);
  }, []);

  const handleIdleClose = useCallback(() => {
    setIdleActivity(null);
  }, []);

  // ─── Render ─────────────────────────────────────────────────────────────────
  if (phase === "intro") {
    return <IntroScreen nightNumber={gameState.currentNight} onStart={startNight} />;
  }
  if (phase === "memory_book") {
    return <MemoryBook gameState={gameState} onClose={() => setPhase("end_of_night")} />;
  }
  if (phase === "end_of_night") {
    return (
      <EndOfNight
        gameState={gameState} visitedNPCs={visitedNPCs} closeScore={nightCloseScore}
        onNextNight={handleNextNight} onReset={handleReset} onMemoryBook={() => setPhase("memory_book")}
      />
    );
  }

  const idle = gameState.idle;

  return (
    <div className="game-wrapper">
      <ClockDisplay time={displayTime()} night={gameState.currentNight} />
      <DinerScene activeNPC={activeNPC} gameMinutes={gameMinutes} plantLevel={idle.plantWaterLevel} catOnCounter={catOnCounter} arrivalSoon={arrivalSoon} />
      {fumbleNotice && <div className="fumble-notice">{fumbleNotice}</div>}

      {/* Dialogue */}
      {(phase === "dialogue" || phase === "playing") && activeNPC && !showResponse && activeNPC.state === "dialogue" && (
        <DialogueBox activeNPC={activeNPC} onChoice={handleDialogueChoice} />
      )}
      {showResponse && activeNPC && (
        <ResponseBox npcId={activeNPC.npc.id} npcName={activeNPC.npc.name} responseText={responseText} onContinue={handleResponseContinue} />
      )}

      {/* Minigames */}
      {phase === "cooking" && currentMinigame === "coffee" && activeNPC && (
        <CoffeePourGame impatient={activeNPC.npc.impatient} npcName={activeNPC.npc.name} onSuccess={handleMinigameSuccess} onFail={handleMinigameFail} />
      )}
      {phase === "cooking" && currentMinigame === "grill" && activeNPC && (
        <GrillWatchGame doneness={activeNPC.npc.doneness} npcName={activeNPC.npc.name} orderItem={activeNPC.npc.orderItem} onSuccess={handleMinigameSuccess} onFail={handleMinigameFail} />
      )}
      {phase === "receipt" && activeNPC && (
        <ReceiptGame npcName={activeNPC.npc.name} orderItem={activeNPC.npc.orderItem} onCorrect={handleReceiptCorrect} onWrong={handleReceiptWrong} />
      )}
      {phase === "cleanup" && <LastCallCleanup onFinish={handleCleanupFinish} />}

      {/* ── Idle activities ── */}
      {phase === "playing" && !activeNPC && (
        <>
          {/* Show idle menu when no activity selected */}
          {!idleActivity && (
            <IdleMenu
              onSelect={handleIdleSelect}
              catOnCounter={catOnCounter}
              onPetCat={() => { setCatPetted(true); setCatOnCounter(false); }}
              arrivalSoon={arrivalSoon}
            />
          )}

          {/* Radio */}
          {idleActivity === "radio" && (
            <RadioTuning
              loreHeard={idle.radioLoreHeard}
              onLoreUnlock={(id) => updateIdle({ radioLoreHeard: [...idle.radioLoreHeard, id] })}
              onClose={handleIdleClose}
            />
          )}

          {/* Crossword */}
          {idleActivity === "crossword" && (
            <CrosswordPuzzle
              night={gameState.currentNight}
              progress={idle.crosswordProgress}
              storyFlags={gameState.storyFlags}
              onAnswer={(key, val) => updateIdle({ crosswordProgress: { ...idle.crosswordProgress, [key]: val } })}
              onClose={handleIdleClose}
            />
          )}

          {/* Doodle */}
          {idleActivity === "doodle" && (
            <DoodlePad
              night={gameState.currentNight}
              savedDataUrl={idle.doodleData[gameState.currentNight]}
              onSave={(dataUrl) => updateIdle({ doodleData: { ...idle.doodleData, [gameState.currentNight]: dataUrl } })}
              onClose={handleIdleClose}
            />
          )}

          {/* Plant */}
          {idleActivity === "plant" && (
            <PlantWatering
              waterLevel={idle.plantWaterLevel}
              night={gameState.currentNight}
              isFlowered={idle.plantFlowered}
              onWater={() => updateIdle({ plantWaterLevel: Math.min(4, idle.plantWaterLevel + 2) })}
              onClose={handleIdleClose}
            />
          )}

          {/* Restock */}
          {idleActivity === "restock" && (
            <RestockingShelves
              coffee={idle.inventoryCoffee}
              pie={idle.inventoryPie}
              eggs={idle.inventoryEggs}
              napkins={idle.inventoryNapkins}
              onRestock={(item, amount) => {
                const patch: Record<string, number> = {};
                if (item === "coffee")  patch.inventoryCoffee  = Math.min(12, idle.inventoryCoffee + amount);
                if (item === "pie")     patch.inventoryPie     = Math.min(8,  idle.inventoryPie + amount);
                if (item === "eggs")    patch.inventoryEggs    = Math.min(14, idle.inventoryEggs + amount);
                if (item === "napkins") patch.inventoryNapkins = Math.min(16, idle.inventoryNapkins + amount);
                updateIdle(patch as any);
              }}
              onClose={handleIdleClose}
            />
          )}

          {/* Book */}
          {idleActivity === "book" && (
            <BookReading
              page={idle.bookPage}
              annotations={idle.bookAnnotations}
              onAnnotate={(page, note) => updateIdle({ bookAnnotations: { ...idle.bookAnnotations, [page]: note } })}
              onPageTurn={(page) => updateIdle({ bookPage: page })}
              onClose={handleIdleClose}
            />
          )}

          {/* Window */}
          {idleActivity === "window" && (
            <WindowWatching
              night={gameState.currentNight}
              storyFlags={gameState.storyFlags}
              onClose={handleIdleClose}
            />
          )}

          {/* Till */}
          {idleActivity === "till" && (
            <TillCounting
              tips={gameState.tips}
              onCorrectCount={() => addTip(0.5)}
              onClose={handleIdleClose}
            />
          )}
        </>
      )}

      {/* Atmosphere messages (behind idle menu) */}
      {phase === "playing" && !activeNPC && !idleActivity && npcQueue.length === 0 && (
        <div className="quiet-notice" style={{ bottom: 220 }}>
          <span>Just you and the rain until close.</span>
        </div>
      )}

      {/* Tips */}
      <div className="tips-display">Tips: ${gameState.tips.toFixed(2)}</div>
    </div>
  );
}
