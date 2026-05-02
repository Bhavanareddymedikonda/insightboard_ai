// ChartUploadComponent.jsx — Multimodal chart image upload and analysis
// Enables users to upload chart images for visual insight generation via Groq

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Spinner } from './Spinner'
import { analyzeChart } from '../api'

export default function ChartUploadComponent({
  onChartAnalysisComplete,
  csvText,
  stats,
}) {
  const [chartImage, setChartImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [chartInsight, setChartInsight] = useState(null)
  const [error, setError] = useState(null)
  const [chartMetadata, setChartMetadata] = useState({
    chart_type: 'line',
    metric_name: 'revenue',
    period: 'Jan-Dec 2024',
  })

  // Handle file drop/select
  const onDrop = useCallback((accepted, rejected) => {
    setError(null)
    if (rejected.length > 0) {
      setError('Only PNG/JPG images are accepted.')
      return
    }

    const file = accepted[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target.result
      setChartImage(base64)
      setImagePreview(base64)
      setChartInsight(null)  // Clear previous analysis
    }
    reader.readAsDataURL(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'] },
    maxFiles: 1,
  })

  // Analyze chart with Groq
  const handleAnalyzeChart = async () => {
    if (!chartImage) {
      setError('Please select a chart image first.')
      return
    }

    setAnalyzing(true)
    setError(null)

    try {
      // Prepare data context from CSV stats
      let dataContext = ''
      if (stats && stats.length > 0) {
        dataContext = `Data Summary:\n`
        stats.slice(0, 5).forEach(s => {
          dataContext += `${s.column}: mean=${s.mean}, max=${s.max}, min=${s.min}\n`
        })
      }

      const response = await analyzeChart(chartImage, {
        chart_type: chartMetadata.chart_type,
        metric_name: chartMetadata.metric_name,
        period: chartMetadata.period,
        data_context: dataContext,
      })

      if (response.success && response.insight) {
        setChartInsight(response.insight)
        // Notify parent component
        if (onChartAnalysisComplete) {
          onChartAnalysisComplete(response.insight)
        }
      } else {
        setError(response.error || 'Failed to analyze chart')
      }
    } catch (e) {
      setError(`Analysis error: ${e.message}`)
    } finally {
      setAnalyzing(false)
    }
  }

  const handleClearChart = () => {
    setChartImage(null)
    setImagePreview(null)
    setChartInsight(null)
    setError(null)
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div>
        <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-2">
          <span>📊</span> Multimodal Chart Analysis
        </h3>
        <p className="text-xs text-slate-500">
          Upload a chart image for Groq-powered visual insight generation.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="glass-sm p-3 border border-red-500/30 rounded-lg flex items-start gap-2">
          <span className="text-red-400 text-lg shrink-0">⚠️</span>
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      {/* Dropzone */}
      {!imagePreview && (
        <div
          {...getRootProps()}
          className={`dropzone p-6 text-center cursor-pointer transition-all ${
            isDragActive ? 'border-brand-500 bg-brand-600/10' : ''
          }`}
        >
          <input {...getInputProps()} />
          <div className="text-2xl mb-2">{isDragActive ? '📊' : '📁'}</div>
          <p className="text-xs text-slate-300 font-medium">
            {isDragActive ? 'Drop your chart here…' : 'Drag & drop a chart image, or click to browse'}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">PNG or JPG • Max 5 MB</p>
        </div>
      )}

      {/* Image preview and metadata */}
      {imagePreview && (
        <div className="glass-sm p-4 space-y-4">
          {/* Image preview */}
          <div className="border border-slate-700/50 rounded-lg overflow-hidden">
            <img
              src={imagePreview}
              alt="Chart preview"
              className="w-full h-48 object-cover"
            />
          </div>

          {/* Metadata inputs */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                Chart Type
              </label>
              <select
                value={chartMetadata.chart_type}
                onChange={(e) =>
                  setChartMetadata({ ...chartMetadata, chart_type: e.target.value })
                }
                className="w-full text-xs bg-surface-800 border border-slate-700/50 rounded-lg px-2 py-1.5 text-slate-300"
              >
                <option value="line">Line</option>
                <option value="bar">Bar</option>
                <option value="area">Area</option>
                <option value="scatter">Scatter</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                Metric
              </label>
              <input
                type="text"
                value={chartMetadata.metric_name}
                onChange={(e) =>
                  setChartMetadata({ ...chartMetadata, metric_name: e.target.value })
                }
                placeholder="e.g., revenue"
                className="w-full text-xs bg-surface-800 border border-slate-700/50 rounded-lg px-2 py-1.5 text-slate-300 placeholder-slate-600"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                Period
              </label>
              <input
                type="text"
                value={chartMetadata.period}
                onChange={(e) =>
                  setChartMetadata({ ...chartMetadata, period: e.target.value })
                }
                placeholder="e.g., Jan-Dec 2024"
                className="w-full text-xs bg-surface-800 border border-slate-700/50 rounded-lg px-2 py-1.5 text-slate-300 placeholder-slate-600"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleAnalyzeChart}
              disabled={analyzing}
              className="flex-1 btn-primary py-2 rounded-lg text-white font-semibold text-xs flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <><Spinner size="sm" label="" /><span>Analyzing…</span></>
              ) : (
                <><span>🔍</span><span>Analyze with Groq</span></>
              )}
            </button>

            <button
              onClick={handleClearChart}
              disabled={analyzing}
              className="px-4 py-2 btn-secondary rounded-lg text-xs font-medium"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Analysis results */}
      {chartInsight && (
        <div className="glass-sm p-4 border border-cyan-500/30 rounded-lg space-y-2 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-cyan-400">✓</span>
            <span className="text-xs font-bold text-slate-300">Chart Analysis Complete</span>
          </div>

          <div>
            <p className="text-[10px] text-slate-500 font-semibold uppercase mb-1">Insights</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {chartInsight.narrative}
            </p>
          </div>

          <div className="flex items-center gap-3 text-[10px] pt-2 border-t border-slate-700/30">
            <span>
              <span className="text-slate-500">Type:</span>
              <span className="text-slate-300 ml-1 font-mono">{chartInsight.chart_type}</span>
            </span>
            <span>
              <span className="text-slate-500">Metric:</span>
              <span className="text-slate-300 ml-1 font-mono">{chartInsight.metric}</span>
            </span>
            <span>
              <span className="text-slate-500">Confidence:</span>
              <span className="text-slate-300 ml-1 font-mono">
                {(chartInsight.confidence * 100).toFixed(0)}%
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Info message */}
      {!imagePreview && !chartInsight && (
        <div className="glass-sm p-3 text-center">
          <p className="text-[10px] text-slate-500">
            Upload a chart from your analysis to enhance the executive summary with visual insights.
          </p>
        </div>
      )}
    </div>
  )
}
