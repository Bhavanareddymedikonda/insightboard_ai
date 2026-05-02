import os
import json
import time
import logging
from typing import Optional, Dict, Any, List

from dotenv import load_dotenv
load_dotenv()

from groq import Groq

groq_api_key = os.getenv("GROQ_API_KEY")

if not groq_api_key:
    raise ValueError("GROQ_API_KEY not found in environment")

client = Groq(api_key=groq_api_key)

# Vision-capable model for multimodal analysis
SUMMARY_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"



logger = logging.getLogger(__name__)

# ── System prompt template ────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are a senior executive business analyst at a Fortune 500 company.

You will receive structured KPI data and must analyze it rigorously.

Generate:
1. A concise executive summary (3-4 sentences) highlighting the overall business performance
2. Highlight best and worst performing periods with specific figures
3. Identify key risks, trends, and anomalies
4. Provide exactly 4 specific, data-driven, actionable recommendations with clear business rationale

CRITICAL: You MUST return ONLY valid JSON in this EXACT format — no markdown, no explanation, no extra text:
{
  "summary": "<executive summary string>",
  "actions": [
    "<recommendation 1>",
    "<recommendation 2>",
    "<recommendation 3>",
    "<recommendation 4>"
  ],
  "follow_up_queries": [
    "<follow-up question 1>",
    "<follow-up question 2>",
    "<follow-up question 3>"
  ]
}"""


def build_user_prompt(csv_text: str, stats: Optional[List[Dict]] = None, anomalies: Optional[List[Dict]] = None) -> str:
    """Compose the user message with data context."""
    parts = [f"KPI Dataset:\n{csv_text}"]

    if stats:
        stats_text = json.dumps(stats, indent=2)
        parts.append(f"\nStatistical Summary:\n{stats_text}")

    if anomalies:
        anomaly_text = json.dumps(anomalies, indent=2)
        parts.append(f"\nDetected Anomalies:\n{anomaly_text}")

    parts.append("\nReturn ONLY the JSON response as specified.")
    return "\n".join(parts)


def _parse_json_response(text: str) -> Dict[str, Any]:
    """Robustly extract JSON from the model response."""
    text = text.strip()
    # Strip markdown code fences if present
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])
    return json.loads(text)


def generate_summary(
    csv_text: str,
    stats: Optional[List[Dict]] = None,
    anomalies: Optional[List[Dict]] = None,
    max_retries: int = 3,
) -> Dict[str, Any]:

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise EnvironmentError("GROQ_API_KEY is not set in environment variables.")

    user_message = build_user_prompt(csv_text, stats, anomalies)

    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Groq API call — attempt {attempt}/{max_retries} (model: {SUMMARY_MODEL})")


            response = client.chat.completions.create(
                model=SUMMARY_MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.3
            )

            raw = response.choices[0].message.content
            result = _parse_json_response(raw)

            # Validate expected keys
            for key in ("summary", "actions", "follow_up_queries"):
                if key not in result:
                    raise ValueError(f"Missing key '{key}' in Groq response")

            # Ensure 4 actions
            if len(result["actions"]) < 4:
                result["actions"] += ["Review the dataset for deeper insights."] * (4 - len(result["actions"]))
            result["actions"] = result["actions"][:4]

            # Ensure 3 follow-up queries
            defaults = [
                "What caused the highest revenue spike?",
                "Which metric is most strongly correlated with revenue?",
                "What operational changes drove anomaly periods?",
            ]

            if len(result.get("follow_up_queries", [])) < 3:
                result["follow_up_queries"] = (result.get("follow_up_queries", []) + defaults)[:3]

            return result

        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f"Attempt {attempt}: JSON parse error — {e}")
            if attempt == max_retries:
                raise RuntimeError(f"Groq returned invalid JSON after retries: {e}")
            time.sleep(1.5 * attempt)

        except Exception as e:
            logger.error(f"Attempt {attempt}: Groq API error — {e}")
            if attempt == max_retries:
                raise RuntimeError(f"Groq API failed after retries: {e}")
            
            # --- THE FIX: Check for 429 Rate Limit Errors ---
            error_msg = str(e)
            if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                logger.warning("Rate limit hit! Sleeping for 60 seconds to respect Free Tier quotas...")
                time.sleep(60) 
            else:
                # Fallback for 500, 502, 503, etc.
                time.sleep(2 * attempt)

# python -m venv venv
# venv\Scripts\activate
# uvicorn main:app --reload --port 8000
