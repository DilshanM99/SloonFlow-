import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router';
import { useAuthStore } from '../../stores/auth.store.js';
import { api } from '../../lib/api.js';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Read redirect path from state, default to /dashboard
  const fromPath = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post<{
        user: {
          id: number;
          email: string;
          firstName: string;
          lastName: string;
          companyId: number;
          isOwner: boolean;
        };
        company: {
          id: number;
          name: string;
          slug: string;
          logo: string | null;
          primaryColor: string;
          timezone: string;
        };
        permissions: string[];
        accessToken: string;
      }>('/auth/login', { email, password });

      if (res.success && res.data) {
        const { user, company, permissions, accessToken } = res.data;
        setAuth(user, company, permissions, accessToken);
        navigate(fromPath, { replace: true });
      } else {
        setErrorMsg('Authentication failed. Check details and retry.');
      }
    } catch (err: any) {
      const msg = err?.error?.message || 'Failed to connect to the server. Please try again.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background text-foreground px-4 py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      {/* Decorative gradient glowing blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] h-[550px] w-[550px] rounded-full bg-primary/6 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] h-[550px] w-[550px] rounded-full bg-pink-500/5 blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="text-center">
          {/* Logo brand styling */}
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-primary-hover shadow-lg shadow-primary/20">
            <svg
              className="h-8 w-8 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.3 16.2c-2.3 2.3-6.1 2.3-8.5 0L3 12.3c-.6-.6-.6-1.5 0-2.1L12.3 3c2.3-2.3 6.1-2.3 8.5 0 .6.6.6 1.5 0 2.1l-5.5 11.1z"
              ></path>
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-foreground font-display">
            Welcome to <span className="text-primary italic">SaloonFlow</span>
          </h2>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Sign in to manage your salon workspace
          </p>
        </div>

        {/* Glassmorphic card */}
        <div className="rounded-[var(--panel-radius)] border border-white/12 dark:border-white/5 bg-glass/45 p-8 shadow-glass backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="flex items-start space-x-2 rounded-[var(--radius-dropdown)] border border-destructive/20 bg-destructive-bg p-4 text-xs font-semibold text-destructive animate-fadeIn">
                <svg
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  ></path>
                </svg>
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                className="field-input mt-2"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                className="field-input mt-2"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="relative flex w-full justify-center rounded-full bg-gradient-to-r from-primary to-primary-hover px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-primary/10 transition duration-200 hover:shadow-primary/20 hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-primary/30 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <svg
                    className="h-4 w-4 animate-spin text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-foreground/6 pt-6">
            <p className="text-xs font-semibold text-muted-foreground">
              Don't have a workspace?{' '}
              <Link to="/register" className="font-bold text-primary hover:underline hover:text-primary-hover">
                Register your Salon
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
