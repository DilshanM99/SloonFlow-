import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthGuard } from './components/auth/auth-guard.js';
import { DashboardLayout } from './layouts/dashboard-layout.js';
import { LoginPage } from './routes/auth/login.js';
import { RegisterPage } from './routes/auth/register.js';
import { useAuthStore } from './stores/auth.store.js';

// Premium mock page views for Sprint 1 demo
function DashboardOverview() {
  const { user, company } = useAuthStore();

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white font-sans">
          Welcome back, <span className="text-[#6C5CE7]">{user?.firstName}</span>!
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Here is what is happening at <span className="font-semibold text-slate-200">{company?.name}</span> today.
        </p>
      </div>

      {/* Stats cards grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { name: "Today's Bookings", value: '1', change: '+12% from yesterday', icon: '📅', color: 'from-violet-500/20 to-purple-500/10' },
          { name: 'Total Services', value: '2', change: 'Haircut, Facial', icon: '✂️', color: 'from-blue-500/20 to-cyan-500/10' },
          { name: 'Active Stylists', value: '1', change: 'Sarah Stylist', icon: '💈', color: 'from-emerald-500/20 to-teal-500/10' },
          { name: 'Estimated Revenue', value: '$25.00', change: 'Unpaid (Book now, pay later)', icon: '💰', color: 'from-amber-500/20 to-orange-500/10' },
        ].map((stat) => (
          <div
            key={stat.name}
            className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 shadow-md backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{stat.name}</span>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{stat.value}</span>
            </div>
            <p className="mt-2 text-xs font-medium text-[#94A3B8]">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Bookings / details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.02] p-6 shadow-md">
          <h2 className="text-lg font-bold text-white mb-4">Today's Appointment Log</h2>
          <div className="overflow-hidden rounded-xl border border-white/5 bg-black/10">
            <table className="min-w-full divide-y divide-white/5">
              <thead className="bg-white/[0.02]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Stylist</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm text-slate-300">
                <tr className="hover:bg-white/[0.01] transition">
                  <td className="whitespace-nowrap px-6 py-4 font-semibold text-white">John Doe</td>
                  <td className="whitespace-nowrap px-6 py-4">Haircut</td>
                  <td className="whitespace-nowrap px-6 py-4">Sarah Stylist</td>
                  <td className="whitespace-nowrap px-6 py-4">10:00 AM - 10:30 AM</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold leading-5 text-emerald-400 border border-emerald-500/20">
                      Confirmed
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 shadow-md">
          <h2 className="text-lg font-bold text-white mb-4">Active Modules</h2>
          <div className="space-y-4 text-xs font-medium">
            {[
              { name: 'Auth Module', desc: 'Secure signup, signin, session cookies', status: 'Active', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { name: 'Tenant Isolation', desc: 'Dynamic auto companyId query injectors', status: 'Active', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { name: 'Audit Middleware', desc: 'Auto createdBy and updatedBy logs tracking', status: 'Active', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { name: 'UI Sidebar & Header', desc: 'Collapsible navigation and theme switches', status: 'Active', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { name: 'Employee & Role', desc: 'Sprint 2 (Permissions catalog seeded)', status: 'Pending', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
            ].map((module) => (
              <div key={module.name} className="flex items-start justify-between p-3 rounded-xl border border-white/5 bg-black/10">
                <div className="space-y-0.5 pr-2">
                  <h4 className="text-xs font-semibold text-white">{module.name}</h4>
                  <p className="text-[10px] text-[#64748B]">{module.desc}</p>
                </div>
                <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase border ${module.color}`}>
                  {module.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PagePlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-[60vh] flex-col items-center justify-center text-slate-100 text-center animate-fadeIn">
      <div className="text-4xl mb-4">🚀</div>
      <h1 className="text-2xl font-bold tracking-tight text-white font-sans">{title}</h1>
      <p className="mt-2 text-sm text-[#94A3B8] max-w-sm">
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
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Secure Tenant Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <AuthGuard>
                <DashboardLayout />
              </AuthGuard>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="calendar" element={<PagePlaceholder title="Calendar & Bookings Grid" />} />
            <Route path="services" element={<PagePlaceholder title="Salon Services Catalog" />} />
            <Route path="employees" element={<PagePlaceholder title="Employees & Staff Management" />} />
            <Route path="settings" element={<PagePlaceholder title="Workspace Settings" />} />
          </Route>

          {/* Public booking layouts */}
          <Route path="/book/:companySlug" element={<PublicBookingPage />} />

          {/* Redirections */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
