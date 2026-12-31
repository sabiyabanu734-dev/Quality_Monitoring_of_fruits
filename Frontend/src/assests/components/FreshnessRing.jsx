import { getStatusTokens } from "../../utils/status";

// Signature visual: a ring whose fill is the model's confidence and whose
// center shows the days-until-spoilage estimate — both real fields the
// backend computes, rather than a generic decorative gauge.
export default function FreshnessRing({ status, confidence, estimatedDays, size = 108 }) {
  const tokens = getStatusTokens(status);
  const pct = Math.max(0, Math.min(100, Number(confidence ?? 0)));
  const stroke = size * 0.09;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);

  const daysLabel =
    estimatedDays === null || estimatedDays === undefined
      ? "--"
      : Number(estimatedDays) <= 0
      ? "0d"
      : `${estimatedDays}d`;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tokens.ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-lg font-semibold leading-none text-primary">{daysLabel}</span>
        <span className="mt-1 text-[10px] uppercase tracking-[0.14em] text-faint">left</span>
      </div>
    </div>
  );
}
