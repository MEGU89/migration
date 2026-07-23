from fastapi import APIRouter

from app.database.connection import test_connection
from app.models.schemas import (
    ConnectionTestRequest,
    ConnectionTestResponse,
    MigrationExecutionRequest,
    MigrationExecutionResult,
    MigrationAnalysis,
    MigrationAnalysisRequest,
    SchemaDiscoveryRequest,
    SchemaPair,
)
from app.migration_execution.executor import execute_migration_plan
from app.schema_discovery.discovery import discover_schema_pair
from app.table_matching.matcher import run_migration_analysis

router = APIRouter()


@router.post("/connections/test", response_model=ConnectionTestResponse)
def test_database_connection(request: ConnectionTestRequest) -> ConnectionTestResponse:
    return test_connection(request.connection)


@router.post("/schema/discover", response_model=SchemaPair)
def discover_schema(request: SchemaDiscoveryRequest) -> SchemaPair:
    return discover_schema_pair(request.source, request.target)


@router.post("/analysis/migration", response_model=MigrationAnalysis)
def analyze_migration(request: MigrationAnalysisRequest) -> MigrationAnalysis:
    return run_migration_analysis(request.source, request.target)


@router.post("/migration/execute", response_model=MigrationExecutionResult)
def execute_migration(request: MigrationExecutionRequest) -> MigrationExecutionResult:
    return execute_migration_plan(request)
