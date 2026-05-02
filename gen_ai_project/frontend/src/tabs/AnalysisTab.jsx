// AnalysisTab.jsx — Tab 2: KPI cards, line chart, and anomaly panel
import KpiCard from '../components/KpiCard'
import LineChart from '../components/LineChart'
import AnomalyPanel from '../components/AnomalyPanel'
import { SkeletonCard, SkeletonChart } from '../components/Spinner'

const KPI_COLORS = ['brand', 'cyan', 'violet', 'emerald']
const KPI_ICONS  = ['💰', '📊', '📉', '📈', '🎯', '🛒', '👥', '⭐']

function formatValue(val, col) {
  if (val === null || val === undefined) return '—'
  const n = Number(val)
  if (isNaN(n)) return val
  const colLower = col.toLowerCase()
  if (colLower.includes('rate') || colLower.includes('pct') || colLower.includes('churn') || colLower.includes('conversion')) {
    return `${n.toFixed(2)}%`
  }
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return n >= 10_000 ? `${(n / 1_000).toFixed(1)}k` : n.toLocaleString()
  return n.toFixed(2)
}

export default function AnalysisTab({ analysisData, anomalyData, loadingAnalysis, loadingAnomalies }) {
  if (!analysisData && !loadingAnalysis) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="text-5xl mb-4">📂</div>
        <h3 className="text-lg font-semibold text-slate-300 mb-2">No data loaded yet</h3>
        <p className="text-sm text-slate-500">Go to the <strong>Data Input</strong> tab and run an analysis first.</p>
      </div>
    )
  }

  // Build KPI cards from stats
  const stats = analysisData?.stats || []

  // Build chart datasets — labels from first column, series from numeric cols
  const preview = analysisData?.preview || []
  const columns = analysisData?.columns || []
  const labelCol = columns[0] || 'index'
  const numericCols = stats.map((s) => s.column)

  const chartLabels = preview.map((row) => String(row[labelCol] || ''))
  const chartDatasets = numericCols.slice(0, 4).map((col) => ({
    label: col.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    data: preview.map((row) => {
      const v = parseFloat(row[col])
      return isNaN(v) ? null : v
    }),
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Analysis & Visualisation</h2>
          <p className="text-sm text-slate-400">
            {analysisData ? `${analysisData.row_count} rows · ${numericCols.length} numeric columns` : 'Loading…'}
          </p>
        </div>
        {analysisData && (
          <div className="glass-sm px-3 py-1.5 text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
            <span className="dot dot-green" />
            Analysis Complete
          </div>
        )}
      </div>

      {/* KPI Cards grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loadingAnalysis
          ? [1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)
          : stats.slice(0, 8).map((s, i) => (
              <KpiCard
                key={s.column}
                title={s.column.replace(/_/g, ' ')}
                value={formatValue(s.total, s.column)}
                sub={`Avg: ${formatValue(s.mean, s.column)} · Max: ${formatValue(s.max, s.column)}`}
                trend={s.mom_growth}
                icon={KPI_ICONS[i % KPI_ICONS.length]}
                color={KPI_COLORS[i % KPI_COLORS.length]}
              />
            ))
        }
      </div>

      {/* Line Chart */}
      {loadingAnalysis ? (
        <SkeletonChart />
      ) : (
        chartLabels.length > 0 && (
          <LineChart
            labels={chartLabels}
            datasets={chartDatasets}
            title="KPI Trend Over Time"
          />
        )
      )}

      {/* Stats Table */}
      {!loadingAnalysis && stats.length > 0 && (
        <div className="glass overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-700/50">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <span>📋</span> Detailed Statistics
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/40">
                  {['Column', 'Total', 'Mean', 'Min', 'Max', 'Std Dev', 'MoM Growth'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((s, i) => (
                  <tr key={s.column} className={`border-b border-slate-700/20 hover:bg-white/2 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                    <td className="px-5 py-3 font-mono text-brand-400 text-xs">{s.column}</td>
                    <td className="px-5 py-3 font-mono text-slate-300 text-xs">{s.total.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-slate-300 text-xs">{s.mean.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-slate-300 text-xs">{s.min.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-slate-300 text-xs">{s.max.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-slate-300 text-xs">{s.std.toFixed(2)}</td>
                    <td className="px-5 py-3 text-xs">
                      {s.mom_growth !== null ? (
                        <span className={`font-semibold font-mono ${s.mom_growth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {s.mom_growth >= 0 ? '▲' : '▼'} {Math.abs(s.mom_growth).toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Anomaly Panel */}
      <AnomalyPanel
        anomalies={anomalyData?.anomalies || []}
        loading={loadingAnomalies}
      />
    </div>
  )
}
