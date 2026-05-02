"""
analysis.py — Statistical analysis service
Computes summary statistics and MoM growth from parsed CSV DataFrames.
"""
import pandas as pd
import numpy as np
from typing import List, Dict, Any, Tuple


def get_numeric_columns(df: pd.DataFrame) -> List[str]:
    """Return names of all numeric columns."""
    return df.select_dtypes(include=[np.number]).columns.tolist()


def compute_mom_growth(series: pd.Series) -> float | None:
    """Compute Month-over-Month (last vs second-to-last) growth %."""
    clean = series.dropna()
    if len(clean) < 2:
        return None
    last = clean.iloc[-1]
    prev = clean.iloc[-2]
    if prev == 0:
        return None
    return round(((last - prev) / abs(prev)) * 100, 2)


def compute_column_stats(df: pd.DataFrame, col: str) -> Dict[str, Any]:
    """Return summary stats for a single numeric column."""
    series = df[col].dropna()
    return {
        "column": col,
        "total": round(float(series.sum()), 4),
        "mean": round(float(series.mean()), 4),
        "min": round(float(series.min()), 4),
        "max": round(float(series.max()), 4),
        "std": round(float(series.std()), 4),
        "mom_growth": compute_mom_growth(series),
    }


def analyze_dataframe(df: pd.DataFrame) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Main entry: compute stats for all numeric columns.
    Returns (stats_list, preview_rows).
    """
    numeric_cols = get_numeric_columns(df)
    stats = [compute_column_stats(df, col) for col in numeric_cols]

    # Safe JSON-serializable preview (first 10 rows)
    preview_df = df.head(10).copy()
    for col in preview_df.columns:
        preview_df[col] = preview_df[col].astype(str)
    preview = preview_df.to_dict(orient="records")

    return stats, preview
