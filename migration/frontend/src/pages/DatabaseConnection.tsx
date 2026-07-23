import { Loader2, PlugZap, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ConnectionTestResponse, DatabaseConnection } from "../types";

const emptyMssqlConnection = (): DatabaseConnection => ({
  database_type: "sqlserver",
  use_windows_auth: false,
  server: "",
  database: "",
  username: "",
  password: "",
});

interface DatabaseConnectionPageProps {
  onTest: (side: "source" | "target", connection: DatabaseConnection) => Promise<ConnectionTestResponse>;
  onConnectionsVerified: (source: DatabaseConnection, target: DatabaseConnection) => void;
}

export function DatabaseConnectionPage({ onTest, onConnectionsVerified }: DatabaseConnectionPageProps) {
  const [source, setSource] = useState<DatabaseConnection>(emptyMssqlConnection());
  const [target, setTarget] = useState<DatabaseConnection>(emptyMssqlConnection());
  const [sourceStatus, setSourceStatus] = useState<ConnectionTestResponse | null>(null);
  const [targetStatus, setTargetStatus] = useState<ConnectionTestResponse | null>(null);
  const [testingAll, setTestingAll] = useState(false);
  const hasAdvancedRef = useRef(false);

  useEffect(() => {
    const sourceReady = Boolean(sourceStatus?.ok);
    const targetReady = Boolean(targetStatus?.ok);
    if (sourceReady && targetReady && !hasAdvancedRef.current) {
      hasAdvancedRef.current = true;
      onConnectionsVerified(source, target);
      return;
    }
    if (!sourceReady || !targetReady) {
      hasAdvancedRef.current = false;
    }
  }, [source, target, sourceStatus, targetStatus, onConnectionsVerified]);

  async function handleTest(side: "source" | "target") {
    const result = await onTest(side, side === "source" ? source : target);
    if (side === "source") {
      setSourceStatus(result);
    } else {
      setTargetStatus(result);
    }
    return result;
  }

  async function handleTestBoth() {
    setTestingAll(true);
    try {
      await Promise.all([handleTest("source"), handleTest("target")]);
    } finally {
      setTestingAll(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink">MSSQL Source and Target</h2>
          <p className="mt-1 text-sm text-steel">Enter SQL Server details for both databases, test each connection, then run the UI-driven migration workflow.</p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <MssqlConnectionPanel title="Source MSSQL" value={source} status={sourceStatus} onChange={(value) => { setSource(value); setSourceStatus(null); }} />
        <MssqlConnectionPanel title="Target MSSQL" value={target} status={targetStatus} onChange={(value) => { setTarget(value); setTargetStatus(null); }} />
      </div>

      <div className="rounded-lg border border-black/10 bg-white p-4 shadow-panel">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-black p-2">
            <ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-ink">Automatic handoff</p>
            <p className="text-sm text-steel">After both connections test successfully, the wizard moves forward to schema discovery automatically.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
          <p className="text-sm text-steel">One button tests both source and target connections.</p>
          <button
            type="button"
            onClick={() => void handleTestBoth()}
            disabled={testingAll}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-black px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {testingAll ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <PlugZap className="h-4 w-4" aria-hidden="true" />}
            Test Both Connections
          </button>
        </div>
      </div>
    </div>
  );
}

interface MssqlConnectionPanelProps {
  title: string;
  value: DatabaseConnection;
  status: ConnectionTestResponse | null;
  onChange: (value: DatabaseConnection) => void;
}

function MssqlConnectionPanel({ title, value, status, onChange }: MssqlConnectionPanelProps) {
  function patch(update: Partial<DatabaseConnection>) {
    onChange({ ...value, ...update, database_type: "sqlserver" });
  }

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 shadow-panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-bold text-ink">{title}</h3>
        {status ? (
          <span className={status.ok ? "text-sm font-semibold text-green-700" : "text-sm font-semibold text-red-700"}>
            {status.ok ? "Connection successful" : status.message}
          </span>
        ) : null}
      </div>

      <label className="mb-4 flex cursor-pointer items-center gap-3 rounded-md border border-black/10 bg-[#f8f8f8] px-3 py-2 text-sm font-semibold text-ink">
        <input
          type="checkbox"
          checked={Boolean(value.use_windows_auth)}
          onChange={(event: any) => patch({ use_windows_auth: event.target.checked, username: "", password: "" })}
          className="h-4 w-4 rounded border-slate-300 text-green-700 focus:ring-green-700"
        />
        Use Windows Authentication
      </label>

      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Server name" value={value.server} placeholder="localhost or server\\instance" onChange={(server) => patch({ server })} />
        <Field label="Database" value={value.database} placeholder="DatabaseName" onChange={(database) => patch({ database })} />
        {!value.use_windows_auth ? (
          <>
            <Field label="User ID" value={value.username} placeholder="sql_user" onChange={(username) => patch({ username })} />
            <Field label="Password" type="password" value={value.password} placeholder="Password" onChange={(password) => patch({ password })} />
          </>
        ) : null}
      </div>

      <div className="mt-3 rounded-md bg-[#f8f8f8] p-3 text-xs leading-5 text-steel">
        If you use a named instance, the instance must actually be running and reachable on your machine or network.
      </div>
    </section>
  );
}

interface FieldProps {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (value: string) => void;
}

function Field({ label, value, placeholder, type = "text", onChange }: FieldProps) {
  return (
    <label className="text-sm font-medium text-ink">
      {label}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={type === "password" ? "new-password" : "off"}
        onChange={(event: any) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-md border border-black/15 px-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
      />
    </label>
  );
}
