import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from '@/contexts/RouterContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Input } from '@/components/ui/Field';
import { TrainTypeBadge } from '@/components/TrainType';
import type { Booking } from '@/types';
import { formatDateLong, formatINR } from '@/lib/utils';
import {
  Search,
  Ticket,
  TrainFront,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Loader2,
  Percent,
} from 'lucide-react';

export function PnrPage() {
  const { params } = useRouter();
  const { notify } = useToast();
  const [pnrInput, setPnrInput] = useState(params.pnr || '');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const lookup = async (pnr: string) => {
    if (pnr.length !== 10) { notify('PNR must be 10 digits', 'error'); return; }
    setLoading(true); setSearched(true);
    const { data } = await supabase.from('bookings').select('*').eq('pnr', pnr).maybeSingle();
    setLoading(false);
    setBooking(data as Booking | null);
    if (!data) notify('No booking found for this PNR', 'error');
  };

  useEffect(() => {
    if (params.pnr) lookup(params.pnr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.pnr]);

  // Confirmation prediction
  const confirmedCount = booking?.passengers.filter((p) => p.status === 'Confirmed').length ?? 0;
  const wlPassengers = booking?.passengers.filter((p) => p.status === 'Waitlist') ?? [];
  const prediction = wlPassengers.length > 0 ? Math.max(15, 95 - wlPassengers.length * 8) : 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-6">
        <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>PNR Status</h1>
        <p className="text-sm text-soft mt-1">Track your booking, waitlist progress and confirmation prediction.</p>
      </div>

      <Card className="p-5 mb-5">
        <div className="flex gap-2">
          <Input
            placeholder="Enter 10-digit PNR number"
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
            icon={<Ticket className="w-4 h-4" />}
            onKeyDown={(e) => e.key === 'Enter' && lookup(pnrInput)}
          />
          <Button onClick={() => lookup(pnrInput)} disabled={loading || pnrInput.length !== 10}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Check
          </Button>
        </div>
      </Card>

      {loading && (
        <Card className="p-10 text-center">
          <Loader2 className="w-7 h-7 text-rail-500 animate-spin mx-auto" />
          <p className="text-sm text-muted mt-3">Looking up PNR…</p>
        </Card>
      )}

      {searched && !loading && !booking && (
        <Card className="p-10 text-center">
          <AlertCircle className="w-10 h-10 text-muted mx-auto mb-3" />
          <h3 className="font-bold text-lg" style={{ color: 'var(--text)' }}>No booking found</h3>
          <p className="text-sm text-soft mt-1">Double-check your PNR or find it in My Bookings.</p>
        </Card>
      )}

      {booking && !loading && (
        <div className="space-y-4 animate-fade">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrainFront className="w-5 h-5 text-rail-500" />
                <span className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>{booking.train_number}</span>
                <TrainTypeBadge type="Rajdhani" />
              </div>
              {booking.status === 'Confirmed' && <Badge tone="green"><CheckCircle2 className="w-3 h-3" /> Confirmed</Badge>}
              {booking.status === 'Waitlist' && <Badge tone="amber"><Clock className="w-3 h-3" /> Waitlist</Badge>}
              {booking.status === 'Cancelled' && <Badge tone="red">Cancelled</Badge>}
            </div>

            <p className="text-sm text-soft mb-4">{booking.train_name}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <Info label="PNR" value={booking.pnr} />
              <Info label="Date" value={formatDateLong(booking.travel_date).split(',')[0]} />
              <Info label="Route" value={`${booking.from_code} → ${booking.to_code}`} />
              <Info label="Class" value={`${booking.class_code} · ${booking.quota}`} />
            </div>

            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Passengers & berth status</p>
              <div className="space-y-2">
                {booking.passengers.map((p, i) => (
                  <div key={i} className="surface-soft rounded-lg px-3 py-2.5 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{p.name}</span>
                      <span className="text-xs text-muted ml-2">· {p.age} {p.gender}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {p.berth && <span className="text-xs text-muted font-semibold">{p.berth}</span>}
                      {p.status === 'Confirmed' && <Badge tone="green">CNF</Badge>}
                      {p.status === 'Waitlist' && <Badge tone="amber">WL {i + 1}</Badge>}
                      {p.status === 'RAC' && <Badge tone="amber">RAC</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {booking.status !== 'Cancelled' && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <h3 className="font-display font-bold" style={{ color: 'var(--text)' }}>Confirmation prediction</h3>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border)" strokeWidth="8" />
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#10b981" strokeWidth="8"
                      strokeDasharray={`${(prediction / 100) * 213.6} 213.6`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">{prediction}%</span>
                  </div>
                </div>
                <div className="text-sm text-soft">
                  <p className="flex items-center gap-1.5"><Percent className="w-4 h-4 text-emerald-500" />
                    {prediction >= 80 ? 'High chance of confirmation before travel.' :
                     prediction >= 50 ? 'Moderate chance — consider alternate trains.' :
                     'Low chance — Tatkal or alternate trains recommended.'}
                  </p>
                  <p className="text-xs text-muted mt-1">{confirmedCount} of {booking.passengers.length} passengers already confirmed.</p>
                </div>
              </div>

              {wlPassengers.length > 0 && (
                <div className="mt-4 surface-soft rounded-lg p-3">
                  <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Waitlist progress</p>
                  {wlPassengers.map((_, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm py-1">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-soft">WL {i + 1}</span>
                      <div className="flex-1 h-1.5 surface-soft rounded-full overflow-hidden">
                        <div className="h-full gradient-rail" style={{ width: `${Math.max(20, 80 - i * 15)}%` }} />
                      </div>
                      <span className="text-xs text-muted">moving up</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          <div className="text-center text-xs text-muted">
            Total fare paid: <span className="font-bold text-soft">{formatINR(Number(booking.total_fare))}</span> · Payment: <span className="font-semibold text-soft">{booking.payment_status}</span>
          </div>
        </div>
      )}

      {!searched && !loading && (
        <Card className="p-10 text-center">
          <Ticket className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-sm text-soft">Enter your 10-digit PNR above to check status.</p>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface-soft rounded-lg px-3 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{value}</div>
    </div>
  );
}
