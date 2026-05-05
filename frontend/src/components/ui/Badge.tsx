import type { ReactNode } from 'react';

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'orange' | 'red' | 'blue' }) {
  const color = {
    neutral: 'var(--text-secondary)',
    green: 'var(--accent-green)',
    orange: 'var(--accent-orange)',
    red: 'var(--accent-coral)',
    blue: 'var(--accent-blue)',
  }[tone];
  return (
    <span className="inline-flex rounded-full px-3 py-1 text-xs font-semibold" style={{ color, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)' }}>
      {children}
    </span>
  );
}
