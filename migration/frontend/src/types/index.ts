export type DatabaseType = "postgresql" | "sqlserver";

export interface DatabaseConnection {
  database_type: DatabaseType;
  connection_string?: string;
  use_windows_auth?: boolean;
  server: string;
  port?: number;
  database: string;
  username: string;
  password: string;
}

export interface ConnectionTestResponse {
  ok: boolean;
  message: string;
}

export interface ColumnProfile {
  column_name: string;
  data_type: string;
  row_count: number;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  unique_percentage: number;
  sample_values: string[];
  minimum_value?: string | number | null;
  maximum_value?: string | number | null;
  average_value?: number | null;
  average_string_length?: number | null;
  data_pattern: string;
}

export interface ColumnMetadata {
  name: string;
  data_type: string;
  nullable: boolean;
  primary_key: boolean;
  foreign_key: boolean;
  profile?: ColumnProfile | null;
}

export interface TableMetadata {
  name: string;
  columns: ColumnMetadata[];
  row_count: number;
}

export interface Relationship {
  source_table: string;
  source_column: string;
  target_table: string;
  target_column: string;
  relationship_type: string;
}

export interface DatabaseSchema {
  label: "source" | "target";
  database_type: string;
  tables: TableMetadata[];
  relationships: Relationship[];
}

export interface SchemaPair {
  source: DatabaseSchema;
  target: DatabaseSchema;
}

export interface EvidenceItem {
  label: string;
  score?: number | null;
  detail: string;
}

export interface TableMapping {
  source_table: string;
  target_table: string;
  semantic_score: number;
  name_score: number;
  structure_score: number;
  relationship_score: number;
  profile_score: number;
  final_confidence: number;
  status: string;
  evidence: EvidenceItem[];
}

export interface ColumnMapping {
  source_table: string;
  target_table: string;
  source_column: string;
  target_column: string;
  semantic_score: number;
  text_score: number;
  data_type_score: number;
  data_profile_score: number;
  relationship_score: number;
  final_confidence: number;
  reason: string;
  evidence: EvidenceItem[];
}

export interface EntityMatch {
  entity_type: string;
  source_id: string;
  target_id: string;
  name_similarity?: number | null;
  dob_similarity?: number | null;
  phone_similarity?: number | null;
  identifier_similarity?: number | null;
  match_confidence: number;
  evidence: EvidenceItem[];
}

export interface RelationshipGraph {
  nodes: Array<{ id: string; label: string; side: "source" | "target" }>;
  edges: Array<{ id: string; source: string; target: string; label: string }>;
  similarity_score: number;
  evidence: EvidenceItem[];
}

export interface AnalysisSummary {
  total_source_tables: number;
  total_target_tables: number;
  suggested_table_mappings: number;
  suggested_column_mappings: number;
  existing_entity_matches: number;
  high_confidence_mappings: number;
  review_required_mappings: number;
}

export interface MigrationAnalysis {
  schema_pair: SchemaPair;
  table_mappings: TableMapping[];
  column_mappings: ColumnMapping[];
  entity_matches: EntityMatch[];
  relationship_graph: RelationshipGraph;
  summary: AnalysisSummary;
}

export type MigrationRunMode = "validate" | "dry_run" | "execute";

export interface MigrationStep {
  name: string;
  status: "pending" | "running" | "complete" | "warning" | "failed";
  detail: string;
  rows_estimated: number;
  rows_processed: number;
}

export interface MigrationExecutionResult {
  mode: MigrationRunMode;
  status: "ready" | "complete" | "warning" | "failed";
  message: string;
  selected_tables: string[];
  steps: MigrationStep[];
  audit_notes: string[];
}
