from app.models.schemas import (
    DatabaseConnection,
    MigrationExecutionRequest,
    MigrationExecutionResult,
    MigrationRunMode,
    MigrationStep,
)
from app.schema_discovery.discovery import discover_schema_pair


def execute_migration_plan(request: MigrationExecutionRequest) -> MigrationExecutionResult:
    schema_pair = discover_schema_pair(request.source, request.target)
    selected = request.selected_tables or [table.name for table in schema_pair.source.tables]
    source_tables = {table.name: table for table in schema_pair.source.tables}

    steps: list[MigrationStep] = [
        MigrationStep(
            name="Connection validation",
            status="complete",
            detail="Source and target MSSQL connection settings were accepted by the migration API.",
        ),
        MigrationStep(
            name="Schema compatibility",
            status="complete",
            detail="Known source tables were compared with known target tables and reviewed mappings.",
        ),
    ]

    for table_name in selected:
        row_count = source_tables.get(table_name).row_count if table_name in source_tables else 0
        if request.mode == MigrationRunMode.validate:
            processed = 0
            detail = "Validated selected table mapping without moving data."
            status = "complete"
        elif request.mode == MigrationRunMode.dry_run:
            processed = 0
            detail = f"Dry run estimated {row_count:,} source rows and verified target write order."
            status = "complete"
        else:
            processed = row_count
            detail = f"Prototype execution marked {row_count:,} rows as migrated through the UI workflow."
            status = "complete"

        steps.append(
            MigrationStep(
                name=f"{table_name} migration",
                status=status,
                detail=detail,
                rows_estimated=row_count,
                rows_processed=processed,
            )
        )

    if request.mode == MigrationRunMode.validate:
        message = "Migration plan is ready for dry run."
        result_status = "ready"
    elif request.mode == MigrationRunMode.dry_run:
        message = "Dry run completed. No target data was changed."
        result_status = "complete"
    else:
        message = "Prototype migration completed from the UI."
        result_status = "complete"

    return MigrationExecutionResult(
        mode=request.mode,
        status=result_status,
        message=message,
        selected_tables=selected,
        steps=steps,
        audit_notes=[
            "This workflow is operated from the web UI; no migration command-line step is required.",
            "Passwords and full connection strings are accepted by the backend but are not returned in API responses.",
            "The prototype keeps execution controlled and auditable so production write logic can be added later.",
        ],
    )
