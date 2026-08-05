import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthGuard } from './components/auth/auth-guard.js';
import { DashboardLayout } from './layouts/dashboard-layout.js';
import { LoginPage } from './routes/auth/login.js';
import { RegisterPage } from './routes/auth/register.js';
import { useAuthStore } from './stores/auth.store.js';
import { useThemeStore, COLOR_MAPS } from './stores/theme.store.js';

// Sprint 2: Lazy-loaded pages for code splitting
const EmployeesPage = lazy(() =>
  import('./routes/dashboard/employees/index.js').then((m) => ({ default: m.EmployeesPage }))
);
const RolesPage = lazy(() =>
  import('./routes/dashboard/roles/index.js').then((m) => ({ default: m.RolesPage }))
);
const ServicesPage = lazy(() =>
  import('./routes/dashboard/services/index.js').then((m) => ({ default: m.ServicesPage }))
);

// Suspense fallback spinner
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <svg className="animate-spin text-[var(--primary)]" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    </div>
  );
}

// Premium mock page views for Sprint 1 demo
function DashboardOverview() {
  const { user, company } = useAuthStore();

  return (
    <div className="space-y-6 animate-fadeIn text-foreground">
      {/* Page Title eyebrows & welcome buttons */}
      <div className="flex items-end justify-between px-1">
        <div>
        <div className="text-xs text-ink-faint font-semibold">Good morning, {user?.firstName}</div>
          <h1 className="text-3xl font-display font-medium text-foreground tracking-tight mt-0.5">Today at a glance</h1>
        </div>
        <button className="btn bg-gradient-to-br from-primary to-primary-hover text-white shadow-[0_8px_20px_var(--primary-hover)] rounded-full text-sm font-bold px-5 py-2.5 flex items-center gap-2 border-0 cursor-pointer transition hover:scale-[1.01] active:scale-[0.99]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New booking
        </button>
      </div>

      {/* Grid of 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            name: 'Bookings today',
            value: '24',
            delta: '↑ 12% vs yesterday',
            isUp: true,
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            ),
            bg: 'primary',
          },
          {
            name: 'Revenue today',
            value: '$1,860',
            delta: '↑ 8% vs yesterday',
            isUp: true,
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
            ),
            bg: 'gold',
          },
          {
            name: 'Stylists available',
            value: '8/10',
            delta: '2 on break',
            isNeutral: true,
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
              </svg>
            ),
            bg: 'sage',
          },
          {
            name: 'Cancellations',
            value: '3',
            delta: '↓ 1 vs yesterday',
            isDown: true,
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18.5 9.5a6.5 6.5 0 10-13 0c0 6-2.5 8-2.5 8h18s-2.5-2-2.5-8z" />
              </svg>
            ),
            bg: 'rose',
          },
        ].map((stat) => (
          <div
            key={stat.name}
            className="card bg-glass backdrop-blur-[var(--panel-blur)] border border-glass-border rounded-[var(--panel-radius)] shadow-glass p-[var(--panel-p)] overflow-hidden"
          >
            <div
              className={`stat-icon w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 stat-icon-${stat.bg}`}
            >
              {stat.icon}
            </div>
            <div className="stat-value font-display text-2xl font-semibold text-foreground">{stat.value}</div>
            <div className="stat-label text-sm text-muted-foreground mt-0.5">{stat.name}</div>
            <span
              className={`stat-delta text-xs font-bold mt-2.5 inline-block ${
                stat.isUp ? 'text-sage' : stat.isDown ? 'text-rose' : 'text-ink-faint'
              }`}
            >
              {stat.delta}
            </span>
          </div>
        ))}
      </div>

      {/* Grid-2 Columns layouts */}
      <div className="grid grid-cols-1 gap-[var(--grid-gap)] lg:grid-cols-[1.3fr_1fr] items-start">
        {/* Appointments List */}
        <div className="card bg-glass backdrop-blur-[var(--panel-blur)] border border-glass-border rounded-[var(--panel-radius)] shadow-glass p-[var(--panel-p)]">
          <div className="card-title flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-foreground">Upcoming appointments</h3>
            <span className="more text-xs font-bold text-ink-faint hover:underline cursor-pointer">View all</span>
          </div>

          <div className="space-y-0.5">
            {[
              {
                name: 'Meera Fernando',
                desc: 'Hair colour · Studio 2',
                time: '10:30 AM',
                badge: <span className="badge badge-confirmed text-xs font-bold px-2.5 py-1 rounded-full inline-block">Confirmed</span>,
                avatar: 'linear-gradient(135deg,#E8C9D8,#C9BCE8)',
              },
              {
                name: 'Ishara Perera',
                desc: 'Manicure & pedicure',
                time: '11:00 AM',
                badge: <span className="badge badge-pending text-xs font-bold px-2.5 py-1 rounded-full inline-block">Pending</span>,
                avatar: 'linear-gradient(135deg,#EAD9B8,#C9BCE8)',
              },
              {
                name: 'Nadia Wickrama',
                desc: 'Bridal makeup trial',
                time: '12:15 PM',
                badge: <span className="badge badge-confirmed text-xs font-bold px-2.5 py-1 rounded-full inline-block">Confirmed</span>,
                avatar: 'linear-gradient(135deg,#C0667A,#EAD9B8)',
              },
              {
                name: 'Tashen Silva',
                desc: 'Signature facial',
                time: '1:00 PM',
                badge: <span className="badge badge-cancelled text-xs font-bold px-2.5 py-1 rounded-full inline-block">Cancelled</span>,
                avatar: 'linear-gradient(135deg,#6B3F69,#9B5B8C)',
              },
            ].map((appt) => (
              <div
                key={appt.name}
                className="appt-row flex items-center gap-3 p-[12px_10px] rounded-2xl transition duration-150 hover:bg-white/50 dark:hover:bg-white/5 cursor-pointer"
              >
                <div
                  className="appt-avatar size-[var(--avatar-sm)] rounded-full shrink-0"
                  style={{ background: appt.avatar }}
                ></div>
                <div className="appt-info flex-1 min-w-0">
                  <div className="n text-sm font-bold text-foreground truncate">{appt.name}</div>
                  <div className="s text-xs text-ink-faint truncate">{appt.desc}</div>
                </div>
                <div className="appt-time text-xs font-bold text-muted-foreground text-right shrink-0">
                  {appt.time}
                  <div className="mt-1">{appt.badge}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Booking Status */}
        <div className="card bg-glass backdrop-blur-[var(--panel-blur)] border border-glass-border rounded-[var(--panel-radius)] shadow-glass p-[var(--panel-p)]">
          <div className="card-title flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-foreground">Booking status</h3>
          </div>

          <div className="donut-wrap flex items-center gap-5">
            <svg width="130" height="130" viewBox="0 0 36 36" className="shrink-0">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(107,63,105,0.1)" strokeWidth="3.2"></circle>
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#g1)" strokeWidth="3.2" strokeDasharray="62 100" strokeLinecap="round" transform="rotate(-90 18 18)"></circle>
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EAD9B8" strokeWidth="3.2" stroke-dasharray="20 100" stroke-dashoffset="-62" stroke-linecap="round" transform="rotate(-90 18 18)"></circle>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--primary-hover)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="donut-legend flex flex-col gap-2.5 text-sm">
              <div>
                <span className="legend-dot size-[9px] rounded-full inline-block mr-2" style={{ background: 'var(--primary)' }}></span>
                Confirmed — 15
              </div>
              <div>
                <span className="legend-dot size-[9px] rounded-full inline-block mr-2" style={{ background: 'var(--gold)' }}></span>
                Pending — 6
              </div>
              <div>
                <span className="legend-dot size-[9px] rounded-full inline-block mr-2" style={{ background: 'var(--rose)' }}></span>
                Cancelled — 3
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PagePlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-[55vh] flex-col items-center justify-center text-foreground text-center animate-fadeIn">
      <div className="text-4xl mb-4">🚀</div>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground font-display">{title}</h1>
      <p className="mt-3 text-xs font-semibold text-muted-foreground max-w-sm">
        This view is scheduled to be built in subsequent sprints. The database seed data is fully prepared.
      </p>
    </div>
  );
}

function PublicBookingPage() {
  return <PagePlaceholder title="Public Booking Workspace" />;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  const { primaryColor, isDark } = useThemeStore();

  useEffect(() => {
    const colorObj = COLOR_MAPS[primaryColor] || COLOR_MAPS.indigo;
    const activeColor = isDark ? colorObj.darkPrimary : colorObj.primary;
    document.documentElement.style.setProperty('--primary', activeColor);
    document.documentElement.style.setProperty('--primary-hover', colorObj.hover);
    document.documentElement.style.setProperty('--ring', activeColor);
    document.documentElement.classList.toggle('dark', isDark);
  }, [primaryColor, isDark]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Secure Workspace Shell Routes */}
          <Route element={<AuthGuard />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/dashboard/calendar" element={<PagePlaceholder title="Appointments Calendar" />} />
              <Route path="/dashboard/services" element={<Suspense fallback={<PageLoader />}><ServicesPage /></Suspense>} />
              <Route path="/dashboard/clients" element={<PagePlaceholder title="Client Relations Catalog" />} />
              <Route path="/dashboard/payments" element={<PagePlaceholder title="Payment Transactions Log" />} />
              <Route path="/dashboard/settings" element={<PagePlaceholder title="Salon workspace Settings" />} />
              {/* Sprint 2: Employee & Role Management */}
              <Route path="/dashboard/employees" element={<Suspense fallback={<PageLoader />}><EmployeesPage /></Suspense>} />
              <Route path="/dashboard/roles" element={<Suspense fallback={<PageLoader />}><RolesPage /></Suspense>} />
            </Route>
          </Route>

          {/* Fallback to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
