import { create } from 'zustand';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  isOwner: boolean;
  companyId: number;
}

interface Company {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  primaryColor: string;
  timezone: string;
}

interface AuthStore {
  user: User | null;
  company: Company | null;
  permissions: string[];
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, company: Company, permissions: string[], accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  company: null,
  permissions: [],
  accessToken: null,
  isAuthenticated: false,
  setAuth: (user, company, permissions, accessToken) =>
    set({ user, company, permissions, accessToken, isAuthenticated: true }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAuth: () =>
    set({
      user: null,
      company: null,
      permissions: [],
      accessToken: null,
      isAuthenticated: false,
    }),
}));
