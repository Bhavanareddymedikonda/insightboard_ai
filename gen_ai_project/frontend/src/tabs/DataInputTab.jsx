// DataInputTab.jsx — Tab 1: CSV upload, paste input, and sample datasets
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { SAMPLES } from '../sampleData'
import { Spinner } from '../components/Spinner'

export default function DataInputTab({ onAnalyse, loading }) {
  const [csvText, setCsvText]     = useState('')
  const [activeSample, setActiveSample] = useState(null)
  const [fileError, setFileError] = useState('')

  // ── Dropzone ──────────────────────────────────────────────────────
  const onDrop = useCallback((accepted, rejected) => {
    setFileError('')
    if (rejected.length > 0) {
      setFileError('Only .csv files are accepted.')
      return
    }
    const file = accepted[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setCsvText(e.target.result)
      setActiveSample(null)
    }
    reader.readAsText(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  })

  // ── Sample loader ─────────────────────────────────────────────────
  const loadSample = (key) => {
    setCsvText(SAMPLES[key].csv)
    setActiveSample(key)
    setFileError('')
  }

  // ── Preview rows ──────────────────────────────────────────────────
  const previewLines = csvText.trim().split('\n').slice(0, 6)

  const handleSubmit = () => {
    if (!csvText.trim()) return
    onAnalyse(csvText)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Data Input</h2>
        <p className="text-sm text-slate-400">Upload a CSV file, paste raw data, or load a sample dataset to begin analysis.</p>
      </div>

      {/* Sample dataset cards */}
      <div>
        <p className="text-xs text-slate-500 uppercase tracking-widest mb-3 font-semibold">Quick Start — Sample Datasets</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Object.entries(SAMPLES).map(([key, s]) => (
            <button
              key={key}
              id={`sample-${key}`}
              onClick={() => loadSample(key)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 group
                ${activeSample === key
                  ? 'border-brand-500 bg-brand-600/20 glow-brand'
                  : 'border-slate-700/60 bg-surface-800/50 hover:border-brand-500/50 hover:bg-brand-600/10'}`}
            >
              <div className="text-lg mb-1">{s.label.split(' ')[0]}</div>
              <div className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                {s.label.slice(2)}
              </div>
              <div className="text-xs text-slate-500 mt-1 leading-relaxed">{s.description}</div>
              {activeSample === key && (
                <div className="mt-2 flex items-center gap-1 text-[11px] text-brand-400 font-semibold">
                  <span>✓</span> Loaded
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <hr className="flex-1 border-slate-700/50" />
        <span className="text-xs text-slate-600 font-semibold">OR</span>
        <hr className="flex-1 border-slate-700/50" />
      </div>

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`dropzone p-8 text-center cursor-pointer ${isDragActive ? 'active' : ''}`}
      >
        <input {...getInputProps()} id="csv-file-input" />
        <div className="text-3xl mb-3">{isDragActive ? '📂' : '📁'}</div>
        <p className="text-sm text-slate-300 font-medium">
          {isDragActive ? 'Drop your CSV here…' : 'Drag & drop a CSV file, or click to browse'}
        </p>
        <p className="text-xs text-slate-600 mt-1">.csv or .txt • Max 10 MB</p>
        {fileError && <p className="text-xs text-red-400 mt-2 font-medium">⚠ {fileError}</p>}
      </div>

      {/* Text area */}
      <div>
        <label className="text-xs text-slate-500 uppercase tracking-widest font-semibold block mb-2" htmlFor="csv-textarea">
          Paste CSV Data
        </label>
        <textarea
          id="csv-textarea"
          value={csvText}
          onChange={(e) => { setCsvText(e.target.value); setActiveSample(null) }}
          placeholder={`month,revenue,units_sold\nJan-2024,142500,1840\nFeb-2024,128300,1620\n…`}
          rows={8}
          className="w-full bg-surface-800 border border-slate-700/60 rounded-xl px-4 py-3 text-sm font-mono
            text-slate-300 placeholder-slate-600 focus:outline-none focus:border-brand-500/60
            focus:ring-1 focus:ring-brand-500/30 resize-none transition-all"
          spellCheck={false}
        />
        <div className="flex justify-between mt-1">
          <span className="text-[11px] text-slate-600 font-mono">{csvText.trim().split('\n').filter(Boolean).length} rows</span>
          {csvText && (
            <button
              className="text-[11px] text-slate-500 hover:text-red-400 transition-colors"
              onClick={() => { setCsvText(''); setActiveSample(null) }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* CSV Preview */}
      {csvText && (
        <div className="glass-sm overflow-hidden">
          <div className="px-4 py-2 border-b border-slate-700/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-semibold">Preview (first 6 rows)</span>
          </div>
          <div className="overflow-x-auto">
            <pre className="text-[11px] font-mono text-slate-400 p-4 leading-relaxed">
              {previewLines.join('\n')}
            </pre>
          </div>
        </div>
      )}

      {/* Action button */}
      <button
        id="btn-analyse"
        disabled={!csvText.trim() || loading}
        onClick={handleSubmit}
        className="btn-primary w-full py-3.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        {loading ? (
          <><Spinner size="sm" label="" /><span>Analysing…</span></>
        ) : (
          <><span>⚡</span><span>Run Analysis</span></>
        )}
      </button>
    </div>
  )
}
