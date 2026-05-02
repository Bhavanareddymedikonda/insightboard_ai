"""
anomalies.py — Z-score anomaly detection service
Flags data points where |z| > 1.5 as anomalies.
Classifies them as spike / moderate_drop / severe_drop with color coding.
"""
import pandas as pd
import numpy as np
from typing import List, Dict, Any


ANOMALY_THRESHOLD = 1.5
SEVERE_THRESHOLD = 2.5


def _severity(z: float) -> tuple[str, str]:
    """
    Returns (anomaly_type, severity_color) based on z-score.
    """
    if z > 0:
        return "spike", "green"
    elif abs(z) >= SEVERE_THRESHOLD:
        return "severe_drop", "red"
    else:
        return "moderate_drop", "amber"


def detect_anomalies(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """
    Detect anomalies across all numeric columns using Z-score.
    Returns a list of anomaly records.
    """
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    label_col = df.columns[0] if len(df.columns) > 0 else None
    anomalies: List[Dict[str, Any]] = []

    for col in numeric_cols:
        series = df[col].dropna()
        if len(series) < 3:
            continue  # Not enough data for meaningful stats

        mean = series.mean()
        std = series.std()

        if std == 0:
            continue  # No variation → no anomalies

        z_scores = (series - mean) / std

        for idx in series.index:
            z = float(z_scores.loc[idx])
            if abs(z) > ANOMALY_THRESHOLD:
                value = float(series.loc[idx])
                deviation_pct = round(((value - mean) / abs(mean)) * 100, 2) if mean != 0 else 0.0
                anomaly_type, severity = _severity(z)

                # Get human-readable period label from first column
                period = str(df[label_col].iloc[idx]) if label_col and label_col != col else str(idx)

                anomalies.append({
                    "column": col,
                    "row_index": int(idx),
                    "value": round(value, 4),
                    "z_score": round(z, 4),
                    "deviation_pct": deviation_pct,
                    "anomaly_type": anomaly_type,
                    "severity": severity,
                    "period": period,
                })

    return anomalies
