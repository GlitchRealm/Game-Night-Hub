import { NPCPortrait } from "./NPCPortrait";

interface ResponseBoxProps {
  npcId: string;
  npcName: string;
  responseText: string;
  onContinue: () => void;
}

export function ResponseBox({ npcId, npcName, responseText, onContinue }: ResponseBoxProps) {
  return (
    <div className="dialogue-box">
      <div className="dialogue-portrait">
        <NPCPortrait npcId={npcId} size={72} />
      </div>
      <div className="dialogue-content">
        <div className="dialogue-name">{npcName}</div>
        <div className="dialogue-text">{responseText}</div>
        <div className="dialogue-choices">
          <button className="choice-btn" onClick={onContinue}>
            ▶ [Continue]
          </button>
        </div>
      </div>
    </div>
  );
}
