// The "Readiness Gauge" - MockMate AI's signature visual element.
// A single animated arc gauge used consistently across the landing hero,
// dashboard stat row, and interview result page.
export default function ScoreRing({
  value = 0,
  size = 120,
  strokeWidth = 10,
  color = '#E8A33D',
  trackColor = 'rgba(255,255,255,0.12)',
  label,
  sublabel,
  labelClassName = '',
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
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
          className="animate-gauge-fill"
          style={{
            '--gauge-empty': circumference,
            '--gauge-offset': offset,
            strokeDashoffset: offset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono font-semibold leading-none ${labelClassName}`}>
          {label ?? Math.round(clamped)}
        </span>
        {sublabel && <span className="mt-1 text-[10px] uppercase tracking-wide text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}
