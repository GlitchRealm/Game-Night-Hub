import { useState, useEffect } from "react";
import { NPC, ActiveNPC, GamePhase } from "../types";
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

type MinigameType = "coffee" | "grill" | null;

export function Game() {
  const {
    gameState, setFlag, addTip, addRecap, addMemoryEntry,
    addAttention, setCloseScore, advanceNight, resetGame,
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

  const clockRunning = phase === "playing" || phase === "dialogue" || phase === "cooking";
  const { gameMinutes, displayTime, resetClock } = useGameClock(clockRunning);

  // Load NPCs
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + "npcs.json")
      .then((r) => r.json())
      .then((data: NPC[]) => setNpcs(data))
      .catch(() => {});
  }, []);

  // End of night — trigger cleanup
  useEffect(() => {
    if (phase === "playing" && gameMinutes >= 360 && npcQueue.length === 0 && !activeNPC) {
      setShowCleanup(true);
      setPhase("cleanup");
    }
  }, [gameMinutes, phase, npcQueue, activeNPC]);

  // NPC arrival scheduling
  useEffect(() => {
    if (phase !== "playing" || activeNPC || npcQueue.length === 0) return;
    const next = npcQueue[0];
    if (gameMinutes >= next.arrivalTime) {
      setNpcQueue((q) => q.slice(1));
      const name = next.name;
      setVisitedNPCs((v) => v.includes(name) ? v : [...v, name]);
      setActiveNPC({
        npc: next,
        state: "dialogue",
        dialogueStep: 0,
        responded: false,
      });
      setPhase("dialogue");
    }
  }, [gameMinutes, phase, activeNPC, npcQueue]);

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
    setPhase("playing");
  }

  function selectNPCsForNight(allNpcs: NPC[], night: number): NPC[] {
    const count = Math.min(1 + Math.floor(night / 2), 3);
    const sorted = [...allNpcs].sort((a, b) => a.arrivalTime - b.arrivalTime);
    // Rotate starting NPC each night
    const offset = (night - 1) % sorted.length;
    const rotated = [...sorted.slice(offset), ...sorted.slice(0, offset)];
    return rotated.slice(0, count);
  }

  function handleDialogueChoice(choiceIndex: number) {
    if (!activeNPC) return;
    const node = activeNPC.npc.dialogueArc[activeNPC.dialogueStep];
    const choice = node.choices[choiceIndex];
    setFlag(choice.flag);
    setNightFlags((f) => [...f, choice.flag]);

    // Track attention — empathy/curiosity choices score higher
    const empathyWords = ["asked", "heard", "wondered", "noticed", "deduced", "listened"];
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

    // After seated (step 1) — trigger cooking minigame
    if (currentNode?.orderTrigger) {
      const mgType = getMinigameType(activeNPC.npc.orderItem);
      setCurrentMinigame(mgType);
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "cooking" } : prev);
      setPhase("cooking");
      return;
    }

    // After order_reminder (step 4) — show receipt
    if (currentNode?.id === "order_reminder") {
      setShowReceipt(true);
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep } : prev);
      setPhase("receipt");
      return;
    }

    // Last step — NPC leaves
    if (nextStep >= arc.length) {
      const npcName = activeNPC.npc.name;
      const npcId = activeNPC.npc.id;
      addMemoryEntry({
        night: gameState.currentNight,
        npcName,
        impression: "",
        flagsTriggered: nightFlags.filter((f) => f.startsWith(npcId)),
      });
      setActiveNPC((prev) => prev ? { ...prev, state: "gone" } : prev);
      addTip(Math.random() * 2 + 1.5);
      setTimeout(() => {
        setActiveNPC(null);
        setPhase("playing");
      }, 1200);
      return;
    }

    // Advance to next dialogue step
    setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "dialogue" } : prev);
  }

  function getMinigameType(orderItem: string): MinigameType {
    if (orderItem === "coffee") return "coffee";
    return "grill";
  }

  function handleMinigameSuccess() {
    addTip(2.5);
    setCurrentMinigame(null);
    setPhase("dialogue");
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev);
    }, 200);
  }

  function handleMinigameFail() {
    setCurrentMinigame(null);
    setPhase("dialogue");
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev);
    }, 200);
  }

  function handleReceiptCorrect() {
    addTip(1.5);
    setShowReceipt(false);
    setPhase("dialogue");
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev);
    }, 200);
  }

  function handleReceiptWrong() {
    setShowReceipt(false);
    setPhase("dialogue");
    addRecap("Made an error on the receipt.");
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue" } : prev);
    }, 200);
  }

  function handleCleanupFinish(score: number) {
    setCloseScore(score);
    setNightCloseScore(score);
    setShowCleanup(false);
    setPhase("end_of_night");
  }

  function handleNextNight() {
    advanceNight();
    setPhase("intro");
  }

  function handleReset() {
    resetGame();
    setVisitedNPCs([]);
    setNightFlags([]);
    setPhase("intro");
  }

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
        gameState={gameState}
        visitedNPCs={visitedNPCs}
        closeScore={nightCloseScore}
        onNextNight={handleNextNight}
        onReset={handleReset}
        onMemoryBook={() => setPhase("memory_book")}
      />
    );
  }

  return (
    <div className="game-wrapper">
      <ClockDisplay time={displayTime()} night={gameState.currentNight} />
      <DinerScene activeNPC={activeNPC} gameMinutes={gameMinutes} />

      {/* Dialogue */}
      {(phase === "dialogue" || phase === "playing") && activeNPC && !showResponse && activeNPC.state === "dialogue" && (
        <DialogueBox activeNPC={activeNPC} onChoice={handleDialogueChoice} />
      )}

      {/* NPC Response */}
      {showResponse && activeNPC && (
        <ResponseBox
          npcId={activeNPC.npc.id}
          npcName={activeNPC.npc.name}
          responseText={responseText}
          onContinue={handleResponseContinue}
        />
      )}

      {/* Coffee pour minigame */}
      {phase === "cooking" && currentMinigame === "coffee" && activeNPC && (
        <CoffeePourGame
          impatient={activeNPC.npc.impatient}
          npcName={activeNPC.npc.name}
          onSuccess={handleMinigameSuccess}
          onFail={handleMinigameFail}
        />
      )}

      {/* Grill watch minigame */}
      {phase === "cooking" && currentMinigame === "grill" && activeNPC && (
        <GrillWatchGame
          doneness={activeNPC.npc.doneness}
          npcName={activeNPC.npc.name}
          orderItem={activeNPC.npc.orderItem}
          onSuccess={handleMinigameSuccess}
          onFail={handleMinigameFail}
        />
      )}

      {/* Receipt check */}
      {phase === "receipt" && activeNPC && (
        <ReceiptGame
          npcName={activeNPC.npc.name}
          orderItem={activeNPC.npc.orderItem}
          onCorrect={handleReceiptCorrect}
          onWrong={handleReceiptWrong}
        />
      )}

      {/* Last call cleanup */}
      {phase === "cleanup" && (
        <LastCallCleanup onFinish={handleCleanupFinish} />
      )}

      {/* Atmosphere messages */}
      {phase === "playing" && !activeNPC && npcQueue.length === 0 && (
        <div className="quiet-notice">
          <span>The diner is quiet. Just you and the rain.</span>
        </div>
      )}
      {phase === "playing" && !activeNPC && npcQueue.length > 0 && (
        <div className="quiet-notice">
          <span>Someone will walk in soon...</span>
        </div>
      )}

      {/* Tips */}
      <div className="tips-display">Tips: ${gameState.tips.toFixed(2)}</div>
    </div>
  );
}
