import clsx from "clsx";
import {
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Columns3,
  DatabaseZap,
  FileText,
  GitBranch,
  ListChecks,
  PlaySquare,
  SearchCheck,
  ShieldCheck,
  Table2,
  UserCheck,
} from "lucide-react";
import type { MigrationAnalysis } from "../types";

type WorkflowView = "connection" | "schema" | "tables" | "columns" | "entities" | "relationships" | "migration" | "summary";

interface WorkflowProps {
  analysis: MigrationAnalysis | null;
  hasLiveConnections: boolean;
  onNavigate: (view: WorkflowView) => void;
  onStartAnalysis?: () => void;
}

const steps = [
  {
    number: 1,
    title: "Connect Databases",
    detail: "Source Database and Target Database",
    view: "connection",
    icon: DatabaseZap,
    needsAnalysis: false,
  },
  {
    number: 3,
    title: "Test Connections",
    detail: "Validate Source MSSQL and Target MSSQL access",
    view: "connection",
    icon: ShieldCheck,
    needsAnalysis: false,
  },
  {
    number: 4,
    title: "Discover Schema",
    detail: "Tables, Columns, PK / FK, Relationships",
    view: "schema",
    icon: Table2,
    needsAnalysis: true,
  },
  {
    number: 5,
    title: "Profile Data",
    detail: "Samples, Nulls, Unique Values, Data Patterns",
    view: "schema",
    icon: ListChecks,
    needsAnalysis: true,
  },
  {
    number: 6,
    title: "AI Analysis",
    detail: "BGE-large, Fuzzy Matching, Entity Matching, Graph Analysis",
    view: "summary",
    icon: Bot,
    needsAnalysis: true,
  },
  {
    number: 7,
    title: "Review Table Mappings",
    detail: "Approve source table to target table recommendations",
    view: "tables",
    icon: Table2,
    needsAnalysis: true,
  },
  {
    number: 8,
    title: "Review Column Mappings",
    detail: "Review column confidence scores and evidence",
    view: "columns",
    icon: Columns3,
    needsAnalysis: true,
  },
  {
    number: 9,
    title: "Review Existing Entity Matches",
    detail: "Members, policies, claims, and duplicate candidates",
    view: "entities",
    icon: SearchCheck,
    needsAnalysis: true,
  },
  {
    number: 10,
    title: "Review Relationships",
    detail: "Parent-child paths, foreign keys, and graph similarity",
    view: "relationships",
    icon: GitBranch,
    needsAnalysis: true,
  },
  {
    number: 11,
    title: "Generate Migration Plan",
    detail: "Selected tables, order of operations, and audit notes",
    view: "migration",
    icon: ClipboardCheck,
    needsAnalysis: true,
  },
  {
    number: 12,
    title: "User Approval",
    detail: "Human checkpoint before any execution action",
    view: "migration",
    icon: UserCheck,
    needsAnalysis: true,
  },
  {
    number: 13,
    title: "Execute Migration",
    detail: "Run the approved migration from the UI",
    view: "migration",
    icon: PlaySquare,
    needsAnalysis: true,
  },
  {
    number: 14,
    title: "Validate Migration",
    detail: "Compare row counts, mapped keys, and relationship integrity",
    view: "migration",
    icon: CheckCircle2,
    needsAnalysis: true,
  },
  {
    number: 15,
    title: "Migration Report",
    detail: "Final mapping summary, confidence evidence, and run status",
    view: "summary",
    icon: FileText,
    needsAnalysis: true,
  },
] satisfies Array<{
  number: number;
  title: string;
  detail: string;
  view: WorkflowView;
  icon: typeof DatabaseZap;
  needsAnalysis: boolean;
}>;

export function Workflow({ analysis, hasLiveConnections, onNavigate, onStartAnalysis }: WorkflowProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink">Migration Workflow</h2>
          <p className="mt-1 text-sm text-steel">A guided UI flow from database connection through migration report.</p>
        </div>
        <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-steel shadow-sm">
          {hasLiveConnections ? "Live MSSQL connections loaded" : analysis ? "Analysis loaded" : "Start with database connection"}
        </div>
      </div>

      {hasLiveConnections && !analysis ? (
        <div className="rounded-lg border border-teal-200 bg-white p-4 shadow-panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-ink">Connections are verified.</p>
              <p className="mt-1 text-sm text-steel">Continue into schema discovery and AI analysis.</p>
            </div>
            <button
              type="button"
              onClick={onStartAnalysis}
              disabled={!onStartAnalysis}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Continue to schema discovery
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-panel">
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <div className="relative space-y-3">
            <div className="absolute bottom-8 left-6 top-8 hidden w-px bg-slate-200 md:block" />
            {steps.map((step) => {
              const enabled = !step.needsAnalysis || Boolean(analysis);
              const complete = step.needsAnalysis ? Boolean(analysis) : hasLiveConnections || Boolean(analysis);
              return (
                <button
                  key={step.number}
                  type="button"
                  disabled={!enabled}
                  onClick={() => onNavigate(step.view)}
                  className={clsx(
                    "relative flex w-full items-center gap-4 rounded-lg border p-4 text-left transition",
                    enabled ? "border-slate-200 bg-white hover:border-teal-700 hover:bg-slate-50" : "cursor-not-allowed border-slate-100 bg-slate-50 opacity-60",
                  )}
                >
                  <div className={clsx("z-[1] grid h-12 w-12 shrink-0 place-items-center rounded-md border text-sm font-bold", complete ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-steel")}>
                    {step.number}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <step.icon className="h-4 w-4 text-teal-700" aria-hidden="true" />
                      <p className="font-bold text-ink">{step.title}</p>
                    </div>
                    <p className="mt-1 text-sm leading-5 text-steel">{step.detail}</p>
                  </div>
                  <span className={clsx("rounded-full px-2 py-1 text-xs font-semibold", complete ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-steel")}>
                    {complete ? "Ready" : "Pending"}
                  </span>
                </button>
              );
            })}
          </div>

          <aside className="rounded-lg bg-mist p-4">
            <h3 className="font-bold text-ink">Current Flow State</h3>
            <div className="mt-4 space-y-3">
              <StateRow label="Connections" ready={hasLiveConnections} fallback="Pending" />
              <StateRow label="Schema Discovery" ready={Boolean(analysis)} fallback="Pending" />
              <StateRow label="AI Analysis" ready={Boolean(analysis)} fallback="Pending" />
              <StateRow label="Migration Plan" ready={Boolean(analysis)} fallback="Pending" />
            </div>
            <div className="mt-5 rounded-md bg-white p-3 text-sm leading-6 text-steel">
              Use the workflow cards as the main navigation. Each card opens the exact screen where that review or action happens.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

interface StateRowProps {
  label: string;
  ready: boolean;
  fallback: string;
}

function StateRow({ label, ready, fallback }: StateRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <span className={clsx("text-xs font-bold", ready ? "text-teal-700" : "text-amber")}>{ready ? "Ready" : fallback}</span>
    </div>
  );
}
