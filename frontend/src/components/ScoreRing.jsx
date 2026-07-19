function ScoreRing({ score, size = 52 }) {
  if (score === null || score === undefined) {
    return (
      <div
        className="score-ring score-ring-empty"
        style={{ width: size, height: size }}
        title="Not analyzed yet"
      >
        —
      </div>
    );
  }

  const strokeWidth = 4;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  let color = "var(--color-danger)";
  if (clamped >= 80) color = "var(--color-success)";
  else if (clamped >= 50) color = "var(--color-warning)";

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="score-ring-value">{clamped}</span>
    </div>
  );
}

export default ScoreRing;
