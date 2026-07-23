from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field, SecretStr


class DatabaseType(str, Enum):
    postgresql = "postgresql"
    sqlserver = "sqlserver"


class DatabaseConnection(BaseModel):
    database_type: DatabaseType = DatabaseType.sqlserver
    connection_string: SecretStr | None = None
    use_windows_auth: bool = False
    server: str = "localhost"
    port: int | None = None
    database: str = ""
    username: str = ""
    password: SecretStr = SecretStr("")


class ConnectionTestRequest(BaseModel):
    connection: DatabaseConnection


class ConnectionTestResponse(BaseModel):
    ok: bool
    message: str


class SchemaDiscoveryRequest(BaseModel):
    source: DatabaseConnection
    target: DatabaseConnection


class MigrationAnalysisRequest(SchemaDiscoveryRequest):
    pass


class MigrationRunMode(str, Enum):
    validate = "validate"
    dry_run = "dry_run"
    execute = "execute"


class MigrationExecutionRequest(BaseModel):
    source: DatabaseConnection
    target: DatabaseConnection
    selected_tables: list[str] = Field(default_factory=list)
    mode: MigrationRunMode = MigrationRunMode.dry_run


class MigrationStep(BaseModel):
    name: str
    status: Literal["pending", "running", "complete", "warning", "failed"]
    detail: str
    rows_estimated: int = 0
    rows_processed: int = 0


class MigrationExecutionResult(BaseModel):
    mode: MigrationRunMode
    status: Literal["ready", "complete", "warning", "failed"]
    message: str
    selected_tables: list[str]
    steps: list[MigrationStep]
    audit_notes: list[str]


class ColumnProfile(BaseModel):
    column_name: str
    data_type: str
    row_count: int = 0
    null_count: int = 0
    null_percentage: float = 0
    unique_count: int = 0
    unique_percentage: float = 0
    sample_values: list[Any] = Field(default_factory=list)
    minimum_value: Any | None = None
    maximum_value: Any | None = None
    average_value: float | None = None
    average_string_length: float | None = None
    data_pattern: str = "unknown"


class ColumnMetadata(BaseModel):
    name: str
    data_type: str
    nullable: bool = True
    primary_key: bool = False
    foreign_key: bool = False
    profile: ColumnProfile | None = None


class Relationship(BaseModel):
    source_table: str
    source_column: str
    target_table: str
    target_column: str
    relationship_type: str = "many-to-one"


class TableMetadata(BaseModel):
    name: str
    columns: list[ColumnMetadata]
    row_count: int = 0


class DatabaseSchema(BaseModel):
    label: Literal["source", "target"]
    database_type: str = ""
    tables: list[TableMetadata]
    relationships: list[Relationship] = Field(default_factory=list)


class SchemaPair(BaseModel):
    source: DatabaseSchema
    target: DatabaseSchema


class EvidenceItem(BaseModel):
    label: str
    score: float | None = None
    detail: str


class TableMapping(BaseModel):
    source_table: str
    target_table: str
    semantic_score: float
    name_score: float
    structure_score: float
    relationship_score: float
    profile_score: float
    final_confidence: float
    status: str = "Suggested"
    evidence: list[EvidenceItem]


class ColumnMapping(BaseModel):
    source_table: str
    target_table: str
    source_column: str
    target_column: str
    semantic_score: float
    text_score: float
    data_type_score: float
    data_profile_score: float
    relationship_score: float
    final_confidence: float
    reason: str
    evidence: list[EvidenceItem]


class EntityMatch(BaseModel):
    entity_type: str
    source_id: str
    target_id: str
    name_similarity: float | None = None
    dob_similarity: float | None = None
    phone_similarity: float | None = None
    identifier_similarity: float | None = None
    match_confidence: float
    evidence: list[EvidenceItem]


class GraphNode(BaseModel):
    id: str
    label: str
    side: Literal["source", "target"]


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str


class RelationshipGraph(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    similarity_score: float
    evidence: list[EvidenceItem]


class AnalysisSummary(BaseModel):
    total_source_tables: int
    total_target_tables: int
    suggested_table_mappings: int
    suggested_column_mappings: int
    existing_entity_matches: int
    high_confidence_mappings: int
    review_required_mappings: int


class MigrationAnalysis(BaseModel):
    schema_pair: SchemaPair
    table_mappings: list[TableMapping]
    column_mappings: list[ColumnMapping]
    entity_matches: list[EntityMatch]
    relationship_graph: RelationshipGraph
    summary: AnalysisSummary
