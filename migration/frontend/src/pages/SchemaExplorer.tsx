import type { SchemaPair } from "../types";
import { SchemaTree } from "../components/SchemaTree";

interface SchemaExplorerProps {
  schemaPair: SchemaPair;
}

export function SchemaExplorer({ schemaPair }: SchemaExplorerProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-ink">Schema Explorer</h2>
        <p className="mt-1 text-sm text-steel">Tables, columns, keys, relationships, row counts, and profile samples discovered from each side.</p>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <SchemaTree schema={schemaPair.source} />
        <SchemaTree schema={schemaPair.target} />
      </div>
    </div>
  );
}
