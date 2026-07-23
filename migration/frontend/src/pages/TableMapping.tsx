import { ArrowRight } from "lucide-react";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { EvidenceList } from "../components/EvidenceList";
import type { TableMapping as TableMappingType } from "../types";

interface TableMappingProps {
  mappings: TableMappingType[];
}

export function TableMapping({ mappings }: TableMappingProps) {
  const selected = mappings[0];
  return (
    <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
      <section className="rounded-lg border border-black/10 bg-white shadow-panel">
        <div className="border-b border-black/10 px-4 py-3">
          <h2 className="text-xl font-bold text-ink">Table Mapping</h2>
          <p className="mt-1 text-sm text-steel">Best source-to-target table recommendations with individual evidence scores.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#f8f8f8] text-xs uppercase tracking-wide text-steel">
              <tr>
                <th className="px-4 py-3">Source Table</th>
                <th className="px-4 py-3">Target Table</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Structure</th>
                <th className="px-4 py-3">Relationship</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {mappings.map((mapping) => (
                <tr key={`${mapping.source_table}-${mapping.target_table}`} className="hover:bg-[#f8f8f8]">
                  <td className="px-4 py-3 font-semibold text-ink">{mapping.source_table}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      <ArrowRight className="h-4 w-4 text-green-700" aria-hidden="true" />
                      {mapping.target_table}
                    </div>
                  </td>
                  <td className="px-4 py-3"><ConfidenceBar value={mapping.final_confidence} /></td>
                  <td className="px-4 py-3">
                    <span className={mapping.status === "Suggested" ? "rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-800" : mapping.status === "Review" ? "rounded-full bg-[#f8f8f8] px-2 py-1 text-xs font-semibold text-ink" : "rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700"}>
                      {mapping.status}
                    </span>
                  </td>
                  <td className="px-4 py-3"><ConfidenceBar value={mapping.structure_score} compact /></td>
                  <td className="px-4 py-3"><ConfidenceBar value={mapping.relationship_score} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
        <h3 className="font-bold text-ink">Top Recommendation</h3>
        {selected ? (
          <>
            <div className="my-4 rounded-lg border border-black/10 bg-white p-4">
              <p className="text-sm text-steel">Mapping</p>
              <p className="mt-1 text-lg font-bold text-ink">{selected.source_table} to {selected.target_table}</p>
              <div className="mt-3"><ConfidenceBar value={selected.final_confidence} /></div>
            </div>
            <EvidenceList items={selected.evidence} />
          </>
        ) : null}
      </aside>
    </div>
  );
}
