import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateServiceInput,
  UpdateServiceInput,
  StylistServiceOverrideInput,
} from '@sloon/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ServiceCategory {
  id: number;
  companyId: number;
  name: string;
  description?: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    services: number;
  };
}

export interface StylistService {
  id: number;
  companyId: number;
  userId: number; // Stylist
  serviceId: number;
  price?: number | null;
  duration?: number | null;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
  };
}

export interface Service {
  id: number;
  companyId: number;
  categoryId?: number | null;
  name: string;
  description?: string | null;
  basePrice: number;
  promotionalPrice?: number | null;
  baseDuration: number;
  bufferTime: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: number;
    name: string;
  } | null;
  stylistServices?: StylistService[];
}

// ─── Hooks for Categories ───────────────────────────────────────────────────

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<ServiceCategory[]>('/categories'),
    select: (res) => res.data,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCategoryInput) => api.post<ServiceCategory>('/categories', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCategoryInput }) =>
      api.patch<ServiceCategory>(`/categories/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      // Invalidate services too since their category relation might change
      queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

// ─── Hooks for Services ─────────────────────────────────────────────────────

export function useServices(params?: { categoryId?: number; isActive?: boolean }) {
  return useQuery({
    queryKey: ['services', params],
    queryFn: () => {
      const queryParts: string[] = [];
      if (params?.categoryId !== undefined) {
        queryParts.push(`categoryId=${params.categoryId}`);
      }
      if (params?.isActive !== undefined) {
        queryParts.push(`isActive=${params.isActive}`);
      }
      const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      return api.get<Service[]>(`/services${queryString}`);
    },
    select: (res) => res.data,
  });
}

export function useService(id: number) {
  return useQuery({
    queryKey: ['services', id],
    queryFn: () => api.get<Service>(`/services/${id}`),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateServiceInput) => api.post<Service>('/services', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      // Categories count might change
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateServiceInput }) =>
      api.patch<Service>(`/services/${id}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['services', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/services/${id}`),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['services', id] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

// ─── Hooks for Stylist Overrides ────────────────────────────────────────────

export function useStylistOverrides(serviceId: number) {
  return useQuery({
    queryKey: ['services', serviceId, 'overrides'],
    queryFn: () => api.get<StylistService[]>(`/services/${serviceId}/stylist-overrides`),
    select: (res) => res.data,
    enabled: !!serviceId,
  });
}

export function useUpsertStylistOverride(serviceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: StylistServiceOverrideInput) =>
      api.post<StylistService>(`/services/${serviceId}/stylist-overrides`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', serviceId] });
      queryClient.invalidateQueries({ queryKey: ['services', serviceId, 'overrides'] });
    },
  });
}

export function useRemoveStylistOverride(serviceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stylistId: number) =>
      api.delete<void>(`/services/${serviceId}/stylist-overrides/${stylistId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', serviceId] });
      queryClient.invalidateQueries({ queryKey: ['services', serviceId, 'overrides'] });
    },
  });
}
