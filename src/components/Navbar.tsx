import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from '@/contexts/RouterContext';
import { Button } from '@/components/ui/Button';
import {
  TrainFront,
  Moon,
  Sun,
  Menu,
  X,
  Search,
  Ticket,
  LayoutDashboard,
  Radio,
  User as UserIcon,
  LogOut,
  Bot,
} from 'lucide-react';

const links = [
  { label: 'Search', to: '/search', icon: Search },
  { label: 'My Bookings', to: '/bookings', icon: Ticket, auth: true },
  { label: 'PNR Status', to: '/pnr', icon: Ticket },
  { label: 'Live Status', to: '/live', icon: Radio },
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, auth: true },
  { label: 'AI Assistant', to: '/assistant', icon: Bot },
];

export function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const { navigate, path } = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (to: string) => {
    navigate(to);
    setOpen(false);
  };

  const isActive = (to: string) => path === to || (to !== '/' && path.startsWith(to));

  return (
    <header className="sticky top-0 z-50 glass border-b" style={{ borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
        <button onClick={() => go('/')} className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl gradient-rail flex items-center justify-center shadow-soft">
            <TrainFront className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block leading-none">
            <div className="font-display font-extrabold text-base" style={{ color: 'var(--text)' }}>
              RailConnect
            </div>
            <div className="text-[10px] font-semibold text-rail-500 tracking-wider">AI</div>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {links.filter((l) => !l.auth || user).map((l) => {
            const Icon = l.icon;
            return (
              <button
                key={l.to}
                onClick={() => go(l.to)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition ${
                  isActive(l.to) ? 'text-rail-600 dark:text-rail-400 bg-rail-500/10' : 'text-soft hover:bg-app'
                }`}
              >
                <Icon className="w-4 h-4" />
                {l.label}
              </button>
            );
          })}
        </nav>

        <div className="flex-1" />

        <button
          onClick={toggle}
          className="surface rounded-lg p-2 hover:border-rail-400 transition"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 surface rounded-lg px-2.5 py-2 hover:border-rail-400 transition"
            >
              <div className="w-6 h-6 rounded-full gradient-rail flex items-center justify-center text-white text-xs font-bold">
                {user.email?.[0]?.toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm font-semibold max-w-[120px] truncate">{user.email}</span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 glass shadow-float rounded-xl p-1.5 z-50 animate-slide-down">
                  <button onClick={() => { go('/profile'); setMenuOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-rail-500/10 flex items-center gap-2 text-sm text-soft">
                    <UserIcon className="w-4 h-4" /> Profile
                  </button>
                  <button onClick={() => { go('/dashboard'); setMenuOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-rail-500/10 flex items-center gap-2 text-sm text-soft">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </button>
                  <div className="h-px my-1" style={{ background: 'var(--border)' }} />
                  <button onClick={() => { signOut(); setMenuOpen(false); go('/'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 flex items-center gap-2 text-sm text-red-500">
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => go('/login')}>Sign in</Button>
            <Button variant="primary" size="sm" onClick={() => go('/signup')}>Get started</Button>
          </div>
        )}

        <button onClick={() => setOpen((o) => !o)} className="lg:hidden surface rounded-lg p-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden glass border-t animate-slide-down" style={{ borderColor: 'var(--border)' }}>
          <nav className="px-4 py-3 flex flex-col gap-1">
            {links.filter((l) => !l.auth || user).map((l) => {
              const Icon = l.icon;
              return (
                <button
                  key={l.to}
                  onClick={() => go(l.to)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-3 ${
                    isActive(l.to) ? 'text-rail-600 dark:text-rail-400 bg-rail-500/10' : 'text-soft hover:bg-app'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {l.label}
                </button>
              );
            })}
            {!user && (
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => go('/login')}>Sign in</Button>
                <Button variant="primary" size="sm" className="flex-1" onClick={() => go('/signup')}>Sign up</Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
