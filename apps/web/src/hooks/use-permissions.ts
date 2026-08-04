import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';

export interface PermissionCatalogItem {
  id: number;        // real DB id — used as permissionIds in role create/update
  action: string;
  description: string;
  category: string;
}

// Fetches the full permission catalog from the DB.
// staleTime is high since permissions change only with code + migration deployments.
export function usePermissions() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: () => api.get<PermissionCatalogItem[]>('/permissions'),
    select: (res) => res.data,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

