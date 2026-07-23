from sqlalchemy import inspect, text

from app.database.connection import create_database_engine
from app.models.schemas import ColumnMetadata, DatabaseConnection, DatabaseSchema, Relationship, SchemaPair, TableMetadata
from app.profiling.profiler import profile_table


def discover_schema_pair(source: DatabaseConnection, target: DatabaseConnection) -> SchemaPair:
    return SchemaPair(
        source=discover_database_schema(source, "source"),
        target=discover_database_schema(target, "target"),
    )


def discover_database_schema(connection: DatabaseConnection, label: str) -> DatabaseSchema:
    engine = create_database_engine(connection)
    inspector = inspect(engine)
    tables: list[TableMetadata] = []
    relationships: list[Relationship] = []

    with engine.connect() as db:
        for table_name in inspector.get_table_names():
            pk_columns = set(inspector.get_pk_constraint(table_name).get("constrained_columns") or [])
            fk_columns = set()
            for fk in inspector.get_foreign_keys(table_name):
                constrained = fk.get("constrained_columns") or []
                referred = fk.get("referred_columns") or []
                referred_table = fk.get("referred_table")
                for index, source_column in enumerate(constrained):
                    fk_columns.add(source_column)
                    relationships.append(
                        Relationship(
                            source_table=table_name,
                            source_column=source_column,
                            target_table=referred_table or "unknown",
                            target_column=referred[index] if index < len(referred) else "unknown",
                        )
                    )

            columns = [
                ColumnMetadata(
                    name=column["name"],
                    data_type=str(column["type"]),
                    nullable=bool(column.get("nullable", True)),
                    primary_key=column["name"] in pk_columns,
                    foreign_key=column["name"] in fk_columns,
                )
                for column in inspector.get_columns(table_name)
            ]

            row_count = 0
            try:
                row_count = int(db.execute(text(f'SELECT COUNT(*) FROM "{table_name}"')).scalar_one())
            except Exception:
                row_count = 0

            profiled_columns = profile_table(engine, table_name, columns, row_count)
            tables.append(TableMetadata(name=table_name, columns=profiled_columns, row_count=row_count))

    return DatabaseSchema(label=label, database_type=connection.database_type.value, tables=tables, relationships=relationships)
