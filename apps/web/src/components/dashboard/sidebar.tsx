import React from 'react';
import { NavLink } from 'react-router';
import { useAuthStore } from '../../stores/auth.store.js';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const { user, company } = useAuthStore();

  const menuItems = [
    {
      name: 'Dashboard',
      to: '/dashboard',
      end: true,
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="9" rx="2" />
          <rect x="14" y="3" width="7" height="5" rx="2" />
          <rect x="14" y="12" width="7" height="9" rx="2" />
          <rect x="3" y="16" width="7" height="5" rx="2" />
        </svg>
      ),
    },
    {
      name: 'Services',
      to: '/dashboard/services',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <path d="M12 2l2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5z" />
        </svg>
      ),
    },
  ];

  const peopleItems = [
    {
      name: 'Employees',
      to: '/dashboard/employees',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <circle cx="9" cy="7" r="4" />
          <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.87" />
        </svg>
      ),
    },
    {
      name: 'Roles',
      to: '/dashboard/roles',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      ),
    },
  ];

  const workspaceItems = [
    {
      name: 'Bookings',
      to: '/dashboard/calendar',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      ),
    },
    {
      name: 'Clients',
      to: '/dashboard/clients',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
        </svg>
      ),
    },
    {
      name: 'Payments',
      to: '/dashboard/payments',
      icon: (
        <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
        </svg>
      ),
    },
  ];


  return (
    <aside
      className={`fixed left-5 top-5 bottom-5 z-30 flex flex-col border border-glass-border bg-glass backdrop-blur-xl shadow-glass transition-all duration-300 ${
        isCollapsed
          ? 'w-[var(--sidebar-w-collapsed)] rounded-[var(--panel-radius-sm)] p-4'
          : 'w-[var(--sidebar-w)] rounded-[var(--panel-radius)] py-[var(--panel-p)] px-4'
      }`}
    >
      {/* Brand Logo */}
      <div className="flex items-center gap-2.5 pb-[var(--panel-p)] border-b border-border px-2.5">
        <div className="flex size-[var(--logo-badge)] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover shadow-md font-sans font-semibold text-white text-base">
          {company?.name?.charAt(0) || 'L'}
        </div>
        {!isCollapsed && (
          <span className="font-sans text-lg font-semibold tracking-tight text-foreground animate-fadeIn truncate">
            {company?.name || 'Lumière'}
          </span>
        )}
      </div>

      {/* Menu Group */}
      <div className="flex flex-col gap-0.5 mt-5">
        {!isCollapsed && (
          <div className="nav-label px-3.5 pb-1.5 pt-3">
            Menu
          </div>
        )}
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.end}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isCollapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-br from-primary to-primary-hover text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
              }`
            }
          >
            <div className="shrink-0">{item.icon}</div>
            {!isCollapsed && <span className="truncate">{item.name}</span>}
          </NavLink>
        ))}
      </div>

      {/* People Group */}
      <div className="flex flex-col gap-0.5 mt-2">
        {!isCollapsed && (
          <div className="nav-label px-3.5 pb-1.5 pt-3">
            People
          </div>
        )}
        {peopleItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isCollapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-br from-primary to-primary-hover text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
              }`
            }
          >
            <div className="shrink-0">{item.icon}</div>
            {!isCollapsed && <span className="truncate">{item.name}</span>}
          </NavLink>
        ))}
      </div>

      {/* Workspace Group */}
      <div className="flex flex-col gap-0.5 mt-2">
        {!isCollapsed && (
          <div className="nav-label px-3.5 pb-1.5 pt-3">
            Workspace
          </div>
        )}
        {workspaceItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isCollapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-br from-primary to-primary-hover text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
              }`
            }
          >
            <div className="shrink-0">{item.icon}</div>
            {!isCollapsed && <span className="truncate">{item.name}</span>}
          </NavLink>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="mt-auto space-y-3.5">
        <NavLink
          to="/dashboard/settings"
          title={isCollapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
              isCollapsed ? 'justify-center' : ''
            } ${
              isActive
                ? 'bg-gradient-to-br from-primary to-primary-hover text-white shadow-md shadow-primary/20'
                : 'text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary'
            }`
          }
        >
          <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
          </svg>
          {!isCollapsed && <span className="truncate">Settings</span>}
        </NavLink>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`flex w-full items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold text-muted-foreground hover:bg-primary/8 dark:hover:bg-primary/10 hover:text-primary dark:hover:text-primary border-0 bg-transparent transition duration-200 cursor-pointer ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <svg
            className={`h-4 w-4 shrink-0 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            viewBox="0 0 24 24"
          >
            <path d="M9 6l-6 6 6 6M20 6l-6 6 6 6" />
          </svg>
          {!isCollapsed && <span className="truncate">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
