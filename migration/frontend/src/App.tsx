import clsx from "clsx";
import { Network } from "lucide-react";
import { useState } from "react";
import { MigrationWizard } from "./pages/MigrationWizard";
import { discoverSchema, runMigrationAnalysis, testConnection } from "./services/api";
import type { ConnectionTestResponse, DatabaseConnection, MigrationAnalysis, SchemaPair } from "./types";

export function App() {
  const [wizardStep, setWizardStep] = useState(0);
  const [schemaPair, setSchemaPair] = useState<SchemaPair | null>(null);
  const [analysis, setAnalysis] = useState<MigrationAnalysis | null>(null);
  const [sourceConnection, setSourceConnection] = useState<DatabaseConnection | undefined>();
  const [targetConnection, setTargetConnection] = useState<DatabaseConnection | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; stage: "connection" | "schema" | "analysis" } | null>(null);

  async function handleTest(_side: "source" | "target", connection: DatabaseConnection): Promise<ConnectionTestResponse> {
    try {
      return await testConnection(connection);
    } catch {
      return { ok: false, message: "Connection failed: API unavailable" };
    }
  }

  async function handleDiscoverSchema(source: DatabaseConnection, target: DatabaseConnection) {
    setBusy(true);
    try {
      const result = await discoverSchema(source, target);
      setSchemaPair(result);
      setAnalysis(null);
      setSourceConnection(source);
      setTargetConnection(target);
      setError(null);
    } catch {
      setError({ message: "Schema discovery failed. Check database credentials and backend drivers.", stage: "schema" });
      throw new Error("Schema discovery failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleRunAnalysis(source: DatabaseConnection, target: DatabaseConnection) {
    setBusy(true);
    try {
      const result = await runMigrationAnalysis(source, target);
      setAnalysis(result);
      setSchemaPair(result.schema_pair);
      setSourceConnection(source);
      setTargetConnection(target);
      setError(null);
    } catch {
      setError({ message: "Live analysis failed. Check database credentials and backend drivers.", stage: "analysis" });
      throw new Error("Live analysis failed");
    } finally {
      setBusy(false);
    }
  }

  function handleConnectionsVerified(source: DatabaseConnection, target: DatabaseConnection) {
    setWizardStep(1);
    setSchemaPair(null);
    setAnalysis(null);
    setSourceConnection(source);
    setTargetConnection(target);
    setError(null);
  }

  const visibleError =
    error && ((error.stage === "analysis" && wizardStep >= 3) || (error.stage === "schema" && wizardStep === 1) || (error.stage === "connection" && wizardStep === 0))
      ? error.message
      : null;

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-ink">
      <header className="border-b border-black/10 bg-white px-4 py-3 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-black">
              <Network className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-ink">MSSQL-to-MSSQL Migration Wizard</h1>
              <p className="text-sm text-steel">One page at a time, with guided navigation and automatic handoff after connection testing.</p>
            </div>
          </div>
          <div
            className={clsx(
              "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
              analysis ? "bg-green-50 text-green-800" : schemaPair ? "bg-black text-white" : "bg-red-50 text-red-700",
            )}
          >
            <span className={clsx("h-2 w-2 rounded-full", analysis ? "bg-green-600" : schemaPair ? "bg-white" : "bg-red-600")} />
            {analysis ? "Analysis loaded" : schemaPair ? "Schema discovered" : "Waiting for schema"}
          </div>
        </div>
      </header>

      <main className="p-4 lg:p-8">
        {visibleError ? <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{visibleError}</div> : null}

        <MigrationWizard
          onStepChange={setWizardStep}
          schemaPair={schemaPair}
          analysis={analysis}
          sourceConnection={sourceConnection}
          targetConnection={targetConnection}
          busy={busy}
          onTest={handleTest}
          onDiscoverSchema={handleDiscoverSchema}
          onRunAnalysis={handleRunAnalysis}
          onConnectionsVerified={handleConnectionsVerified}
        />
      </main>
    </div>
  );
}
