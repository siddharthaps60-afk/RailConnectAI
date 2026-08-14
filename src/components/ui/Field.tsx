import { type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: ReactNode;
  error?: string;
}

export function Input({ label, icon, error, className = '', ...rest }: FieldProps) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-semibold text-soft mb-1.5">{label}</span>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">{icon}</span>}
        <input
          className={`w-full surface rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all focus:border-rail-500 focus:ring-2 focus:ring-rail-500/20 placeholder:text-muted ${icon ? 'pl-10' : ''} ${className}`}
          style={{ color: 'var(--text)' }}
          {...rest}
        />
      </div>
      {error && <span className="block text-xs text-red-500 mt-1">{error}</span>}
    </label>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: ReactNode;
}

export function Select({ label, children, className = '', ...rest }: SelectProps) {
  return (
    <label className="block">
      {label && <span className="block text-xs font-semibold text-soft mb-1.5">{label}</span>}
      <select
        className={`w-full surface rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all focus:border-rail-500 focus:ring-2 focus:ring-rail-500/20 ${className}`}
        style={{ color: 'var(--text)' }}
        {...rest}
      >
        {children}
      </select>
    </label>
  );
}

export function Badge({ children, tone = 'rail', className = '' }: { children: ReactNode; tone?: 'rail' | 'green' | 'amber' | 'red' | 'gray' | 'saffron'; className?: string }) {
  const tones: Record<string, string> = {
    rail: 'bg-rail-500/15 text-rail-600 dark:text-rail-300 border-rail-500/20',
    green: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20',
    red: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20',
    gray: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/20',
    saffron: 'bg-saffron-500/15 text-saffron-600 dark:text-saffron-400 border-saffron-500/20',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = '', glass = false }: { children: ReactNode; className?: string; glass?: boolean }) {
  return <div className={`${glass ? 'glass' : 'surface'} rounded-2xl shadow-soft ${className}`}>{children}</div>;
}
