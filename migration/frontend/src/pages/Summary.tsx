import { ClipboardCheck, Database, GitCompareArrows, ListChecks, SearchCheck, Table2 } from "lucide-react";
import { StatCard } from "../components/StatCard";
import type { AnalysisSummary, TableMapping } from "../types";
import { ConfidenceBar } from "../components/ConfidenceBar";

interface SummaryProps {
  summary: AnalysisSummary;
  tableMappings: TableMapping[];
}

export function Summary({ summary, tableMappings }: SummaryProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-ink">Migration Analysis Summary</h2>
        <p className="mt-1 text-sm text-steel">Human review dashboard for high-confidence recommendations and review-required mappings.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Source tables" value={summary.total_source_tables} icon={Database} detail="Tables discovered in the source schema." />
        <StatCard label="Target tables" value={summary.total_target_tables} icon={Table2} detail="Tables discovered in the target schema." />
        <StatCard label="Table mappings" value={summary.suggested_table_mappings} icon={GitCompareArrows} detail="Suggested source-to-target table matches." />
        <StatCard label="Column mappings" value={summary.suggested_column_mappings} icon={ListChecks} detail="Suggested column-level transformations." />
        <StatCard label="Entity matches" value={summary.existing_entity_matches} icon={SearchCheck} detail="Existing target records detected." />
        <StatCard label="Review required" value={summary.review_required_mappings} icon={ClipboardCheck} detail={`${summary.high_confidence_mappings} high-confidence mappings are ready for review.`} />
      </div>

      <section className="rounded-lg border border-black/10 bg-white shadow-panel">
        <div className="border-b border-black/10 px-4 py-3">
          <h3 className="font-bold text-ink">Recommended Mapping Flow</h3>
        </div>
        <div className="divide-y divide-black/5">
          {tableMappings.map((mapping) => (
            <div key={`${mapping.source_table}-${mapping.target_table}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-semibold text-ink">{mapping.source_table} to {mapping.target_table}</p>
                <p className="text-sm text-steel">{mapping.evidence.map((item) => item.label).join(" + ")}</p>
              </div>
              <ConfidenceBar value={mapping.final_confidence} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
