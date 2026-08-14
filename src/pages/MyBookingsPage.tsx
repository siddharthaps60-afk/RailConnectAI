import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from '@/contexts/RouterContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card, Badge } from '@/components/ui/Field';
import { TrainTypeBadge } from '@/components/TrainType';
import type { Booking } from '@/types';
import { formatINR, formatDate, formatDateLong, relativeTime } from '@/lib/utils';
import {
  Ticket,
  Clock,
  Calendar,
  TrainFront,
  RefreshCw,
  ArrowRight,
  XCircle,
  QrCode,
  Trash2,
  Loader2,
} from 'lucide-react';

export function MyBookingsPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { notify } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  const load = () => {
    setLoading(true);
    supabase.from('bookings').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setBookings((data as Booking[]) ?? []);
      setLoading(false);
    });
  };

  useEffect(() => { if (user) load(); }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Ticket className="w-10 h-10 text-muted mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>Sign in to view bookings</h2>
        <Button className="mt-4" onClick={() => navigate('/login')}>Sign in</Button>
      </div>
    );
  }

  const now = new Date().toISOString().split('T')[0];
  const filtered = bookings.filter((b) => {
    if (tab === 'cancelled') return b.status === 'Cancelled';
    if (tab === 'completed') return b.travel_date < now && b.status !== 'Cancelled';
    return b.travel_date >= now && b.status !== 'Cancelled';
  });

  const cancelBooking = async (b: Booking) => {
    if (!confirm('Cancel this booking? Refund will be initiated.')) return;
    const { error } = await supabase.from('bookings').update({ status: 'Cancelled', payment_status: 'Refunded' }).eq('id', b.id);
    if (error) { notify('Cancel failed: ' + error.message, 'error'); return; }
    notify('Booking cancelled. Refund initiated.', 'success');
    load();
  };

  const deleteBooking = async (b: Booking) => {
    if (!confirm('Permanently delete this cancelled booking?')) return;
    const { error } = await supabase.from('bookings').delete().eq('id', b.id);
    if (error) { notify('Delete failed', 'error'); return; }
    notify('Booking deleted', 'info');
    load();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>My Bookings</h1>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load}><RefreshCw className="w-4 h-4" /> Refresh</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/search')}><TrainFront className="w-4 h-4" /> Book new</Button>
        </div>
      </div>

      <div className="flex gap-1 mb-5 surface rounded-xl p-1">
        {(['upcoming', 'completed', 'cancelled'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold capitalize transition ${
              tab === t ? 'gradient-rail text-white shadow-soft' : 'text-soft hover:bg-app'
            }`}
          >
            {t}
            {bookings.filter((b) => t === 'cancelled' ? b.status === 'Cancelled' : t === 'completed' ? b.travel_date < now && b.status !== 'Cancelled' : b.travel_date >= now && b.status !== 'Cancelled').length > 0 &&
              <span className="ml-1.5 text-xs opacity-80">({bookings.filter((b) => t === 'cancelled' ? b.status === 'Cancelled' : t === 'completed' ? b.travel_date < now && b.status !== 'Cancelled' : b.travel_date >= now && b.status !== 'Cancelled').length})</span>
            }
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-rail-500 animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <Ticket className="w-10 h-10 text-muted mx-auto mb-3" />
          <h3 className="font-bold text-lg" style={{ color: 'var(--text)' }}>No {tab} bookings</h3>
          <p className="text-sm text-soft mt-1">{tab === 'upcoming' ? 'Search and book a train to see it here.' : 'Nothing here yet.'}</p>
          {tab === 'upcoming' && <Button className="mt-4" variant="outline" onClick={() => navigate('/search')}>Search trains</Button>}
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((b, i) => (
            <Card key={b.id} className="p-5 animate-rise" >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>{b.train_number}</span>
                    <TrainTypeBadge type="Rajdhani" />
                    {b.status === 'Confirmed' && <Badge tone="green">Confirmed</Badge>}
                    {b.status === 'Waitlist' && <Badge tone="amber">Waitlist</Badge>}
                    {b.status === 'RAC' && <Badge tone="amber">RAC</Badge>}
                    {b.status === 'Cancelled' && <Badge tone="red">Cancelled</Badge>}
                    {b.payment_status === 'Refunded' && <Badge tone="gray">Refunded</Badge>}
                  </div>
                  <p className="text-sm text-soft mb-2">{b.train_name}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDateLong(b.travel_date)}</span>
                    <span className="flex items-center gap-1"><TrainFront className="w-3 h-3" /> {b.from_code} → {b.to_code}</span>
                    <span className="flex items-center gap-1"><Ticket className="w-3 h-3" /> {b.class_code} · {b.quota}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {relativeTime(b.created_at)}</span>
                  </div>
                  <div className="mt-2 text-xs text-soft">
                    {b.passengers.length} passenger{b.passengers.length > 1 ? 's' : ''} · {b.passengers[0]?.name}{b.passengers.length > 1 ? ` +${b.passengers.length - 1}` : ''}
                  </div>
                </div>

                <div className="sm:border-l border-app sm:pl-5 flex flex-row sm:flex-col items-center sm:items-end gap-3">
                  <div className="text-center sm:text-right">
                    <div className="text-xs text-muted font-semibold">PNR</div>
                    <div className="font-display font-extrabold text-lg text-rail-600 dark:text-rail-400 tracking-wider">{b.pnr}</div>
                    <div className="text-sm font-bold mt-1" style={{ color: 'var(--text)' }}>{formatINR(Number(b.total_fare))}</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--border)' }}>
                <Button size="sm" variant="outline" onClick={() => navigate(`/pnr?pnr=${b.pnr}`)}>Track PNR <ArrowRight className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={() => notify('QR ticket sent to your email', 'info')}><QrCode className="w-4 h-4" /> QR ticket</Button>
                <Button size="sm" variant="ghost" onClick={() => notify('E-ticket PDF download started', 'info')}>Download PDF</Button>
                {b.status !== 'Cancelled' && b.travel_date >= now && (
                  <Button size="sm" variant="danger" className="ml-auto" onClick={() => cancelBooking(b)}><XCircle className="w-4 h-4" /> Cancel</Button>
                )}
                {b.status === 'Cancelled' && (
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={() => deleteBooking(b)}><Trash2 className="w-4 h-4" /> Delete</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
