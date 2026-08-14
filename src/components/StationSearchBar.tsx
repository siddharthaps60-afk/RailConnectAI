import { useState, useRef, useEffect, useMemo } from 'react';
import { MapPin, Search, X, ArrowDownUp } from 'lucide-react';
import type { Station } from '@/types';

interface Props {
  stations: Station[];
  from: string;
  to: string;
  date: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onSearch: () => void;
  onSwap?: () => void;
  compact?: boolean;
}

function StationPicker({
  stations,
  value,
  onChange,
  placeholder,
  label,
}: {
  stations: Station[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const selected = stations.find((s) => s.code === value);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return stations.slice(0, 30);
    return stations
      .filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.city.toLowerCase().includes(q))
      .slice(0, 30);
  }, [stations, query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <span className="block text-xs font-semibold text-soft mb-1.5">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full surface rounded-xl px-3 py-2.5 text-left flex items-center gap-2.5 hover:border-rail-400 transition"
      >
        <MapPin className="w-4 h-4 text-rail-500 shrink-0" />
        <div className="flex-1 min-w-0">
          {selected ? (
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{selected.code}</span>
              <span className="text-xs text-muted truncate">{selected.name}</span>
            </div>
          ) : (
            <span className="text-sm text-muted">{placeholder}</span>
          )}
        </div>
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full glass shadow-float rounded-xl p-2 animate-slide-down">
          <div className="relative mb-2">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search station, city or code"
              className="w-full surface-soft rounded-lg pl-8 pr-3 py-2 text-sm outline-none focus:border-rail-500"
              style={{ color: 'var(--text)' }}
            />
          </div>
          <div className="max-h-56 overflow-y-auto no-scrollbar">
            {filtered.length === 0 && <p className="text-sm text-muted py-3 text-center">No stations found</p>}
            {filtered.map((s) => (
              <button
                key={s.code}
                onClick={() => {
                  onChange(s.code);
                  setOpen(false);
                  setQuery('');
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rail-500/10 transition flex items-center gap-2"
              >
                <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{s.code}</span>
                <span className="text-sm text-soft flex-1 truncate">{s.name}</span>
                <span className="text-xs text-muted">{s.city}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function StationSearchBar({ stations, from, to, date, onFromChange, onToChange, onDateChange, onSearch, onSwap, compact }: Props) {
  return (
    <div className={`glass rounded-2xl shadow-float p-4 ${compact ? '' : 'md:p-6'}`}>
      <div className="grid md:grid-cols-[1fr_auto_1fr_auto] gap-3 md:gap-4 md:items-end">
        <StationPicker stations={stations} value={from} onChange={onFromChange} placeholder="From station" label="From" />
        <div className="flex md:flex-col gap-2 md:items-center md:justify-center">
          <button
            onClick={onSwap}
            className="surface rounded-lg p-2 hover:border-rail-400 hover:text-rail-600 transition"
            title="Swap stations"
          >
            <ArrowDownUp className="w-4 h-4" />
          </button>
        </div>
        <StationPicker stations={stations} value={to} onChange={onToChange} placeholder="To station" label="To" />

        <div className="md:col-auto">
          <label className="block">
            <span className="block text-xs font-semibold text-soft mb-1.5">Journey Date</span>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full surface rounded-xl px-3 py-2.5 text-sm outline-none focus:border-rail-500 focus:ring-2 focus:ring-rail-500/20"
              style={{ color: 'var(--text)' }}
            />
          </label>
        </div>
      </div>

      <button
        onClick={onSearch}
        disabled={!from || !to || !date || from === to}
        className="mt-4 w-full gradient-rail text-white font-bold rounded-xl py-3 px-6 flex items-center justify-center gap-2 shadow-soft hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]"
      >
        <Search className="w-5 h-5" />
        Search Trains
      </button>
    </div>
  );
}

export { X };
