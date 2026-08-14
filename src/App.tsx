import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { RouterProvider, useRouter } from '@/contexts/RouterContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LandingPage } from '@/pages/LandingPage';
import { SearchPage } from '@/pages/SearchPage';
import { BookingPage } from '@/pages/BookingPage';
import { MyBookingsPage } from '@/pages/MyBookingsPage';
import { PnrPage } from '@/pages/PnrPage';
import { LiveStatusPage } from '@/pages/LiveStatusPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AssistantPage } from '@/pages/AssistantPage';
import { AuthPage } from '@/pages/AuthPage';
import { Button } from '@/components/ui/Button';
import { Lock } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { navigate } = useRouter();
  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-rail-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Lock className="w-10 h-10 text-muted mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>Sign in required</h2>
        <p className="text-sm text-soft mt-1">Please sign in to access this page.</p>
        <Button className="mt-4" onClick={() => navigate('/login')}>Sign in</Button>
      </div>
    );
  }
  return <>{children}</>;
}

function Routes() {
  const { path } = useRouter();

  const page = (() => {
    switch (path) {
      case '/': return <LandingPage />;
      case '/search': return <SearchPage />;
      case '/book': return <ProtectedRoute><BookingPage /></ProtectedRoute>;
      case '/bookings': return <ProtectedRoute><MyBookingsPage /></ProtectedRoute>;
      case '/pnr': return <PnrPage />;
      case '/live': return <LiveStatusPage />;
      case '/dashboard': return <ProtectedRoute><DashboardPage /></ProtectedRoute>;
      case '/profile': return <ProtectedRoute><ProfilePage /></ProtectedRoute>;
      case '/assistant': return <AssistantPage />;
      case '/login': return <AuthPage mode="login" />;
      case '/signup': return <AuthPage mode="signup" />;
      default: return <LandingPage />;
    }
  })();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <RouterProvider>
            <Routes />
          </RouterProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
