import axios from "axios";
import type { ConnectionTestResponse, DatabaseConnection, MigrationAnalysis, MigrationExecutionResult, MigrationRunMode, SchemaPair } from "../types";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000/api",
  timeout: 30000,
});

export async function testConnection(connection: DatabaseConnection): Promise<ConnectionTestResponse> {
  const { data } = await client.post<ConnectionTestResponse>("/connections/test", { connection });
  return data;
}

export async function discoverSchema(source: DatabaseConnection, target: DatabaseConnection): Promise<SchemaPair> {
  const { data } = await client.post<SchemaPair>("/schema/discover", { source, target });
  return data;
}

export async function runMigrationAnalysis(source: DatabaseConnection, target: DatabaseConnection): Promise<MigrationAnalysis> {
  const { data } = await client.post<MigrationAnalysis>("/analysis/migration", { source, target });
  return data;
}

export async function executeMigration(source: DatabaseConnection, target: DatabaseConnection, selectedTables: string[], mode: MigrationRunMode): Promise<MigrationExecutionResult> {
  const { data } = await client.post<MigrationExecutionResult>("/migration/execute", {
    source,
    target,
    selected_tables: selectedTables,
    mode,
  });
  return data;
}
