// AnomalyPanel.jsx — Color-coded anomaly detection results panel
const SEVERITY_CONFIG = {
  green: {
    badge: 'badge-spike',
    dot: 'dot-green',
    label: 'SPIKE',
    bar: 'bg-emerald-500',
  },
  amber: {
    badge: 'badge-amber',
    dot: 'dot-amber',
    label: 'DROP',
    bar: 'bg-orange-500',
  },
  red: {
    badge: 'badge-red',
    dot: 'dot-red',
    label: 'SEVERE DROP',
    bar: 'bg-red-500',
  },
}

function AnomalyRow({ item, index }) {
  const cfg = SEVERITY_CONFIG[item.severity] || SEVERITY_CONFIG.amber
  const absPct = Math.abs(item.deviation_pct)
  const barWidth = Math.min(absPct / 2, 100)   // cap visual bar at 100%

  return (
    <div className="glass-sm p-4 animate-slide-up" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`dot ${cfg.dot}`} />
          <span className="text-xs font-semibold text-slate-300 truncate">{item.period}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-slate-400">{item.column}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs mb-2">
        <div>
          <p className="text-slate-500 mb-0.5">Value</p>
          <p className="font-mono font-semibold text-white">{item.value.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-slate-500 mb-0.5">Z-Score</p>
          <p className={`font-mono font-semibold ${item.severity === 'green' ? 'text-emerald-400' : item.severity === 'red' ? 'text-red-400' : 'text-orange-400'}`}>
            {item.z_score > 0 ? '+' : ''}{item.z_score.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-slate-500 mb-0.5">Deviation</p>
          <p className={`font-mono font-semibold ${item.deviation_pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {item.deviation_pct >= 0 ? '+' : ''}{item.deviation_pct.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Deviation bar */}
      <div className="h-1 rounded-full bg-slate-700 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </div>
  )
}

export default function AnomalyPanel({ anomalies = [], loading = false }) {
  if (loading) {
    return (
      <div className="glass p-6 space-y-3">
        <div className="shimmer h-4 w-36 rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-sm p-4 space-y-2">
            <div className="shimmer h-3 w-full rounded" />
            <div className="shimmer h-3 w-2/3 rounded" />
          </div>
        ))}
      </div>
    )
  }

  const spikes   = anomalies.filter((a) => a.severity === 'green')
  const moderate = anomalies.filter((a) => a.severity === 'amber')
  const severe   = anomalies.filter((a) => a.severity === 'red')

  return (
    <div className="glass p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <span className="text-lg">🔍</span> Anomaly Detection
        </h3>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="dot dot-green" />{spikes.length} spikes</span>
          <span className="flex items-center gap-1"><span className="dot dot-amber" />{moderate.length} drops</span>
          <span className="flex items-center gap-1"><span className="dot dot-red" />{severe.length} severe</span>
        </div>
      </div>

      {anomalies.length === 0 ? (
        <div className="text-center py-10 text-slate-500">
          <div className="text-4xl mb-2">✅</div>
          <p className="text-sm">No anomalies detected — data looks healthy!</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
          {anomalies.map((item, i) => (
            <AnomalyRow key={`${item.column}-${item.row_index}`} item={item} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
