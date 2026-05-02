// App.jsx — InsightBoard AI main application shell
import { useState } from 'react'
import Header from './components/Header'
import TabNav from './components/TabNav'
import DataInputTab from './tabs/DataInputTab'
import AnalysisTab from './tabs/AnalysisTab'
import SummaryTab from './tabs/SummaryTab'
import { uploadCsv, detectAnomalies } from './api'

const TABS = [
  { id: 'input',    icon: '📂', label: 'Data Input'   },
  { id: 'analysis', icon: '📊', label: 'Analysis'     },
  { id: 'summary',  icon: '✨', label: 'AI Summary'   },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('input')

  // Shared state across tabs
  const [csvText, setCsvText]               = useState('')
  const [analysisData, setAnalysisData]     = useState(null)
  const [anomalyData, setAnomalyData]       = useState(null)
  const [loadingAnalysis, setLoadingAnalysis]   = useState(false)
  const [loadingAnomalies, setLoadingAnomalies] = useState(false)
  const [globalError, setGlobalError]       = useState('')

  /**
   * Master orchestrator: called when user clicks "Run Analysis" on Tab 1.
   * Runs /upload-csv and /detect-anomalies in parallel, then switches to Tab 2.
   */
  const handleAnalyse = async (rawCsv) => {
    setCsvText(rawCsv)
    setGlobalError('')
    setAnalysisData(null)
    setAnomalyData(null)
    setLoadingAnalysis(true)
    setLoadingAnomalies(true)
    setActiveTab('analysis')   // navigate early so user sees loading state

    // Run both requests concurrently
    const [analysisResult, anomalyResult] = await Promise.allSettled([
      uploadCsv(rawCsv),
      detectAnomalies(rawCsv),
    ])

    if (analysisResult.status === 'fulfilled') {
      setAnalysisData(analysisResult.value)
    } else {
      setGlobalError(`Analysis failed: ${analysisResult.reason?.message || 'Unknown error'}`)
    }
    setLoadingAnalysis(false)

    if (anomalyResult.status === 'fulfilled') {
      setAnomalyData(anomalyResult.value)
    } else {
      console.warn('Anomaly detection failed:', anomalyResult.reason?.message)
    }
    setLoadingAnomalies(false)
  }

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col">
      {/* Background mesh gradient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 20% 10%, rgba(99,102,241,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 90%, rgba(139,92,246,0.07) 0%, transparent 60%),
            radial-gradient(ellipse 50% 30% at 50% 50%, rgba(34,211,238,0.04) 0%, transparent 70%)
          `,
        }}
      />

      <Header />

      <main className="flex-1 relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Global error banner */}
        {globalError && (
          <div className="mb-6 glass border border-red-500/30 p-4 rounded-xl flex items-center gap-3 animate-fade-in">
            <span className="text-red-400 text-xl shrink-0">⚠️</span>
            <p className="text-sm text-red-300">{globalError}</p>
            <button
              className="ml-auto text-slate-500 hover:text-slate-300 text-sm"
              onClick={() => setGlobalError('')}
            >✕</button>
          </div>
        )}

        {/* Hero — only show on first visit */}
        {activeTab === 'input' && !csvText && (
          <div className="mb-10 text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 glass-sm px-4 py-2 rounded-full text-xs text-brand-400 font-semibold mb-4 border border-brand-500/20">
              <span className="dot dot-brand animate-pulse-slow" />
              Powered by Anthropic Claude · Z-Score Analytics · Real-time KPIs
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4 leading-tight">
              InsightBoard AI
            </h1>
            <p className="text-slate-400 max-w-2xl mx-auto text-base leading-relaxed">
              Transform your business KPI data into executive-level insights, anomaly detection, and AI-powered recommendations — in seconds.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {[
                '📊 Statistical Analysis', '🔍 Anomaly Detection', '🤖 AI Narratives',
                '📈 MoM Growth', '⚡ Real-time Charts', '💬 Prompt Chaining',
              ].map((f) => (
                <span key={f} className="glass-sm px-3 py-1 text-xs text-slate-400 font-medium rounded-full border border-slate-700/40">
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tab navigation */}
        <div className="flex justify-center mb-8">
          <TabNav tabs={TABS} active={activeTab} onChange={setActiveTab} />
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'input' && (
            <DataInputTab onAnalyse={handleAnalyse} loading={loadingAnalysis || loadingAnomalies} />
          )}
          {activeTab === 'analysis' && (
            <AnalysisTab
              analysisData={analysisData}
              anomalyData={anomalyData}
              loadingAnalysis={loadingAnalysis}
              loadingAnomalies={loadingAnomalies}
            />
          )}
          {activeTab === 'summary' && (
            <SummaryTab
              csvText={csvText}
              stats={analysisData?.stats || []}
              anomalies={anomalyData?.anomalies || []}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/60 py-4 text-center">
        <p className="text-xs text-slate-600 font-mono">
          InsightBoard AI · Built with FastAPI + React + Claude ·
          <span className="text-brand-500 ml-1">Executive Performance Narrator</span>
        </p>
      </footer>
    </div>
  )
}
