import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router';
import { useAuthStore } from '../../stores/auth.store.js';
import { api } from '../../lib/api.js';

interface AuthGuardProps {
  children?: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [isChecking, setIsChecking] = useState(!isAuthenticated);
  const location = useLocation();

  useEffect(() => {
    let active = true;

    async function checkSession() {
      if (isAuthenticated) {
        setIsChecking(false);
        return;
      }

      try {
        // Try calling getMe. The ApiClient will automatically intercept
        // and trigger a silent token refresh if the memory token is empty
        // but the httpOnly cookie contains a valid session.
        const res = await api.get<{
          user: {
            id: number;
            email: string;
            firstName: string;
            lastName: string;
            isOwner: boolean;
            companyId: number;
          };
          company: {
            id: number;
            name: string;
            slug: string;
            logo: string | null;
            primaryColor: string;
            timezone: string;
          } | null;
        }>('/auth/me');

        if (!active) return;

        if (res.success && res.data.user) {
          const accessToken = useAuthStore.getState().accessToken || '';
          setAuth(
            res.data.user,
            res.data.company || {
              id: res.data.user.companyId,
              name: 'My Company',
              slug: 'my-company',
              logo: null,
              primaryColor: '#6C5CE7',
              timezone: 'Asia/Colombo',
            },
            res.data.user.isOwner ? ['*'] : [],
            accessToken
          );
        } else {
          clearAuth();
        }
      } catch (err) {
        if (!active) return;
        clearAuth();
      } finally {
        if (active) {
          setIsChecking(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [isAuthenticated, setAuth, clearAuth]);

  if (isChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground transition-colors duration-300">
        <div className="relative flex items-center justify-center">
          {/* Pulsing loading glow */}
          <div className="absolute h-16 w-16 animate-ping rounded-full bg-primary/20"></div>
          {/* Main loader */}
          <svg
            className="h-12 w-12 animate-spin text-primary"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-muted-foreground animate-pulse">
          Establishing secure session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login while saving the current target location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children || <Outlet />}</>;
}
