import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';

export interface Branch {
  id: number;
  name: string;
  city: string;
  isActive: boolean;
}

// Fetches branches for the current company — used in EmployeeForm branch selector
export function useBranches() {
  return useQuery({
    queryKey: ['branches'],
    queryFn: () => api.get<Branch[]>('/branches'),
    select: (res) => res.data ?? [],
  });
}
