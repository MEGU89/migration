import { ArrowDown } from "lucide-react";
import { ConfidenceBar } from "../components/ConfidenceBar";
import type { ColumnMapping as ColumnMappingType } from "../types";

interface ColumnMappingProps {
  mappings: ColumnMappingType[];
}

export function ColumnMapping({ mappings }: ColumnMappingProps) {
  return (
    <section className="rounded-lg border border-black/10 bg-white shadow-panel">
      <div className="border-b border-black/10 px-4 py-3">
        <h2 className="text-xl font-bold text-ink">Column Mapping</h2>
        <p className="mt-1 text-sm text-steel">Column recommendations combine semantics, fuzzy text, type compatibility, profile statistics, and key context.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-[#f8f8f8] text-xs uppercase tracking-wide text-steel">
            <tr>
              <th className="px-4 py-3">Source Column</th>
              <th className="px-4 py-3">Target Column</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Semantic</th>
              <th className="px-4 py-3">Text</th>
              <th className="px-4 py-3">Data</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {mappings.map((mapping) => (
              <tr key={`${mapping.source_table}-${mapping.source_column}-${mapping.target_column}`} className="hover:bg-[#f8f8f8]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{mapping.source_column}</p>
                  <p className="text-xs text-steel">{mapping.source_table}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-start gap-2">
                    <ArrowDown className="mt-1 h-4 w-4 text-green-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink">{mapping.target_column}</p>
                      <p className="text-xs text-steel">{mapping.target_table}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><ConfidenceBar value={mapping.final_confidence} /></td>
                <td className="px-4 py-3 text-steel">{mapping.reason}</td>
                <td className="px-4 py-3"><ConfidenceBar value={mapping.semantic_score} compact /></td>
                <td className="px-4 py-3"><ConfidenceBar value={mapping.text_score} compact /></td>
                <td className="px-4 py-3"><ConfidenceBar value={mapping.data_profile_score} compact /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
