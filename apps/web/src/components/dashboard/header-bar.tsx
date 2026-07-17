import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuthStore } from '../../stores/auth.store.js';
import { useThemeStore, COLOR_MAPS } from '../../stores/theme.store.js';
import { api } from '../../lib/api.js';

export function HeaderBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, company, clearAuth } = useAuthStore();
  const { isDark, toggle: toggleTheme, primaryColor, setPrimaryColor } = useThemeStore();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('Colombo Branch');
  const [isBranchMenuOpen, setIsBranchMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore network errors
    } finally {
      clearAuth();
      navigate('/login', { replace: true });
    }
  };

  // Convert pathname to breadcrumbs
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 0) return ['Dashboard'];
    return paths.map((path) => path.charAt(0).toUpperCase() + path.slice(1));
  };

  return (
    <header className="flex w-full items-center justify-between border border-glass-border bg-white/20 dark:bg-black/15 px-4 py-4 backdrop-blur-xl rounded-full shadow-glass text-foreground">
      {/* Search field and breadcrumb trail */}
      <div className="flex items-center gap-5 flex-1">
        {/* Search input */}
        <div className="relative flex items-center max-w-[380px] w-full h-10 bg-white dark:bg-muted border border-white/90 dark:border-white/10 rounded-full px-4 text-sm text-ink-faint gap-2">
          <svg className="h-4 w-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" />
          </svg>
          <input
            type="text"
            placeholder="Search clients, bookings, services…"
            className="w-full bg-transparent pl-1 border-0 focus:outline-none text-sm text-foreground placeholder-ink-faint"
          />
        </div>

        <div className="hidden h-4 w-px bg-border md:block"></div>

        {/* Breadcrumbs */}
        <div className="hidden items-center space-x-2 nav-label md:flex">
          {getBreadcrumbs().map((crumb, idx, arr) => (
            <React.Fragment key={crumb}>
              <span className={idx === arr.length - 1 ? 'text-foreground' : 'text-muted-foreground'}>{crumb}</span>
              {idx < arr.length - 1 && <span className="text-muted-foreground/30">/</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Control panel buttons */}
      <div className="flex items-center gap-2.5">
        {/* Branch Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsBranchMenuOpen(!isBranchMenuOpen)}
            className="flex items-center gap-2 h-10 rounded-full border border-white/90 dark:border-white/10 bg-white dark:bg-muted px-4 text-xs uppercase font-bold tracking-wider text-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary cursor-pointer"
          >
            <svg className="h-3.5 w-3.5 text-primary animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{selectedBranch}</span>
            <svg className="h-3 w-3 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isBranchMenuOpen && (
            <>
              {/* Backdrop overlay */}
              <div className="fixed inset-0 z-50" onClick={() => setIsBranchMenuOpen(false)}></div>
              {/* Dropdown card */}
              <div className="dropdown-card">
                <button
                  onClick={() => {
                    setSelectedBranch('Colombo Branch');
                    setIsBranchMenuOpen(false);
                  }}
                  className="block w-full px-4 py-2 text-left text-xs font-semibold text-foreground hover:bg-primary hover:text-white"
                >
                  Colombo Branch
                </button>
                <div className="dropdown-divider"></div>
                <span className="block px-4 py-1 nav-label">
                  Future branches
                </span>
                <button className="block w-full px-4 py-2 text-left text-xs font-semibold text-muted-foreground/40 cursor-not-allowed" disabled>
                  Kandy Branch (Soon)
                </button>
              </div>
            </>
          )}
        </div>

        {/* Primary Color Picker */}
        <div className="flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-white dark:bg-muted border border-white/90 dark:border-white/10" title="Select Brand Accent Color">
          {(Object.keys(COLOR_MAPS) as Array<keyof typeof COLOR_MAPS>).map((color) => {
            const isActive = primaryColor === color;
            const colorObj = COLOR_MAPS[color];
            return (
              <button
                key={color}
                onClick={() => setPrimaryColor(color)}
                className={`w-3.5 h-3.5 rounded-full border border-black/10 dark:border-white/10 transition cursor-pointer hover:scale-110 active:scale-95 ${
                  isActive ? 'ring-2 ring-primary ring-offset-2 ring-offset-[--ring-offset-bg]' : ''
                }`}
                style={{ backgroundColor: colorObj.primary }}
                title={`Switch primary accent to ${color}`}
              />
            );
          })}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-muted border border-white/90 dark:border-white/10 text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary cursor-pointer"
          title="Toggle display mode"
        >
          {isDark ? (
            <svg className="h-4 w-4 text-amber-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 0A9 9 0 115.636 5.636a9 9 0 0112.728 0z" />
            </svg>
          ) : (
            <svg className="h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* User profile chip */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="profile flex items-center gap-2.5 h-10 pl-1.5 pr-4 rounded-full bg-white dark:bg-muted border border-white/90 dark:border-white/10 cursor-pointer text-foreground text-left"
          >
            <div className="avatar w-8 h-8 rounded-full bg-gradient-to-br from-gold to-primary-hover shrink-0"></div>
            <div className="hidden flex-col md:flex">
              <div className="name text-sm font-bold leading-tight text-foreground">{user?.firstName || 'User'}</div>
              <div className="role nav-label text-ink-faint">{user?.isOwner ? 'Manager' : 'Stylist'}</div>
            </div>
          </button>

          {isUserMenuOpen && (
            <>
              {/* Backdrop overlay */}
              <div className="fixed inset-0 z-50" onClick={() => setIsUserMenuOpen(false)}></div>
              {/* Dropdown card */}
              <div className="dropdown-card">
                <div className="px-4 py-2 border-b border-border">
                  <p className="text-xs font-bold text-foreground">{`${user?.firstName} ${user?.lastName}`}</p>
                  <p className="nav-label text-muted-foreground truncate">{user?.email}</p>
                </div>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/dashboard/settings');
                  }}
                  className="block w-full px-4 py-2 text-left text-xs font-semibold text-foreground hover:bg-primary hover:text-white"
                >
                  Workspace Settings
                </button>
                <div className="dropdown-divider"></div>
                <button
                  onClick={handleLogout}
                  className="block w-full px-4 py-2 text-left text-xs font-bold text-red-500 hover:bg-red-500/10 hover:text-red-400"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
