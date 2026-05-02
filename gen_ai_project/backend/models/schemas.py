from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class ColumnStats(BaseModel):
    column: str
    total: float
    mean: float
    min: float
    max: float
    std: float
    mom_growth: Optional[float] = None  # Month-over-Month growth %


class AnalysisResponse(BaseModel):
    columns: List[str]
    row_count: int
    stats: List[ColumnStats]
    preview: List[Dict[str, Any]]
    raw_csv: str


class AnomalyItem(BaseModel):
    column: str
    row_index: int
    value: float
    z_score: float
    deviation_pct: float
    anomaly_type: str   # "spike" | "moderate_drop" | "severe_drop"
    severity: str       # "green" | "amber" | "red"
    period: Optional[str] = None  # label from first column if present


class AnomalyResponse(BaseModel):
    anomalies: List[AnomalyItem]
    total_anomalies: int
    columns_analyzed: List[str]


class SummaryRequest(BaseModel):
    csv_text: str
    stats: Optional[List[Dict[str, Any]]] = None
    anomalies: Optional[List[Dict[str, Any]]] = None


class ActionCard(BaseModel):
    title: str
    description: str


class SummaryResponse(BaseModel):
    summary: str
    actions: List[str]
    follow_up_queries: List[str]


# ── Chart Analysis Models ─────────────────────────────────────────────────
class ChartAnalysisRequest(BaseModel):
    """Request for chart image analysis - multimodal input."""
    image_base64: str  # Base64-encoded image (PNG/JPG)
    chart_type: Optional[str] = None  # "line", "bar", "area", "scatter"
    metric_name: Optional[str] = None  # e.g., "revenue", "churn_rate"
    period: Optional[str] = None  # e.g., "Jan-Dec 2024"
    data_context: Optional[str] = None  # Optional CSV data for context


class ChartInsight(BaseModel):
    """Visual insights extracted from chart image."""
    narrative: str  # Business-friendly description of visual patterns
    chart_type: str
    metric: str
    confidence: float  # 0-1 confidence in analysis


class ChartAnalysisResponse(BaseModel):
    """Response from chart image analysis endpoint."""
    success: bool
    insight: Optional[ChartInsight] = None
    error: Optional[str] = None


# ── Enhanced Summary Request with Chart ───────────────────────────────────
class SummaryWithChartRequest(BaseModel):
    """Request for summary generation with optional chart insights."""
    csv_text: str
    stats: Optional[List[Dict[str, Any]]] = None
    anomalies: Optional[List[Dict[str, Any]]] = None
    chart_insights: Optional[ChartInsight] = None  # NEW: Chart analysis results
