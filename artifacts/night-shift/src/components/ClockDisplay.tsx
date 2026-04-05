interface ClockDisplayProps {
  time: string;
  night: number;
}

export function ClockDisplay({ time, night }: ClockDisplayProps) {
  return (
    <div className="clock-display">
      <div className="clock-time">{time}</div>
      <div className="clock-night">Night {night}</div>
    </div>
  );
}
