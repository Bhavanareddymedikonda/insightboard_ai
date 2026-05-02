// api.js — Centralized API client for InsightBoard AI backend

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

async function handleResponse(res) {
  if (!res.ok) {
    let message = `HTTP ${res.status}`
    try {
      const err = await res.json()
      message = err.detail || JSON.stringify(err)
    } catch (_) {}
    throw new Error(message)
  }
  return res.json()
}

/**
 * Upload CSV text to the analysis endpoint.
 * @param {string} csvText - Raw CSV string
 * @returns {Promise<AnalysisResponse>}
 */
export async function uploadCsv(csvText) {
  const form = new FormData()
  form.append('csv_text', csvText)
  const res = await fetch(`${BASE_URL}/upload-csv`, { method: 'POST', body: form })
  return handleResponse(res)
}

/**
 * Detect anomalies in CSV text.
 * @param {string} csvText
 * @returns {Promise<AnomalyResponse>}
 */
export async function detectAnomalies(csvText) {
  const form = new FormData()
  form.append('csv_text', csvText)
  const res = await fetch(`${BASE_URL}/detect-anomalies`, { method: 'POST', body: form })
  return handleResponse(res)
}

/**
 * Generate AI executive summary.
 * @param {string} csvText
 * @param {Array} stats
 * @param {Array} anomalies
 * @param {Object} chartInsights - Optional chart analysis results
 * @returns {Promise<SummaryResponse>}
 */
export async function generateSummary(csvText, stats = [], anomalies = [], chartInsights = null) {
  const payload = { csv_text: csvText, stats, anomalies }
  if (chartInsights) {
    payload.chart_insights = chartInsights
  }
  const res = await fetch(`${BASE_URL}/generate-summary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}

/**
 * Analyze a chart image using Groq multimodal analysis.
 * @param {string} imageBase64 - Base64-encoded image
 * @param {Object} metadata - { chart_type, metric_name, period, data_context }
 * @returns {Promise<ChartAnalysisResponse>}
 */
export async function analyzeChart(imageBase64, metadata = {}) {
  const payload = {
    image_base64: imageBase64,
    chart_type: metadata.chart_type || null,
    metric_name: metadata.metric_name || null,
    period: metadata.period || null,
    data_context: metadata.data_context || null,
  }
  const res = await fetch(`${BASE_URL}/analyze-chart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}
