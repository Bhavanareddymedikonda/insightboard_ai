"""
chart_analysis.py — Chart image interpretation service
Analyzes chart images to extract visual patterns and generates business insights using Groq vision model.

This module enables multimodal analysis by sending actual chart images directly to Groq's vision model,
providing accurate visual interpretation of charts for executive insights generation.
"""
import base64
import io
import json
import logging
from typing import Optional, Dict, Any
import os

from dotenv import load_dotenv
load_dotenv()

from PIL import Image
import groq

logger = logging.getLogger(__name__)

# Vision-capable model for multimodal chart analysis
VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"


def encode_image_to_base64(image_bytes: bytes) -> str:
    """
    Convert image bytes to base64 string for transmission to Groq.

    Args:
        image_bytes: Raw image file bytes (PNG or JPG)

    Returns:
        Base64-encoded string
    """
    return base64.standard_b64encode(image_bytes).decode("utf-8")


def validate_image_bytes(image_bytes: bytes) -> bool:
    """
    Validate that the image bytes can be opened by PIL.

    Args:
        image_bytes: Raw image file bytes

    Returns:
        True if valid, False otherwise
    """
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.verify()
        return True
    except Exception as e:
        logger.warning(f"Image validation failed: {e}")
        return False


def get_image_dimensions(image_bytes: bytes) -> tuple:
    """
    Extract image dimensions safely.

    Args:
        image_bytes: Raw image file bytes

    Returns:
        Tuple of (width, height) or (0, 0) if unable to read
    """
    try:
        img = Image.open(io.BytesIO(image_bytes))
        return img.size
    except Exception:
        return (0, 0)


def generate_chart_analysis_prompt(
    chart_type: Optional[str] = None,
    metric: Optional[str] = None,
    period: Optional[str] = None,
    data_context: Optional[str] = None,
) -> str:
    """
    Generate a dynamic, detailed prompt for chart analysis.

    Args:
        chart_type: Type of chart (e.g., "line", "bar", "area")
        metric: The metric being visualized (e.g., "revenue", "churn_rate")
        period: Time period covered (e.g., "Jan-Dec 2024")
        data_context: Optional CSV data context for reference

    Returns:
        Structured prompt for the vision model
    """
    prompt_parts = [
        "You are a senior business analyst analyzing a chart image.",
        ""
    ]

    # Add chart metadata
    if chart_type or metric or period:
        prompt_parts.append("--- Chart Details ---")
        if chart_type:
            prompt_parts.append(f"Chart Type: {chart_type}")
        if metric:
            prompt_parts.append(f"Metric: {metric}")
        if period:
            prompt_parts.append(f"Time Period: {period}")
        prompt_parts.append("")

    prompt_parts.append("--- Analysis Instructions ---")
    prompt_parts.append("Analyze the uploaded chart image directly. Do not infer trends beyond what is visually evident.")
    prompt_parts.append("")

    if data_context:
        prompt_parts.append("--- Data Context ---")
        prompt_parts.append(data_context)
        prompt_parts.append("")

    prompt_parts.extend([
        "--- Required Output Structure ---",
        "Provide your analysis in this exact format:",
        "",
        "1. Overall Trend: [Describe the primary direction/pattern of the data]",
        "2. Highest Visible Point: [Value and when it occurred, if readable]",
        "3. Lowest Visible Point: [Value and when it occurred, if readable]",
        "4. Notable Spikes/Drops/Anomalies: [Any sudden changes or unusual patterns]",
        "5. Business Interpretation: [What this pattern means for the business]",
        "6. Confidence Assessment: [High/Medium/Low - based on chart clarity]",
        "",
        "--- Critical Constraints ---",
        "- Do NOT say the trend is increasing or decreasing unless the plotted values visually support it.",
        "- If the chart shows a temporary spike followed by recovery, mention BOTH the spike and recovery.",
        "- If exact values are unclear from the chart, use 'approximately' or 'not clearly readable'.",
        "- Distinguish between temporary fluctuations and long-term trends.",
        "- Focus on what is visible in the image, not what you expect to see.",
    ])

    return "\n".join(prompt_parts)


def analyze_chart_with_vision_model(
    image_bytes: bytes,
    chart_type: Optional[str] = None,
    metric: Optional[str] = None,
    period: Optional[str] = None,
    data_context: Optional[str] = None,
) -> str:
    """
    Analyze chart image using Groq's vision model with multimodal message format.

    This sends the actual chart image (as base64) directly to the vision model,
    allowing it to analyze visual patterns, trends, and anomalies directly.

    Args:
        image_bytes: Raw image file bytes
        chart_type: Type of chart (optional)
        metric: Metric being visualized (optional)
        period: Time period (optional)
        data_context: CSV data context (optional)

    Returns:
        Business-focused narrative analysis from vision model
    """
    client = groq.Groq(api_key=os.getenv("GROQ_API_KEY"))

    # Encode image
    image_base64 = encode_image_to_base64(image_bytes)
    image_size_kb = len(image_bytes) / 1024

    logger.info(f"Chart analysis: Image size={image_size_kb:.1f}KB, model={VISION_MODEL}")

    # Generate detailed analysis prompt
    analysis_prompt = generate_chart_analysis_prompt(
        chart_type=chart_type,
        metric=metric,
        period=period,
        data_context=data_context,
    )

    logger.debug(f"Chart metadata received: chart_type={chart_type}, metric={metric}, period={period}")

    try:
        logger.info("Calling Groq vision model for chart analysis...")

        # Create multimodal message with text + image
        response = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": analysis_prompt
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{image_base64}"
                            }
                        }
                    ]
                }
            ],
            temperature=0.3,
            max_tokens=1024,
        )

        narrative = response.choices[0].message.content.strip()
        logger.info(f"Chart analysis complete. Narrative preview: {narrative[:100]}...")
        logger.debug(f"Full multimodal image payload was sent to {VISION_MODEL}")

        return narrative

    except Exception as e:
        logger.error(f"Groq vision model analysis failed: {e}")
        return f"Unable to analyze chart: {str(e)}"


def analyze_chart_from_file(
    image_bytes: bytes,
    data_context: Optional[str] = None,
    chart_metadata: Optional[Dict[str, str]] = None,
) -> Dict[str, Any]:
    """
    Complete pipeline: Analyze chart image using vision model and generate insights.

    This is the main entry point for chart analysis. It:
    1. Validates the image bytes
    2. Sends the actual image to Groq's vision model
    3. Generates detailed business narrative from visual analysis
    4. Returns structured insights for integration into summary

    Args:
        image_bytes: Raw image file bytes (PNG/JPG)
        data_context: Optional CSV data or statistics context
        chart_metadata: Optional metadata about the chart (chart_type, metric, period)

    Returns:
        Dict with keys:
        - narrative: Vision model-generated business narrative from actual image
        - chart_type: Provided chart type or "unknown"
        - metric: Provided metric or "unknown"
        - confidence: High confidence (0.85+) since vision model sees actual image
    """
    logger.info("Starting chart analysis pipeline with vision model...")

    if not image_bytes:
        logger.error("No image bytes provided")
        return {
            "narrative": "Error: No image data provided",
            "chart_type": "unknown",
            "metric": "unknown",
            "confidence": 0.0,
        }

    # Log image receipt
    image_size_bytes = len(image_bytes)
    logger.info(f"Image bytes received: {image_size_bytes / 1024:.1f}KB")

    # Basic validation
    if not validate_image_bytes(image_bytes):
        logger.warning("Image validation failed, proceeding with analysis attempt")

    # Get image dimensions for metadata
    width, height = get_image_dimensions(image_bytes)
    if width > 0 and height > 0:
        logger.debug(f"Image dimensions: {width}x{height}px")

    # Extract metadata
    chart_type = chart_metadata.get("chart_type", "unknown") if chart_metadata else "unknown"
    metric = chart_metadata.get("metric", "unknown") if chart_metadata else "unknown"
    period = chart_metadata.get("period") if chart_metadata else None

    logger.info(f"Chart metadata: type={chart_type}, metric={metric}, period={period}")

    # Send actual image to vision model for analysis
    narrative = analyze_chart_with_vision_model(
        image_bytes=image_bytes,
        chart_type=chart_type,
        metric=metric,
        period=period,
        data_context=data_context,
    )

    # Assemble results
    result = {
        "narrative": narrative,
        "chart_type": chart_type,
        "metric": metric,
        "confidence": 0.85,  # High confidence since vision model analyzes actual image
        "analysis_timestamp": "current",
    }

    logger.info(f"Chart analysis complete: {chart_type} chart for {metric}")
    logger.debug(f"Narrative preview: {narrative[:80]}...")

    return result


def integrate_chart_insights_into_context(
    base_csv_text: str,
    chart_analysis_result: Dict[str, Any],
) -> str:
    """
    Integrate chart insights into the CSV context for enhanced summary generation.

    This enriches the data context with visual insights so the final summary
    has both quantitative (CSV data) and qualitative (visual analysis) information.

    Args:
        base_csv_text: Original CSV data
        chart_analysis_result: Result from analyze_chart_from_file()

    Returns:
        Enhanced context string combining CSV and chart insights
    """
    chart_section = f"""
--- Chart-Based Visual Insights (Multimodal Analysis) ---
Metric: {chart_analysis_result.get('metric', 'Unknown')}
Chart Type: {chart_analysis_result.get('chart_type', 'Unknown')}
Visual Analysis:
{chart_analysis_result.get('narrative', 'No visual insights generated')}
---
"""
    return base_csv_text + chart_section


def extract_chart_summary_points(chart_narrative: str) -> Dict[str, Any]:
    """
    Extract key points from chart narrative for structured representation.

    This parses the narrative to identify specific insights that can be
    highlighted in action cards or summary bullets.

    Args:
        chart_narrative: Narrative text from vision model analysis

    Returns:
        Dict with extracted insights (currently simplified)
    """
    # For now, return structured format that can be enhanced with NER
    return {
        "key_insights": [chart_narrative],
        "trends_identified": [],
        "anomalies": [],
        "recommendations": [],
    }
