from rapidfuzz import fuzz

from app.confidence.scoring import weighted_score
from app.embeddings.semantic import semantic_similarity
from app.models.schemas import ColumnMapping, ColumnMetadata, EvidenceItem, TableMapping


TYPE_GROUPS = {
    "text": ("char", "text", "varchar", "nvarchar", "string"),
    "number": ("int", "decimal", "numeric", "float", "double", "money"),
    "date": ("date", "time"),
    "boolean": ("bool", "bit"),
}


def normalize_name(name: str) -> str:
    return name.replace("_", " ").replace("-", " ").lower()


def type_group(data_type: str) -> str:
    lowered = data_type.lower()
    for group, tokens in TYPE_GROUPS.items():
        if any(token in lowered for token in tokens):
            return group
    return "other"


def data_type_score(source: ColumnMetadata, target: ColumnMetadata) -> float:
    return 1.0 if type_group(source.data_type) == type_group(target.data_type) else 0.35


def profile_similarity(source: ColumnMetadata, target: ColumnMetadata) -> float:
    if not source.profile or not target.profile:
        return 0.5

    unique_delta = abs(source.profile.unique_percentage - target.profile.unique_percentage) / 100
    null_delta = abs(source.profile.null_percentage - target.profile.null_percentage) / 100
    pattern = 1.0 if source.profile.data_pattern == target.profile.data_pattern else 0.45
    samples = fuzz.token_set_ratio(" ".join(map(str, source.profile.sample_values)), " ".join(map(str, target.profile.sample_values))) / 100
    return round(max(0, (1 - unique_delta) * 0.25 + (1 - null_delta) * 0.2 + pattern * 0.25 + samples * 0.3), 4)


def relationship_context_score(source: ColumnMetadata, target: ColumnMetadata) -> float:
    if source.primary_key and target.primary_key:
        return 1.0
    if source.foreign_key and target.foreign_key:
        return 0.95
    if source.primary_key == target.primary_key and source.foreign_key == target.foreign_key:
        return 0.75
    return 0.35


def match_columns(source_table: str, target_table: str, source_columns: list[ColumnMetadata], target_columns: list[ColumnMetadata]) -> list[ColumnMapping]:
    mappings: list[ColumnMapping] = []
    for source in source_columns:
        best: ColumnMapping | None = None
        for target in target_columns:
            semantic = semantic_similarity(normalize_name(source.name), normalize_name(target.name))
            text = fuzz.token_set_ratio(normalize_name(source.name), normalize_name(target.name)) / 100
            type_score = data_type_score(source, target)
            profile = profile_similarity(source, target)
            relationship = relationship_context_score(source, target)
            final = weighted_score(
                {
                    "semantic": semantic,
                    "text": text,
                    "type": type_score,
                    "profile": profile,
                    "relationship": relationship,
                },
                {"semantic": 0.3, "text": 0.2, "type": 0.18, "profile": 0.22, "relationship": 0.1},
            )
            reason = "Semantic match" if semantic >= text else "Name + type match"
            candidate = ColumnMapping(
                source_table=source_table,
                target_table=target_table,
                source_column=source.name,
                target_column=target.name,
                semantic_score=semantic,
                text_score=round(text, 4),
                data_type_score=type_score,
                data_profile_score=profile,
                relationship_score=relationship,
                final_confidence=final,
                reason=reason,
                evidence=[
                    EvidenceItem(label="Semantic meaning", score=semantic, detail="Embedding or fallback text-vector similarity between business names."),
                    EvidenceItem(label="Text similarity", score=round(text, 4), detail="RapidFuzz token similarity on normalized column names."),
                    EvidenceItem(label="Data compatibility", score=type_score, detail="Data types are compared by broad type family."),
                    EvidenceItem(label="Profile similarity", score=profile, detail="Null rate, uniqueness, pattern, and sample values are statistically similar."),
                    EvidenceItem(label="Relationship context", score=relationship, detail="Primary-key and foreign-key roles are compared."),
                ],
            )
            if best is None or candidate.final_confidence > best.final_confidence:
                best = candidate
        if best and best.final_confidence >= 0.45:
            mappings.append(best)

    return sorted(mappings, key=lambda item: item.final_confidence, reverse=True)
