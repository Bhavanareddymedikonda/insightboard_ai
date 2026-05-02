"""
main.py — InsightBoard AI FastAPI Application Entry Point
Production-grade REST API for executive analytics and AI-powered insights.
"""
import os
import io
import logging
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, File, UploadFile, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from models.schemas import (
    AnalysisResponse,
    AnomalyResponse,
    SummaryRequest,
    SummaryResponse,
    ChartAnalysisRequest,
    ChartAnalysisResponse,
    ChartInsight,
    SummaryWithChartRequest,
)
from services.analysis import analyze_dataframe, get_numeric_columns
from services.anomalies import detect_anomalies
from services.llm import generate_summary
from services.chart_analysis import analyze_chart_from_file, integrate_chart_insights_into_context
from utils.validators import parse_csv_text, validate_schema

# ── Setup ─────────────────────────────────────────────────────────────────────
load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("InsightBoard AI backend starting up…")
    yield
    logger.info("InsightBoard AI backend shutting down.")


# ── App factory ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="InsightBoard AI — Executive Performance Narrator",
    description="Transform structured business KPI data into executive-level insights via AI.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend on any origin during dev; restrict in prod via env var
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
async def health():
    return {"status": "ok", "service": "InsightBoard AI"}


# ── 1. Upload & Analyse CSV ───────────────────────────────────────────────────
@app.post("/upload-csv", response_model=AnalysisResponse, tags=["Data"])
async def upload_csv(
    file: Optional[UploadFile] = File(default=None),
    csv_text: Optional[str] = Form(default=None),
):
    """
    Accept a CSV file upload OR raw CSV text.
    Returns summary statistics + MoM growth for all numeric columns.
    """
    # Resolve CSV source
    if file is not None:
        raw = (await file.read()).decode("utf-8", errors="replace")
    elif csv_text:
        raw = csv_text
    else:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide either a 'file' upload or 'csv_text' form field.",
        )

    # Parse & validate
    try:
        df, parse_warnings = parse_csv_text(raw)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    schema_warnings = validate_schema(df)
    all_warnings = parse_warnings + schema_warnings
    if all_warnings:
        logger.warning("Data quality warnings: %s", all_warnings)

    # Statistical analysis
    stats, preview = analyze_dataframe(df)

    return AnalysisResponse(
        columns=df.columns.tolist(),
        row_count=len(df),
        stats=stats,
        preview=preview,
        raw_csv=raw,
    )


# ── 2. Detect Anomalies ───────────────────────────────────────────────────────
@app.post("/detect-anomalies", response_model=AnomalyResponse, tags=["Analytics"])
async def detect_anomalies_endpoint(
    file: Optional[UploadFile] = File(default=None),
    csv_text: Optional[str] = Form(default=None),
):
    """
    Apply Z-score anomaly detection on numeric columns.
    Flags |z| > 1.5 as anomalies — classifies spikes, moderate drops, severe drops.
    """
    if file is not None:
        raw = (await file.read()).decode("utf-8", errors="replace")
    elif csv_text:
        raw = csv_text
    else:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide either a 'file' upload or 'csv_text' form field.",
        )

    try:
        df, _ = parse_csv_text(raw)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    anomalies = detect_anomalies(df)
    numeric_cols = get_numeric_columns(df)

    return AnomalyResponse(
        anomalies=anomalies,
        total_anomalies=len(anomalies),
        columns_analyzed=numeric_cols,
    )


# ── 2b. Analyze Chart Image (Multimodal Input) ──────────────────────────────
@app.post("/analyze-chart", response_model=ChartAnalysisResponse, tags=["AI"])
async def analyze_chart(payload: ChartAnalysisRequest):
    """
    Analyze a chart image and generate business insights using Groq.

    Multimodal endpoint that accepts chart images (PNG/JPG) and provides:
    - Visual pattern analysis (colors, trends, anomalies)
    - Groq-powered business narrative
    - Integration-ready insights for summary generation

    This enables chart-to-text explanation where visual patterns are
    converted into natural language business insights.
    """
    if not payload.image_base64:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="'image_base64' must not be empty.",
        )

    try:
        # Decode base64 image safely (remove data URL prefix if present)
        import base64
        image_data = payload.image_base64

        # Handle frontend Data URL format: data:image/png;base64,...
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        image_bytes = base64.b64decode(image_data)

        # Prepare metadata
        chart_metadata = {}
        if payload.chart_type:
            chart_metadata["chart_type"] = payload.chart_type
        if payload.metric_name:
            chart_metadata["metric"] = payload.metric_name
        if payload.period:
            chart_metadata["period"] = payload.period

        # Analyze chart
        analysis_result = analyze_chart_from_file(
            image_bytes=image_bytes,
            data_context=payload.data_context,
            chart_metadata=chart_metadata,
        )

        # Build response
        insight = ChartInsight(
            narrative=analysis_result.get("narrative", ""),
            chart_type=analysis_result.get("chart_type", "unknown"),
            metric=analysis_result.get("metric", "unknown"),
            confidence=analysis_result.get("confidence", 0.5),
        )

        return ChartAnalysisResponse(success=True, insight=insight)

    except Exception as e:
        logger.error(f"Chart analysis failed: {e}")
        return ChartAnalysisResponse(
            success=False,
            error=f"Chart analysis failed: {str(e)}"
        )


# ── 3. Generate AI Executive Summary ─────────────────────────────────────────
@app.post("/generate-summary", response_model=SummaryResponse, tags=["AI"])
async def generate_summary_endpoint(payload: SummaryWithChartRequest):
    """
    Call Groq to generate an executive summary + 4 action cards
    + 3 follow-up query prompts from the provided KPI data.

    Optional: Include chart insights for enhanced multimodal analysis.
    When chart insights are provided, they are integrated into the context
    to create summaries that combine both quantitative and visual patterns.
    """
    if not payload.csv_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="'csv_text' must not be empty.",
        )

    try:
        # If chart insights are available, integrate them into context
        csv_context = payload.csv_text
        if payload.chart_insights:
            chart_insight = payload.chart_insights
            chart_context = f"""
--- Chart-Based Visual Insights (Multimodal Analysis) ---
Chart Type: {chart_insight.chart_type}
Metric: {chart_insight.metric}
Visual Pattern Analysis:
{chart_insight.narrative}
---"""
            csv_context = payload.csv_text + chart_context

        result = generate_summary(
            csv_text=csv_context,
            stats=payload.stats,
            anomalies=payload.anomalies,
        )
    except EnvironmentError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))

    return SummaryResponse(
        summary=result["summary"],
        actions=result["actions"],
        follow_up_queries=result.get("follow_up_queries", []),
    )


# ── Global error handler ──────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.exception("Unhandled exception: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again."},
    )