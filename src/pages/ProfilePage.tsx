import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from '@/contexts/RouterContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Field';
import { Mail, LogOut, Calendar, TrainFront, Wallet, Ticket, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Booking, WishlistRoute } from '@/types';
import { formatINR } from '@/lib/utils';

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { navigate } = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlist, setWishlist] = useState<WishlistRoute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('wishlist_routes').select('*'),
    ]).then(([b, w]) => {
      setBookings((b.data as Booking[]) ?? []);
      setWishlist((w.data as WishlistRoute[]) ?? []);
      setLoading(false);
    });
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-soft">Please sign in to view your profile.</p>
        <Button className="mt-4" onClick={() => navigate('/login')}>Sign in</Button>
      </div>
    );
  }

  const totalSpent = bookings.reduce((s, b) => s + Number(b.total_fare), 0);
  const confirmed = bookings.filter((b) => b.status !== 'Cancelled').length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-8 animate-rise">
        <div className="w-20 h-20 rounded-2xl gradient-rail flex items-center justify-center text-white text-3xl font-extrabold shadow-soft">
          {user.email?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>My Account</h1>
          <p className="text-soft flex items-center gap-2 justify-center sm:justify-start mt-1">
            <Mail className="w-4 h-4" /> {user.email}
          </p>
          <p className="text-xs text-muted mt-1 flex items-center gap-1 justify-center sm:justify-start">
            <Calendar className="w-3 h-3" /> Joined {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { signOut(); navigate('/'); }}>
          <LogOut className="w-4 h-4" /> Sign out
        </Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Ticket, label: 'Total bookings', value: bookings.length, tone: 'text-rail-600 dark:text-rail-400' },
          { icon: Wallet, label: 'Total spent', value: formatINR(totalSpent), tone: 'text-emerald-600 dark:text-emerald-400' },
          { icon: Star, label: 'Active trips', value: confirmed, tone: 'text-saffron-600 dark:text-saffron-400' },
        ].map((s) => (
          <Card key={s.label} className="p-5 animate-rise">
            <s.icon className={`w-6 h-6 mb-2 ${s.tone}`} />
            <div className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>{loading ? '—' : s.value}</div>
            <div className="text-sm text-soft">{s.label}</div>
          </Card>
        ))}
      </div>

      <Card className="p-6 animate-rise" >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>Saved routes</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/search')}>
            <TrainFront className="w-4 h-4" /> Find trains
          </Button>
        </div>
        {wishlist.length === 0 ? (
          <p className="text-sm text-muted">No saved routes yet. Star a route to save it here.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {wishlist.map((w) => (
              <span key={w.id} className="px-3 py-1.5 rounded-lg surface text-sm font-semibold">
                {w.from_code} → {w.to_code}
              </span>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
