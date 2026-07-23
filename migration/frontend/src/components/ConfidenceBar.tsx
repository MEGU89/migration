import clsx from "clsx";

interface ConfidenceBarProps {
  value: number;
  compact?: boolean;
}

export function ConfidenceBar({ value, compact = false }: ConfidenceBarProps) {
  const percent = Math.round(value * 100);
  const tone = percent >= 80 ? "bg-green-600" : "bg-red-600";

  return (
    <div className={clsx("flex items-center gap-3", compact && "gap-2")}>
      <div className="h-2 w-24 overflow-hidden rounded-full bg-black/10">
        <div className={clsx("h-full rounded-full", tone)} style={{ width: `${Math.max(4, percent)}%` }} />
      </div>
      <span className={clsx("font-semibold tabular-nums text-ink", compact ? "text-xs" : "text-sm")}>{percent}%</span>
    </div>
  );
}
