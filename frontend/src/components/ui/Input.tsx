import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | undefined;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', ...props }, ref) => (
  <label className="block">
    {label && <span className="mb-2 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>}
    <input
      ref={ref}
      className={`w-full rounded-xl border px-4 py-3 outline-none transition ${className}`}
      style={{ background: 'var(--bg-card)', borderColor: error ? 'var(--accent-coral)' : 'var(--border)', color: 'var(--text-primary)' }}
      {...props}
    />
    {error && <span className="mt-1 block text-xs" style={{ color: 'var(--accent-coral)' }}>{error}</span>}
  </label>
));

Input.displayName = 'Input';
