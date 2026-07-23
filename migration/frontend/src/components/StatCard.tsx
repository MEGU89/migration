import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  detail?: string;
}

export function StatCard({ label, value, icon: Icon, detail }: StatCardProps) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
        </div>
        <div className="rounded-md bg-[#f8f8f8] p-2">
          <Icon className="h-5 w-5 text-green-700" aria-hidden="true" />
        </div>
      </div>
      {detail ? <p className="mt-3 text-xs leading-5 text-steel">{detail}</p> : null}
    </div>
  );
}
