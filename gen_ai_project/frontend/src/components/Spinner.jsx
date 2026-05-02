// Spinner.jsx — Loading spinner and skeleton shimmer
export function Spinner({ size = 'md', label = 'Loading…' }) {
  const sz = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }[size]
  return (
    <div className="flex flex-col items-center gap-3 animate-fade-in">
      <svg className={`${sz} animate-spin`} viewBox="0 0 24 24" fill="none">
        <circle className="opacity-20" cx="12" cy="12" r="10" stroke="#6366f1" strokeWidth="3" />
        <path className="opacity-80" fill="#6366f1"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      {label && <span className="text-xs text-slate-400 font-mono animate-pulse">{label}</span>}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="glass p-5 space-y-3">
      <div className="shimmer h-3 w-24 rounded-full" />
      <div className="shimmer h-7 w-32 rounded" />
      <div className="shimmer h-2.5 w-16 rounded-full" />
    </div>
  )
}

export function SkeletonChart() {
  return (
    <div className="glass p-5 space-y-4">
      <div className="shimmer h-4 w-40 rounded" />
      <div className="shimmer h-64 w-full rounded-lg" />
    </div>
  )
}
