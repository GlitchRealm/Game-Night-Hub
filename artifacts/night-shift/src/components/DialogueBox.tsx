import { useState, useEffect } from "react";
import { ActiveNPC, DialogueNode } from "../types";
import { NPCPortrait } from "./NPCPortrait";

interface DialogueBoxProps {
  activeNPC: ActiveNPC;
  onChoice: (choiceIndex: number) => void;
}

export function DialogueBox({ activeNPC, onChoice }: DialogueBoxProps) {
  const { npc, dialogueStep } = activeNPC;
  const node: DialogueNode = npc.dialogueArc[dialogueStep];
  const [showMonologue, setShowMonologue] = useState(false);
  const [monologueDone, setMonologueDone] = useState(false);

  useEffect(() => {
    setShowMonologue(false);
    setMonologueDone(false);
    if (node?.monologue) {
      const t1 = setTimeout(() => setShowMonologue(true), 200);
      const t2 = setTimeout(() => {
        setShowMonologue(false);
        setMonologueDone(true);
      }, 2400);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    } else {
      setMonologueDone(true);
    }
  }, [dialogueStep, node?.monologue]);

  if (!node) return null;

  const line = node.line ?? node.greeting ?? node.mid ?? node.goodbye ?? "";

  return (
    <div className="dialogue-box">
      {/* Internal monologue */}
      {showMonologue && node.monologue && (
        <div className="monologue-bubble">
          <em>{node.monologue}</em>
        </div>
      )}

      <div className="dialogue-portrait">
        <NPCPortrait npcId={npc.id} size={72} />
      </div>
      <div className="dialogue-content">
        <div className="dialogue-name">{npc.name}</div>
        <div className="dialogue-text">{line}</div>
        {monologueDone && (
          <div className="dialogue-choices">
            {node.choices.map((choice, i) => (
              <button
                key={i}
                className="choice-btn"
                onClick={() => onChoice(i)}
              >
                ▶ {choice.text}
              </button>
            ))}
          </div>
        )}
        {!monologueDone && (
          <div className="thinking-dots">
            <span>.</span><span>.</span><span>.</span>
          </div>
        )}
      </div>
    </div>
  );
}
