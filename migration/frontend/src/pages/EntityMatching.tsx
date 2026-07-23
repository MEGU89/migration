import { Fingerprint } from "lucide-react";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { EvidenceList } from "../components/EvidenceList";
import type { EntityMatch } from "../types";

interface EntityMatchingProps {
  matches: EntityMatch[];
}

export function EntityMatching({ matches }: EntityMatchingProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_0.8fr]">
      <section className="rounded-lg border border-black/10 bg-white shadow-panel">
        <div className="border-b border-black/10 px-4 py-3">
          <h2 className="text-xl font-bold text-ink">Existing Entity Matching</h2>
          <p className="mt-1 text-sm text-steel">Detects source records that may already exist in the target before migration execution.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#f8f8f8] text-xs uppercase tracking-wide text-steel">
              <tr>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Source ID</th>
                <th className="px-4 py-3">Target ID</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {matches.map((match) => (
                <tr key={`${match.entity_type}-${match.source_id}-${match.target_id}`} className="hover:bg-[#f8f8f8]">
                  <td className="px-4 py-3 font-semibold text-ink">{match.entity_type}</td>
                  <td className="px-4 py-3 text-ink">{match.source_id}</td>
                  <td className="px-4 py-3 text-ink">{match.target_id}</td>
                  <td className="px-4 py-3"><ConfidenceBar value={match.match_confidence} /></td>
                  <td className="px-4 py-3 text-steel">{match.evidence.map((item) => item.label).join(" + ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
        <div className="mb-4 flex items-center gap-2">
          <Fingerprint className="h-5 w-5 text-green-700" aria-hidden="true" />
          <h3 className="font-bold text-ink">Match Evidence</h3>
        </div>
        {matches[0] ? <EvidenceList items={matches[0].evidence} /> : null}
      </aside>
    </div>
  );
}
