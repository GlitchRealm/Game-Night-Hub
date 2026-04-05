interface IntroScreenProps {
  nightNumber: number;
  onStart: () => void;
}

export function IntroScreen({ nightNumber, onStart }: IntroScreenProps) {
  return (
    <div className="intro-screen">
      <div className="intro-box">
        <div className="intro-diner-sign">
          <span>LUCKY'S DINER</span>
        </div>
        <div className="intro-title">NIGHT SHIFT</div>
        <div className="intro-night">Night {nightNumber}</div>
        <div className="intro-flavor">
          Midnight to 6am. Just you, the grill,<br />
          and whoever wanders in.
        </div>
        <button className="intro-btn" onClick={onStart}>
          Clock In →
        </button>
        <div className="intro-hint">
          Use SPACE or click to interact during cooking
        </div>
      </div>
    </div>
  );
}
