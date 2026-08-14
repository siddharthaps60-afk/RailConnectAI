import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from '@/contexts/RouterContext';
import { supabase } from '@/lib/supabase';
import { useTrains, useStations } from '@/hooks/useData';
import { Button } from '@/components/ui/Button';
import { Card, Badge } from '@/components/ui/Field';
import { TrainTypeBadge } from '@/components/TrainType';
import type { Booking } from '@/types';
import { formatINR, formatDate, stationByCode } from '@/lib/utils';
import {
  Ticket,
  Wallet,
  TrendingUp,
  Star,
  MapPin,
  TrainFront,
  ArrowRight,
  Sparkles,
  Clock,
  Calendar,
  Bot,
  Lightbulb,
  Route as RouteIcon,
} from 'lucide-react';

export function DashboardPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const { trains } = useTrains();
  const { stations } = useStations();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase.from('bookings').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setBookings((data as Booking[]) ?? []);
      setLoading(false);
    });
  }, [user]);

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== 'Cancelled');
    const totalSpent = active.reduce((s, b) => s + Number(b.total_fare), 0);
    const completed = bookings.filter((b) => b.travel_date < new Date().toISOString().split('T')[0] && b.status !== 'Cancelled');
    // favorite routes
    const routeCount: Record<string, number> = {};
    active.forEach((b) => {
      const key = `${b.from_code}-${b.to_code}`;
      routeCount[key] = (routeCount[key] || 0) + 1;
    });
    const favRoutes = Object.entries(routeCount).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return { total: active.length, totalSpent, completed: completed.length, favRoutes };
  }, [bookings]);

  // AI recommendations: cheapest trains + alternates
  const recommendations = useMemo(() => {
    if (trains.length === 0) return [];
    const cheapest = [...trains].sort((a, b) => Math.min(...a.classes.map((c) => c.fare)) - Math.min(...b.classes.map((c) => c.fare))).slice(0, 3);
    return cheapest;
  }, [trains]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-soft">Sign in to view your travel dashboard.</p>
        <Button className="mt-4" onClick={() => navigate('/login')}>Sign in</Button>
      </div>
    );
  }

  const upcoming = bookings.filter((b) => b.travel_date >= new Date().toISOString().split('T')[0] && b.status !== 'Cancelled').slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>Travel Dashboard</h1>
        <p className="text-sm text-soft mt-1">Your travel stats, favorite routes and AI recommendations.</p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Ticket} label="Total trips" value={loading ? '—' : String(stats.total)} tone="text-rail-600 dark:text-rail-400" />
        <StatCard icon={Wallet} label="Total spent" value={loading ? '—' : formatINR(stats.totalSpent)} tone="text-emerald-600 dark:text-emerald-400" />
        <StatCard icon={Calendar} label="Completed" value={loading ? '—' : String(stats.completed)} tone="text-saffron-600 dark:text-saffron-400" />
        <StatCard icon={RouteIcon} label="Unique routes" value={loading ? '—' : String(stats.favRoutes.length)} tone="text-purple-600 dark:text-purple-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming trips */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
              <Clock className="w-4 h-4 text-rail-500" /> Upcoming trips
            </h3>
            <Button size="sm" variant="ghost" onClick={() => navigate('/bookings')}>View all <ArrowRight className="w-3.5 h-3.5" /></Button>
          </div>
          {upcoming.length === 0 ? (
            <div className="text-center py-8">
              <TrainFront className="w-8 h-8 text-muted mx-auto mb-2" />
              <p className="text-sm text-soft">No upcoming trips.</p>
              <Button size="sm" className="mt-3" onClick={() => navigate('/search')}>Book a train</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((b) => (
                <div key={b.id} className="surface-soft rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg gradient-rail flex items-center justify-center shrink-0">
                    <TrainFront className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{b.train_number}</span>
                      <Badge tone={b.status === 'Confirmed' ? 'green' : 'amber'}>{b.status}</Badge>
                    </div>
                    <p className="text-xs text-soft truncate">{b.from_code} → {b.to_code} · {formatDate(b.travel_date)}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/pnr?pnr=${b.pnr}`)}>Track</Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Favorite routes */}
        <Card className="p-5">
          <h3 className="font-display font-bold flex items-center gap-2 mb-4" style={{ color: 'var(--text)' }}>
            <Star className="w-4 h-4 text-saffron-500" /> Favorite routes
          </h3>
          {stats.favRoutes.length === 0 ? (
            <p className="text-sm text-muted">No routes traveled yet.</p>
          ) : (
            <div className="space-y-2">
              {stats.favRoutes.map(([key, count]) => {
                const [from, to] = key.split('-');
                return (
                  <button key={key} onClick={() => navigate(`/search?from=${from}&to=${to}&date=${new Date().toISOString().split('T')[0]}`)}
                    className="w-full surface-soft rounded-lg px-3 py-2.5 flex items-center justify-between hover:border-rail-400 transition text-left">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{from} → {to}</span>
                    <Badge tone="saffron">{count}x</Badge>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* AI Recommendations */}
      <Card className="p-5 mt-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg gradient-rail flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-display font-bold" style={{ color: 'var(--text)' }}>AI Travel Recommendations</h3>
            <p className="text-xs text-muted">Cheapest available trains right now</p>
          </div>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => navigate('/assistant')}>
            <Bot className="w-4 h-4" /> Ask assistant
          </Button>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          {recommendations.map((t) => {
            const minFare = Math.min(...t.classes.map((c) => c.fare));
            return (
              <button key={t.number} onClick={() => navigate(`/search?from=${t.source_code}&to=${t.dest_code}&date=${new Date().toISOString().split('T')[0]}`)}
                className="surface-soft rounded-xl p-4 text-left hover:border-rail-400 hover:-translate-y-0.5 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-sm" style={{ color: 'var(--text)' }}>{t.number}</span>
                  <TrainTypeBadge type={t.type} />
                </div>
                <p className="text-xs text-soft mb-2 truncate">{t.name}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">{stationByCode(stations, t.source_code)?.code} → {stationByCode(stations, t.dest_code)?.code}</span>
                </div>
                <div className="mt-2 font-display font-extrabold text-rail-600 dark:text-rail-400">{formatINR(minFare)}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 surface-soft rounded-lg p-3 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
          <p className="text-xs text-soft">
            Tip: Booking 60+ days in advance saves up to 30%. Tatkal opens 24h before departure at 10:00 AM.
          </p>
        </div>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tone }: { icon: typeof Ticket; label: string; value: string; tone: string }) {
  return (
    <Card className="p-5 animate-rise">
      <Icon className={`w-6 h-6 mb-2 ${tone}`} />
      <div className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>{value}</div>
      <div className="text-sm text-soft">{label}</div>
    </Card>
  );
}
