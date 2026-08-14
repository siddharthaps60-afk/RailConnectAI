import type { Station, Train, TrainStop, TrainClass } from '@/types';

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m}m`;
}

export function dayNames(mask: number): string[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const bits = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const out: string[] = [];
  // running_days bitmask: Sun=1, Mon=2 ... Sat=64
  for (let i = 0; i < 7; i++) {
    if (mask & (1 << i)) out.push(days[i]);
  }
  return out.length === 7 ? ['Daily'] : out;
}

export function dayBitmaskShort(mask: number): string {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const active: string[] = [];
  for (let i = 0; i < 7; i++) {
    active.push(mask & (1 << i) ? days[i] : '_');
  }
  return active.join('');
}

export function generatePnr(): string {
  let pnr = '';
  for (let i = 0; i < 10; i++) pnr += Math.floor(Math.random() * 10);
  return pnr;
}

export function generateBerth(): string {
  const types = ['LB', 'MB', 'UB', 'SL', 'SU'];
  const num = Math.floor(Math.random() * 60) + 1;
  return `${num} ${types[Math.floor(Math.random() * types.length)]}`;
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' });
}

export function formatDateLong(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function classByCode(train: Train, code: string): TrainClass | undefined {
  return train.classes.find((c) => c.code === code);
}

export function stationByCode(stations: Station[], code: string): Station | undefined {
  return stations.find((s) => s.code === code);
}

export function stopsForTrain(stops: TrainStop[], number: string): TrainStop[] {
  return stops.filter((s) => s.train_number === number).sort((a, b) => a.seq - b.seq);
}

export function availabilityLabel(available: number): { label: string; tone: 'green' | 'amber' | 'red' } {
  if (available <= 0) return { label: 'WL', tone: 'red' };
  if (available < 12) return { label: `Available ${available}`, tone: 'amber' };
  return { label: `Available ${available}`, tone: 'green' };
}

export function quotaMultiplier(quota: string): number {
  switch (quota) {
    case 'Tatkal': return 1.25;
    case 'Premium Tatkal': return 1.6;
    case 'Ladies': return 0.98;
    case 'Senior Citizen': return 0.68;
    default: return 1;
  }
}

export function calcFare(baseFare: number, quota: string, passengers: number): number {
  return Math.round(baseFare * quotaMultiplier(quota) * passengers);
}
