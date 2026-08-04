import { z } from 'zod';

export const createUserSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  phone: z.string().max(20).optional(),
  branchIds: z.array(z.number().int().positive()).min(1),
  roleIds: z.array(z.number().int().positive()).min(1),
  createdAt: z.string().datetime().optional().or(z.string().optional()), // Allow custom join date on creation
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  phone: z.string().max(20).optional().nullable(),
  branchIds: z.array(z.number().int().positive()).optional(),
  isActive: z.boolean().optional(),
  roleIds: z.array(z.number().int().positive()).optional(),
  createdAt: z.string().datetime().optional().or(z.string().optional()), // Allow custom join date updates
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
