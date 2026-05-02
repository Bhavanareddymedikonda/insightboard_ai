// Header.jsx — App header with branding and live clock
import { useState, useEffect } from 'react'

export default function Header() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-brand-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo + Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg glow-brand">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold gradient-text leading-tight">InsightBoard AI</h1>
            <p className="text-[10px] text-slate-500 leading-tight font-mono">Executive Performance Narrator</p>
          </div>
        </div>

        {/* Right — status + clock */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
            <span className="dot dot-green animate-pulse-slow" />
            <span>API Connected</span>
          </div>
          <div className="text-xs font-mono text-slate-500 tabular-nums">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="glass-sm px-3 py-1 text-[11px] text-brand-400 font-semibold tracking-wide">
            BETA
          </div>
        </div>
      </div>
    </header>
  )
}
