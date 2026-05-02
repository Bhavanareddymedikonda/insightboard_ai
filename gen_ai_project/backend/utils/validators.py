"""
validators.py — CSV validation utilities
Handles schema detection, missing value imputation, and type coercion.
"""
import io
import pandas as pd
import numpy as np
from typing import Tuple


REQUIRED_MIN_ROWS = 3
REQUIRED_MIN_COLS = 2


def parse_csv_text(csv_text: str) -> Tuple[pd.DataFrame, list[str]]:
    """
    Parse raw CSV text into a DataFrame.
    Returns (df, warnings) where warnings is a list of data quality notes.
    """
    warnings = []

    try:
        df = pd.read_csv(io.StringIO(csv_text.strip()))
    except Exception as e:
        raise ValueError(f"Unable to parse CSV: {e}")

    if df.empty:
        raise ValueError("CSV file is empty.")
    if len(df) < REQUIRED_MIN_ROWS:
        warnings.append(f"Dataset has only {len(df)} rows — statistical results may be unreliable.")
    if len(df.columns) < REQUIRED_MIN_COLS:
        raise ValueError("CSV must have at least 2 columns.")

    # Clean column names
    df.columns = [c.strip().replace(" ", "_").lower() for c in df.columns]

    # Attempt numeric coercion for all non-first columns
    for col in df.columns[1:]:
        original_dtype = df[col].dtype
        coerced = pd.to_numeric(df[col], errors="coerce")
        null_count = coerced.isna().sum() - df[col].isna().sum()
        if null_count > 0:
            warnings.append(f"Column '{col}': {null_count} non-numeric value(s) replaced with NaN.")
        df[col] = coerced

    # Impute missing numeric values with column mean
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        if df[col].isna().any():
            col_mean = df[col].mean()
            df[col].fillna(col_mean, inplace=True)
            warnings.append(f"Column '{col}': missing values filled with mean ({col_mean:.2f}).")

    return df, warnings


def validate_schema(df: pd.DataFrame) -> list[str]:
    """Additional schema-level validations. Returns warning strings."""
    issues = []
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if len(numeric_cols) == 0:
        issues.append("No numeric columns detected — analysis will be limited.")
    for col in numeric_cols:
        if (df[col] < 0).any():
            issues.append(f"Column '{col}' contains negative values — verify data integrity.")
    return issues
