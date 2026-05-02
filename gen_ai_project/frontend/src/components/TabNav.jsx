// TabNav.jsx — Animated tab navigation bar
export default function TabNav({ tabs, active, onChange }) {
  return (
    <nav className="flex items-center gap-1 glass-sm p-1 rounded-xl w-full sm:w-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          id={`tab-${tab.id}`}
          onClick={() => onChange(tab.id)}
          className={`tab-btn flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
            ${active === tab.id
              ? 'bg-brand-600 text-white shadow-lg glow-brand'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
        >
          <span className="text-base">{tab.icon}</span>
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
