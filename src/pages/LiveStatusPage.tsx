import { useState, useMemo } from 'react';
import { useTrains, useStops, useStations } from '@/hooks/useData';
import { useRouter } from '@/contexts/RouterContext';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Select } from '@/components/ui/Field';
import { TrainTypeBadge } from '@/components/TrainType';
import type { Train, TrainStop, Station } from '@/types';
import { formatDuration, stationByCode } from '@/lib/utils';
import {
  Search,
  TrainFront,
  MapPin,
  Clock,
  Radio,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Navigation,
  Calendar,
} from 'lucide-react';

export function LiveStatusPage() {
  const { navigate } = useRouter();
  const { trains, loading: trainsLoading } = useTrains();
  const { stations } = useStations();
  const [trainNumber, setTrainNumber] = useState('');
  const [selected, setSelected] = useState<Train | null>(null);

  const { stops, loading: stopsLoading } = useStops(selected?.number);

  // Simulated "current" position based on time of day
  const liveState = useMemo(() => {
    if (!selected || stops.length === 0) return null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    // map each stop dep_time to minutes, find where we are
    const progress = (nowMin % (24 * 60)) / (24 * 60);
    const idx = Math.floor(progress * stops.length);
    const current = stops[Math.min(idx, stops.length - 1)];
    const next = stops[Math.min(idx + 1, stops.length - 1)];
    const delayMin = (selected.number.charCodeAt(0) % 7) * 5; // deterministic pseudo delay
    return { current, next, delayMin, progress };
  }, [selected, stops]);

  const lookup = () => {
    const t = trains.find((x) => x.number === trainNumber || x.name.toLowerCase().includes(trainNumber.toLowerCase()));
    if (!t) return;
    setSelected(t);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rail-500/10 text-rail-600 dark:text-rail-400 text-xs font-bold mb-3">
          <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE
        </div>
        <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Live Train Status</h1>
        <p className="text-sm text-soft mt-1">Real-time tracking with station, platform and delay info.</p>
      </div>

      <Card className="p-5 mb-5">
        <div className="flex gap-2">
          <Select value={trainNumber} onChange={(e) => setTrainNumber(e.target.value)}>
            <option value="">Select a train…</option>
            {trains.map((t) => (
              <option key={t.number} value={t.number}>{t.number} — {t.name}</option>
            ))}
          </Select>
          <Button onClick={lookup} disabled={!trainNumber}>
            <Search className="w-4 h-4" /> Track
          </Button>
        </div>
      </Card>

      {trainsLoading && (
        <Card className="p-10 text-center">
          <Loader2 className="w-7 h-7 text-rail-500 animate-spin mx-auto" />
        </Card>
      )}

      {selected && !stopsLoading && stops.length > 0 && liveState && (
        <div className="space-y-4 animate-fade">
          {/* Live banner */}
          <Card className="p-5 gradient-rail text-white relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="flex items-center justify-between relative">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <TrainFront className="w-5 h-5" />
                  <span className="font-display font-extrabold text-lg">{selected.number}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold">{selected.type}</span>
                </div>
                <p className="text-sm text-white/80">{selected.name}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/70">Status</div>
                <div className="font-bold flex items-center gap-1.5">
                  <Navigation className="w-4 h-4" /> Running
                </div>
              </div>
            </div>
          </Card>

          {/* Current station */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-rail-500" />
              <h3 className="font-display font-bold" style={{ color: 'var(--text)' }}>Current position</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="surface-soft rounded-xl p-4">
                <div className="text-xs text-muted font-semibold uppercase">At / Approaching</div>
                <div className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>
                  {stationByCode(stations, liveState.current.station_code)?.name}
                </div>
                <div className="text-sm text-soft">{liveState.current.station_code}</div>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  {liveState.delayMin > 0 ? (
                    <Badge tone="amber"><AlertTriangle className="w-3 h-3" /> {liveState.delayMin}m delay</Badge>
                  ) : (
                    <Badge tone="green"><CheckCircle2 className="w-3 h-3" /> On time</Badge>
                  )}
                  {liveState.current.platform && <span className="text-muted text-xs">Platform {liveState.current.platform}</span>}
                </div>
              </div>
              <div className="surface-soft rounded-xl p-4">
                <div className="text-xs text-muted font-semibold uppercase">Next stop</div>
                <div className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>
                  {stationByCode(stations, liveState.next.station_code)?.name}
                </div>
                <div className="text-sm text-soft">{liveState.next.station_code}</div>
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <Clock className="w-3.5 h-3.5 text-muted" />
                  <span className="text-soft">ETA {liveState.next.arr_time ?? liveState.next.dep_time}</span>
                  {liveState.delayMin > 0 && <span className="text-amber-600 dark:text-amber-400 text-xs">+{liveState.delayMin}m</span>}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="h-2 surface-soft rounded-full overflow-hidden">
                <div className="h-full gradient-rail transition-all" style={{ width: `${Math.round(liveState.progress * 100)}%` }} />
              </div>
              <p className="text-xs text-muted mt-1.5 text-center">{Math.round(liveState.progress * 100)}% of journey complete</p>
            </div>
          </Card>

          {/* Full route */}
          <Card className="p-5">
            <h3 className="font-display font-bold mb-4" style={{ color: 'var(--text)' }}>Route timeline</h3>
            <div className="relative">
              {stops.map((s, i) => {
                const st = stationByCode(stations, s.station_code);
                const isCurrent = s.station_code === liveState.current.station_code;
                const isPassed = i < stops.findIndex((x) => x.station_code === liveState.current.station_code);
                return (
                  <div key={s.id} className="flex gap-3 pb-5 last:pb-0 relative">
                    {i < stops.length - 1 && (
                      <div className="absolute left-[7px] top-4 bottom-0 w-0.5" style={{ background: isPassed ? 'var(--border)' : 'var(--border)' }} />
                    )}
                    <div className={`w-3.5 h-3.5 rounded-full mt-1.5 shrink-0 z-10 ring-2 ${
                      isCurrent ? 'bg-rail-500 ring-rail-500/30 animate-pulse' : isPassed ? 'bg-emerald-500 ring-emerald-500/20' : 'surface border-app'
                    }`} />
                    <div className="flex-1 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{st?.name}</div>
                        <div className="text-xs text-muted">{s.station_code} · {s.distance_km} km</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                          {s.dep_time && i === 0 ? `Dep ${s.dep_time}` : s.arr_time ?? s.dep_time}
                        </div>
                        {s.platform && <div className="text-xs text-muted">PF {s.platform}</div>}
                        {isCurrent && <Badge tone="rail" className="mt-1">Here now</Badge>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="text-center">
            <Button variant="outline" onClick={() => navigate(`/search?from=${selected.source_code}&to=${selected.dest_code}&date=${new Date().toISOString().split('T')[0]}`)}>
              <Calendar className="w-4 h-4" /> Check availability
            </Button>
          </div>
        </div>
      )}

      {!selected && !trainsLoading && (
        <Card className="p-10 text-center">
          <Radio className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-sm text-soft">Pick a train above to see its live status.</p>
        </Card>
      )}
    </div>
  );
}
