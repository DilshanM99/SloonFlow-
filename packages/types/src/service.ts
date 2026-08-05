import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().nullable(),
  sortOrder: z.number().int().optional().default(0),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = createCategorySchema.partial();

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export const createServiceSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().nullable(),
  basePrice: z.number().int().nonnegative(), // cents
  promotionalPrice: z.number().int().nonnegative().optional().nullable(), // cents (Option B)
  baseDuration: z.number().int().min(5).max(480), // minutes
  bufferTime: z.number().int().min(0).max(60).default(0),
  categoryId: z.number().int().positive().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;

export const updateServiceSchema = createServiceSchema.partial();

export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;

export const stylistServiceOverrideSchema = z.object({
  stylistId: z.number().int().positive(),
  price: z.number().int().nonnegative().optional().nullable(),
  duration: z.number().int().min(5).max(480).optional().nullable(),
});

export type StylistServiceOverrideInput = z.infer<typeof stylistServiceOverrideSchema>;

