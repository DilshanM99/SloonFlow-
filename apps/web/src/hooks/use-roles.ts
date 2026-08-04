import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import type { CreateRoleInput, UpdateRoleInput } from '@sloon/types';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface RolePermission {
  id: number;
  action: string;
  description: string;
  category: string;
}

export interface Role {
  id: number;
  name: string;
  isSystem: boolean;
  userCount: number;
  permissions: RolePermission[];
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get<Role[]>('/roles'),
    select: (res) => res.data,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRoleInput) => api.post<Role>('/roles', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRoleInput }) =>
      api.patch<Role>(`/roles/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/roles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      // Also invalidate users since their role assignments may be affected
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
