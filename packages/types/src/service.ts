import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const createServiceSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  basePrice: z.number().int().nonnegative(), // cents
  baseDuration: z.number().int().min(5).max(480), // minutes
  bufferTime: z.number().int().min(0).max(60).default(0),
  categoryId: z.number().int().positive().optional(),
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
