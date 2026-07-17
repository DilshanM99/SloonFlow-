import { z } from 'zod';

export const updateCompanySchema = z.object({
  name: z.string().min(2).max(100).optional(),
  logo: z.string().url().optional().nullable(),
  primaryColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color')
    .optional(),
  timezone: z.string().optional(),
});

export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;

export const createBranchSchema = z.object({
  name: z.string().min(1).max(100),
  address: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  timezone: z.string().default('Asia/Colombo'),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;

export const updateBranchSchema = createBranchSchema.partial();

export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
