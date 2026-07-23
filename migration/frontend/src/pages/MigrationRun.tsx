import clsx from "clsx";
import { CheckCircle2, Loader2, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { executeMigration } from "../services/api";
import type { DatabaseConnection, MigrationAnalysis, MigrationExecutionResult, MigrationRunMode } from "../types";

interface MigrationRunProps {
  analysis: MigrationAnalysis;
  source?: DatabaseConnection;
  target?: DatabaseConnection;
}

export function MigrationRun({ analysis, source, target }: MigrationRunProps) {
  const [selectedTables, setSelectedTables] = useState<string[]>(() => analysis.table_mappings.map((mapping) => mapping.source_table));
  const [busyMode, setBusyMode] = useState<MigrationRunMode | null>(null);
  const [result, setResult] = useState<MigrationExecutionResult | null>(null);

  const selectedCount = selectedTables.length;
  const totalRows = useMemo(
    () => analysis.schema_pair.source.tables.filter((table) => selectedTables.includes(table.name)).reduce((sum, table) => sum + table.row_count, 0),
    [analysis.schema_pair.source.tables, selectedTables],
  );

  function toggleTable(tableName: string) {
    setSelectedTables((current) => (current.includes(tableName) ? current.filter((name) => name !== tableName) : [...current, tableName]));
  }

  async function run(mode: MigrationRunMode) {
    if (!source || !target) {
      setResult({
        mode,
        status: "failed",
        message: "Connect both databases before executing migration actions.",
        selected_tables: selectedTables,
        steps: [],
        audit_notes: [],
      });
      return;
    }
    setBusyMode(mode);
    try {
      setResult(await executeMigration(source, target, selectedTables, mode));
    } finally {
      setBusyMode(null);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="rounded-lg border border-black/10 bg-white shadow-panel">
        <div className="border-b border-black/10 px-4 py-3">
          <h2 className="text-xl font-bold text-ink">Migration Run</h2>
          <p className="mt-1 text-sm text-steel">Select known source tables and operate validation, dry run, and execution from the UI.</p>
        </div>

        <div className="grid gap-4 p-4 md:grid-cols-3">
          <ActionButton label="Validate plan" mode="validate" busyMode={busyMode} icon={ShieldCheck} onClick={() => run("validate")} />
          <ActionButton label="Dry run" mode="dry_run" busyMode={busyMode} icon={RotateCcw} onClick={() => run("dry_run")} />
          <ActionButton label="Start migration" mode="execute" busyMode={busyMode} icon={Play} onClick={() => run("execute")} primary />
        </div>

        <div className="border-t border-black/10 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-ink">Known Table Selection</h3>
            <p className="text-sm text-steel">
              {selectedCount} tables selected, {totalRows.toLocaleString()} estimated rows
            </p>
          </div>
          <div className="divide-y divide-black/5 rounded-lg border border-black/10">
            {analysis.table_mappings.map((mapping) => (
              <label key={`${mapping.source_table}-${mapping.target_table}`} className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 hover:bg-[#f8f8f8]">
                <div className="flex min-w-0 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedTables.includes(mapping.source_table)}
                    onChange={() => toggleTable(mapping.source_table)}
                    className="h-4 w-4 rounded border-slate-300 text-green-700 focus:ring-green-700"
                  />
                  <div>
                    <p className="font-semibold text-ink">
                      {mapping.source_table} to {mapping.target_table}
                    </p>
                    <p className="text-xs text-steel">
                      Confidence {Math.round(mapping.final_confidence * 100)}%, status {mapping.status}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#f8f8f8] px-2 py-1 text-xs font-semibold text-steel">MSSQL</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <aside className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
        <h3 className="font-bold text-ink">Execution Status</h3>
        <p className="mt-2 text-sm leading-6 text-steel">
          {source && target ? "Live MSSQL source and target settings are loaded from the Connection screen." : "Connect both databases before running migration actions."}
        </p>

        {result ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-black/10 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-steel">{result.mode.replace("_", " ")}</p>
              <p className="mt-1 font-bold text-ink">{result.message}</p>
            </div>
            <div className="space-y-2">
              {result.steps.map((step) => (
                <div key={step.name} className="rounded-md border border-black/10 bg-white p-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{step.name}</p>
                      <p className="mt-1 text-xs leading-5 text-steel">{step.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-black/10 bg-white p-4 text-sm text-steel">Run validation or dry run to generate the UI migration audit trail.</div>
        )}
      </aside>
    </div>
  );
}

interface ActionButtonProps {
  label: string;
  mode: MigrationRunMode;
  busyMode: MigrationRunMode | null;
  icon: typeof ShieldCheck;
  primary?: boolean;
  onClick: () => void;
}

function ActionButton({ label, mode, busyMode, icon: Icon, primary = false, onClick }: ActionButtonProps) {
  const busy = busyMode === mode;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busyMode !== null}
      className={clsx(
        "inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-70",
        primary ? "bg-green-700 text-white hover:bg-green-800" : "border border-black/15 bg-white text-ink hover:border-green-700 hover:text-green-800",
      )}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
      {label}
    </button>
  );
}
