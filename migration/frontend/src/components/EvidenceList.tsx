import { CheckCircle2 } from "lucide-react";
import type { EvidenceItem } from "../types";
import { ConfidenceBar } from "./ConfidenceBar";

interface EvidenceListProps {
  items: EvidenceItem[];
}

export function EvidenceList({ items }: EvidenceListProps) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={`${item.label}-${item.detail}`} className="flex gap-2 rounded-md border border-black/10 bg-white p-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{item.label}</p>
              {typeof item.score === "number" ? <ConfidenceBar value={item.score} compact /> : null}
            </div>
            <p className="mt-1 text-xs leading-5 text-steel">{item.detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
