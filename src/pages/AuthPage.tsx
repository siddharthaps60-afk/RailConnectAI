import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from '@/contexts/RouterContext';
import { useToast } from '@/contexts/ToastContext';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { TrainFront, Mail, Lock, ArrowRight } from 'lucide-react';

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { signIn, signUp } = useAuth();
  const { navigate } = useRouter();
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLogin = mode === 'login';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const { error: err } = isLogin ? await signIn(email, password) : await signUp(email, password);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    notify(isLogin ? 'Welcome back!' : 'Account created successfully', 'success');
    navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 animate-rise">
          <div className="w-14 h-14 rounded-2xl gradient-rail flex items-center justify-center mx-auto shadow-soft mb-4">
            <TrainFront className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-sm text-soft mt-1">
            {isLogin ? 'Sign in to book and manage your trips' : 'Start booking trains in seconds'}
          </p>
        </div>

        <form onSubmit={submit} className="surface rounded-2xl p-6 shadow-soft animate-rise" style={{ animationDelay: '0.05s' }}>
          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="w-4 h-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="Min 6 characters"
              icon={<Lock className="w-4 h-4" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />

            {error && (
              <div className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              {isLogin ? 'Sign in' : 'Create account'} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <p className="text-center text-sm text-soft mt-5">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => navigate(isLogin ? '/signup' : '/login')}
              className="text-rail-600 dark:text-rail-400 font-semibold hover:underline"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </form>

        <p className="text-center text-xs text-muted mt-4">
          Demo auth — use any email & password (6+ chars). No email verification needed.
        </p>
      </div>
    </div>
  );
}
