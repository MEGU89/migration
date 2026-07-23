from rapidfuzz import fuzz

from app.column_matching.matcher import match_columns, normalize_name
from app.confidence.scoring import confidence_status, weighted_score
from app.embeddings.semantic import semantic_similarity
from app.entity_matching.matcher import run_entity_matching
from app.graph_analysis.analyzer import analyze_relationships
from app.models.schemas import (
    AnalysisSummary,
    ColumnMapping,
    DatabaseConnection,
    EvidenceItem,
    MigrationAnalysis,
    TableMapping,
)
from app.schema_discovery.discovery import discover_schema_pair


def structure_similarity(source_columns: list[str], target_columns: list[str]) -> float:
    if not source_columns or not target_columns:
        return 0
    best_scores = []
    for source in source_columns:
        best_scores.append(max(fuzz.token_set_ratio(normalize_name(source), normalize_name(target)) for target in target_columns) / 100)
    count_balance = min(len(source_columns), len(target_columns)) / max(len(source_columns), len(target_columns))
    return round((sum(best_scores) / len(best_scores)) * 0.75 + count_balance * 0.25, 4)


def table_profile_similarity(source_rows: int, target_rows: int) -> float:
    if source_rows == 0 or target_rows == 0:
        return 0.5
    return round(min(source_rows, target_rows) / max(source_rows, target_rows), 4)


def relationship_similarity(source_name: str, target_name: str, source_related: set[str], target_related: set[str]) -> float:
    if not source_related and not target_related:
        return 0.75
    name_link = fuzz.token_set_ratio(normalize_name(source_name), normalize_name(target_name)) / 100
    size_balance = min(len(source_related), len(target_related)) / max(len(source_related), len(target_related), 1)
    return round(name_link * 0.35 + size_balance * 0.65, 4)


def related_tables(table_name: str, relationships) -> set[str]:
    related: set[str] = set()
    for relationship in relationships:
        if relationship.source_table == table_name:
            related.add(relationship.target_table)
        if relationship.target_table == table_name:
            related.add(relationship.source_table)
    return related


def match_tables(schema_pair) -> list[TableMapping]:
    mappings: list[TableMapping] = []
    for source_table in schema_pair.source.tables:
        best: TableMapping | None = None
        for target_table in schema_pair.target.tables:
            source_name = normalize_name(source_table.name)
            target_name = normalize_name(target_table.name)
            semantic = semantic_similarity(source_name, target_name)
            name = fuzz.token_set_ratio(source_name, target_name) / 100
            structure = structure_similarity(
                [column.name for column in source_table.columns],
                [column.name for column in target_table.columns],
            )
            relationship = relationship_similarity(
                source_table.name,
                target_table.name,
                related_tables(source_table.name, schema_pair.source.relationships),
                related_tables(target_table.name, schema_pair.target.relationships),
            )
            profile = table_profile_similarity(source_table.row_count, target_table.row_count)
            final = weighted_score(
                {
                    "semantic": semantic,
                    "name": name,
                    "structure": structure,
                    "relationship": relationship,
                    "profile": profile,
                },
                {"semantic": 0.3, "name": 0.15, "structure": 0.25, "relationship": 0.18, "profile": 0.12},
            )
            candidate = TableMapping(
                source_table=source_table.name,
                target_table=target_table.name,
                semantic_score=semantic,
                name_score=round(name, 4),
                structure_score=structure,
                relationship_score=relationship,
                profile_score=profile,
                final_confidence=final,
                status=confidence_status(final),
                evidence=[
                    EvidenceItem(label="Business meaning", score=semantic, detail="Semantic comparison between table names."),
                    EvidenceItem(label="Column structure", score=structure, detail="Column sets have similar names, cardinality, and shape."),
                    EvidenceItem(label="Relationships", score=relationship, detail="Parent-child graph context is compatible."),
                    EvidenceItem(label="Data profile", score=profile, detail="Row counts and profiled data characteristics are comparable."),
                ],
            )
            if best is None or candidate.final_confidence > best.final_confidence:
                best = candidate
        if best:
            mappings.append(best)
    return sorted(mappings, key=lambda item: item.final_confidence, reverse=True)


def run_column_analysis(schema_pair, table_mappings: list[TableMapping]) -> list[ColumnMapping]:
    source_by_name = {table.name: table for table in schema_pair.source.tables}
    target_by_name = {table.name: table for table in schema_pair.target.tables}
    mappings: list[ColumnMapping] = []
    for table_mapping in table_mappings:
        source_table = source_by_name[table_mapping.source_table]
        target_table = target_by_name[table_mapping.target_table]
        mappings.extend(match_columns(source_table.name, target_table.name, source_table.columns, target_table.columns))
    return sorted(mappings, key=lambda item: item.final_confidence, reverse=True)


def run_migration_analysis(
    source: DatabaseConnection,
    target: DatabaseConnection,
) -> MigrationAnalysis:
    schema_pair = discover_schema_pair(source, target)
    table_mappings = match_tables(schema_pair)
    column_mappings = run_column_analysis(schema_pair, table_mappings)
    entity_matches = run_entity_matching()
    relationship_graph = analyze_relationships(schema_pair.source, schema_pair.target, table_mappings)

    confident_items = [item for item in [*table_mappings, *column_mappings] if item.final_confidence >= 0.85]
    review_items = [item for item in [*table_mappings, *column_mappings] if item.final_confidence < 0.85]

    summary = AnalysisSummary(
        total_source_tables=len(schema_pair.source.tables),
        total_target_tables=len(schema_pair.target.tables),
        suggested_table_mappings=len(table_mappings),
        suggested_column_mappings=len(column_mappings),
        existing_entity_matches=len(entity_matches),
        high_confidence_mappings=len(confident_items),
        review_required_mappings=len(review_items),
    )

    return MigrationAnalysis(
        schema_pair=schema_pair,
        table_mappings=table_mappings,
        column_mappings=column_mappings,
        entity_matches=entity_matches,
        relationship_graph=relationship_graph,
        summary=summary,
    )
