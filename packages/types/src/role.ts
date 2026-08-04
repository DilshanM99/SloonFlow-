import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50),
  permissionIds: z.array(z.number().int().positive()).min(1, 'Select at least one permission'),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  permissionIds: z.array(z.number().int().positive()).optional(),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
