import { useState, useMemo, useEffect } from 'react';
import { useStations, useTrains } from '@/hooks/useData';
import { useRouter } from '@/contexts/RouterContext';
import { StationSearchBar } from '@/components/StationSearchBar';
import { TrainTypeBadge } from '@/components/TrainType';
import { Card, Badge, Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import type { WishlistRoute } from '@/types';
import {
  ArrowRight,
  Clock,
  Filter,
  Utensils,
  TrendingUp,
  Star,
  Loader2,
  Search,
  TrainFront,
} from 'lucide-react';
import type { Train, Station } from '@/types';
import { formatDuration, dayNames, formatINR, availabilityLabel, classByCode, stationByCode } from '@/lib/utils';

const CLASS_FILTERS = ['SL', '3A', '2A', '1A', 'CC', 'EC'];
const TYPE_FILTERS = ['Rajdhani', 'Shatabdi', 'Superfast', 'Express', 'Duronto'];
const SORTS = [
  { value: 'dep', label: 'Departure time' },
  { value: 'dur', label: 'Duration (shortest)' },
  { value: 'fare', label: 'Fare (lowest)' },
  { value: 'arr', label: 'Arrival time' },
];

export function SearchPage() {
  const { params, navigate } = useRouter();
  const { stations } = useStations();
  const { trains, loading } = useTrains();
  const { user } = useAuth();

  const [from, setFrom] = useState(params.from || 'NDLS');
  const [to, setTo] = useState(params.to || 'BCT');
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(params.date || today);

  const [classFilter, setClassFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [sort, setSort] = useState('dep');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (params.from) setFrom(params.from);
    if (params.to) setTo(params.to);
    if (params.date) setDate(params.date);
  }, [params.from, params.to, params.date]);

  const swap = () => { setFrom(to); setTo(from); };

  const runSearch = () => {
    navigate(`/search?from=${from}&to=${to}&date=${date}`);
    if (user) {
      supabase.from('recent_searches').insert({ from_code: from, to_code: to, travel_date: date }).then(() => {});
    }
  };

  const results = useMemo(() => {
    let list = trains.filter((t) => {
      const matchFrom = t.source_code === from || t.dest_code === from;
      const matchTo = t.source_code === to || t.dest_code === to;
      // direct: source=from & dest=to OR reverse
      const direct = (t.source_code === from && t.dest_code === to) ||
                     (t.source_code === to && t.dest_code === from);
      if (!direct) return false;
      if (classFilter.length && !t.classes.some((c) => classFilter.includes(c.code))) return false;
      if (typeFilter.length && !typeFilter.includes(t.type)) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'dep') return a.dep_time.localeCompare(b.dep_time);
      if (sort === 'arr') return a.arr_time.localeCompare(b.arr_time);
      if (sort === 'dur') return a.duration_min - b.duration_min;
      if (sort === 'fare') {
        const fa = Math.min(...a.classes.map((c) => c.fare));
        const fb = Math.min(...b.classes.map((c) => c.fare));
        return fa - fb;
      }
      return 0;
    });
    return list;
  }, [trains, from, to, classFilter, typeFilter, sort]);

  const toggleArray = (arr: string[], v: string) => arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <StationSearchBar
        stations={stations}
        from={from}
        to={to}
        date={date}
        onFromChange={setFrom}
        onToChange={setTo}
        onDateChange={setDate}
        onSearch={runSearch}
        onSwap={swap}
      />

      <div className="mt-6 flex flex-col lg:flex-row gap-6">
        {/* Filters */}
        <aside className="lg:w-64 shrink-0">
          <Card className="p-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <Filter className="w-4 h-4" /> Filters
              </h3>
              {(classFilter.length || typeFilter.length) > 0 && (
                <button
                  onClick={() => { setClassFilter([]); setTypeFilter([]); }}
                  className="text-xs text-rail-600 dark:text-rail-400 font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Train type</p>
                <div className="flex flex-wrap gap-2">
                  {TYPE_FILTERS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTypeFilter(toggleArray(typeFilter, t))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        typeFilter.includes(t)
                          ? 'bg-rail-500 text-white border-rail-500'
                          : 'surface text-soft hover:border-rail-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Class</p>
                <div className="flex flex-wrap gap-2">
                  {CLASS_FILTERS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setClassFilter(toggleArray(classFilter, c))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        classFilter.includes(c)
                          ? 'bg-rail-500 text-white border-rail-500'
                          : 'surface text-soft hover:border-rail-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Sort by</p>
                <Select value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </div>
            </div>
          </Card>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              {loading ? 'Searching…' : `${results.length} trains found`}
            </h2>
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="lg:hidden surface rounded-lg px-3 py-1.5 text-sm font-semibold flex items-center gap-1.5"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>

          {showFilters && (
            <Card className="p-4 mb-4 lg:hidden">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {TYPE_FILTERS.map((t) => (
                    <button key={t} onClick={() => setTypeFilter(toggleArray(typeFilter, t))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${typeFilter.includes(t) ? 'bg-rail-500 text-white border-rail-500' : 'surface text-soft'}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {CLASS_FILTERS.map((c) => (
                    <button key={c} onClick={() => setClassFilter(toggleArray(classFilter, c))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${classFilter.includes(c) ? 'bg-rail-500 text-white border-rail-500' : 'surface text-soft'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <Select value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </div>
            </Card>
          )}

          {loading ? (
            <div className="flex flex-col items-center py-16">
              <Loader2 className="w-8 h-8 text-rail-500 animate-spin" />
              <p className="mt-3 text-sm text-muted">Finding trains…</p>
            </div>
          ) : results.length === 0 ? (
            <Card className="p-10 text-center">
              <Search className="w-10 h-10 text-muted mx-auto mb-3" />
              <h3 className="font-bold text-lg" style={{ color: 'var(--text)' }}>No trains on this route</h3>
              <p className="text-sm text-soft mt-1">Try a different source or destination, or check popular routes.</p>
              <Button className="mt-4" variant="outline" onClick={() => navigate('/')}>Browse popular routes</Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {results.map((t, i) => (
                <TrainResultCard key={t.number} train={t} stations={stations} date={date} from={from} to={to} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TrainResultCard({ train, stations, date, from, to, index }: { train: Train; stations: Station[]; date: string; from: string; to: string; index: number }) {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const { notify } = useToast();
  const [wished, setWished] = useState(false);
  const [wishId, setWishId] = useState<string | null>(null);

  const fromStation = stationByCode(stations, from);
  const toStation = stationByCode(stations, to);
  const reverse = train.source_code === to && train.dest_code === from;
  const depTime = reverse ? train.arr_time : train.dep_time;
  const arrTime = reverse ? train.dep_time : train.arr_time;

  useEffect(() => {
    if (!user) return;
    supabase.from('wishlist_routes').select('*').then(({ data }) => {
      const found = (data as WishlistRoute[])?.find((w) => w.from_code === from && w.to_code === to);
      if (found) { setWished(true); setWishId(found.id); }
    });
  }, [user, from, to]);

  const toggleWish = async () => {
    if (!user) { notify('Sign in to save routes', 'info'); navigate('/login'); return; }
    if (wished && wishId) {
      await supabase.from('wishlist_routes').delete().eq('id', wishId);
      setWished(false); setWishId(null);
      notify('Removed from saved routes', 'info');
    } else {
      const { data } = await supabase.from('wishlist_routes').insert({ from_code: from, to_code: to }).select().single();
      if (data) { setWished(true); setWishId((data as WishlistRoute).id); notify('Route saved', 'success'); }
    }
  };

  const minFare = Math.min(...train.classes.map((c) => c.fare));
  const days = dayNames(train.running_days);

  return (
    <Card className="p-5 hover:shadow-float transition-all animate-rise" >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>{train.number}</span>
            <TrainTypeBadge type={train.type} />
            {train.pantry && <Badge tone="green"><Utensils className="w-3 h-3" /> Pantry</Badge>}
            <button onClick={toggleWish} className={`ml-auto md:ml-0 p-1 rounded transition ${wished ? 'text-saffron-500' : 'text-muted hover:text-saffron-500'}`}>
              <Star className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
            </button>
          </div>
          <h3 className="font-display font-bold text-base mb-3 truncate" style={{ color: 'var(--text)' }}>{train.name}</h3>

          <div className="flex items-center gap-3 md:gap-6">
            <div>
              <div className="font-display font-extrabold text-xl" style={{ color: 'var(--text)' }}>{depTime}</div>
              <div className="text-xs text-soft font-semibold">{fromStation?.code}</div>
              <div className="text-xs text-muted truncate max-w-[80px]">{fromStation?.city}</div>
            </div>

            <div className="flex-1 flex flex-col items-center min-w-[80px]">
              <div className="text-xs text-muted font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatDuration(train.duration_min)}
              </div>
              <div className="w-full flex items-center gap-1 my-1">
                <div className="w-2 h-2 rounded-full bg-rail-500" />
                <div className="flex-1 h-0.5 bg-gradient-to-r from-rail-500 to-saffron-500" />
                <TrainFront className="w-3.5 h-3.5 text-rail-500" />
                <div className="flex-1 h-0.5 bg-gradient-to-r from-saffron-500 to-rail-500" />
                <div className="w-2 h-2 rounded-full bg-saffron-500" />
              </div>
              <div className="text-[10px] text-muted">{days.join(' ')}</div>
            </div>

            <div className="text-right">
              <div className="font-display font-extrabold text-xl" style={{ color: 'var(--text)' }}>{arrTime}</div>
              <div className="text-xs text-soft font-semibold">{toStation?.code}</div>
              <div className="text-xs text-muted truncate max-w-[80px]">{toStation?.city}</div>
            </div>
          </div>
        </div>

        <div className="md:w-64 md:border-l md:pl-5 border-app">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2 mb-3">
            {train.classes.slice(0, 3).map((c) => {
              const av = availabilityLabel(c.available);
              return (
                <div key={c.code} className="flex items-center justify-between text-sm">
                  <span className="text-soft font-semibold">{c.code}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted text-xs">{formatINR(c.fare)}</span>
                    <Badge tone={av.tone}>{av.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">from <span className="font-bold text-rail-600 dark:text-rail-400">{formatINR(minFare)}</span></span>
            <Button size="sm" variant="primary" onClick={() => navigate(`/book?train=${train.number}&from=${from}&to=${to}&date=${date}`)}>
              Book <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
