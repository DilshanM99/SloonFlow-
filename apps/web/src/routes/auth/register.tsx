import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuthStore } from '../../stores/auth.store.js';
import { api } from '../../lib/api.js';

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [companyName, setCompanyName] = useState('');
  const [companySlug, setCompanySlug] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [timezone, setTimezone] = useState('Asia/Colombo');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto-generate slug from company name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCompanyName(val);
    // Standard slug transformation: lowercased, spaces to hyphens, alphanumeric only
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-');
    setCompanySlug(slug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    // Simple client-side slug verification
    if (!/^[a-z0-9-]+$/.test(companySlug)) {
      setErrorMsg('Slug must be lowercase alphanumeric characters and hyphens only');
      setIsLoading(false);
      return;
    }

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
        accessToken: string;
      }>('/auth/register', {
        companyName,
        companySlug,
        firstName,
        lastName,
        email,
        password,
        timezone,
      });

      if (res.success && res.data) {
        const { user, company, accessToken } = res.data;
        // Owners registered get '*' administrative permission
        setAuth(user, company, ['*'], accessToken);
        navigate('/dashboard', { replace: true });
      } else {
        setErrorMsg('Registration failed. Please check details and try again.');
      }
    } catch (err: any) {
      const msg = err?.error?.message || 'Failed to complete registration. Please try again.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background text-foreground px-4 py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      {/* Background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] right-[-10%] h-[550px] w-[550px] rounded-full bg-primary/6 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] h-[550px] w-[550px] rounded-full bg-pink-500/5 blur-[120px]"></div>
      </div>

      <div className="w-full max-w-2xl space-y-8 z-10">
        <div className="text-center">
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
                d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.3 20c-2.25 0-4.384-.6-6.3-1.666z"
              ></path>
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-foreground font-display">
            Register your <span className="text-primary italic">Salon Workspace</span>
          </h2>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Set up your custom booking workspace in seconds
          </p>
        </div>

        <div className="rounded-[var(--panel-radius)] border border-white/12 dark:border-white/5 bg-glass/45 p-8 shadow-glass backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="flex items-start space-x-2 rounded-[var(--radius-dropdown)] border border-destructive/20 bg-destructive-bg p-4 text-xs font-semibold text-destructive">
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

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Company Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">Company details</h3>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="companyName">
                    Salon Name
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    required
                    className="field-input mt-2"
                    placeholder="Glow Hair Salon"
                    value={companyName}
                    onChange={handleNameChange}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="companySlug">
                    Booking URL Slug
                  </label>
                  <div className="relative mt-2 rounded-full">
                    <input
                      id="companySlug"
                      type="text"
                      required
                      className="field-input block w-full pl-5 pr-20 py-2.5"
                      placeholder="glow-salon"
                      value={companySlug}
                      onChange={(e) => setCompanySlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-5 pointer-events-none">
                      <span className="nav-label font-bold text-muted-foreground">.saloonflow</span>
                    </div>
                  </div>
                  <p className="mt-1.5 nav-label text-muted-foreground font-semibold">
                    Customer URL: app.saloonflow.com/book/{companySlug || 'slug'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="timezone">
                    Salon Timezone
                  </label>
                  <select
                    id="timezone"
                    className="field-input field-select mt-2"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    <option value="Asia/Colombo">Asia/Colombo (GMT+5:30)</option>
                    <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                    <option value="Asia/Singapore">Asia/Singapore (GMT+8:00)</option>
                    <option value="Europe/London">Europe/London (GMT+0/1)</option>
                    <option value="America/New_York">America/New_York (EST/EDT)</option>
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                  </select>
                </div>
              </div>

              {/* Owner Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">Owner details</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="firstName">
                      First Name
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      required
                      className="field-input mt-2"
                      placeholder="Jane"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="lastName">
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      required
                      className="field-input mt-2"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground" htmlFor="email">
                    Owner Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    className="field-input mt-2"
                    placeholder="jane@glowsalon.com"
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
                    placeholder="•••••••• (Min 8 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="relative mt-6 flex w-full justify-center rounded-full bg-gradient-to-r from-primary to-primary-hover px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-primary/10 transition duration-200 hover:shadow-primary/20 hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-primary/30 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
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
                  <span>Registering Salon...</span>
                </div>
              ) : (
                'Create Workspace'
              )}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-foreground/6 pt-6">
            <p className="text-xs font-semibold text-muted-foreground">
              Already have a workspace?{' '}
              <Link to="/login" className="font-bold text-primary hover:underline hover:text-primary-hover">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
