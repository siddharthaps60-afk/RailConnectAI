import { useRouter } from '@/contexts/RouterContext';
import { TrainFront, Heart, Code2 } from 'lucide-react';

const footerLinks = [
  { label: 'Search Trains', to: '/search' },
  { label: 'PNR Status', to: '/pnr' },
  { label: 'Live Train Status', to: '/live' },
  { label: 'My Bookings', to: '/bookings' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'AI Assistant', to: '/assistant' },
];

export function Footer() {
  const { navigate } = useRouter();
  return (
    <footer className="mt-16 border-t" style={{ borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg gradient-rail flex items-center justify-center">
              <TrainFront className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-extrabold text-lg" style={{ color: 'var(--text)' }}>RailConnect AI</span>
          </div>
          <p className="text-sm text-soft max-w-sm">
            A modern, AI-enhanced train ticketing platform inspired by IRCTC and RailYatri. Book tickets,
            track trains live, check PNR, and get smart travel recommendations.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Quick links</h4>
          <ul className="space-y-2">
            {footerLinks.map((l) => (
              <li key={l.to}>
                <button onClick={() => navigate(l.to)} className="text-sm text-soft hover:text-rail-600 dark:hover:text-rail-400 transition">
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">About</h4>
          <p className="text-sm text-soft">Demo platform with mock railway data. Not affiliated with IRCTC.</p>
          <div className="flex items-center gap-3 mt-3 text-muted">
            <Code2 className="w-4 h-4" />
            <span className="text-xs flex items-center gap-1">Built with <Heart className="w-3 h-3 text-red-500" /></span>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted" style={{ borderColor: 'var(--border)' }}>
        © {new Date().getFullYear()} RailConnect AI — Demo project
      </div>
    </footer>
  );
}
