import { useState, useEffect } from "react";
import { NPC, ActiveNPC, GamePhase } from "../types";
import { useGameState } from "../hooks/useGameState";
import { useGameClock } from "../hooks/useGameClock";
import { DinerScene } from "../components/DimerScene";
import { ClockDisplay } from "../components/ClockDisplay";
import { DialogueBox } from "../components/DialogueBox";
import { ResponseBox } from "../components/ResponseBox";
import { CookingMinigame } from "../components/CookingMinigame";
import { EndOfNight } from "../components/EndOfNight";
import { IntroScreen } from "../components/IntroScreen";

export function Game() {
  const { gameState, setFlag, addTip, addRecap, advanceNight, resetGame } = useGameState();
  const [phase, setPhase] = useState<GamePhase>("intro");
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [activeNPC, setActiveNPC] = useState<ActiveNPC | null>(null);
  const [npcQueue, setNpcQueue] = useState<NPC[]>([]);
  const [visitedNPCs, setVisitedNPCs] = useState<string[]>([]);
  const [responseText, setResponseText] = useState<string>("");
  const [showResponse, setShowResponse] = useState(false);
  const clockRunning = phase === "playing" || phase === "dialogue" || phase === "cooking";
  const { gameMinutes, displayTime, resetClock } = useGameClock(clockRunning);
  // Load NPCs
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + "npcs.json")
      .then((r) => r.json())
      .then((data: NPC[]) => setNpcs(data))
      .catch(() => {});
  }, []);

  // End of night trigger
  useEffect(() => {
    if (phase === "playing" && gameMinutes >= 360) {
      setPhase("end_of_night");
    }
  }, [gameMinutes, phase]);

  // NPC arrival scheduling
  useEffect(() => {
    if (phase !== "playing" || activeNPC || npcQueue.length === 0) return;

    const next = npcQueue[0];
    if (gameMinutes >= next.arrivalTime) {
      setNpcQueue((q) => q.slice(1));
      setVisitedNPCs((v) => [...v, next.name]);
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
    const selectedNPCs = selectNPCsForNight(npcs, gameState.currentNight);
    setNpcQueue(selectedNPCs);
    setVisitedNPCs([]);
    setActiveNPC(null);
    setPhase("playing");
  }

  function selectNPCsForNight(allNpcs: NPC[], night: number): NPC[] {
    // Rotate which NPCs visit based on night number
    const count = Math.min(1 + Math.floor(night / 2), 3);
    const shuffled = [...allNpcs].sort(
      (a, b) => (a.arrivalTime + night * 17) % 400 - (b.arrivalTime + night * 17) % 400
    );
    return shuffled.slice(0, count);
  }

  function handleDialogueChoice(choiceIndex: number) {
    if (!activeNPC) return;
    const node = activeNPC.npc.dialogueArc[activeNPC.dialogueStep];
    const choice = node.choices[choiceIndex];
    setFlag(choice.flag);
    setResponseText(choice.response);
    setShowResponse(true);

    // Add recap note for mid/goodbye steps
    if (node.mid || node.goodbye) {
      addRecap(`${activeNPC.npc.name}: "${choice.response.slice(0, 50)}..."`);
    }
  }

  function handleResponseContinue() {
    setShowResponse(false);
    if (!activeNPC) return;
    const nextStep = activeNPC.dialogueStep + 1;

    // After greeting: trigger cooking
    if (activeNPC.dialogueStep === 0) {
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "cooking" } : prev);
      setPhase("cooking");
    } else if (nextStep >= activeNPC.npc.dialogueArc.length) {
      // NPC leaves
      setActiveNPC((prev) => prev ? { ...prev, state: "gone" } : prev);
      addTip(Math.random() * 3 + 1);
      setTimeout(() => {
        setActiveNPC(null);
        setPhase("playing");
      }, 1500);
    } else {
      setActiveNPC((prev) => prev ? { ...prev, dialogueStep: nextStep, state: "dialogue" } : prev);
    }
  }

  function handleCookingSuccess() {
    addTip(2);
    setPhase("dialogue");
    setActiveNPC((prev) => prev ? { ...prev, state: "eating", dialogueStep: prev.dialogueStep } : prev);
    // Continue to mid-dialogue
    const midStep = 1;
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue", dialogueStep: midStep } : prev);
    }, 300);
  }

  function handleCookingFail() {
    setPhase("dialogue");
    const midStep = 1;
    setTimeout(() => {
      setActiveNPC((prev) => prev ? { ...prev, state: "dialogue", dialogueStep: midStep } : prev);
    }, 300);
  }

  function handleNextNight() {
    advanceNight();
    setPhase("intro");
  }

  function handleReset() {
    resetGame();
    setVisitedNPCs([]);
    setPhase("intro");
  }

  // Render
  if (phase === "intro") {
    return <IntroScreen nightNumber={gameState.currentNight} onStart={startNight} />;
  }

  if (phase === "end_of_night") {
    return (
      <EndOfNight
        gameState={gameState}
        visitedNPCs={visitedNPCs}
        onNextNight={handleNextNight}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="game-wrapper">
      <ClockDisplay time={displayTime()} night={gameState.currentNight} />
      <DinerScene activeNPC={activeNPC} gameMinutes={gameMinutes} />

      {/* Dialogue / Response */}
      {(phase === "dialogue" || phase === "playing") && activeNPC && !showResponse && activeNPC.state === "dialogue" && (
        <DialogueBox activeNPC={activeNPC} onChoice={handleDialogueChoice} />
      )}
      {showResponse && activeNPC && (
        <ResponseBox
          npcName={activeNPC.npc.name}
          npcColor={activeNPC.npc.color}
          npcHatColor={activeNPC.npc.hatColor}
          responseText={responseText}
          onContinue={handleResponseContinue}
        />
      )}

      {/* Cooking minigame */}
      {phase === "cooking" && activeNPC && (
        <CookingMinigame
          orderItem={activeNPC.npc.orderItem}
          npcName={activeNPC.npc.name}
          onSuccess={handleCookingSuccess}
          onFail={handleCookingFail}
        />
      )}

      {/* Quiet night message */}
      {phase === "playing" && !activeNPC && npcQueue.length === 0 && (
        <div className="quiet-notice">
          <span>The diner is quiet. Just you and the rain.</span>
        </div>
      )}
      {phase === "playing" && !activeNPC && npcQueue.length > 0 && (
        <div className="quiet-notice">
          <span>Waiting for someone to walk in...</span>
        </div>
      )}

      {/* Tips display */}
      <div className="tips-display">
        Tips: ${gameState.tips.toFixed(2)}
      </div>
    </div>
  );
}
