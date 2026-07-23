import { Database, KeyRound, Link2 } from "lucide-react";
import type { DatabaseSchema } from "../types";

interface SchemaTreeProps {
  schema: DatabaseSchema;
}

export function SchemaTree({ schema }: SchemaTreeProps) {
  return (
    <div className="rounded-lg border border-black/10 bg-white shadow-panel">
      <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-green-700" aria-hidden="true" />
          <h3 className="text-sm font-bold uppercase tracking-wide text-ink">{schema.label} database</h3>
        </div>
        <span className="rounded-full bg-[#f8f8f8] px-2 py-1 text-xs font-semibold text-steel">{schema.tables.length} tables</span>
      </div>
      <div className="divide-y divide-black/5">
        {schema.tables.map((table) => (
          <div key={table.name} className="px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-ink">{table.name}</p>
              <span className="text-xs text-steel">{table.row_count.toLocaleString()} rows</span>
            </div>
            <div className="mt-3 space-y-2">
              {table.columns.map((column) => (
                <div key={column.name} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    {column.primary_key ? <KeyRound className="h-3.5 w-3.5 shrink-0 text-black" aria-hidden="true" /> : column.foreign_key ? <Link2 className="h-3.5 w-3.5 shrink-0 text-green-700" aria-hidden="true" /> : <span className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate text-ink">{column.name}</span>
                  </div>
                  <span className="shrink-0 text-xs text-steel">{column.data_type}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
