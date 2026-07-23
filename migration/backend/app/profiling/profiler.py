import re
from typing import Any

import pandas as pd
from sqlalchemy import text
from sqlalchemy.engine import Engine

from app.models.schemas import ColumnMetadata, ColumnProfile


def infer_pattern(values: list[Any], column_name: str) -> str:
    name = column_name.lower()
    string_values = [str(value) for value in values if value is not None]
    if "date" in name or name in {"dob", "birth_date"}:
        return "date"
    if "phone" in name or "mobile" in name:
        return "phone"
    if "name" in name:
        return "name"
    if string_values and all(re.fullmatch(r"[A-Z]?\d+", value) for value in string_values):
        return "identifier"
    return "mixed"


def profile_dataframe_column(name: str, data_type: str, row_count: int, series: pd.Series) -> ColumnProfile:
    clean = series.dropna()
    unique_count = int(clean.nunique()) if not clean.empty else 0
    null_count = int(series.isna().sum())
    samples = clean.astype(str).head(5).tolist()
    numeric = pd.to_numeric(clean, errors="coerce")

    return ColumnProfile(
        column_name=name,
        data_type=data_type,
        row_count=row_count,
        null_count=null_count,
        null_percentage=round((null_count / row_count) * 100, 2) if row_count else 0,
        unique_count=unique_count,
        unique_percentage=round((unique_count / row_count) * 100, 2) if row_count else 0,
        sample_values=samples,
        minimum_value=str(clean.min()) if not clean.empty else None,
        maximum_value=str(clean.max()) if not clean.empty else None,
        average_value=round(float(numeric.mean()), 2) if numeric.notna().any() else None,
        average_string_length=round(float(clean.astype(str).str.len().mean()), 2) if not clean.empty else None,
        data_pattern=infer_pattern(samples, name),
    )


def profile_table(engine: Engine, table_name: str, columns: list[ColumnMetadata], row_count: int, sample_size: int = 200) -> list[ColumnMetadata]:
    try:
        if engine.dialect.name == "mssql":
            query = text(f'SELECT TOP {sample_size} * FROM "{table_name}"')
        else:
            query = text(f'SELECT * FROM "{table_name}" LIMIT {sample_size}')
        with engine.connect() as db:
            frame = pd.read_sql(query, db)
    except Exception:
        return columns

    profiled: list[ColumnMetadata] = []
    for column in columns:
        if column.name in frame:
            column.profile = profile_dataframe_column(column.name, column.data_type, row_count, frame[column.name])
        profiled.append(column)
    return profiled
