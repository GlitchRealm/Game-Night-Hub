interface ResponseBoxProps {
  npcName: string;
  npcColor: string;
  npcHatColor: string;
  responseText: string;
  onContinue: () => void;
}

export function ResponseBox({ npcName, npcColor, npcHatColor, responseText, onContinue }: ResponseBoxProps) {
  return (
    <div className="dialogue-box">
      <div className="dialogue-portrait" style={{ background: npcColor }}>
        <div className="portrait-hat" style={{ background: npcHatColor }} />
        <div className="portrait-face" />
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
