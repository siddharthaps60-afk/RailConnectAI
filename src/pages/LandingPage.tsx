import { useState } from 'react';
import { useStations } from '@/hooks/useData';
import { useRouter } from '@/contexts/RouterContext';
import { supabase } from '@/lib/supabase';
import { StationSearchBar } from '@/components/StationSearchBar';
import { Button } from '@/components/ui/Button';
import {
  Bot,
  Ticket,
  Radio,
  Search,
  ShieldCheck,
  Zap,
  TrendingUp,
  ArrowRight,
  Clock,
  Star,
  Sparkles,
  TrainFront,
  Wallet,
  Bell,
  Languages,
  QrCode,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

const POPULAR_ROUTES = [
  { from: 'NDLS', to: 'BCT', label: 'Delhi → Mumbai', trains: 3, fromFare: 2450 },
  { from: 'HWH', to: 'NDLS', label: 'Howrah → Delhi', trains: 2, fromFare: 2660 },
  { from: 'NDLS', to: 'MAS', label: 'Delhi → Chennai', trains: 1, fromFare: 730 },
  { from: 'SBC', to: 'NDLS', label: 'Bengaluru → Delhi', trains: 2, fromFare: 3120 },
  { from: 'BCT', to: 'NDLS', label: 'Mumbai → Delhi', trains: 2, fromFare: 2450 },
  { from: 'NDLS', to: 'JP', label: 'Delhi → Jaipur', trains: 1, fromFare: 640 },
];

const FEATURES = [
  { icon: Bot, title: 'AI Travel Assistant', desc: 'Get route suggestions, cheapest fares and delay predictions from your personal travel bot.' },
  { icon: Radio, title: 'Live Train Tracking', desc: 'Real-time station, platform, delay and expected arrival info for any running train.' },
  { icon: Ticket, title: 'Smart PNR Status', desc: 'Track waitlist progress and seat confirmation probability with live predictions.' },
  { icon: Zap, title: 'Lightning-fast Search', desc: 'Search trains across stations with autosuggest, filters and alternate routes in seconds.' },
  { icon: ShieldCheck, title: 'Secure Payments', desc: 'Encrypted checkout with multiple quotas — General, Tatkal, Premium Tatkal, Ladies.' },
  { icon: TrendingUp, title: 'Travel Dashboard', desc: 'Total trips, money spent, favorite routes and travel statistics in one place.' },
];

const EXTRAS = [
  { icon: Bell, label: 'Delay & platform alerts' },
  { icon: QrCode, label: 'QR code e-ticket' },
  { icon: Wallet, label: 'Instant refunds' },
  { icon: Languages, label: 'Multi-language' },
];

export function LandingPage() {
  const { stations } = useStations();
  const { navigate } = useRouter();
  const [from, setFrom] = useState('NDLS');
  const [to, setTo] = useState('BCT');
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const search = () => {
    if (!from || !to || !date) return;
    navigate(`/search?from=${from}&to=${to}&date=${date}`);
  };

  const quickRoute = (r: { from: string; to: string }) => {
    navigate(`/search?from=${r.from}&to=${r.to}&date=${date}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative gradient-hero overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-rail-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-saffron-500 rounded-full blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-white animate-rise">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur text-xs font-semibold mb-5">
                <Sparkles className="w-3.5 h-3.5 text-saffron-400" />
                AI-powered train ticketing
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
                Book trains,<br />
                <span className="text-gradient-rail">smarter & faster</span>
              </h1>
              <p className="mt-5 text-lg text-slate-200 max-w-md leading-relaxed">
                Search, book and track train tickets with live PNR status, real-time tracking,
                and AI travel recommendations — all in one beautiful platform.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button variant="primary" size="lg" onClick={() => navigate('/search')}>
                  <Search className="w-5 h-5" /> Search trains
                </Button>
                <Button variant="saffron" size="lg" onClick={() => navigate('/assistant')}>
                  <Bot className="w-5 h-5" /> Ask AI Assistant
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                {EXTRAS.map((e) => (
                  <span key={e.label} className="flex items-center gap-2">
                    <e.icon className="w-4 h-4 text-saffron-400" /> {e.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="animate-rise" style={{ animationDelay: '0.1s' }}>
              <StationSearchBar
                stations={stations}
                from={from}
                to={to}
                date={date}
                onFromChange={setFrom}
                onToChange={setTo}
                onDateChange={setDate}
                onSearch={search}
                onSwap={swap}
              />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-white/80 text-xs">
                <span className="font-semibold">Popular:</span>
                {POPULAR_ROUTES.slice(0, 4).map((r) => (
                  <button
                    key={r.label}
                    onClick={() => quickRoute(r)}
                    className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular routes */}
      <section className="max-w-7xl mx-auto px-4 -mt-12 relative z-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPULAR_ROUTES.map((r, i) => (
            <button
              key={r.label}
              onClick={() => quickRoute(r)}
              className="surface rounded-2xl p-5 text-left shadow-soft hover:shadow-float hover:-translate-y-0.5 transition-all animate-rise"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-center justify-between mb-2">
                <TrainFront className="w-5 h-5 text-rail-500" />
                <span className="text-xs text-muted">{r.trains} trains/day</span>
              </div>
              <h3 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>{r.label}</h3>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-soft">from <span className="font-bold text-rail-600 dark:text-rail-400">{formatINR(r.fromFare)}</span></span>
                <span className="text-rail-600 dark:text-rail-400 text-sm font-semibold flex items-center gap-1">
                  Book <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold" style={{ color: 'var(--text)' }}>
            Everything train travel needs
          </h2>
          <p className="mt-3 text-soft max-w-2xl mx-auto">
            A complete booking platform enhanced with AI — built for speed, clarity and trust.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="surface rounded-2xl p-6 hover:shadow-float hover:-translate-y-0.5 transition-all animate-rise"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="w-11 h-11 rounded-xl gradient-rail flex items-center justify-center mb-4 shadow-soft">
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2" style={{ color: 'var(--text)' }}>{f.title}</h3>
              <p className="text-sm text-soft leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats band */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="gradient-rail rounded-3xl p-8 md:p-10 text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
            {[
              { icon: TrainFront, value: '8+', label: 'Trains available' },
              { icon: Star, value: '23', label: 'Stations covered' },
              { icon: Clock, value: '24/7', label: 'Live tracking' },
              { icon: Zap, value: '< 2s', label: 'Search response' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <s.icon className="w-7 h-7 mx-auto mb-2 text-saffron-300" />
                <div className="font-display text-3xl font-extrabold">{s.value}</div>
                <div className="text-sm text-white/70">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="glass rounded-3xl p-8 md:p-12 text-center shadow-float">
          <h2 className="font-display text-2xl md:text-3xl font-extrabold" style={{ color: 'var(--text)' }}>
            Ready to plan your next journey?
          </h2>
          <p className="mt-3 text-soft">Search trains, check availability and book in under a minute.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/search')}>
              <Search className="w-5 h-5" /> Start searching
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/pnr')}>
              <Ticket className="w-5 h-5" /> Check PNR
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
