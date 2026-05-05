import { type ButtonHTMLAttributes, type ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: ReactNode;
}

export function Button({ variant = 'primary', icon, className = '', children, ...props }: ButtonProps) {
  const styles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    primary: { background: 'var(--accent-orange)', color: 'white', border: '1px solid var(--accent-orange)' },
    secondary: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid transparent' },
    danger: { background: 'rgba(255,71,87,0.14)', color: 'var(--accent-coral)', border: '1px solid rgba(255,71,87,0.35)' },
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition ${className}`}
      style={styles[variant]}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
