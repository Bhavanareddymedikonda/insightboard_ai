// LineChart.jsx — Multi-series line chart using Chart.js + react-chartjs-2
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const PALETTE = [
  { border: '#818cf8', bg: 'rgba(129,140,248,0.12)' },
  { border: '#22d3ee', bg: 'rgba(34,211,238,0.10)'  },
  { border: '#a78bfa', bg: 'rgba(167,139,250,0.10)'  },
  { border: '#34d399', bg: 'rgba(52,211,153,0.10)'  },
  { border: '#fb923c', bg: 'rgba(251,146,60,0.10)'  },
  { border: '#f472b6', bg: 'rgba(244,114,182,0.10)' },
]

export default function LineChart({ labels = [], datasets = [], title = '' }) {
  const chartData = {
    labels,
    datasets: datasets.map((ds, i) => {
      const p = PALETTE[i % PALETTE.length]
      return {
        label: ds.label,
        data: ds.data,
        borderColor: p.border,
        backgroundColor: p.bg,
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: p.border,
        pointBorderColor: '#0a0a14',
        pointBorderWidth: 2,
        fill: i === 0,    // fill under first series for emphasis
        tension: 0.42,    // smooth bezier curves
      }
    }),
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          boxWidth: 12,
          usePointStyle: true,
        },
      },
      title: {
        display: !!title,
        text: title,
        color: '#e2e8f0',
        font: { family: 'Inter', size: 14, weight: '600' },
        padding: { bottom: 12 },
      },
      tooltip: {
        backgroundColor: 'rgba(17,17,40,0.95)',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(99,102,241,0.4)',
        borderWidth: 1,
        cornerRadius: 10,
        padding: 12,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
        grid: { color: 'rgba(99,102,241,0.08)' },
        border: { color: 'rgba(99,102,241,0.15)' },
      },
      y: {
        ticks: {
          color: '#64748b',
          font: { family: 'JetBrains Mono', size: 11 },
          callback: (v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v,
        },
        grid: { color: 'rgba(99,102,241,0.08)' },
        border: { color: 'rgba(99,102,241,0.15)' },
      },
    },
  }

  return (
    <div className="glass p-5">
      <div style={{ height: '320px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  )
}
