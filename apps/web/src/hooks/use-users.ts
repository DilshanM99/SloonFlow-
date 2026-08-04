import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import type { CreateUserInput, UpdateUserInput } from '@sloon/types';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface UserBranch {
  branch: { id: number; name: string };
}

export interface UserRole {
  role: { id: number; name: string };
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  isOwner: boolean;
  createdAt: string;
  branches: UserBranch[];
  userRoles: UserRole[];
}

export interface UsersListMeta {
  page: number;
  limit: number;
  total: number;
}

export interface UsersParams {
  branchId?: number;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

// Fetch paginated employee list
export function useUsers(params: UsersParams = {}) {
  const queryParams: Record<string, string> = {};
  if (params.branchId) queryParams.branchId = String(params.branchId);
  if (params.search) queryParams.search = params.search;
  if (params.isActive !== undefined) queryParams.isActive = String(params.isActive);
  if (params.page) queryParams.page = String(params.page);
  if (params.limit) queryParams.limit = String(params.limit);

  return useQuery({
    queryKey: ['users', params],
    queryFn: () => api.get<Employee[]>('/users', queryParams),
    select: (res) => ({ users: res.data, meta: res.meta as UsersListMeta }),
  });
}

// Fetch a single employee by ID
export function useUser(id: number | undefined) {
  return useQuery({
    queryKey: ['users', id],
    queryFn: () => api.get<Employee>(`/users/${id}`),
    select: (res) => res.data,
    enabled: !!id,
  });
}

// Create a new employee
export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserInput) => api.post<Employee>('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
}

// Update an existing employee
export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserInput }) =>
      api.patch<Employee>(`/users/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
}

// Soft-deactivate an employee
export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
}
