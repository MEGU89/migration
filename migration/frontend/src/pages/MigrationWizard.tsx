import clsx from "clsx";
import {
  CheckCircle2,
  ClipboardCheck,
  Columns3,
  DatabaseZap,
  FileText,
  GitBranch,
  LayoutGrid,
  ListChecks,
  PlaySquare,
  SearchCheck,
  ShieldCheck,
  Table2,
  UserCheck,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { EvidenceList } from "../components/EvidenceList";
import { StatCard } from "../components/StatCard";
import { ColumnMapping } from "./ColumnMapping";
import { DatabaseConnectionPage } from "./DatabaseConnection";
import { EntityMatching } from "./EntityMatching";
import { MigrationRun } from "./MigrationRun";
import { RelationshipVisualization } from "./RelationshipVisualization";
import { SchemaExplorer } from "./SchemaExplorer";
import { Summary } from "./Summary";
import { TableMapping } from "./TableMapping";
import type { DatabaseConnection, MigrationAnalysis, ConnectionTestResponse, SchemaPair } from "../types";

type WizardStep =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12;

interface MigrationWizardProps {
  onStepChange: (step: number) => void;
  schemaPair: SchemaPair | null;
  analysis: MigrationAnalysis | null;
  sourceConnection?: DatabaseConnection;
  targetConnection?: DatabaseConnection;
  busy: boolean;
  onTest: (side: "source" | "target", connection: DatabaseConnection) => Promise<ConnectionTestResponse>;
  onDiscoverSchema: (source: DatabaseConnection, target: DatabaseConnection) => Promise<void>;
  onRunAnalysis: (source: DatabaseConnection, target: DatabaseConnection) => Promise<void>;
  onConnectionsVerified: (source: DatabaseConnection, target: DatabaseConnection) => void;
}

const steps: Array<{ title: string; icon: typeof Workflow }> = [
  { title: "Connect Databases", icon: DatabaseZap },
  { title: "Discover Schema", icon: Table2 },
  { title: "Profile Data", icon: ListChecks },
  { title: "AI Analysis", icon: Workflow },
  { title: "Review Table Mappings", icon: Table2 },
  { title: "Review Column Mappings", icon: Columns3 },
  { title: "Review Existing Entity Matches", icon: SearchCheck },
  { title: "Review Relationships", icon: GitBranch },
  { title: "Generate Migration Plan", icon: ClipboardCheck },
  { title: "User Approval", icon: UserCheck },
  { title: "Execute Migration", icon: PlaySquare },
  { title: "Validate Migration", icon: CheckCircle2 },
  { title: "Migration Report", icon: FileText },
];

export function MigrationWizard({
  onStepChange,
  schemaPair,
  analysis,
  sourceConnection,
  targetConnection,
  busy,
  onTest,
  onDiscoverSchema,
  onRunAnalysis,
  onConnectionsVerified,
}: MigrationWizardProps) {
  const [step, setStep] = useState<WizardStep>(0);
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    onStepChange(step);
  }, [onStepChange, step]);

  function goNext() {
    setStep((current) => (Math.min(current + 1, steps.length - 1) as WizardStep));
  }

  function goBack() {
    setStep((current) => (Math.max(current - 1, 0) as WizardStep));
  }

  function handleConnectionsVerified(source: DatabaseConnection, target: DatabaseConnection) {
    onConnectionsVerified(source, target);
    setStep(1);
  }

  async function handleDiscoverSchema() {
    if (!sourceConnection || !targetConnection) {
      return;
    }
    await onDiscoverSchema(sourceConnection, targetConnection);
    setStep(2);
  }

  async function handleRunAnalysis() {
    if (!sourceConnection || !targetConnection) {
      return;
    }
    await onRunAnalysis(sourceConnection, targetConnection);
    setStep(4);
  }

  const canContinue =
    (step === 1 ? Boolean(schemaPair) : true) &&
    (step === 2 ? Boolean(schemaPair) : true) &&
    (step === 3 ? Boolean(analysis) : true) &&
    (step !== 9 || approved) &&
    (step !== 0 || Boolean(sourceConnection && targetConnection));

  const currentStep = steps[step];

  return (
    <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
      <aside className="rounded-lg border border-black/10 bg-white p-4 shadow-panel">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-md bg-black p-2 text-white">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink">Wizard Steps</p>
            <p className="text-xs text-steel">Move one page at a time</p>
          </div>
        </div>
        <div className="space-y-2">
          {steps.map((item, index) => {
            const active = index === step;
            const unlocked = index <= step;
            return (
              <button
                key={item.title}
                type="button"
                disabled={!unlocked}
                onClick={() => setStep(index as WizardStep)}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left text-sm transition",
                  active ? "border-green-700 bg-green-50 text-ink" : unlocked ? "border-black/10 bg-white text-steel hover:border-green-700 hover:text-ink" : "cursor-not-allowed border-black/5 bg-[#f7f7f7] text-slate-400",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">{item.title}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="rounded-lg border border-black/10 bg-white p-4 shadow-panel">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">{currentStep.title}</h2>
            <p className="mt-1 text-sm text-steel">A dedicated page for this stage of the migration flow.</p>
          </div>
          <div className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
            Step {step + 1} of {steps.length}
          </div>
        </div>

        <div className="space-y-4">
          {step === 0 ? (
            <DatabaseConnectionPage onTest={onTest} onConnectionsVerified={handleConnectionsVerified} />
          ) : null}

          {step === 1 ? <SchemaStep schemaPair={schemaPair} onRunDiscovery={handleDiscoverSchema} busy={busy} /> : null}

          {step === 2 && schemaPair ? <ProfileDataStep schemaPair={schemaPair} /> : null}
          {step === 3 ? <AIAnalysisStep analysis={analysis} onRunAnalysis={handleRunAnalysis} busy={busy} /> : null}
          {step === 4 && analysis ? <TableMapping mappings={analysis.table_mappings} /> : null}
          {step === 5 && analysis ? <ColumnMapping mappings={analysis.column_mappings} /> : null}
          {step === 6 && analysis ? <EntityMatching matches={analysis.entity_matches} /> : null}
          {step === 7 && analysis ? <RelationshipVisualization graph={analysis.relationship_graph} /> : null}
          {step === 8 && analysis ? <MigrationRun analysis={analysis} source={sourceConnection} target={targetConnection} /> : null}
          {step === 9 && analysis ? <ApprovalStep approved={approved} setApproved={setApproved} /> : null}
          {step === 10 && analysis ? <MigrationRun analysis={analysis} source={sourceConnection} target={targetConnection} /> : null}
          {step === 11 && analysis ? <MigrationRun analysis={analysis} source={sourceConnection} target={targetConnection} /> : null}
          {step === 12 && analysis ? <Summary summary={analysis.summary} tableMappings={analysis.table_mappings} /> : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className="inline-flex h-10 items-center rounded-md border border-black/15 bg-white px-4 text-sm font-semibold text-ink transition hover:border-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!canContinue || step === steps.length - 1}
            className="inline-flex h-10 items-center rounded-md bg-black px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}

interface SchemaStepProps {
  schemaPair: SchemaPair | null;
  onRunDiscovery: () => Promise<void>;
  busy: boolean;
}

function SchemaStep({ schemaPair, onRunDiscovery, busy }: SchemaStepProps) {
  if (!schemaPair) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="font-semibold text-ink">Schema discovery has not run yet.</p>
        <p className="mt-1 text-sm text-steel">Use the button below to discover tables, columns, PK/FK, and relationships.</p>
        <button
          type="button"
          onClick={() => {
            void (async () => {
              try {
                await onRunDiscovery();
              } catch {
                // Error banner is handled by the app shell.
              }
            })();
          }}
          disabled={busy}
          className="mt-4 inline-flex h-10 items-center rounded-md bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Run schema discovery
        </button>
      </div>
    );
  }

  return <SchemaExplorer schemaPair={schemaPair} />;
}

interface ProfileDataStepProps {
  schemaPair: SchemaPair;
}

function ProfileDataStep({ schemaPair }: ProfileDataStepProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-ink">Profile Data</h3>
        <p className="mt-1 text-sm text-steel">Samples, null ratios, unique values, and patterns extracted from the discovered schema.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {schemaPair.source.tables.map((table) => (
          <section key={`source-${table.name}`} className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-bold text-ink">{table.name}</h4>
              <span className="text-xs text-steel">{table.row_count.toLocaleString()} rows</span>
            </div>
            <div className="space-y-2">
              {table.columns.map((column) => (
                <div key={column.name} className="rounded-md bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-ink">{column.name}</p>
                    <span className="text-xs text-steel">{column.profile?.data_pattern ?? "unknown"}</span>
                  </div>
                  <p className="mt-1 text-xs text-steel">
                    Nulls {column.profile?.null_percentage ?? 0}% | Unique {column.profile?.unique_percentage ?? 0}%
                  </p>
                  {column.profile?.sample_values?.length ? <p className="mt-1 text-xs text-steel">Samples: {column.profile.sample_values.slice(0, 2).join(", ")}</p> : null}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

interface AIAnalysisStepProps {
  analysis: MigrationAnalysis | null;
  onRunAnalysis: () => Promise<void>;
  busy: boolean;
}

function AIAnalysisStep({ analysis, onRunAnalysis, busy }: AIAnalysisStepProps) {
  if (!analysis) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="font-semibold text-ink">AI analysis has not run yet.</p>
        <p className="mt-1 text-sm text-steel">Use the button below to generate table mappings, column mappings, entity matches, and relationship analysis.</p>
        <button
          type="button"
          onClick={() => {
            void (async () => {
              try {
                await onRunAnalysis();
              } catch {
                // Error banner is handled by the app shell.
              }
            })();
          }}
          disabled={busy}
          className="mt-4 inline-flex h-10 items-center rounded-md bg-black px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Run AI analysis
        </button>
      </div>
    );
  }

  const topTable = analysis.table_mappings[0];
  const topColumn = analysis.column_mappings[0];
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-ink">AI Analysis</h3>
        <p className="mt-1 text-sm text-steel">Semantic similarity, fuzzy matching, entity matching, and relationship analysis results.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tables" value={analysis.summary.suggested_table_mappings} icon={Table2} detail="Top-level mapping candidates." />
        <StatCard label="Columns" value={analysis.summary.suggested_column_mappings} icon={Columns3} detail="Column-level mapping candidates." />
        <StatCard label="Entities" value={analysis.summary.existing_entity_matches} icon={SearchCheck} detail="Existing record matches." />
        <StatCard label="Confidence" value={`${Math.round(topTable?.final_confidence * 100) ?? 0}%`} icon={Workflow} detail="Top table mapping score." />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {topTable ? (
          <section className="rounded-lg border border-black/10 bg-white p-4">
            <h4 className="font-bold text-ink">Top table mapping</h4>
            <p className="mt-1 text-sm text-steel">
              {topTable.source_table} to {topTable.target_table}
            </p>
            <div className="mt-3">
              <ConfidenceBar value={topTable.final_confidence} />
            </div>
            <EvidenceList items={topTable.evidence} />
          </section>
        ) : null}
        {topColumn ? (
          <section className="rounded-lg border border-black/10 bg-white p-4">
            <h4 className="font-bold text-ink">Top column mapping</h4>
            <p className="mt-1 text-sm text-steel">
              {topColumn.source_column} to {topColumn.target_column}
            </p>
            <div className="mt-3">
              <ConfidenceBar value={topColumn.final_confidence} />
            </div>
            <EvidenceList items={topColumn.evidence} />
          </section>
        ) : null}
      </div>
    </div>
  );
}

interface ApprovalStepProps {
  approved: boolean;
  setApproved: (value: boolean) => void;
}

function ApprovalStep({ approved, setApproved }: ApprovalStepProps) {
  return (
    <div className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
      <h3 className="text-lg font-bold text-ink">User Approval</h3>
      <p className="mt-1 text-sm text-steel">Review the migration plan before execution. Approve only when the mappings look right.</p>
      <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink">
        <input type="checkbox" checked={approved} onChange={(event: any) => setApproved(event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-green-700 focus:ring-green-700" />
        I approve this migration plan
      </label>
    </div>
  );
}
