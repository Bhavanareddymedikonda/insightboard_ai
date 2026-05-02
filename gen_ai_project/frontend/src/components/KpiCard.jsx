// KpiCard.jsx — Animated KPI metric card
export default function KpiCard({ title, value, sub, trend, icon, color = 'brand' }) {
  const colorMap = {
    brand: { border: 'border-brand-500/30', icon: 'text-brand-400', bg: 'from-brand-600/10 to-brand-500/5' },
    cyan:  { border: 'border-cyan-500/30',  icon: 'text-cyan-400',  bg: 'from-cyan-600/10 to-cyan-500/5'  },
    violet:{ border: 'border-violet-500/30',icon: 'text-violet-400',bg: 'from-violet-600/10 to-violet-500/5'},
    emerald:{border: 'border-emerald-500/30',icon:'text-emerald-400',bg:'from-emerald-600/10 to-emerald-500/5'},
  }
  const c = colorMap[color] || colorMap.brand

  const trendPositive = trend > 0
  const trendNeutral  = trend === null || trend === undefined

  return (
    <div className={`kpi-card glass p-5 bg-gradient-to-br ${c.bg} border ${c.border}`}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-widest">{title}</span>
        <span className={`text-xl ${c.icon}`}>{icon}</span>
      </div>
      <div className="text-2xl font-bold text-white mb-1 font-mono tabular-nums">{value}</div>
      {!trendNeutral && (
        <div className={`flex items-center gap-1 text-xs font-semibold ${trendPositive ? 'text-emerald-400' : 'text-red-400'}`}>
          <span>{trendPositive ? '▲' : '▼'}</span>
          <span>{Math.abs(trend).toFixed(1)}% MoM</span>
        </div>
      )}
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}
