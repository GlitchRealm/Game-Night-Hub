import { ActiveNPC, DialogueNode } from "../types";

interface DialogueBoxProps {
  activeNPC: ActiveNPC;
  onChoice: (choiceIndex: number) => void;
}

export function DialogueBox({ activeNPC, onChoice }: DialogueBoxProps) {
  const { npc, dialogueStep } = activeNPC;
  const node: DialogueNode = npc.dialogueArc[dialogueStep];

  if (!node) return null;

  const line = node.greeting ?? node.mid ?? node.goodbye ?? "";

  return (
    <div className="dialogue-box">
      <div className="dialogue-portrait" style={{ background: npc.color }}>
        <div className="portrait-hat" style={{ background: npc.hatColor }} />
        <div className="portrait-face" />
      </div>
      <div className="dialogue-content">
        <div className="dialogue-name">{npc.name}</div>
        <div className="dialogue-text">{line}</div>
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
      </div>
    </div>
  );
}
