import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { money } from '../../utils/formatters';

Chart.register(...registerables);

export default function EarningsChart({ data }: { data: Record<string, number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();
    const entries = Object.entries(data).slice(-7);
    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: entries.map(([date]) => new Date(date).toLocaleDateString('en', { weekday: 'short' })),
        datasets: [{ label: 'Earnings', data: entries.map(([, value]) => value), backgroundColor: 'rgba(255,107,53,0.25)', borderColor: '#ff6b35', borderWidth: 2, borderRadius: 8 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => money(Number(ctx.raw)) } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8888a8' } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8888a8' } },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div className="h-64 rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <h3 className="mb-3 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Earnings overview</h3>
      <canvas ref={canvasRef} />
    </div>
  );
}
